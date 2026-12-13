#include <float.h>
#include <inttypes.h>
#include <mpi.h>
#include <signal.h>
#include <stdarg.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/cdefs.h>
#include <sys/stat.h>
#include <sys/sysinfo.h>
#include <sys/time.h>
#include <unistd.h>

#define INF32 0xFFFFFFFF
#define _10M 10000000
#define _800M 800000000

#define CHUNK_SIZE 5000000
#define MIN( a, b ) ( ( a ) < ( b ) ? ( a ) : ( b ) )

typedef struct edge_s {
    uint32_t src;
    uint32_t dst;
    double w;
} edge_t;

typedef struct component_s {
    uint32_t _id;
    edge_t best_edge;
} component_t;

struct sys_mem_stats {
    uint64_t total;
    uint64_t free;
    uint64_t used;
};

typedef enum { INFO, WARNING, ERROR, CRITICAL_ERROR } log_level_t;

// Variáveis Globais para o sistema de Logs e Signals
int global_rank = -1, global_size = -1;
int *_log_error_rank = &global_rank;
int *_log_error_size = &global_size;
struct timeval _t0;

// Declaração de funções utilitárias
uint32_t find_component( uint32_t vertex_id, component_t *components );
void get_memory_stats( struct sys_mem_stats *_sms );
uint64_t can_allocate( size_t _len, size_t _size );
static int compare_edges( const void *a, const void *b );
bool preferable_over( const edge_t *new_edge, const edge_t *current );
void logging( int _rank, log_level_t _level, const char *_fmt, ... );
void critical_error_logger( int _signal );

// Função de Redução Customizada do MPI
void reduce_edge_func( void *invec, void *inoutvec, int *len, MPI_Datatype *datatype ) {
    edge_t *in = (edge_t *)invec;
    edge_t *inout = (edge_t *)inoutvec;
    for ( int i = 0; i < *len; i++ ) {
        if ( preferable_over( &in[i], &inout[i] ) ) {
            inout[i] = in[i];
        }
    }
}

