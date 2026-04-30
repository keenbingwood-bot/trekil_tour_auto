# ChinaTravel AI Studio

> AI-powered, self-evolving content factory for promoting Chinese tourism to the world.

An autonomous closed-loop system that **sources** China travel content, **adapts** it for global audiences with AI, **publishes** across TikTok & YouTube, **measures** performance, and **evolves** its own strategy — all without human intervention.

---

## The Big Idea

China has world-class tourism resources — breathtaking landscapes, ancient cultural heritage, incredible street food — but most of it remains invisible to international audiences. Chinese tourism bureaus and scenic spots create great content, but lack the teams, language skills, and platform expertise to distribute it overseas.

**ChinaTravel AI Studio** bridges this gap by building an AI-powered content factory that:

- **Collects** travel content from Chinese sources (websites, social media, public video platforms)
- **Transforms** it with AI — multilingual captions, cultural adaptation, narration, subtitles, hashtag strategy
- **Publishes** to TikTok, YouTube Shorts, and other overseas platforms via browser automation
- **Learns** from real engagement data to continuously improve what gets made next
- **Runs autonomously** on a 30-minute cycle, getting smarter with every iteration

### Proven Market

This isn't theoretical. Provincial tourism authorities like **Henan Culture & Tourism** have built overseas social media matrices reaching **600M+ impressions**. Sanya's "Go Sanya" accounts have **2M+ followers** across 120+ countries. The demand is real — but the operational bottleneck (language, cultural adaptation, platform knowledge) remains unsolved at scale.

---

## System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                  ChinaTravel AI Studio                    │
├──────────────────────────────────────────────────────────┤
│                                                           │
│   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│   │  Content     │  │  AI Studio   │  │  Publisher   │   │
│   │  Engine      │  │              │  │              │   │
│   ├──────────────┤  ├──────────────┤  ├──────────────┤   │
│   │ Sourcing     │  │ Captions     │  │ TikTok       │   │
│   │ Trending     │  │ Hashtags     │  │ YouTube      │   │
│   │ Curation     │  │ Cultural     │  │ Shorts       │   │
│   │ Versioning   │  │ Adaptation   │  │ Scheduling   │   │
│   └──────────────┘  └──────────────┘  └──────────────┘   │
│                                                           │
│   ┌──────────────────────────────────────────────────┐    │
│   │            Self-Evolution Engine                  │    │
│   │  Metrics → Insights → Strategy Adjustments → Loop │    │
│   └──────────────────────────────────────────────────┘    │
│                                                           │
│   ┌──────────────────────────────────────────────────┐    │
│   │            Dashboard (Next.js)                    │    │
│   │  Views | Followers | Engagement | Content Score   │    │
│   └──────────────────────────────────────────────────┘    │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

### The Autonomous Loop

```
   ┌──────────┐     ┌──────────┐     ┌──────────┐
   │  SOURCE  │ ──▶ │ TRANSFORM │ ──▶ │ PUBLISH  │
   │ content  │     │ with AI   │     │ overseas │
   └──────────┘     └──────────┘     └──────────┘
        ▲                                  │
        │          ┌──────────┐            │
        └──────────│  EVOLVE  │◀───────────┘
                   │ strategy │
                   └──────────┘
```

Every 30 minutes, the orchestrator triggers a full cycle:
1. **Source** — fetch trending topics, generate new content ideas
2. **Generate** — AI produces multi-language captions, hashtags, SEO descriptions
3. **Publish** — browser automation pushes to TikTok/YouTube
4. **Collect** — scrape performance metrics (views, likes, shares, comments)
5. **Evolve** — analyze what worked, adjust content strategy for next cycle

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16 + Tailwind CSS 4 | Dashboard & management UI |
| **Backend** | Next.js API Routes | REST endpoints for dashboard + cycle trigger |
| **AI** | DeepSeek (Anthropic-compatible API) | Multi-language content generation, cultural adaptation |
| **Browser** | Playwright (persistent profile) | Automated publishing to TikTok, YouTube |
| **Database** | In-memory DB (+ Supabase optional) | Content library, publication records, metrics |
| **Video** | FFmpeg + Whisper | Video processing, subtitles, narration |
| **Orchestrator** | TypeScript (tsx) | Autonomous cyclic execution engine |
| **Runtime** | Node.js | Full-stack JavaScript/TypeScript |

