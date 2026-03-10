# Knowledge Advisor

An interactive decision-flow tool that helps Microsoft Copilot Studio developers and solution architects choose the right knowledge source architecture for their agents.

---

## What it does

Knowledge Advisor walks you through a series of questions about your data, licensing, and requirements, then recommends the most appropriate knowledge source configuration — whether that's native SharePoint integration, Azure AI Search, or a custom hybrid approach.

Possible recommendations include:

- SharePoint with Semantic Search (M365 Copilot licensed)
- SharePoint Basic (keyword search fallback)
- Azure AI Search Standard (external or mixed data)
- Azure AI Search with Custom Knowledge Source
- Azure AI Search Unified (large-scale SharePoint content)
- Azure AI Search with Enrichment (unstructured documents)
- Azure AI Search for Structured Data (Push API)
- Azure AI Search for Non-Microsoft Authentication

Each recommendation includes a summary, implementation steps, and relevant caveats.

---

## Who it's for

- Copilot Studio developers designing agent knowledge sources
- Solution architects evaluating SharePoint vs Azure AI Search trade-offs
- Anyone trying to understand Microsoft's recommended patterns for grounding agents in enterprise data

---

## Quick start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

Other available scripts:

| Command | Description |
|---------|-------------|
| `npm run dev` | Start local development server |
| `npm run build` | Build for production (outputs to `dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## Tech stack

- **React 19** — UI framework
- **Vite 8** — build tool and dev server
- **Plain CSS** — no external UI library
- **No backend** — fully static single-page app (SPA)

---

## Project structure

```
knowledge-advisor/
├── src/
│   ├── App.jsx        # All decision logic, questions, and results
│   ├── main.jsx       # React entry point
│   ├── index.css      # Global styles and dark theme
│   └── App.css        # Component-level styles
├── public/            # Static assets
├── index.html         # HTML entry point
├── vite.config.js     # Vite configuration
└── package.json
```

The entire decision tree lives in `src/App.jsx` across two data structures:

- **`questions`** — defines each question node, its text, and where each answer routes next
- **`results`** — defines each recommendation outcome, including title, summary, implementation steps, and caveats

---

## Extending the decision tree

To add a new question or recommendation, edit `src/App.jsx`:

1. Add a new entry to the `questions` object with a unique key, question text, and answer options that map to other question keys or result keys.
2. Add a new entry to the `results` object with a unique key, title, summary, steps array, and any caveats.
3. Wire it up by routing an existing question's answer to your new key.

---

## Deployment

This is a static SPA — build with `npm run build` and deploy the `dist/` folder to any static host:

- **GitHub Pages**
- **Azure Static Web Apps**
- **Vercel / Netlify**
- Any web server capable of serving static files

---

## Roadmap

- Wrap as a **Power Platform PCF (PowerApps Component Framework)** component for embedding directly in model-driven apps and portals
