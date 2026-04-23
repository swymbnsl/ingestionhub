# IngestionHub — Project Description
> "Zapier for Metadata Pipelines" — A no-code visual connector builder and marketplace for OpenMetadata ingestion pipelines.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Solution](#3-solution)
4. [Core Features](#4-core-features)
5. [Tech Stack](#5-tech-stack)
6. [System Architecture](#6-system-architecture)
7. [Complete File Structure](#7-complete-file-structure)
8. [Database Schema](#8-database-schema)
9. [API Design](#9-api-design)
10. [Frontend Pages & Components](#10-frontend-pages--components)
11. [Backend Services](#11-backend-services)
12. [OpenMetadata Integration](#12-openmetadata-integration)
13. [Connector Runtime Engine](#13-connector-runtime-engine)
14. [Marketplace System](#14-marketplace-system)
15. [Authentication & Authorization](#15-authentication--authorization)
16. [Environment Variables](#16-environment-variables)
17. [Docker & Deployment](#17-docker--deployment)
18. [Data Flow Diagrams](#18-data-flow-diagrams)
19. [Implementation Phases](#19-implementation-phases)
20. [UI/UX Specifications](#20-uiux-specifications)

---

## 1. Project Overview

**Product Name:** IngestionHub
**Tagline:** Connect anything to OpenMetadata. No code required.
**Track:** T-04 Connectors & Ingestion (also touches T-02 AI Agents)
**Target Users:** Data engineers, data platform teams, analytics engineers

IngestionHub is a web application that lets users visually build, configure, schedule, and deploy OpenMetadata ingestion pipelines for any data source — REST APIs, databases, file systems, SaaS tools — without writing Python. It also includes a marketplace where teams can publish and monetize custom connectors.

---

## 2. Problem Statement

OpenMetadata supports 80+ native connectors, but:

- Setting up ingestion requires writing YAML config files, running CLI commands, and understanding OpenMetadata's Python SDK internals
- Teams with non-standard internal tools (proprietary databases, internal REST APIs, legacy systems) must write custom Python connectors from scratch — a multi-day engineering task
- There is no visual way to map fields from a source to OpenMetadata's metadata schema
- Ingestion pipelines are hard to debug — logs are buried in Airflow or the OpenMetadata backend
- There is no community marketplace to share or reuse connectors across organizations

**The result:** Metadata ingestion is a bottleneck. Only data engineers with deep platform knowledge can set it up. Non-standard sources are often left out of the catalog entirely.

---

## 3. Solution

IngestionHub provides:

1. **Visual Pipeline Builder** — A drag-and-drop canvas where users connect a source node to OpenMetadata node, configure field mappings with a GUI, and deploy with one click
2. **Source Templates** — Pre-built templates for REST APIs, PostgreSQL, MySQL, MongoDB, Google Sheets, S3, Notion, Airtable, and more that generate valid OpenMetadata ingestion config automatically
3. **No-Code Field Mapper** — A side-by-side UI that shows source schema on the left and OpenMetadata's metadata schema on the right, allowing drag-to-map field assignments
4. **Connector Marketplace** — A public/private registry where users can publish connectors as reusable packages, and other users can install them with one click
5. **Pipeline Monitor** — Real-time dashboard showing ingestion run status, row counts, errors, and duration — surfaced per pipeline with drill-down logs
6. **AI Connector Assistant** — Given a REST API URL or OpenAPI spec, an AI agent auto-generates a connector config using OpenMetadata's MCP server

---

## 4. Core Features

### 4.1 Visual Pipeline Builder
- React Flow-based canvas
- Source nodes: REST API, PostgreSQL, MySQL, MongoDB, S3, Google Sheets, Airtable, Notion, CSV/JSON file upload, Custom HTTP
- Destination node: always OpenMetadata (via its API)
- Intermediate transform nodes: field renamer, field filter, static value injector, JSON path extractor
- Each node has a right-panel configuration drawer
- Pipelines saved as JSON config in the database
- "Test Connection" button on each source node that validates credentials live

### 4.2 No-Code Field Mapper
- Left panel: live schema preview from source (fetched dynamically)
- Right panel: OpenMetadata entity schema (Table, Dashboard, Pipeline, Topic, ML Model, etc.)
- Drag a source field to an OM field to create a mapping
- Support for: direct mapping, static values, computed expressions (`${source.name}_v2`), JSON path extraction (`$.data.items[0].name`)
- Validation: required fields highlighted in red, type mismatch warnings

### 4.3 Connector Marketplace
- Browse connectors by category (Database, API, SaaS, File, Custom)
- Each connector has: name, author, version, description, install count, star rating, README tab, Config schema tab
- Install a connector → it appears in your source node palette
- Publish a connector: fill metadata form, upload connector bundle (ZIP with Python code + config schema JSON), goes through automated validation pipeline
- Public (free) and Private (workspace-only) connectors

### 4.4 Pipeline Monitor Dashboard
- Table of all pipelines with: name, source type, last run time, last run status (success/failure/running), rows ingested
- Click a pipeline → detail view with:
  - Run history chart (last 30 days, bar chart of ingestion counts)
  - Last 10 run logs (expandable, with log level filtering)
  - Data quality metrics pulled from OpenMetadata API
  - Alert configuration (email/Slack on failure)

### 4.5 Schedule Manager
- Cron expression builder with human-readable preview ("Every day at 6 AM IST")
- One-time run option
- Manual trigger button
- Timezone selector

### 4.6 AI Connector Assistant (Bonus Feature)
- User pastes an OpenAPI/Swagger URL or raw JSON spec
- AI (Claude via Anthropic API) analyzes the spec and generates:
  - Source node config (base URL, auth type, pagination strategy, rate limits)
  - Field mapping suggestions (auto-maps obvious fields like `name` → `displayName`, `description` → `description`)
  - Sample test request
- User reviews and edits, then deploys

---

## 5. Tech Stack

### Frontend
| Layer | Technology | Reason |
|---|---|---|
| Framework | Next.js 15 (App Router) | SSR, API routes, file-based routing |
| Language | TypeScript | Type safety across frontend/backend |
| Styling | Tailwind CSS + shadcn/ui | Fast, consistent UI components |
| Canvas / Flow | React Flow (`@xyflow/react`) | Production-grade node-edge canvas |
| State Management | Zustand | Lightweight, no boilerplate |
| Data Fetching | TanStack Query (React Query) | Caching, background refresh, mutation states |
| Forms | React Hook Form + Zod | Schema-validated forms |
| Charts | Recharts | Run history, ingestion stats |
| Code Editor | Monaco Editor (`@monaco-editor/react`) | YAML/JSON config editor fallback |
| Drag & Drop (mapper) | `@dnd-kit/core` | Accessible drag-and-drop for field mapper |
| Notifications | Sonner | Toast notifications |
| Icons | Lucide React | Consistent icon set |
| Date/Time | date-fns | Scheduling, timestamps |
| Animations | Framer Motion | Page transitions, drawer animations |

### Backend
| Layer | Technology | Reason |
|---|---|---|
| Runtime | Node.js 20 (via Next.js API Routes) | Unified codebase |
| ORM | Prisma | Type-safe DB access, migrations |
| Database | PostgreSQL (via Supabase) | Relational data, JSONB for flexible configs |
| Job Queue | BullMQ + Redis | Pipeline run scheduling and execution |
| Connector Runtime | Python 3.11 subprocess / Docker containers | Run OpenMetadata ingestion scripts |
| Auth | NextAuth.js v5 | OAuth + credentials auth |
| File Storage | Supabase Storage | Connector ZIP uploads |
| Email | Resend | Pipeline failure alerts |
| AI | Anthropic Claude API (claude-sonnet-4-20250514) | AI Connector Assistant |
| Validation | Zod | Runtime schema validation |
| Logging | Pino | Structured JSON logs |

### Infrastructure
| Layer | Technology |
|---|---|
| Hosting | Vercel (frontend + API routes) |
| Database | Supabase (Postgres + Storage) |
| Redis | Upstash Redis (BullMQ queues) |
| Container Runtime | Docker (for isolated connector execution) |
| CI/CD | GitHub Actions |
| Monitoring | Vercel Analytics + Sentry |

---

## 6. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │Pipeline      │  │Field Mapper  │  │Marketplace Browser   │   │
│  │Builder       │  │              │  │                      │   │
│  │(React Flow)  │  │(@dnd-kit)    │  │(Next.js pages)       │   │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬───────────┘   │
│         │                 │                       │               │
└─────────┼─────────────────┼───────────────────────┼───────────────┘
          │                 │                       │
          ▼                 ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS API ROUTES (/api/*)                   │
│                                                                   │
│  /pipelines   /connectors   /marketplace   /runs   /ai-assist   │
└──────────────────────────┬──────────────────────────────────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
    ┌─────────────┐ ┌──────────────┐ ┌──────────────────┐
    │  PostgreSQL  │ │  BullMQ +    │ │  Anthropic API   │
    │  (Supabase)  │ │  Redis Queue │ │  (AI Assistant)  │
    └─────────────┘ └──────┬───────┘ └──────────────────┘
                            │
                            ▼
              ┌─────────────────────────┐
              │   CONNECTOR RUNTIME     │
              │                         │
              │  ┌───────────────────┐  │
              │  │ Python subprocess │  │
              │  │ or Docker exec    │  │
              │  │                   │  │
              │  │ metadata-ingestion │  │
              │  │ (OpenMetadata SDK) │  │
              │  └─────────┬─────────┘  │
              └────────────┼────────────┘
                            │
                            ▼
              ┌─────────────────────────┐
              │   OPENMETADATA SERVER   │
              │                         │
              │  REST API  /  MCP API   │
              └─────────────────────────┘
```

---

## 7. Complete File Structure

```
ingestionhub/
│
├── README.md
├── project_description.md
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── .env.local
├── .env.example
├── .gitignore
├── docker-compose.yml                    # Local dev: Postgres, Redis, OpenMetadata
├── Dockerfile                            # Production app container
│
├── prisma/
│   ├── schema.prisma                     # Full DB schema
│   └── migrations/                       # Auto-generated migrations
│       └── 000_init/
│           └── migration.sql
│
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── connector-icons/                  # SVG icons for each connector type
│       ├── postgres.svg
│       ├── mysql.svg
│       ├── mongodb.svg
│       ├── rest-api.svg
│       ├── s3.svg
│       ├── google-sheets.svg
│       ├── airtable.svg
│       ├── notion.svg
│       └── openmetadata.svg
│
├── src/
│   │
│   ├── app/                              # Next.js App Router
│   │   ├── layout.tsx                    # Root layout (fonts, providers)
│   │   ├── page.tsx                      # Landing page / redirect to dashboard
│   │   ├── globals.css
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx              # Login page
│   │   │   └── layout.tsx                # Auth layout (centered card)
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                # Sidebar + topbar layout
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx              # Overview stats, recent runs
│   │   │   │
│   │   │   ├── pipelines/
│   │   │   │   ├── page.tsx              # List all pipelines
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx          # Choose source type → go to builder
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx          # Pipeline detail (runs, logs, config)
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx      # Open pipeline in builder
│   │   │   │
│   │   │   ├── builder/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx          # Visual pipeline builder canvas
│   │   │   │
│   │   │   ├── marketplace/
│   │   │   │   ├── page.tsx              # Browse marketplace
│   │   │   │   ├── publish/
│   │   │   │   │   └── page.tsx          # Publish a new connector
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx          # Connector detail page
│   │   │   │
│   │   │   ├── monitor/
│   │   │   │   └── page.tsx              # Global run monitor
│   │   │   │
│   │   │   └── settings/
│   │   │       ├── page.tsx              # Workspace settings
│   │   │       ├── openmetadata/
│   │   │       │   └── page.tsx          # OM server connection config
│   │   │       └── alerts/
│   │   │           └── page.tsx          # Slack/email alert config
│   │   │
│   │   └── api/                          # Next.js API Routes
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts          # NextAuth handler
│   │       │
│   │       ├── pipelines/
│   │       │   ├── route.ts              # GET /api/pipelines, POST /api/pipelines
│   │       │   └── [id]/
│   │       │       ├── route.ts          # GET, PATCH, DELETE /api/pipelines/:id
│   │       │       ├── run/
│   │       │       │   └── route.ts      # POST /api/pipelines/:id/run (trigger)
│   │       │       ├── runs/
│   │       │       │   └── route.ts      # GET /api/pipelines/:id/runs (history)
│   │       │       └── test-connection/
│   │       │           └── route.ts      # POST /api/pipelines/:id/test-connection
│   │       │
│   │       ├── connectors/
│   │       │   ├── route.ts              # GET /api/connectors (list installed)
│   │       │   └── [id]/
│   │       │       └── schema/
│   │       │           └── route.ts      # GET /api/connectors/:id/schema (config schema)
│   │       │
│   │       ├── marketplace/
│   │       │   ├── route.ts              # GET /api/marketplace (browse)
│   │       │   ├── publish/
│   │       │   │   └── route.ts          # POST /api/marketplace/publish
│   │       │   └── [slug]/
│   │       │       ├── route.ts          # GET /api/marketplace/:slug
│   │       │       └── install/
│   │       │           └── route.ts      # POST /api/marketplace/:slug/install
│   │       │
│   │       ├── runs/
│   │       │   └── [runId]/
│   │       │       ├── route.ts          # GET /api/runs/:runId (run detail + status)
│   │       │       └── logs/
│   │       │           └── route.ts      # GET /api/runs/:runId/logs (streaming logs)
│   │       │
│   │       ├── source-schema/
│   │       │   └── route.ts              # POST /api/source-schema (fetch live schema from source)
│   │       │
│   │       ├── ai-assist/
│   │       │   └── route.ts              # POST /api/ai-assist (generate connector config from spec)
│   │       │
│   │       └── workspace/
│   │           └── openmetadata/
│   │               ├── route.ts          # GET/PUT OM server config
│   │               └── test/
│   │                   └── route.ts      # POST test OM connection
│   │
│   ├── components/
│   │   │
│   │   ├── ui/                           # shadcn/ui base components (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── drawer.tsx
│   │   │   ├── form.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── badge.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx               # Left nav sidebar
│   │   │   ├── Topbar.tsx                # Top bar with workspace switcher
│   │   │   └── Providers.tsx             # QueryClient, SessionProvider, Toaster
│   │   │
│   │   ├── builder/                      # Pipeline builder canvas components
│   │   │   ├── PipelineCanvas.tsx        # Main React Flow canvas wrapper
│   │   │   ├── BuilderToolbar.tsx        # Save, deploy, run buttons
│   │   │   ├── NodePalette.tsx           # Left drawer: draggable source/transform nodes
│   │   │   ├── ConfigDrawer.tsx          # Right panel: node configuration form
│   │   │   │
│   │   │   ├── nodes/                    # React Flow custom node components
│   │   │   │   ├── SourceNode.tsx        # Source connector node
│   │   │   │   ├── TransformNode.tsx     # Transform step node
│   │   │   │   ├── DestinationNode.tsx   # OpenMetadata destination node
│   │   │   │   └── NodeWrapper.tsx       # Shared node shell (handles, status badge)
│   │   │   │
│   │   │   └── config-forms/             # Per-source configuration forms
│   │   │       ├── RestApiConfigForm.tsx
│   │   │       ├── PostgresConfigForm.tsx
│   │   │       ├── MySQLConfigForm.tsx
│   │   │       ├── MongoDBConfigForm.tsx
│   │   │       ├── S3ConfigForm.tsx
│   │   │       ├── GoogleSheetsConfigForm.tsx
│   │   │       ├── AirtableConfigForm.tsx
│   │   │       ├── NotionConfigForm.tsx
│   │   │       └── OpenMetadataConfigForm.tsx
│   │   │
│   │   ├── field-mapper/                 # No-code field mapping components
│   │   │   ├── FieldMapper.tsx           # Main mapper layout (source | arrows | dest)
│   │   │   ├── SourceSchemaPanel.tsx     # Left: source fields tree
│   │   │   ├── DestinationSchemaPanel.tsx# Right: OM entity schema
│   │   │   ├── MappingArrows.tsx         # SVG arrows between mapped fields
│   │   │   ├── FieldItem.tsx             # Individual draggable field row
│   │   │   └── ExpressionEditor.tsx     # Computed field expression input
│   │   │
│   │   ├── monitor/
│   │   │   ├── RunsTable.tsx             # Table of pipeline runs
│   │   │   ├── RunStatusBadge.tsx        # Color-coded status pill
│   │   │   ├── RunDetailPanel.tsx        # Side panel with run detail + logs
│   │   │   ├── RunLogsViewer.tsx         # Scrollable log viewer with level filters
│   │   │   └── IngestionChart.tsx        # Recharts bar chart for run history
│   │   │
│   │   ├── marketplace/
│   │   │   ├── ConnectorCard.tsx         # Marketplace grid card
│   │   │   ├── ConnectorFilters.tsx      # Category / sort filters
│   │   │   ├── ConnectorDetail.tsx       # Full detail view (README, schema, reviews)
│   │   │   └── PublishForm.tsx           # Multi-step publish wizard
│   │   │
│   │   └── shared/
│   │       ├── CronBuilder.tsx           # Visual cron expression builder
│   │       ├── ConnectionTester.tsx      # Test connection button + result display
│   │       ├── SecretInput.tsx           # Password input with reveal toggle
│   │       ├── JsonEditor.tsx            # Monaco editor for JSON config
│   │       ├── EmptyState.tsx            # Reusable empty state with CTA
│   │       ├── LoadingSpinner.tsx
│   │       └── ConfirmDialog.tsx
│   │
│   ├── lib/
│   │   ├── prisma.ts                     # Prisma client singleton
│   │   ├── auth.ts                       # NextAuth config
│   │   ├── redis.ts                      # Upstash Redis client
│   │   ├── queue.ts                      # BullMQ queue setup
│   │   ├── anthropic.ts                  # Anthropic SDK client
│   │   ├── openmetadata.ts               # OM REST API client wrapper
│   │   ├── encryption.ts                 # AES-256 encryption for stored secrets
│   │   ├── validations.ts                # Shared Zod schemas
│   │   └── utils.ts                      # cn(), formatDate(), etc.
│   │
│   ├── hooks/
│   │   ├── usePipeline.ts                # Fetch/mutate single pipeline
│   │   ├── usePipelines.ts               # List pipelines
│   │   ├── useRunPipeline.ts             # Trigger + poll run status
│   │   ├── useSourceSchema.ts            # Fetch live source schema
│   │   ├── useMarketplace.ts             # Browse marketplace connectors
│   │   ├── useOMConnection.ts            # Test OM server connection
│   │   └── useAIAssist.ts               # Stream AI connector generation
│   │
│   ├── store/
│   │   ├── builderStore.ts               # Zustand: React Flow nodes/edges state
│   │   ├── mappingStore.ts               # Zustand: field mapping state
│   │   └── workspaceStore.ts             # Zustand: current workspace config
│   │
│   ├── types/
│   │   ├── pipeline.ts                   # Pipeline, PipelineRun, PipelineStatus types
│   │   ├── connector.ts                  # Connector, ConnectorConfig, SourceSchema types
│   │   ├── openmetadata.ts               # OM entity types (Table, Dashboard, etc.)
│   │   ├── marketplace.ts                # MarketplaceConnector, Review types
│   │   └── builder.ts                    # ReactFlow node data types
│   │
│   └── workers/
│       ├── pipelineRunner.ts             # BullMQ worker: picks up run jobs
│       ├── connectorValidator.ts         # BullMQ worker: validates marketplace uploads
│       └── schedulerWorker.ts            # BullMQ worker: triggers scheduled pipelines
│
├── connectors/                           # Built-in connector definitions
│   ├── README.md                         # How to write a connector
│   ├── base/
│   │   ├── connector.interface.ts        # TypeScript interface all connectors implement
│   │   └── om-schema.json               # OpenMetadata entity schema definitions
│   │
│   ├── rest-api/
│   │   ├── index.ts                      # REST API connector logic
│   │   ├── config.schema.json            # JSON schema for config form
│   │   └── template.yaml                 # Generated OM ingestion YAML template
│   │
│   ├── postgres/
│   │   ├── index.ts
│   │   ├── config.schema.json
│   │   └── template.yaml
│   │
│   ├── mysql/
│   │   ├── index.ts
│   │   ├── config.schema.json
│   │   └── template.yaml
│   │
│   ├── mongodb/
│   │   ├── index.ts
│   │   ├── config.schema.json
│   │   └── template.yaml
│   │
│   ├── s3/
│   │   ├── index.ts
│   │   ├── config.schema.json
│   │   └── template.yaml
│   │
│   ├── google-sheets/
│   │   ├── index.ts
│   │   ├── config.schema.json
│   │   └── template.yaml
│   │
│   ├── airtable/
│   │   ├── index.ts
│   │   ├── config.schema.json
│   │   └── template.yaml
│   │
│   └── notion/
│       ├── index.ts
│       ├── config.schema.json
│       └── template.yaml
│
├── python/                               # Python ingestion runtime
│   ├── requirements.txt                  # openmetadata-ingestion, pyyaml
│   ├── runner.py                         # Main entry: reads YAML config, runs ingestion
│   ├── custom_connector_base.py          # Base class for marketplace custom connectors
│   └── validators/
│       └── validate_connector.py         # Validates a connector ZIP before publishing
│
├── scripts/
│   ├── seed.ts                           # Seed DB with sample connectors + pipelines
│   └── generate-om-schema.ts            # Fetch OM entity schemas from live OM instance
│
└── .github/
    └── workflows/
        ├── ci.yml                        # Run tests + lint on PR
        └── deploy.yml                    # Deploy to Vercel on main push
```

---

## 8. Database Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── Auth ─────────────────────────────────────────────────────────

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  createdAt     DateTime  @default(now())
  workspaces    WorkspaceMember[]
  sessions      Session[]
  accounts      Account[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// ─── Workspace ────────────────────────────────────────────────────

model Workspace {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  createdAt   DateTime @default(now())
  members     WorkspaceMember[]
  pipelines   Pipeline[]
  omConfig    OpenMetadataConfig?
  alertConfig AlertConfig?
}

model WorkspaceMember {
  id          String    @id @default(cuid())
  workspaceId String
  userId      String
  role        String    @default("member") // owner | admin | member
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([workspaceId, userId])
}

model OpenMetadataConfig {
  id             String    @id @default(cuid())
  workspaceId    String    @unique
  serverUrl      String                         // e.g. http://localhost:8585
  authType       String                         // PAT | OAuth
  tokenEncrypted String?   @db.Text             // AES-256 encrypted PAT
  isVerified     Boolean   @default(false)
  lastTestedAt   DateTime?
  workspace      Workspace @relation(fields: [workspaceId], references: [id])
}

model AlertConfig {
  id             String    @id @default(cuid())
  workspaceId    String    @unique
  slackWebhook   String?
  emailAddresses String[]
  onFailure      Boolean   @default(true)
  onSuccess      Boolean   @default(false)
  workspace      Workspace @relation(fields: [workspaceId], references: [id])
}

// ─── Pipelines ────────────────────────────────────────────────────

model Pipeline {
  id               String         @id @default(cuid())
  workspaceId      String
  name             String
  description      String?
  status           String         @default("draft") // draft | active | paused | error
  sourceType       String                            // postgres | rest-api | mongodb | etc.
  sourceConfig     Json                              // Encrypted credentials + connection config
  fieldMappings    Json                              // Array of {sourceField, destField, expression}
  omEntityType     String                            // Table | Dashboard | Pipeline | Topic | MlModel
  transformSteps   Json           @default("[]")    // Array of transform node configs
  scheduleConfig   Json?                             // {cron: "0 6 * * *", timezone: "Asia/Kolkata"}
  flowJson         Json?                             // React Flow nodes/edges serialized
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt
  lastRunAt        DateTime?
  lastRunStatus    String?
  workspace        Workspace      @relation(fields: [workspaceId], references: [id])
  runs             PipelineRun[]
}

model PipelineRun {
  id               String    @id @default(cuid())
  pipelineId       String
  status           String    // queued | running | success | failed | cancelled
  triggeredBy      String    // schedule | manual | api
  startedAt        DateTime  @default(now())
  finishedAt       DateTime?
  durationMs       Int?
  rowsIngested     Int?
  errorMessage     String?   @db.Text
  logPath          String?                           // Path to full log file in storage
  pipeline         Pipeline  @relation(fields: [pipelineId], references: [id], onDelete: Cascade)
}

// ─── Marketplace ──────────────────────────────────────────────────

model MarketplaceConnector {
  id               String    @id @default(cuid())
  slug             String    @unique
  name             String
  description      String    @db.Text
  longDescription  String?   @db.Text              // Full README markdown
  authorId         String
  authorName       String
  category         String    // database | api | saas | file | custom
  version          String    @default("1.0.0")
  configSchema     Json                             // JSON Schema for the config form
  bundleUrl        String?                          // URL to connector ZIP in Supabase Storage
  pythonEntrypoint String?                          // e.g. my_connector.connector.MyConnector
  isPublic         Boolean   @default(true)
  isVerified       Boolean   @default(false)       // Passed automated validation
  installCount     Int       @default(0)
  starCount        Int       @default(0)
  iconUrl          String?
  tags             String[]
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
  reviews          ConnectorReview[]
  installs         ConnectorInstall[]
}

model ConnectorReview {
  id          String               @id @default(cuid())
  connectorId String
  userId      String
  rating      Int                  // 1-5
  comment     String?
  createdAt   DateTime             @default(now())
  connector   MarketplaceConnector @relation(fields: [connectorId], references: [id])
}

model ConnectorInstall {
  id           String               @id @default(cuid())
  connectorId  String
  workspaceId  String
  installedAt  DateTime             @default(now())
  connector    MarketplaceConnector @relation(fields: [connectorId], references: [id])
}
```

---

## 9. API Design

### Pipelines

```
GET    /api/pipelines                     List all pipelines for workspace
POST   /api/pipelines                     Create a new pipeline
GET    /api/pipelines/:id                 Get pipeline detail
PATCH  /api/pipelines/:id                 Update pipeline config
DELETE /api/pipelines/:id                 Delete pipeline

POST   /api/pipelines/:id/run             Trigger a manual run
GET    /api/pipelines/:id/runs            Get run history (paginated)
POST   /api/pipelines/:id/test-connection Test source connection credentials
```

### Runs

```
GET    /api/runs/:runId                   Get run status + summary
GET    /api/runs/:runId/logs              Stream run logs (SSE or polling)
DELETE /api/runs/:runId                   Cancel a queued/running run
```

### Source Schema

```
POST   /api/source-schema                 Given source config, return live schema
Body: { sourceType: string, config: object }
Response: { fields: [{ name, type, nullable, sampleValues }] }
```

### Marketplace

```
GET    /api/marketplace                   Browse connectors (filter, search, paginate)
GET    /api/marketplace/:slug             Get connector detail
POST   /api/marketplace/publish           Submit a new connector (multipart: metadata + ZIP)
POST   /api/marketplace/:slug/install     Install connector into workspace
POST   /api/marketplace/:slug/star        Star/unstar connector
POST   /api/marketplace/:slug/review      Submit a review
```

### AI Assistant

```
POST   /api/ai-assist
Body: {
  type: "openapi_url" | "openapi_json" | "description",
  input: string,
  targetEntityType: "Table" | "Dashboard" | "Pipeline" | "Topic"
}
Response: {
  sourceConfig: object,
  fieldMappings: [{sourceField, destField, confidence}],
  explanation: string
}
```

### Workspace Settings

```
GET    /api/workspace/openmetadata        Get OM server config
PUT    /api/workspace/openmetadata        Save OM server config
POST   /api/workspace/openmetadata/test   Test OM connection
GET    /api/workspace/alerts              Get alert config
PUT    /api/workspace/alerts              Save alert config
```

---

## 10. Frontend Pages & Components

### `/dashboard`
- **Stats cards:** Total pipelines, runs today, success rate (last 7 days), rows ingested today
- **Recent runs table:** Last 10 runs across all pipelines with status badges
- **Quick actions:** New Pipeline button, View Monitor button

### `/pipelines`
- **Pipeline list:** Grid of pipeline cards showing name, source type icon, status badge, last run time, next scheduled run
- **Actions per card:** Edit, Run Now, Pause/Resume, Delete
- **Empty state:** CTA to create first pipeline

### `/pipelines/new`
- **Source picker:** Grid of source type cards (Postgres, MySQL, MongoDB, REST API, S3, Google Sheets, Airtable, Notion, Marketplace...)
- Selecting a source creates a new pipeline draft and redirects to `/builder/:id`

### `/builder/:id`
- **Left panel (NodePalette):** Draggable node tiles grouped by category (Sources, Transforms, Destination)
- **Center canvas (React Flow):** Drop zone for nodes and edges; nodes snap to grid
- **Right panel (ConfigDrawer):** Context-sensitive form for the selected node; includes Test Connection button
- **Top bar (BuilderToolbar):** Pipeline name (editable inline), Save Draft, Deploy & Activate, Run Now
- **Bottom bar:** Zoom controls, fit-to-view, undo/redo

### `/builder/:id` — Field Mapper tab (within ConfigDrawer for destination node)
- Two-column layout
- Left: source fields from live schema fetch (tree view with type badges)
- Right: OpenMetadata entity fields for chosen entity type (required fields marked with `*`)
- Drag from left field → right field to create mapping
- Each mapping row shows: source field → [transform expression input] → dest field + delete button
- "Auto-map" button: uses name similarity to auto-suggest mappings
- Validation panel at bottom: lists unmapped required fields

### `/pipelines/:id`
- **Header:** Pipeline name, status badge, source type icon, Edit / Run Now / Delete buttons
- **Tabs:**
  - **Runs:** Table of all runs (status, triggered by, duration, rows ingested, started at) + bar chart of last 30 days
  - **Configuration:** Read-only view of source config + field mappings
  - **Schedule:** Current schedule with edit option
  - **Logs:** Logs of the most recent run with level filter (ERROR, WARN, INFO, DEBUG)

### `/marketplace`
- **Header:** Search input, category filter tabs (All / Database / API / SaaS / File / Custom), sort (Popular / Newest / Top Rated)
- **Grid:** ConnectorCard components (icon, name, author, description excerpt, install count, star rating, Install button)
- **Installed section at top:** Shows connectors already installed in workspace

### `/marketplace/:slug`
- **Header:** Connector icon, name, author, version, verified badge, install/installed button, star button
- **Tabs:**
  - **README:** Rendered markdown documentation
  - **Config Schema:** Visual display of configuration fields (auto-rendered from JSON schema)
  - **Reviews:** Star rating breakdown + comment list + submit review form
- **Sidebar:** Version, category, tags, install count, last updated, GitHub link (if provided)

### `/monitor`
- **Filter bar:** Pipeline selector, status filter, date range picker
- **Runs table:** Full run history across all pipelines, sortable, with row-level drill-down
- **RunDetailPanel (right side panel on row click):** Status, duration, rows ingested, error message, full scrollable log viewer with copy button

### `/settings/openmetadata`
- **Form fields:** Server URL, Auth Type (PAT/OAuth), Token input (masked)
- **Test Connection button:** Shows spinner → green checkmark with server version on success, red error on failure
- Save config (encrypted token stored in DB)

---

## 11. Backend Services

### `src/lib/openmetadata.ts` — OpenMetadata API Client

```typescript
// Wrapper around OpenMetadata REST API
// All methods use the workspace's stored OM server URL + decrypted token

export class OpenMetadataClient {
  constructor(private config: OpenMetadataConfig) {}

  async testConnection(): Promise<{ version: string; healthy: boolean }>
  async getEntityTypes(): Promise<string[]>
  async getEntitySchema(entityType: string): Promise<OMEntitySchema>
  async createOrUpdateTable(data: TableEntity): Promise<void>
  async createOrUpdatePipeline(data: PipelineEntity): Promise<void>
  async createOrUpdateDashboard(data: DashboardEntity): Promise<void>
  async searchEntities(query: string, entityType?: string): Promise<SearchResult[]>
  async getLineage(entityId: string, depth: number): Promise<LineageData>
}
```

### `src/workers/pipelineRunner.ts` — BullMQ Worker

Processes `pipeline-run` jobs from the queue:

1. Fetch pipeline config from DB (decrypt credentials)
2. Generate OpenMetadata ingestion YAML from pipeline config + field mappings
3. Spawn Python subprocess: `python python/runner.py --config /tmp/config-{runId}.yaml`
4. Stream stdout/stderr to a log buffer → save to Supabase Storage
5. Parse final output for row counts and status
6. Update PipelineRun record in DB (status, duration, rowsIngested, errorMessage)
7. Send Slack/email alert if configured and run failed

### `python/runner.py` — Python Ingestion Runner

```python
# Reads a YAML config generated by the Node.js backend
# Runs OpenMetadata's metadata-ingestion workflow
# Writes structured JSON logs to stdout for the Node.js worker to parse

from metadata.ingestion.api.workflow import Workflow
import yaml, sys, json

def run(config_path: str):
    with open(config_path) as f:
        config = yaml.safe_load(f)
    workflow = Workflow.create(config)
    workflow.execute()
    workflow.print_status()
    result = {
        "status": "success" if workflow.result.failures == 0 else "partial_failure",
        "records_processed": workflow.result.records,
        "failures": workflow.result.failures
    }
    print(json.dumps({"type": "RESULT", "data": result}))

if __name__ == "__main__":
    run(sys.argv[1])
```

### `src/lib/encryption.ts` — Secret Encryption

All source credentials and OM tokens stored encrypted in DB using AES-256-GCM with a server-side `ENCRYPTION_KEY` env var. Never stored in plaintext.

```typescript
export function encrypt(plaintext: string): string   // returns "iv:ciphertext" hex string
export function decrypt(ciphertext: string): string   // reverses the above
```

---

## 12. OpenMetadata Integration

### YAML Config Generation

Each pipeline generates a standard OpenMetadata ingestion YAML. Example for a REST API → Table ingestion:

```yaml
source:
  type: custom-rest
  serviceName: "my-api-service"
  serviceConnection:
    config:
      type: CustomRest
      baseUrl: "https://api.example.com"
      authType: "Bearer"
      token: "<decrypted-from-db>"
  sourceConfig:
    config:
      type: TableMetadata
      
processor:
  type: "orm-profiler"

sink:
  type: metadata-rest
  config:
    api_endpoint: "http://localhost:8585/api"
    auth_provider: openmetadata
    security_config:
      jwtToken: "<workspace-om-token>"

workflowConfig:
  loggerLevel: INFO
  openMetadataServerConfig:
    hostPort: "http://localhost:8585/api"
    authProvider: openmetadata
    securityConfig:
      jwtToken: "<workspace-om-token>"
```

### Field Mapping Translation

Field mappings defined in the UI are translated to Python `sourceConfig` overrides or custom connector field assignment code before ingestion runs.

### Entity Types Supported

| OM Entity Type | Source Example |
|---|---|
| `Table` | Postgres table, REST API resource, Google Sheet |
| `Dashboard` | Airtable base, Notion database view |
| `Pipeline` | Internal ETL scripts, Airflow DAG metadata |
| `Topic` | Kafka topics via REST proxy, EventBridge schemas |
| `MlModel` | MLflow model registry (via REST API) |
| `Container` | S3 bucket/prefix metadata |

---

## 13. Connector Runtime Engine

### How Built-in Connectors Work

Each built-in connector in `connectors/` has a `config.schema.json` that drives the auto-generated UI form, and a `template.yaml` that is Mustache-rendered with the user's filled config to produce the final ingestion YAML.

### How Marketplace Custom Connectors Work

1. Publisher uploads a ZIP containing:
   - `connector.py` — Python class extending `custom_connector_base.py`
   - `config.schema.json` — JSON Schema (auto-rendered as config form in UI)
   - `README.md` — Documentation
   - `metadata.json` — `{name, version, category, pythonEntrypoint}`

2. IngestionHub validates the ZIP via `python/validators/validate_connector.py`:
   - Imports the class and checks it extends the base
   - Runs a dry-run with empty/mock config
   - Checks for prohibited imports (no `os.system`, no network outside declared URLs)

3. On install: ZIP downloaded from Supabase Storage, extracted into a workspace-local connector directory
4. On run: `runner.py` is given the connector's class path as the source type

---

## 14. Marketplace System

### Connector Package Structure (ZIP)

```
my-connector-v1.0.0.zip
├── metadata.json          # {name, version, category, pythonEntrypoint, tags}
├── config.schema.json     # JSON Schema for the UI config form
├── README.md              # Full documentation (rendered as markdown in UI)
├── connector.py           # Python connector class
└── requirements.txt       # Additional pip dependencies (optional)
```

### Validation Pipeline

On publish:
1. ZIP structure check (required files present)
2. `metadata.json` schema validation
3. `config.schema.json` is valid JSON Schema Draft-07
4. Python syntax check (`py_compile`)
5. Safety scan (AST analysis for prohibited calls)
6. Automated test run with mock data
7. If all pass → `isVerified = true`, connector goes live

### Versioning

Connectors are versioned (semver). Installing a connector pins the workspace to a specific version. Upgrade available notifications shown in the palette.

---

## 15. Authentication & Authorization

### NextAuth.js Configuration (`src/lib/auth.ts`)

Providers supported:
- **Google OAuth** — primary provider
- **GitHub OAuth** — secondary provider
- **Credentials** — email + password (for self-hosted enterprise use)

### Role-based Access (Workspace Level)

| Role | Can Do |
|---|---|
| `owner` | All actions, billing, delete workspace |
| `admin` | Create/edit/delete pipelines, manage members |
| `member` | View pipelines, trigger runs, view logs |

Roles enforced on all API routes via middleware that checks `WorkspaceMember.role`.

---

## 16. Environment Variables

```bash
# .env.local

# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/ingestionhub"

# Auth
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# OAuth providers
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# Redis (BullMQ)
REDIS_URL="redis://localhost:6379"
# OR for Upstash:
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# Supabase
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""

# Encryption (generate with: openssl rand -hex 32)
ENCRYPTION_KEY="your-32-byte-hex-key"

# Anthropic (AI Assistant)
ANTHROPIC_API_KEY=""

# Email (Resend)
RESEND_API_KEY=""
RESEND_FROM_EMAIL="alerts@ingestionhub.dev"

# OpenMetadata (default instance for dev/demo)
DEFAULT_OM_SERVER_URL="http://localhost:8585"

# Python runtime path (for connector execution)
PYTHON_EXECUTABLE="/usr/bin/python3"
CONNECTOR_WORK_DIR="/tmp/ingestionhub-runs"

# Storage (Supabase bucket name for connector ZIPs + run logs)
CONNECTOR_BUCKET="connectors"
LOGS_BUCKET="run-logs"
```

---

## 17. Docker & Deployment

### `docker-compose.yml` (Local Dev)

```yaml
version: "3.8"
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: ingestionhub
      POSTGRES_PASSWORD: ingestionhub
      POSTGRES_DB: ingestionhub
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  openmetadata:
    image: openmetadata/server:1.3.1
    ports:
      - "8585:8585"
    environment:
      - OPENMETADATA_CLUSTER_NAME=openmetadata
    depends_on:
      - openmetadata-db
      - openmetadata-es

  openmetadata-db:
    image: mysql:8
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: openmetadata_db

  openmetadata-es:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.10.2
    environment:
      - discovery.type=single-node
      - ES_JAVA_OPTS=-Xms1g -Xmx1g

volumes:
  pgdata:
```

### Getting Started

```bash
# 1. Clone and install
git clone https://github.com/your-org/ingestionhub
cd ingestionhub
npm install

# 2. Start infrastructure
docker-compose up -d

# 3. Setup database
npx prisma migrate dev
npx prisma db seed

# 4. Install Python deps
pip install -r python/requirements.txt

# 5. Copy and fill env vars
cp .env.example .env.local
# Fill in values...

# 6. Start dev server
npm run dev

# 7. Start background workers (separate terminal)
npm run workers
```

### Production Deployment

- **App:** Deploy to Vercel (connect GitHub repo, set env vars in Vercel dashboard)
- **Workers:** Deploy BullMQ workers as a separate Node.js service on Railway or Render
- **Python runtime:** Run as a sidecar container on Railway/Render alongside the worker service
- **Database:** Supabase (already includes Storage for connector ZIPs)
- **Redis:** Upstash Redis (serverless, no infra to manage)

---

## 18. Data Flow Diagrams

### Pipeline Execution Flow

```
User clicks "Run Now"
       │
       ▼
POST /api/pipelines/:id/run
       │
       ▼
Create PipelineRun record (status: queued)
       │
       ▼
Push job to BullMQ queue (pipelineId, runId)
       │
       ▼
Return {runId} to client immediately
       │
Client polls GET /api/runs/:runId every 2s
       │
       ▼                           ┌──────────────────────────┐
BullMQ Worker picks up job ──────▶ │   1. Fetch pipeline from DB │
                                   │   2. Decrypt credentials    │
                                   │   3. Render ingestion YAML  │
                                   │   4. Write YAML to /tmp     │
                                   │   5. Spawn Python process   │
                                   │   6. Stream logs to buffer  │
                                   │   7. Parse RESULT JSON      │
                                   │   8. Update PipelineRun DB  │
                                   │   9. Upload logs to Storage │
                                   │  10. Send alert if failed   │
                                   └──────────────┬─────────────┘
                                                  │
                                                  ▼
                                   Python runner.py executes
                                   OpenMetadata ingestion SDK
                                                  │
                                                  ▼
                                   Metadata pushed to OpenMetadata
                                   REST API → assets created/updated
```

### Field Mapping → YAML Translation

```
UI Field Mappings (stored as JSON in DB):
[
  { sourceField: "table_name",   destField: "name",        expression: null },
  { sourceField: "col_comment",  destField: "description", expression: null },
  { sourceField: null,           destField: "displayName", expression: "${source.table_name}_v2" }
]
       │
       ▼
TypeScript mapper in worker:
  For each mapping → apply expression or direct field assignment
  Build OM entity JSON object
       │
       ▼
Python runner receives entity JSON + source credentials
  → Calls OM REST API: PUT /api/v1/tables (or appropriate entity endpoint)
```

---

## 19. Implementation Phases

### Phase 1 — MVP (Hackathon, 48 hours)
**Goal:** Working demo with one complete flow

- [ ] Next.js app scaffold with Auth (Google OAuth)
- [ ] Workspace + OpenMetadata config settings page (with test connection)
- [ ] Pipeline builder: React Flow canvas with Postgres source node + OM destination node
- [ ] PostgreSQL config form (host, port, database, user, password)
- [ ] Field mapper: manual drag-to-map for Postgres table columns → OM Table entity fields
- [ ] YAML generator for Postgres → OpenMetadata ingestion
- [ ] Python runner: execute ingestion and return status
- [ ] Manual run trigger + polling for status
- [ ] Basic run history table
- [ ] Demo: connect Postgres → map schema → ingest → see table in OpenMetadata

### Phase 2 — Post-Hackathon (Week 2-4)
- [ ] Add REST API, MySQL, MongoDB, S3 source connectors
- [ ] Schedule manager (cron builder)
- [ ] BullMQ scheduler worker
- [ ] Run log viewer
- [ ] Slack/email alerts
- [ ] Marketplace browse UI (read-only, built-in connectors only)
- [ ] Docker compose setup for local dev

### Phase 3 — Beta (Month 2)
- [ ] Marketplace publish flow + connector validation pipeline
- [ ] Google Sheets, Airtable, Notion connectors
- [ ] Transform nodes (field renamer, filter, static value)
- [ ] AI Connector Assistant (Claude API)
- [ ] Workspace invite + role management

### Phase 4 — Launch (Month 3)
- [ ] Stripe billing integration (free tier: 3 pipelines, paid: unlimited)
- [ ] Connector versioning and upgrade notifications
- [ ] API for programmatic pipeline management
- [ ] SOC 2 prep (audit logs, data retention controls)
- [ ] Enterprise SSO (SAML via NextAuth)

---

## 20. UI/UX Specifications

### Color Palette
```
Primary:    #6366F1  (Indigo-500)
Background: #0F0F10  (Near black)
Surface:    #1A1A1E  (Dark card)
Border:     #2E2E38
Text:       #F4F4F5  (primary), #A1A1AA (muted)
Success:    #22C55E
Error:      #EF4444
Warning:    #F59E0B
```

### Node Colors in Builder Canvas
```
Source nodes:      #3B82F6  (Blue)
Transform nodes:   #8B5CF6  (Violet)
Destination nodes: #10B981  (Emerald — OpenMetadata green)
```

### Key UX Decisions

1. **Zero-config start:** First-time user flow → connect OM server → pick source → builder opens with nodes pre-placed and connected, ready to configure
2. **Inline errors:** Config form field-level validation shown inline, not in a toast
3. **Test before deploy:** Every source node has a "Test Connection" button that must pass (green checkmark) before the Deploy button is enabled
4. **Live schema fetch:** When a source is configured successfully, the field mapper immediately fetches and displays the live schema — no manual refresh needed
5. **Auto-map suggestion:** Field mapper has an "Auto-map by name" button that does fuzzy name matching and pre-fills obvious mappings, saving 80% of manual mapping work
6. **Non-blocking runs:** Triggering a run never blocks the UI — user gets an immediate toast "Run started" and can continue using the app while it executes
7. **Log streaming:** Run logs update live via polling (every 1s while running) without page refresh

---

## Notes for the Coding Agent

1. **Start with Phase 1 only.** Don't implement marketplace or AI assistant until the core pipeline builder works end-to-end.
2. **Use `metadata-ingestion` Python package** for all actual OpenMetadata ingestion. Don't reimplement the ingestion logic — just generate valid YAML configs and feed them to the SDK.
3. **Credentials never in plaintext.** Always encrypt before writing to DB with `src/lib/encryption.ts`.
4. **React Flow state in Zustand.** Don't use React Flow's internal state for anything that needs to be persisted — always sync to the Zustand store which is then saved to the DB.
5. **Config forms are schema-driven.** Each connector's `config.schema.json` should drive the form rendering using `react-hook-form` + a JSON-Schema-to-form renderer (use `@rjsf/core` or hand-roll a simple one).
6. **The Python subprocess output must be line-buffered.** Use `python -u` flag to prevent output buffering, otherwise logs won't stream.
7. **For the hackathon demo**, hardcode a single workspace and skip multi-tenancy until Phase 2. Keep it simple.
