# ExportBridge AI (`react-example`)

B2B seller storefront-to-brief generator and one-click dispatch launchpad that syncs product catalogs from Shopify, Amazon, and Alibaba, generates AI export briefs, and dispatches them to AI networking superconnectors and trade advisors.

## Implemented Features

- **Shopify Central Hub Ingestion**: Live Shopify Storefront GraphQL API catalog fetching, Shopify Product CSV import (client-side parsing), and pre-loaded unified store presets.
- **Synced Catalog Preview**: Filterable, interactive product table with source sync badges (Shopify, Alibaba, Amazon), retail pricing, and editable B2B metafields (MOQ, FOB price range, certifications).
- **AI Export & Buyer Brief Generator**: Gemini API (`gemini-3.5-flash-lite`) brief generation paired with deterministic offline fallback.
- **Deal Room & Quality Gate**: 1-page shareable deal room card with direct Shopify sample links, compliance badges, and dynamic Brief Quality Score (0–100) with quick-fix validation.
- **Superconnector & Trade Advisor Dispatch Launchpad**: Pre-configured cards for Boardy.ai, Series, Gigi, Advisory Navigator, Happenstance, and Freight & Customs Desk with channel-tailored prompts, email/WhatsApp/copy actions, status tracking, and custom advisor addition.
- **Persistent State**: Persisted across sessions via `localStorage`.

## Tech Stack

- **Frontend**: React (`^19.0.1`), Vite (`^8.3.0`, `@vitejs/plugin-react: ^6.1.1`), Tailwind CSS (`^4.3.3`, `@tailwindcss/vite: ^4.3.3`), Lucide React (`^0.546.0`), TypeScript (`^7.0.2`).
- **Backend & Runtime**: Express (`^4.21.2`), Dotenv (`^17.2.3`), `tsx` (`^4.21.0`).
- **AI SDK**: `@google/genai` (`^2.4.0`).

## Architecture & Folder Structure

- **Frontend SPA (`/src`)**: `src/App.tsx` managing the 3-step workflow (Shopify Hub Ingestion → Export Brief Deal Room → Advisor Dispatch Launchpad).
- **Server Entrypoint (`/server.ts`)**: Express server mounting Vite middleware in development and exposing `POST /api/generate-brief`.
- **API Endpoints**: `POST /api/generate-brief` for structured JSON brief generation from catalog data and target export markets.
- **Configuration**: Vite, Tailwind CSS, and `tsconfig.json`.

## AI & Gateway Setup

- **Model**: `gemini-3.5-flash-lite` via `@google/genai` SDK (`ai.interactions.create`).
- **Structured Output**: `response_format` with strict JSON schema definitions.
- **Fallback Behavior**: Deterministic multi-channel synthesis if no API key is set or upstream requests fail.

## Configuration & Required Runtime Environment Variables

- `GEMINI_API_KEY`
- `APP_URL`
- `PORT` (defaults to `3000`)

## Available Scripts (`package.json`)

- `npm run dev` (`tsx server.ts`)
- `npm run start` (`node server.ts`)
- `npm run build` (`vite build`)
- `npm run preview` (`vite preview`)
- `npm run clean` (`rm -rf dist server.js`)
- `npm run lint` (`tsc --noEmit`)
