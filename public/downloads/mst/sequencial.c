#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

#include <assert.h>
#include <float.h>
#include <inttypes.h>
#include <string.h>

#include <sys/cdefs.h>
#include <sys/stat.h>
#include <sys/sysinfo.h>
#include <sys/time.h>

#define INF32 0xFFFFFFFF
#define _10M 10000000
#define _800M 800000000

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

uint32_t find_component( uint32_t vertex_id, component_t *components );
void get_memory_stats( struct sys_mem_stats *_sms );
uint64_t can_allocate( size_t _len, size_t _size );
static int compare_edges( const void *a, const void *b );
bool preferable_over( const edge_t *new_edge, const edge_t *current );

int main( int argc, char **argv ) {
    struct timeval start_total, end_total;
    struct timeval start_step, end_step;
    struct timeval diff_step;
    struct timeval read_time = { 0 }, proc_time = { 0 }, write_time = { 0 }, total_time = { 0 };

    gettimeofday( &start_total, NULL );
    bool _debug = argc > 1;
    char *input_path = _debug ? argv[1] : "/tmp/graph.bin";

    const uint32_t vertex_len = _10M;
    const uint32_t edges_len = _800M;

    // 1. Alocações globais
    edge_t *mst = malloc( sizeof( edge_t ) * vertex_len );
    assert( mst );

    component_t *components = malloc( sizeof( component_t ) * vertex_len );
    assert( components );

    // Estratégia Híbrida: Buffer pequeno para leitura e um Pool massivo para reter as arestas na RAM
    uint64_t max_ram_edges = can_allocate( edges_len, sizeof( edge_t ) );
    max_ram_edges = !max_ram_edges ? _10M : max_ram_edges;

    uint64_t read_buffer_size = 5000000; // 5 milhões de arestas (~60MB)
    uint64_t pool_size = 0;

    if ( max_ram_edges > read_buffer_size ) {
        pool_size = max_ram_edges - read_buffer_size;
    } else {
        // Fallback caso a máquina esteja no limite absoluto de memória
        read_buffer_size = max_ram_edges / 2;
        pool_size = max_ram_edges / 2;
        if ( read_buffer_size == 0 )
            read_buffer_size = pool_size = 1000000;
    }

    edge_t *read_buffer = malloc( sizeof( edge_t ) * read_buffer_size );
    assert( read_buffer );

    edge_t *survivor_pool = malloc( sizeof( edge_t ) * pool_size );
    assert( survivor_pool );

    FILE *fp = fopen( input_path, "rb" );
    assert( fp );

    // 2. Inicialização dos componentes
    gettimeofday( &start_step, NULL );
    for ( size_t i = 0; i < vertex_len; ++i ) {
        components[i]._id = i;
        components[i].best_edge.src = INF32;
    }
    gettimeofday( &end_step, NULL );
    timersub( &end_step, &start_step, &diff_step );
    timeradd( &proc_time, &diff_step, &proc_time );

    uint32_t num_components = vertex_len;
    uint32_t mst_size = 0;
    bool done = false;
    int pass = 1;

    bool use_disk = true;
    uint64_t survivor_count = 0;

    // 3. Algoritmo Principal
    while ( !done && num_components > 1 ) {

        printf( "\n--- Starting Pass %d (Components left: %u, Disk Active: %s) ---\n", pass++, num_components,
                use_disk ? "Yes" : "No" );

        // Reseta as melhores arestas para a nova passagem
        gettimeofday( &start_step, NULL );
        for ( size_t i = 0; i < vertex_len; ++i ) {
            components[i].best_edge.src = INF32;
        }
        gettimeofday( &end_step, NULL );
        timersub( &end_step, &start_step, &diff_step );
        timeradd( &proc_time, &diff_step, &proc_time );

        if ( use_disk ) {
            // Lendo do disco e tentando migrar para a RAM
            fseek( fp, 0, SEEK_SET );
            uint64_t processed_edges = 0;
            survivor_count = 0;
            bool memory_overflow = false;

            while ( processed_edges < edges_len ) {
                uint64_t to_read = edges_len - processed_edges;
                if ( to_read > read_buffer_size )
                    to_read = read_buffer_size;

                gettimeofday( &start_step, NULL );
                size_t read_items = fread( read_buffer, sizeof( edge_t ), to_read, fp );
                gettimeofday( &end_step, NULL );
                timersub( &end_step, &start_step, &diff_step );
                timeradd( &read_time, &diff_step, &read_time );

                processed_edges += read_items;

                gettimeofday( &start_step, NULL );
                for ( size_t i = 0; i < read_items; ++i ) {
                    const uint32_t u = find_component( read_buffer[i].src, components );
                    const uint32_t v = find_component( read_buffer[i].dst, components );

                    if ( u != v ) {
                        // Tenta salvar a aresta no pool da RAM
                        if ( !memory_overflow && survivor_count < pool_size ) {
                            survivor_pool[survivor_count++] = read_buffer[i];
                        } else {
                            memory_overflow = true; // Estourou a RAM, não salvaremos mais nesta passagem
                        }

                        // Computa as melhores arestas
                        if ( preferable_over( &read_buffer[i], &components[u].best_edge ) ) {
                            components[u].best_edge = read_buffer[i];
                        }
                        if ( preferable_over( &read_buffer[i], &components[v].best_edge ) ) {
                            components[v].best_edge = read_buffer[i];
                        }
                    }
                }
                gettimeofday( &end_step, NULL );
                timersub( &end_step, &start_step, &diff_step );
                timeradd( &proc_time, &diff_step, &proc_time );
            }

            // Se coube tudo na RAM, abandonamos o I/O de disco!
            if ( !memory_overflow ) {
                use_disk = false;
                fclose( fp );
                fp = NULL;

                printf( "-> Migrated successfully to In-Memory mode. Array length: %lu\n", survivor_count );
            }

        } else {
            // Rodando 100% na RAM com Compactação In-Place
            gettimeofday( &start_step, NULL );
            uint64_t valid_this_pass = 0;

            for ( size_t i = 0; i < survivor_count; ++i ) {
                const uint32_t u = find_component( survivor_pool[i].src, components );
                const uint32_t v = find_component( survivor_pool[i].dst, components );

                if ( u != v ) {
                    // Mantém a aresta no mesmo vetor (compactação em memória)
                    survivor_pool[valid_this_pass] = survivor_pool[i];

                    if ( preferable_over( &survivor_pool[valid_this_pass], &components[u].best_edge ) ) {
                        components[u].best_edge = survivor_pool[valid_this_pass];
                    }
                    if ( preferable_over( &survivor_pool[valid_this_pass], &components[v].best_edge ) ) {
                        components[v].best_edge = survivor_pool[valid_this_pass];
                    }
                    valid_this_pass++;
                }
            }
            survivor_count = valid_this_pass; // Reduz o loop para a próxima passagem
            gettimeofday( &end_step, NULL );
            timersub( &end_step, &start_step, &diff_step );
            timeradd( &proc_time, &diff_step, &proc_time );
        }

        // 4. Contração (Union) e adição na Árvore Geradora Mínima
        gettimeofday( &start_step, NULL );
        bool edges_added = false;

        for ( size_t i = 0; i < vertex_len; ++i ) {
            if ( components[i]._id == i && components[i].best_edge.src != INF32 ) {
                edge_t best = components[i].best_edge;

                uint32_t root_u = find_component( best.src, components );
                uint32_t root_v = find_component( best.dst, components );

                if ( root_u != root_v ) {
                    components[root_u]._id = root_v;
                    mst[mst_size++] = best;
                    num_components--;
                    edges_added = true;
                }
            }
        }

        if ( !edges_added ) {
            done = true;
        }
        gettimeofday( &end_step, NULL );
        timersub( &end_step, &start_step, &diff_step );
        timeradd( &proc_time, &diff_step, &proc_time );
    }

    if ( fp ) {
        fclose( fp );
    }

    // 5. Finalização e Escrita do Output
    gettimeofday( &start_step, NULL );
    qsort( mst, mst_size, sizeof( edge_t ), compare_edges );
    gettimeofday( &end_step, NULL );
    timersub( &end_step, &start_step, &diff_step );
    timeradd( &proc_time, &diff_step, &proc_time );

    gettimeofday( &start_step, NULL );
    FILE *fp_out_final = fopen( "./output_sequencial", "w" );
    if ( fp_out_final ) {
        double final_weight = 0.0;
        for ( size_t i = 0; i < mst_size; ++i ) {
            fprintf( fp_out_final, "%u %.12f %u\n", mst[i].src, mst[i].w, mst[i].dst );
            final_weight += mst[i].w;
        }
        printf( "FINAL WEIGHT -> %.12f\n", final_weight );
        fclose( fp_out_final );
    }
    gettimeofday( &end_step, NULL );
    timersub( &end_step, &start_step, &diff_step );
    timeradd( &write_time, &diff_step, &write_time );

    gettimeofday( &end_total, NULL );
    timersub( &end_total, &start_total, &total_time );

    printf( "Métricas -\n" );
    printf( "    Leitura: %fs\n", (double)read_time.tv_sec + (double)read_time.tv_usec / 1000000.0 );
    printf( "    Process: %fs\n", (double)proc_time.tv_sec + (double)proc_time.tv_usec / 1000000.0 );
    printf( "    Escrita: %fs\n", (double)write_time.tv_sec + (double)write_time.tv_usec / 1000000.0 );
    printf( "    Total: %fs\n", (double)total_time.tv_sec + (double)total_time.tv_usec / 1000000.0 );

    // 6. Limpeza total
    free( mst );
    free( components );
    free( read_buffer );
    free( survivor_pool );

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
    while ( components[root]._id != root ) {
        root = components[root]._id;
    }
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