# Innoz

KBU TechCare is a React and TypeScript demo of the KBU DTI student digital service desk. Vite runs and builds the app, and Tailwind CSS handles styling.

## Run locally

Use Node.js 22.12 or later. From `Inno_implementation`, run the following commands.

```sh
npm ci
npm run dev
```

Open [KBU TechCare](http://127.0.0.1:8443/). The app starts with sample data. Refreshing the page resets changes made during the demo.

To create a production build in `dist/`, run `npm run build`. To serve that build locally, run `npm run preview`.

The React entry point is `src/main.tsx`, and the app is in `src/App.tsx`. Static files are served from `public/`.