int main( int argc, char **argv ) {
    gettimeofday( &_t0, NULL );
    MPI_Init( &argc, &argv );

    int rank, size;
    MPI_Comm_rank( MPI_COMM_WORLD, &rank );
    MPI_Comm_size( MPI_COMM_WORLD, &size );
    global_rank = rank;
    global_size = size;

    // Criar diretório de logs se não existir (Rank 0 cria, outros esperam)
    if ( rank == 0 ) {
        mkdir( "./logs", 0777 );
    }
    MPI_Barrier( MPI_COMM_WORLD );

    // Registro de Sinais Críticos
    signal( SIGSEGV, critical_error_logger );
    signal( SIGFPE, critical_error_logger );
    signal( SIGILL, critical_error_logger );
    signal( SIGBUS, critical_error_logger );
    signal( SIGINT, critical_error_logger );
    signal( SIGTERM, critical_error_logger );
    signal( SIGQUIT, critical_error_logger );
    signal( SIGABRT, critical_error_logger );
    signal( SIGHUP, critical_error_logger );
    signal( SIGCHLD, critical_error_logger );
    signal( SIGPIPE, critical_error_logger );

    char input_path[256] = "/tmp/graph.bin";
    if ( argc > 1 )
        strcpy( input_path, argv[1] );

    struct sys_mem_stats sms;
    get_memory_stats( &sms );
    logging( rank, INFO, "Processo iniciado no Rank %d de %d. Memoria Total: %lu MB, Livre: %lu MB, Usada: %lu MB",
             rank, size, sms.total / ( 1024 * 1024 ), sms.free / ( 1024 * 1024 ), sms.used / ( 1024 * 1024 ) );
    logging( rank, INFO, "Caminho do arquivo de entrada: %s", input_path );

    double t_start = MPI_Wtime(), t_total = 0;
    double t_read = 0, t_write = 0, t_send = 0, t_recv = 0, t_proc = 0, t_sync = 0;
    double t_temp;

    // Registro de Tipos MPI
    MPI_Datatype mpi_edge_t;
    int edge_blocklengths[3] = { 1, 1, 1 };
    MPI_Aint edge_displacements[3] = { offsetof( edge_t, src ), offsetof( edge_t, dst ), offsetof( edge_t, w ) };
    MPI_Datatype edge_types[3] = { MPI_UINT32_T, MPI_UINT32_T, MPI_DOUBLE };
    MPI_Type_create_struct( 3, edge_blocklengths, edge_displacements, edge_types, &mpi_edge_t );
    MPI_Type_commit( &mpi_edge_t );

    MPI_Op mpi_reduce_edges_op;
    MPI_Op_create( reduce_edge_func, 1, &mpi_reduce_edges_op );
    logging( rank, INFO, "Tipos customizados do MPI criados e registrados." );

    const uint32_t vertex_len = _10M;
    uint64_t total_edges = 0;

    // Rank 0: Descobre o tamanho do arquivo via POSIX (stat). Evita o overhead de
    // abrir um MPI_File apenas para consultar o tamanho de um arquivo 100% local.
    if ( rank == 0 ) {
        logging( rank, INFO, "Rank 0 consultando tamanho do arquivo (POSIX stat)..." );
        t_temp = MPI_Wtime();
        struct stat st;
        if ( stat( input_path, &st ) != 0 ) {
            logging( rank, CRITICAL_ERROR, "Erro ao executar stat() no arquivo %s", input_path );
            MPI_Abort( MPI_COMM_WORLD, 1 );
        }
        total_edges = (uint64_t)st.st_size / sizeof( edge_t );
        t_read += MPI_Wtime() - t_temp;
        logging( rank, INFO, "Arquivo verificado com sucesso. Total de arestas: %lu (Tamanho: %lld bytes)", total_edges,
                 (long long)st.st_size );
    }

    MPI_Bcast( &total_edges, 1, MPI_UINT64_T, 0, MPI_COMM_WORLD );

    uint64_t edges_per_rank = total_edges / size;
    uint64_t remainder = total_edges % size;
    uint64_t my_edges_count = edges_per_rank + ( rank < remainder ? 1 : 0 );

    // --- Mapeamento de offsets no arquivo ---
    // Os ranks 1..size-1 ocupam a parte INICIAL do arquivo, em ordem (rank1, rank2, ...).
    // O rank 0 fica com a parte FINAL (cauda) do arquivo: como ele já possui o arquivo
    // localmente, sua fatia nunca trafega pela rede -- ele lê seu próprio pedaço
    // diretamente do disco via POSIX, sem nenhuma chamada MPI envolvida.
    uint64_t *rank_count = malloc( size * sizeof( uint64_t ) );
    uint64_t *rank_offset = malloc( size * sizeof( uint64_t ) );
    if ( !rank_count || !rank_offset ) {
        logging( rank, CRITICAL_ERROR, "Falha no malloc de rank_count/rank_offset." );
        MPI_Abort( MPI_COMM_WORLD, 1 );
    }
    {
        uint64_t running = 0;
        for ( int r = 1; r < size; r++ ) {
            rank_count[r] = edges_per_rank + ( (uint64_t)r < remainder ? 1 : 0 );
            rank_offset[r] = running;
            running += rank_count[r];
        }
        rank_count[0] = edges_per_rank + ( 0 < remainder ? 1 : 0 );
        rank_offset[0] = running; // Cauda do arquivo
    }
    my_edges_count = rank_count[rank];

    logging( rank, INFO,
             "Distribuicao de arestas calculada: meu rank processara %lu arestas a partir do offset de arquivo %lu "
             "(Total global: %lu)",
             my_edges_count, rank_offset[rank], total_edges );

    // VALIDAÇÃO DE MEMÓRIA (Aplicação do can_allocate e get_memory_stats)
    logging( rank, INFO, "Validando capacidade de alocacao de memoria RAM para %lu arestas (%lu bytes)...",
             my_edges_count, my_edges_count * sizeof( edge_t ) );
    uint64_t max_allocatable = can_allocate( my_edges_count, sizeof( edge_t ) );
    if ( max_allocatable < my_edges_count ) {
        logging( rank, CRITICAL_ERROR,
                 "Memória RAM insuficiente para as arestas locais! Necessário: %lu, Disponível: %lu", my_edges_count,
                 max_allocatable );
        MPI_Abort( MPI_COMM_WORLD, 1 );
    }
    logging( rank, INFO, "Validacao de memoria bem-sucedida. Alocando vetor local_edges..." );

    edge_t *local_edges = malloc( my_edges_count * sizeof( edge_t ) );
    if ( !local_edges ) {
        logging( rank, CRITICAL_ERROR, "Falha crítica no malloc de local_edges." );
        MPI_Abort( MPI_COMM_WORLD, 1 );
    }
    logging( rank, INFO, "Vetor local_edges alocado com sucesso." );

    // --- Distribuição: cauda local (POSIX) + MPI_Iscatterv ---
    // Todos os ranks (inclusive o 0) precisam executar o MESMO número de rounds, pois
    // MPI_Iscatterv é uma operação coletiva. Por isso o total de rounds é calculado uma vez no
    // rank 0 e distribuído via MPI_Bcast.

    uint64_t round_chunk = CHUNK_SIZE;

    if ( rank == 0 && size > 1 ) {
        // Verifica se cabe na memória um buffer de round_chunk * (size - 1) elementos, x2
        // (double buffer). Se não couber, reduz round_chunk até caber (com piso de segurança).
        uint64_t worst_case_elems = round_chunk * (uint64_t)( size - 1 ) * 2;
        uint64_t safe_elems = can_allocate( worst_case_elems, sizeof( edge_t ) );
        while ( safe_elems < worst_case_elems && round_chunk > 100000 ) {
            round_chunk /= 2;
            worst_case_elems = round_chunk * (uint64_t)( size - 1 ) * 2;
            safe_elems = can_allocate( worst_case_elems, sizeof( edge_t ) );
        }
        if ( safe_elems < worst_case_elems ) {
            logging( rank, CRITICAL_ERROR,
                     "Memoria insuficiente para o buffer de distribuicao mesmo no piso minimo (round_chunk=%lu, "
                     "size=%d).",
                     round_chunk, size );
            MPI_Abort( MPI_COMM_WORLD, 1 );
        }
        logging( rank, INFO, "Tamanho de round adotado para o Iscatterv: %lu arestas por rank-destino.", round_chunk );
    }
    MPI_Bcast( &round_chunk, 1, MPI_UINT64_T, 0, MPI_COMM_WORLD );

    int total_rounds = 0;
    if ( rank == 0 ) {
        for ( int r = 1; r < size; r++ ) {
            int rounds_r = (int)( ( rank_count[r] + round_chunk - 1 ) / round_chunk );
            if ( rounds_r > total_rounds )
                total_rounds = rounds_r;
        }
    }
    MPI_Bcast( &total_rounds, 1, MPI_INT, 0, MPI_COMM_WORLD );

    if ( rank == 0 ) {
        // 1) Le a propria cauda direto do disco, sem MPI.
        logging( rank, INFO, "Rank 0: lendo sua propria fatia (cauda do arquivo, %lu arestas) via POSIX...",
                 my_edges_count );
        t_temp = MPI_Wtime();
        FILE *fp_self = fopen( input_path, "rb" );
        if ( !fp_self ) {
            logging( rank, CRITICAL_ERROR, "Falha ao abrir %s (POSIX) para leitura da cauda.", input_path );
            MPI_Abort( MPI_COMM_WORLD, 1 );
        }
        if ( fseeko( fp_self, (off_t)( rank_offset[0] * sizeof( edge_t ) ), SEEK_SET ) != 0 ) {
            logging( rank, CRITICAL_ERROR, "Falha no fseeko() para a cauda do arquivo." );
            MPI_Abort( MPI_COMM_WORLD, 1 );
        }
        size_t got_self = fread( local_edges, sizeof( edge_t ), my_edges_count, fp_self );
        if ( got_self != my_edges_count ) {
            logging( rank, CRITICAL_ERROR, "Leitura incompleta da cauda local: esperado %lu, lido %zu.", my_edges_count,
                     got_self );
            MPI_Abort( MPI_COMM_WORLD, 1 );
        }
        fclose( fp_self );
        t_read += MPI_Wtime() - t_temp;
        logging( rank, INFO, "Rank 0: fatia local lida com sucesso (sem rede)." );

        // 2) Distribui a parte inicial do arquivo via Iscatterv em rounds, com double buffering.
        if ( size > 1 ) {
            logging( rank, INFO, "Rank 0: iniciando distribuicao via MPI_Iscatterv (%d rounds, %lu arestas/round)...",
                     total_rounds, round_chunk );

            FILE *fp_dist = fopen( input_path, "rb" );
            if ( !fp_dist ) {
                logging( rank, CRITICAL_ERROR, "Falha ao abrir %s (POSIX) para distribuicao.", input_path );
                MPI_Abort( MPI_COMM_WORLD, 1 );
            }

            int *sendcounts = malloc( size * sizeof( int ) );
            int *displs = malloc( size * sizeof( int ) );
            uint64_t *remaining = malloc( size * sizeof( uint64_t ) );
            for ( int r = 0; r < size; r++ )
                remaining[r] = ( r == 0 ) ? 0 : rank_count[r];

            edge_t *buf[2];
            buf[0] = malloc( round_chunk * (uint64_t)( size - 1 ) * sizeof( edge_t ) );
            buf[1] = malloc( round_chunk * (uint64_t)( size - 1 ) * sizeof( edge_t ) );
            if ( !buf[0] || !buf[1] ) {
                logging( rank, CRITICAL_ERROR, "Falha no malloc dos buffers de distribuicao." );
                MPI_Abort( MPI_COMM_WORLD, 1 );
            }
            int b = 0;
            MPI_Request scatter_req = MPI_REQUEST_NULL;

            for ( int round = 0; round < total_rounds; round++ ) {
                int write_off = 0;
                for ( int r = 0; r < size; r++ ) {
                    uint64_t take = ( r == 0 ) ? 0 : MIN( round_chunk, remaining[r] );
                    sendcounts[r] = (int)take;
                    displs[r] = write_off;
                    if ( take > 0 ) {
                        uint64_t file_pos = rank_offset[r] + ( rank_count[r] - remaining[r] );
                        if ( fseeko( fp_dist, (off_t)( file_pos * sizeof( edge_t ) ), SEEK_SET ) != 0 ) {
                            logging( rank, CRITICAL_ERROR, "Falha no fseeko() ao ler bloco para o Rank %d.", r );
                            MPI_Abort( MPI_COMM_WORLD, 1 );
                        }
                        t_temp = MPI_Wtime();
                        size_t got = fread( &buf[b][write_off], sizeof( edge_t ), take, fp_dist );
                        t_read += MPI_Wtime() - t_temp;
                        if ( got != take ) {
                            logging( rank, CRITICAL_ERROR,
                                     "Leitura incompleta do bloco do Rank %d: esperado %lu, "
                                     "lido %zu.",
                                     r, take, got );
                            MPI_Abort( MPI_COMM_WORLD, 1 );
                        }
                        write_off += (int)take;
                        remaining[r] -= take;
                    }
                }

                // Garante que o buffer alternado não está mais em uso pela rodada anterior antes
                // de sobrescrevê-lo.
                if ( scatter_req != MPI_REQUEST_NULL ) {
                    t_temp = MPI_Wtime();
                    MPI_Wait( &scatter_req, MPI_STATUS_IGNORE );
                    t_send += MPI_Wtime() - t_temp;
                }

                t_temp = MPI_Wtime();
                MPI_Iscatterv( buf[b], sendcounts, displs, mpi_edge_t, NULL, 0, mpi_edge_t, 0, MPI_COMM_WORLD,
                               &scatter_req );
                t_send += MPI_Wtime() - t_temp;

                logging( rank, INFO, "Rank 0: round %d/%d de distribuicao disparado (Iscatterv nao-bloqueante).",
                         round + 1, total_rounds );
                b = 1 - b;
            }
            if ( scatter_req != MPI_REQUEST_NULL ) {
                t_temp = MPI_Wtime();
                MPI_Wait( &scatter_req, MPI_STATUS_IGNORE );
                t_send += MPI_Wtime() - t_temp;
            }

            fclose( fp_dist );
            free( buf[0] );
            free( buf[1] );
            free( sendcounts );
            free( displs );
            free( remaining );
            logging( rank, INFO, "Rank 0: distribuicao concluida." );
        }
    } else {
        logging( rank, INFO, "Aguardando recebimento de %lu arestas do Rank 0 via Iscatterv (%d rounds)...",
                 my_edges_count, total_rounds );
        uint64_t received = 0;
        for ( int round = 0; round < total_rounds; round++ ) {
            uint64_t take = MIN( round_chunk, my_edges_count - received );
            MPI_Request req;
            t_temp = MPI_Wtime();
            MPI_Iscatterv( NULL, NULL, NULL, mpi_edge_t, &local_edges[received], (int)take, mpi_edge_t, 0,
                           MPI_COMM_WORLD, &req );
            MPI_Wait( &req, MPI_STATUS_IGNORE );
            t_recv += MPI_Wtime() - t_temp;
            received += take;
            logging( rank, INFO, "Recebido bloco de %lu arestas via Iscatterv (%lu/%lu, round %d/%d)...", take,
                     received, my_edges_count, round + 1, total_rounds );
        }
        logging( rank, INFO, "Recepção de arestas concluída." );
    }

    free( rank_count );
    free( rank_offset );

    // Barrier desnecessário visto que há um MPI_Allreduce responsável pela sincronização no processamento
    // logging( rank, INFO, "Sincronizando ranks na barreira pos-distribuicao..." );
    // MPI_Barrier( MPI_COMM_WORLD );
    // logging( rank, INFO, "Sincronizacao concluida. Todos os ranks estao prontos." );

    logging( rank, INFO, "Alocando arrays temporarios (MST, components, dense mapping)..." );
    edge_t *mst = NULL;
    if ( rank == 0 )
        mst = malloc( sizeof( edge_t ) * vertex_len );

    component_t *components = malloc( sizeof( component_t ) * vertex_len );

    // Arrays para o Mapeamento Denso
    uint32_t *root_to_dense = malloc( sizeof( uint32_t ) * vertex_len );
    uint32_t *dense_to_root = malloc( sizeof( uint32_t ) * vertex_len );
    edge_t *dense_best_edges = malloc( sizeof( edge_t ) * vertex_len );

    logging( rank, INFO, "Inicializando componentes..." );
    for ( size_t i = 0; i < vertex_len; ++i )
        components[i]._id = i;

    uint32_t num_components = vertex_len;
    uint32_t mst_size = 0;
    bool done = false;
    int pass = 1;
    logging( rank, INFO, "Inicializacao de estruturas concluida. Iniciando algoritmo de Boruvka..." );

    // Algoritmo Principal
    while ( !done && num_components > 1 ) {
        logging( rank, INFO, "Iniciando Passagem %d (Componentes ativos: %u, Arestas locais restantes: %lu)", pass,
                 num_components, my_edges_count );

        // --- PREPARAÇÃO DO MAPA DENSO (Evitando enviar lixo pela rede) ---
        t_temp = MPI_Wtime();
        uint32_t dense_count = 0;
        for ( uint32_t i = 0; i < vertex_len; ++i ) {
            if ( components[i]._id == i ) {
                root_to_dense[i] = dense_count;
                dense_to_root[dense_count] = i;
                dense_best_edges[dense_count].src = INF32; // Inicia o vetor compactado
                dense_count++;
            }
        }
        double t_dense = MPI_Wtime() - t_temp;
        logging( rank, INFO, "Passagem %d - Fase 0 (Mapa Denso): Gerado mapa denso com %u entradas em %fs", pass,
                 dense_count, t_dense );

        // --- FASE 1: Processamento Local e Compactação ---
        logging( rank, INFO,
                 "Passagem %d - Fase 1 (Processamento Local): Buscando melhores arestas locais para os componentes...",
                 pass );
        t_temp = MPI_Wtime();
        uint64_t valid_edges = 0;

        for ( uint64_t i = 0; i < my_edges_count; ++i ) {
            uint32_t u = find_component( local_edges[i].src, components );
            uint32_t v = find_component( local_edges[i].dst, components );

            if ( u != v ) {
                local_edges[valid_edges++] = local_edges[i]; // Manter viva para o próx loop

                uint32_t d_u = root_to_dense[u];
                uint32_t d_v = root_to_dense[v];

                if ( preferable_over( &local_edges[i], &dense_best_edges[d_u] ) ) {
                    dense_best_edges[d_u] = local_edges[i];
                }
                if ( preferable_over( &local_edges[i], &dense_best_edges[d_v] ) ) {
                    dense_best_edges[d_v] = local_edges[i];
                }
            }
        }
        uint64_t filtered_edges = my_edges_count - valid_edges;
        my_edges_count = valid_edges;
        double t_fase1 = MPI_Wtime() - t_temp;
        t_proc += t_fase1;
        logging( rank, INFO,
                 "Passagem %d - Fase 1 (Processamento Local): Concluido em %fs. Arestas validas: %lu, Arestas "
                 "descartadas (intra-componente): %lu",
                 pass, t_fase1, my_edges_count, filtered_edges );

        // --- FASE 2: Sincronização Global (Trafega apenas dense_count) ---
        logging( rank, INFO,
                 "Passagem %d - Fase 2 (Sincronizacao): Iniciando Allreduce para encontrar a melhor aresta global de "
                 "cada componente...",
                 pass );
        t_temp = MPI_Wtime();
        MPI_Allreduce( MPI_IN_PLACE, dense_best_edges, dense_count, mpi_edge_t, mpi_reduce_edges_op, MPI_COMM_WORLD );
        double t_fase2 = MPI_Wtime() - t_temp;
        t_sync += t_fase2;
        logging( rank, INFO, "Passagem %d - Fase 2 (Sincronizacao): Allreduce de %u elementos concluido em %fs", pass,
                 dense_count, t_fase2 );

        // --- FASE 3: União ---
        logging( rank, INFO, "Passagem %d - Fase 3 (Uniao): Realizando uniao dos componentes...", pass );
        t_temp = MPI_Wtime();
        bool edges_added = false;
        uint32_t proposed_edges = 0;
        uint32_t successful_unions = 0;

        for ( uint32_t d = 0; d < dense_count; ++d ) {
            if ( dense_best_edges[d].src != INF32 ) {
                proposed_edges++;
                edge_t best = dense_best_edges[d];

                uint32_t root_u = find_component( best.src, components );
                uint32_t root_v = find_component( best.dst, components );

                if ( root_u != root_v ) {
                    components[root_u]._id = root_v;
                    if ( rank == 0 )
                        mst[mst_size++] = best;
                    num_components--;
                    edges_added = true;
                    successful_unions++;
                }
            }
        }
        double t_fase3 = MPI_Wtime() - t_temp;
        t_proc += t_fase3;
        logging( rank, INFO,
                 "Passagem %d - Fase 3 (Uniao): Concluido em %fs. Arestas propostas: %u, Unioes realizadas: %u, "
                 "Componentes restantes: %u",
                 pass, t_fase3, proposed_edges, successful_unions, num_components );

        if ( !edges_added ) {
            logging(
                rank, WARNING,
                "Nenhuma aresta foi adicionada nesta passagem. MST possivelmente conexa ou sem mais arestas validas." );
            done = true;
        }
        pass++;
    }

    t_total = MPI_Wtime() - t_start;

    // Output Sequencial e Fechamento
    if ( rank == 0 ) {
        logging( rank, INFO, "Ordenando as %u arestas da MST...", mst_size );
        qsort( mst, mst_size, sizeof( edge_t ), compare_edges );
        logging( rank, INFO, "Salvando MST em ./output_paralelo..." );
        t_temp = MPI_Wtime();

        FILE *fp_out = fopen( "./output_paralelo", "w" );
        if ( fp_out ) {
            double final_weight = 0.0;
            for ( size_t i = 0; i < mst_size; ++i ) {
                fprintf( fp_out, "%u %.12f %u\n", mst[i].src, mst[i].w, mst[i].dst );
                final_weight += mst[i].w;
            }
            logging( rank, INFO, "Peso final da MST: %.12f. Total de arestas escritas: %u", final_weight, mst_size );
            fclose( fp_out );
        } else {
            logging( rank, ERROR, "Nao foi possivel abrir ./output_paralelo para escrita." );
        }
        t_write += MPI_Wtime() - t_temp;
    }

    logging( rank, INFO,
             "Métricas - \n\tLeitura: %fs  \n\tEnvio: %fs  \n\tReceb: %fs  \n\tProc: %fs  \n\tSync: %fs  \n\t"
             "Total: %fs",
             t_read, t_send, t_recv, t_proc, t_sync, t_total );

    logging( rank, INFO, "Liberando memoria e finalizando MPI..." );

    // Cleanup
    if ( rank == 0 )
        free( mst );
    free( local_edges );
    free( components );
    free( root_to_dense );
    free( dense_to_root );
    free( dense_best_edges );

    MPI_Type_free( &mpi_edge_t );
    MPI_Op_free( &mpi_reduce_edges_op );

    logging( rank, INFO, "Processo finalizado com sucesso." );
    MPI_Finalize();
    return 0;
}

