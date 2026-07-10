# 🏠 Leilão Caixa

An interactive map and table explorer for **Caixa Econômica Federal** property auctions in Brazil. It automatically scrapes the official Caixa listings, geocodes every property through a resilient multi-provider chain, and presents them on a filterable, clustered map — updated around the clock by scheduled serverless jobs.

## ✨ Features

- 🗺️ **Interactive map** — Leaflet with marker clustering, custom pins, and a legend showing geocode precision
- 📊 **Table view** — sortable columns (address, city, neighborhood, type, price, discount, area) powered by TanStack Table
- 🔍 **Rich filtering** — price range, minimum discount, selling type, property type (residential/commercial), state → city → neighborhood cascading selects, geocode precision, and listing date range
- 🌙 **Dark mode** — theme switching via `next-themes`
- 📱 **Responsive** — drawer-based filters on mobile, inline panel on desktop
- 🔄 **Always fresh** — data pipeline runs automatically on a schedule with daily backups

## 🏗️ How It Works

```mermaid
flowchart LR
    A[Caixa CSV listings] -->|scrape.do / direct fetch| B[Parse CSV]
    B --> C[Geocode chain]
    C --> D[(Supabase)]
    D --> E[Next.js app]
    C -.->|fallback| G[Google Maps → GeocodeMaps → Nominatim → Radar]
    F[Netlify scheduled functions] -->|orchestrate| B
    F -->|daily backup| D
```

### Data Pipeline

1. **Fetch** — the official Caixa CSV (`Lista_imoveis_{state}.csv`) is downloaded via [scrape.do](https://scrape.do) in production or directly in development
2. **Parse** — rows are converted into typed `Property` objects (price, evaluation price, discount, area, bedrooms, etc.)
3. **Geocode** — each address goes through a **fallback chain of 4 providers** (Google Maps → GeocodeMaps → Nominatim → Radar), with progressive address simplification (full address → street → neighborhood → city) and bounding-box validation. The achieved precision is stored alongside the coordinates
4. **Store** — results are upserted into **Supabase** (PostgreSQL), with property JSON snapshots backed up daily to Supabase Storage

### Scheduled Jobs (Netlify Functions)

| Function                            | Schedule       | Purpose                                                                                         |
| ----------------------------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `update-properties-cron-background` | Every 15 min   | Runs the pipeline in batches with an atomic lock, 6-hour cooldown, and timeout-aware early exit |
| `backup-properties-cron`            | Daily at 03:00 | Snapshots all properties to Supabase Storage and prunes backups older than 3 days               |

## 🧰 Tech Stack

| Layer          | Technologies                                                                  |
| -------------- | ----------------------------------------------------------------------------- |
| **Frontend**   | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI/shadcn  |
| **Map**        | Leaflet, react-leaflet, react-leaflet-cluster, OpenStreetMap tiles            |
| **Table**      | TanStack Table                                                                |
| **Backend**    | Supabase (PostgreSQL + Storage), Netlify scheduled/background functions       |
| **Scraping**   | scrape.do, Puppeteer (+ stealth plugin)                                       |
| **Geocoding**  | Google Maps, GeocodeMaps, Nominatim, Radar                                    |
| **Monitoring** | Google Cloud Monitoring (geocoding API usage tracking)                        |

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- API keys for the geocoding providers you want to use

### Setup

1. **Clone and install:**

    ```bash
    git clone https://github.com/PCRibeiro7/leilao-caixa-next.git
    cd leilao-caixa-next
    npm install
    ```

2. **Configure environment variables** in a `.env` file:

    ```bash
    # Supabase
    NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

    # Geocoding providers
    GOOGLE_MAPS_API_KEY=your-google-maps-key
    GEOCODE_MAPS_API_KEY=your-geocode-maps-key
    RADAR_API_KEY=your-radar-key

    # Scraping (production only)
    SCRAPE_DO_TOKEN=your-scrape-do-token
    ENV=dev # set to "prod" to fetch via scrape.do

    # Google Cloud Monitoring (optional, for geocode usage tracking)
    GOOGLE_CLOUD_PROJECT_ID=your-gcp-project
    GOOGLE_APPLICATION_CREDENTIALS_JSON=your-service-account-json
    ```

3. **Run the development server:**

    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) to see the app.

### Data Pipeline CLI

Populate and manage the database manually:

```bash
npm run update-base-properties   # Fetch + parse CSV and upsert base properties
npm run update-properties        # Full pipeline: fetch, parse, and geocode
npm run reset-properties         # ⚠️ Wipe all properties from the database
```

## 📜 Scripts

| Command          | Description                       |
| ---------------- | --------------------------------- |
| `npm run dev`    | Start the development server      |
| `npm run build`  | Create a production build         |
| `npm run start`  | Serve the production build        |
| `npm run lint`   | Run ESLint                        |
| `npm run format` | Format the codebase with Prettier |

## 📦 Deployment

The project is designed to deploy on **Netlify**:

- The Next.js app is served via the Netlify Next.js runtime
- Scheduled functions are configured in [netlify.toml](netlify.toml) and bundled with esbuild
- Set all environment variables above in your Netlify site settings

## 📄 License

This project is for educational and personal use. Property data belongs to Caixa Econômica Federal.
