# TourFlow AI Agent Team

Configuration for the multi-agent workflow described in the project brief.
These configs are **build-time** tooling — they are not runtime dependencies
of the deployed Next.js app.

| Tool       | Role                                  | Config in this folder              |
| ---------- | ------------------------------------- | ---------------------------------- |
| MetaGPT    | PM / architect / project coordinator  | `metagpt/config2.yaml`             |
| CrewAI     | Role-based multi-agent orchestration  | `crewai/config/{agents,tasks}.yaml`, `crewai/crew.py`, `crewai/main.py` |
| OpenHands  | Autonomous coding agent               | `openhands/task-specs.md`          |
| Aider      | Terminal AI pair programmer           | `aider/aider.conf.yml`             |
| AG2        | Multi-agent problem solving           | `ag2/groupchat.py`                 |

## Quick start

```bash
# 1. Python venv
python -m venv .venv && source .venv/bin/activate
pip install --upgrade metagpt 'crewai[tools]' aider-chat ag2

# 2. Copy & fill API keys
cp agents/metagpt/config2.yaml ~/.metagpt/config2.yaml
cp .env.example .env.local      # fill OPENAI_API_KEY / ANTHROPIC_API_KEY

# 3. Run an agent
metagpt "Create a PRD for TourFlow"
crewai run --config-dir agents/crewai/config
aider --model gpt-4o
```

## Workflow

1. **Plan** — `metagpt` generates `docs/PRD.md`, `docs/architecture.md`.
2. **Design** — CrewAI's `ui_ux_designer` writes `docs/design-system.md`.
3. **Backend** — Aider drives `supabase/schema.sql`, `app/api/*`.
4. **Frontend** — CrewAI's `frontend_engineer` builds pages.
5. **3D** — CrewAI's `three_d_engineer` integrates SuperSplat + PlayCanvas.
6. **SEO** — CrewAI's `seo_specialist` adds metadata, sitemaps.
7. **QA** — MetaGPT QA agent emits a test plan.
8. **Deploy** — Aider configures Vercel + GitHub Actions.

> Each agent's deliverable lives under `docs/` or in the corresponding
> source files. The agents are **assistants**, not gatekeepers — the Next.js
> app builds and runs without any of them installed.
