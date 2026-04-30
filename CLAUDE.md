# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server with HMR
npm run build     # Type-check (tsc -b) then bundle
npm run lint      # Run ESLint
npm run preview   # Serve the production build locally
```

No test framework is installed yet.

## Architecture

React 19 + TypeScript + Vite 8 SPA. Entry: `index.html` → `src/main.tsx` → `<App>`.

**React Compiler is enabled** via `@rolldown/plugin-babel` with `reactCompilerPreset()`. Do not add manual `useMemo`/`useCallback` — the compiler handles memoization automatically.

**`erasableSyntaxOnly: true`** is set in `tsconfig.app.json` — `const enum`, runtime namespaces, and other TypeScript constructs that require emit-time transformation are disallowed.

The global CSS custom properties (light/dark theme tokens) live in `src/index.css`. SVG icons are in `public/icons.svg` as a sprite.