// ---------------- FUNÇÕES AUXILIARES ---------------- //

static int compare_edges( const void *a, const void *b ) {
    const edge_t *A = (edge_t *)a;
    const edge_t *B = (edge_t *)b;
    if ( A->w < B->w )
        return -1;
    if ( A->w > B->w )
        return 1;
    return 0;
}

uint32_t find_component( uint32_t vertex_id, component_t *components ) {
    uint32_t root = vertex_id;
    while ( components[root]._id != root )
        root = components[root]._id;

    uint32_t curr = vertex_id;
    while ( curr != root ) {
        uint32_t next = components[curr]._id;
        components[curr]._id = root;
        curr = next;
    }
    return root;
}

bool preferable_over( const edge_t *new_edge, const edge_t *current ) {
    if ( current->src == INF32 )
        return true;
    if ( new_edge->src == INF32 )
        return false;
    if ( new_edge->w < current->w )
        return true;
    if ( new_edge->w == current->w ) {
        const uint32_t ns = new_edge->src < new_edge->dst ? new_edge->src : new_edge->dst;
        const uint32_t nd = new_edge->src < new_edge->dst ? new_edge->dst : new_edge->src;
        const uint32_t cs = current->src < current->dst ? current->src : current->dst;
        const uint32_t cd = current->src < current->dst ? current->dst : current->src;
        return ns < cs || ( ns == cs && nd < cd );
    }
    return false;
}

