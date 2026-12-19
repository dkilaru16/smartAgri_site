# SmartAgri Website

Marketing and product website for **SmartAgri** (Pomegranate AI). The React + Vite application lives in the [`web/`](./web) directory, with a standalone static version at [`index.html`](./index.html).

## Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm (included with Node.js)

## Getting Started

Run these commands step by step in your terminal:

1. **Clone the repository**

   ```bash
   git clone https://github.com/durveshali49/smartAgri_site.git
   ```

2. **Go into the project directory**

   ```bash
   cd smartAgri_site
   ```

3. **Move into the `web` folder**

   ```bash
   cd web
   ```

4. **Install dependencies**

   ```bash
   npm install
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open http://localhost:5173/ in your browser. Changes hot-reload automatically.

   > From the repository root (`smartAgri_site/`), you can also run:
   > ```bash
   > npm --prefix web run dev
   > ```

### Build & Preview Production

1. **Build for production (with SSR prerendering)**

   ```bash
   npm run build
   ```

2. **Preview the production build locally**

   ```bash
   npm run preview
   ```

## Available Scripts

Run these inside `web/` (or from the root with `npm --prefix web run <script>`):

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server with HMR at `http://localhost:5173/`. |
| `npm run build` | Builds the client bundle (`dist/`), builds the SSR bundle (`dist-ssr/`), and runs `prerender.mjs` to inject SSR HTML into `dist/index.html` (then removes `dist-ssr/`). |
| `npm run preview` | Serves the production build from `web/dist/` locally for testing. |

## Project Structure

```text
smartAgri_site/
├── index.html            # Standalone static HTML version
└── web/                  # Main React + Vite app
    ├── index.html        # App HTML entry point
    ├── package.json      # Dependencies and scripts
    ├── prerender.mjs     # Post-build SSR prerendering script
    ├── vite.config.js    # Vite configuration
    ├── public/           # Static assets
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── entry-server.jsx
        ├── i18n.js
        ├── Screens.jsx
        ├── styles.css
        └── sections/
```
