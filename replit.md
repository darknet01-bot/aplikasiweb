# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite

## Artifacts

- **Cyber Farm** (`artifacts/cyber-farm`) — root web app for local-first farm production tracking. It uses React, localStorage persistence, Recharts visualizations, Indonesian UI copy, WhatsApp report handoff, Android APK packaging with Capacitor, and a dark neon command-console visual style.
- **API Server** (`artifacts/api-server`) — shared Express API service.
- **Canvas** (`artifacts/mockup-sandbox`) — design/mockup sandbox.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/cyber-farm run dev` — run Cyber Farm locally
- `CAPACITOR_BUILD=1 pnpm --filter @workspace/cyber-farm run build && pnpm --filter @workspace/cyber-farm exec cap sync android && cd artifacts/cyber-farm/android && ./gradlew assembleDebug` — rebuild Cyber Farm Android debug APK

## Release Assets

- `releases/cyber-farm-v1.0.0.apk` — initial Android APK.
- `releases/cyber-farm-v1.0.1-whatsapp.apk` — Android APK with WhatsApp report handoff and automatic report opening.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