uint64_t can_allocate( size_t _len, size_t _size ) {
    if ( _len == 0 || _size == 0 )
        return 0;
    struct sys_mem_stats sms;
    get_memory_stats( &sms );

    const uint64_t MT = sms.total;
    const uint64_t MU = sms.used;
    const uint64_t T = MT - ( MT + 4 ) / 5;
    const uint64_t n = T > MU ? ( T - MU ) / _size : 0;

    return n < _len ? n : _len;
}

void get_memory_stats( struct sys_mem_stats *_sms ) {
    if ( !_sms )
        return;
    FILE *fp = fopen( "/proc/meminfo", "r" );
    if ( fp ) {
        char line[256];
        int found = 0;
        while ( fgets( line, sizeof( line ), fp ) ) {
            if ( strncmp( line, "MemTotal:", 9 ) == 0 ) {
                sscanf( line + 9, "%lu", &_sms->total );
                _sms->total *= 1024;
                found++;
            } else if ( strncmp( line, "MemAvailable:", 13 ) == 0 ) {
                sscanf( line + 13, "%lu", &_sms->free );
                _sms->free *= 1024;
                found++;
            }
            if ( found == 2 )
                break;
        }
        fclose( fp );
        _sms->used = _sms->total - _sms->free;
        return;
    }
    _sms->free = _sms->used = _sms->total = 0;
}