---

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Landing page
│   │   ├── dashboard/page.tsx       # Analytics dashboard
│   │   ├── api/analyze/route.ts     # Cycle trigger & status API
│   │   └── api/data/route.ts        # Content & publication data API
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── ai-studio.ts         # Core AI: content strategy, multi-lang captions
│   │   │   └── content-generator.ts # Content ideation & variation generation
│   │   ├── evolution/
│   │   │   └── engine.ts            # Self-evolution: analyze → adjust → improve
│   │   ├── publishing/
│   │   │   └── publish-manager.ts   # Unified publish scheduler (browser + DB)
│   │   ├── browser/
│   │   │   └── publisher.ts         # Playwright-based TikTok/YouTube publisher
│   │   ├── sourcing/
│   │   │   ├── sourcer.ts           # Content sourcing pipeline
│   │   │   └── trending.ts          # Trending topic monitoring
│   │   ├── video/
│   │   │   ├── video-generator.ts   # FFmpeg-based video processing
│   │   │   └── image-sourcer.ts     # Image sourcing for video thumbnails
│   │   ├── metrics/
│   │   │   └── collector.ts         # Cross-platform performance metrics
│   │   ├── db/
│   │   │   ├── index.ts             # Database interface
│   │   │   ├── schema.ts            # Content, publication, metrics schemas
│   │   │   └── seed.ts              # Initial content library seeding
│   │   └── utils/
│   │       ├── logger.ts            # Structured logging
│   │       └── retry.ts             # Retry logic with exponential backoff
│   ├── types/
│   │   └── index.ts                 # Shared TypeScript type definitions
│   └── lib/validation.ts           # Content quality validation
├── scripts/
│   ├── orchestrator.ts             # Main autonomous loop runner
│   ├── pipeline.ts                 # Content processing pipeline
│   ├── seed-content.ts             # Seed initial content library
│   ├── setup-accounts.ts           # Social media account setup helper
│   └── test-e2e.ts                 # End-to-end pipeline test
├── content/
│   ├── library/
│   │   └── content-library.json    # AI-generated content library
│   └── memory/
│       ├── system-state.json       # Current system state snapshot
│       ├── evolution-log.json      # Full evolution cycle history
│       └── database.json           # In-memory database dump
└── .env.local                      # Environment configuration (API keys, etc.)
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** 10+
- A **DeepSeek API key** (or any Anthropic-compatible endpoint) — [Get one here](https://platform.deepseek.com/api_keys)
- **Playwright** browsers (installed automatically with `npx playwright install`)

### Installation

```bash
git clone <repo-url>
cd chinatravel-studio
npm install
npx playwright install chromium
```

### Configuration

Create `.env.local` in the project root:

```env
# Required — AI Provider
AI_PROVIDER=anthropic
AI_API_KEY=sk-your-deepseek-api-key
AI_MODEL=deepseek-v4-flash
AI_BASE_URL=https://api.deepseek.com/anthropic

# Optional — Database (uses in-memory DB if not configured)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Optional — Publishing (uses mock mode if not configured)
PUBLISH_ENABLED=false
```

> **Note:** `.env.local` is gitignored and will never be committed.

### Seed Initial Content

```bash
npm run seed
```

This generates an initial library of AI-written China travel content across categories: nature, cuisine, UNESCO heritage, traditional culture, modern cities, festivals, adventure travel, and ethnic diversity.

### Start the Dashboard

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

### Run the Autonomous Loop

```bash
npm run auto
```

This starts the orchestrator, which:
1. Launches the Next.js dev server
2. Runs a full content cycle every 30 minutes
3. Produces content → publishes → collects metrics → evolves strategy

Press `Ctrl+C` to stop.

### Quick Commands

```bash
npm run dev              # Start development server
npm run build            # Production build
npm run seed             # Seed initial content library
npm run auto             # Start autonomous orchestrator
npm run status           # Check current system status
npm run cycle            # Trigger a single evolution cycle
```

---

## Account Matrix Strategy

The system is designed to power a multi-account content matrix:

| Account | Platform | Content Style | Target |
|---------|----------|---------------|--------|
| @natureofchina | TikTok + YouTube | Immersive landscape shorts (30-60s) | Nature & travel lovers |
| @chinaflavors | TikTok | Sizzling street food ASMR (15-30s) | Foodies |
| @chinahiddengems | YouTube | In-depth travel guides (3-8 min) | Adventure travelers |

Each account runs its own content strategy, optimized independently by the evolution engine.

---

## Business Model Roadmap

```
Phase 0 (Weeks 1-4): Content Validation
├── 3 accounts, 50+ pieces of content
├── Goal: 5K+ total followers, at least one viral hit (>100K views)
└── Validate which content types perform best

Phase 1 (Months 2-3): Scale Operations
├── Expand to 5-10 accounts
├── Mature production pipeline (5+ pieces/day)
├── Goal: 50K+ followers, B2B inquiries begin
└── Start pilot partnerships with tourism bureaus

Phase 2 (Months 3-6): Productization
├── Package internal tools into SaaS platform
├── Open to tourism bureaus & scenic spots
├── Pricing: base subscription + performance-based
└── Target: $50K+ ARR

Phase 3 (Months 6-12): Scaling
├── Expand to more language markets
├── Standardized AI content factory workflow
├── Serve 10+ institutional clients
└── Target: $200K+ ARR
```

---

## Key Design Decisions

### Why "AI Studio" and not just a content creator?

A pure content creator hits a ceiling — the founder becomes the bottleneck. A pure SaaS tool struggles with cold starts — no one trusts an unproven product. The hybrid approach: **run the studio first** to validate content formulas and build asset libraries, then **productize the internal tools** into a SaaS offering.

### Why autonomous self-evolution?

Manual content optimization doesn't scale across multiple accounts, languages, and platforms. The self-evolution engine closes the loop: it analyzes real engagement data, identifies patterns (what topics resonate with which audiences), and automatically adjusts content strategy — topic selection, caption style, hashtag mix, publishing timing — without human intervention.

### Why browser automation instead of APIs?

TikTok's official API has severe limitations for content publishing. YouTube's API requires OAuth approval. Browser automation (via Playwright with persistent profiles) provides a pragmatic workaround: it mimics real user behavior, works across platforms with a single approach, and preserves login sessions between cycles.

---

## Observability

The dashboard at `/dashboard` provides real-time visibility into:

- **Content Pipeline**: items generated, pending, published, failed
- **Publication Status**: per-platform breakdown (TikTok, YouTube)
- **Performance Metrics**: total views, engagement rates, follower growth
- **Evolution Log**: strategy adjustments made per cycle, with rationale
- **System State**: current phase (bootstrap/growth/optimize/scale), cycle count

---

## License

Private project — all rights reserved.

---

Built with [Next.js](https://nextjs.org), [DeepSeek AI](https://deepseek.com), and [Playwright](https://playwright.dev).
