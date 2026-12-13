# José Gregório — Universo do Conhecimento

An interactive portfolio for exploring José Gregório's interests in computer science, research and software projects. The knowledge map is rendered with Three.js, React Three Fiber and Drei; the domain descriptions, projects, tools and contact placeholders are centralized in `src/data/portfolio.ts`.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Development

```sh
npm install
npm run dev
```

Vite prints a local URL after the development server starts. Use the domain list to explore with a keyboard or click and drag the knowledge map to orbit it.

## Build and preview

```sh
npm run build
npm run preview
```

The production files are written to `dist/`. The build runs the TypeScript project checks before bundling.

## Portfolio content

Edit `src/data/portfolio.ts` to update knowledge areas, project descriptions, technologies and social links. Set the currently empty GitHub, LinkedIn and email URLs before publishing. Project statuses distinguish academic research, work in development and an idea in planning.

The 3D scene is lazy-loaded, honors reduced-motion preferences and provides a fallback when WebGL is unavailable. The knowledge list remains usable independently of the scene.