void logging( int _rank, log_level_t _level, const char *_fmt, ... ) {
    struct timeval time;
    gettimeofday( &time, NULL );
    time.tv_sec = time.tv_sec - _t0.tv_sec;
    time.tv_usec = time.tv_usec - _t0.tv_usec;
    if ( time.tv_usec < 0 ) {
        time.tv_usec += 1000000;
        time.tv_sec--;
    }

    char filename[256];
    snprintf( filename, sizeof( filename ), "./logs/rank%d_of_%d.log", *_log_error_rank, *_log_error_size );

    FILE *fp = fopen( filename, "a+" );
    if ( !fp )
        return;

    const char *lvl = "INFO";
    if ( _level == WARNING )
        lvl = "WARNING";
    else if ( _level == ERROR )
        lvl = "ERROR";
    else if ( _level == CRITICAL_ERROR )
        lvl = "CRITICAL ERROR";

    char prefix[256];
    snprintf( prefix, sizeof( prefix ), "[%ld.%06ld] RANK %d | [%s] --- ", time.tv_sec, time.tv_usec, _rank, lvl );

    char content[2048];
    va_list args;
    va_start( args, _fmt );
    vsnprintf( content, sizeof( content ), _fmt, args );
    va_end( args );

    fprintf( fp, "%s%s\n", prefix, content );
    fclose( fp );
}

void critical_error_logger( int _signal ) {
    int error_code = -1;
    switch ( _signal ) {
    case SIGSEGV:
        logging( *_log_error_rank, CRITICAL_ERROR, "CODE FAILURE...SEGMENTATION VIOLATION (CORE DUMP)\n" );
        error_code = 1;
        break;
    case SIGFPE:
        logging( *_log_error_rank, CRITICAL_ERROR, "CODE FAILURE...FLOATING-POINT EXCEPTION (CORE DUMP)\n" );
        error_code = 2;
        break;
    case SIGILL:
        logging( *_log_error_rank, CRITICAL_ERROR, "ILLEGAL INSTRUCTION (CORE DUMP)\n" );
        error_code = 3;
        break;
    case SIGBUS:
        logging( *_log_error_rank, CRITICAL_ERROR, "BUS ERROR (CORE DUMP)\n" );
        error_code = 4;
        break;
    case SIGINT:
        logging( *_log_error_rank, CRITICAL_ERROR, "TERMINAL INTERRUPT\n" );
        error_code = 5;
        break;
    case SIGTERM:
        logging( *_log_error_rank, CRITICAL_ERROR, "TERMINATION SIGNAL\n" );
        error_code = 6;
        break;
    case SIGQUIT:
        logging( *_log_error_rank, CRITICAL_ERROR, "TERMINAL QUIT (CORE DUMP)\n" );
        error_code = 7;
        break;
    case SIGABRT:
        logging( *_log_error_rank, CRITICAL_ERROR, "ABORT SIGNAL (CORE DUMP)\n" );
        error_code = 8;
        break;
    case SIGHUP:
        logging( *_log_error_rank, CRITICAL_ERROR, "HANGUP\n" );
        error_code = 9;
        break;
    case SIGCHLD:
        logging( *_log_error_rank, CRITICAL_ERROR, "CHILD STATUS CHANGED\n" );
        error_code = 10;
        break;
    case SIGPIPE:
        logging( *_log_error_rank, CRITICAL_ERROR, "BROKEN PIPE\n" );
        error_code = 11;
        break;
    }
    logging( *_log_error_rank, CRITICAL_ERROR, "exit(1)\n" );
    MPI_Abort( MPI_COMM_WORLD, error_code );
    exit( 1 );
}