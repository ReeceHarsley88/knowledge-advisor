import { useState } from "react";

const questions = {
  start: {
    id: "start",
    text: "Where does your knowledge content live?",
    subtitle: "Start by identifying the primary source of your data",
    options: [
      { label: "Entirely in SharePoint / OneDrive / M365", next: "m365license" },
      { label: "Mix of SharePoint and external systems", next: "mixed" },
      { label: "Entirely outside M365 (SQL, Blob, APIs, etc.)", next: "external" },
    ],
  },
  m365license: {
    id: "m365license",
    text: "Does your organisation have Microsoft 365 Copilot licences?",
    subtitle: "Required to enable Tenant Graph Grounding with Semantic Search",
    options: [
      { label: "Yes — at least one user is licensed for M365 Copilot", next: "authtype" },
      { label: "No — we only have standard M365 licences", next: "nokeyword" },
    ],
  },
  authtype: {
    id: "authtype",
    text: "How will users authenticate with the agent?",
    subtitle: "SharePoint sources require Microsoft (Entra ID) authentication",
    options: [
      { label: "Microsoft / Entra ID (Teams, Power Apps, M365 Copilot)", next: "control" },
      { label: "Anonymous or non-Microsoft auth (external users, public bot)", next: "aisearch_auth" },
    ],
  },
  control: {
    id: "control",
    text: "Do you need fine-grained search control?",
    subtitle: "e.g. custom filters, hybrid/vector query types, semantic reranking, custom RAG pipelines",
    options: [
      { label: "No — standard relevance is fine", next: "docscale_sp" },
      { label: "Yes — we need full control over retrieval behaviour", next: "result_ais_custom" },
    ],
  },
  docscale_sp: {
    id: "docscale_sp",
    text: "How many documents are in your SharePoint knowledge base, and how large are they?",
    subtitle: "SharePoint has hard per-source limits on files, folders, and file sizes that affect architecture",
    options: [
      { label: "Under 1,000 files, mostly under 200 MB each", next: "result_sp_semantic" },
      { label: "Under 1,000 files, but some files are between 7–200 MB", next: "result_sp_semantic_large" },
      { label: "Over 1,000 files or deeply nested folder structures", next: "result_ais_unified" },
    ],
  },
  nokeyword: {
    id: "nokeyword",
    text: "Without M365 Copilot licences, SharePoint falls back to keyword search. Is keyword-only search acceptable?",
    subtitle: "Semantic/vector search via Tenant Graph Grounding requires an M365 Copilot licence in the tenant",
    options: [
      { label: "Yes — keyword search is good enough for our use case", next: "docscale_sp_basic" },
      { label: "No — we need semantic or vector search quality", next: "result_ais_standard" },
    ],
  },
  docscale_sp_basic: {
    id: "docscale_sp_basic",
    text: "How large are your SharePoint documents?",
    subtitle: "Without M365 Copilot licences, there is a hard 7 MB per-file limit for generative answers",
    options: [
      { label: "All files are under 7 MB", next: "result_sp_basic" },
      { label: "Some files exceed 7 MB", next: "result_sp_basic_oversize" },
    ],
  },
  mixed: {
    id: "mixed",
    text: "Which data source drives the majority of your knowledge?",
    subtitle: "You can combine sources in Copilot Studio, but the primary source shapes the architecture",
    options: [
      { label: "Mostly SharePoint, with some external data via connectors", next: "m365license" },
      { label: "Significant external data that needs to be unified with SharePoint", next: "result_ais_unified" },
    ],
  },
  external: {
    id: "external",
    text: "Is your external data structured, unstructured, or both?",
    subtitle: "Azure AI Search handles all types but the setup differs",
    options: [
      { label: "Unstructured (PDFs, docs, blobs)", next: "result_ais_enrichment" },
      { label: "Structured (SQL, tables, databases)", next: "result_ais_structured" },
      { label: "Both mixed together", next: "result_ais_standard" },
    ],
  },
  aisearch_auth: {
    id: "aisearch_auth",
    text: "Confirmed — anonymous or external auth scenarios can't use SharePoint as a knowledge source. Do you still want to surface SharePoint documents?",
    subtitle: "Azure AI Search can index SharePoint content via indexers, then serve it without Microsoft auth",
    options: [
      { label: "Yes — index SharePoint content into AI Search and serve it", next: "result_ais_mapped" },
      { label: "No — content is from non-SharePoint sources", next: "result_ais_standard" },
    ],
  },
};

const SP_LIMITS = [
  { icon: "📄", label: "Max files per source", value: "1,000 files" },
  { icon: "📁", label: "Max folders per source", value: "50 folders" },
  { icon: "🗂️", label: "Max subfolder depth", value: "10 layers" },
  { icon: "⚖️", label: "File size (with M365 Copilot licence)", value: "Up to 200 MB" },
  { icon: "⚠️", label: "File size (without M365 Copilot licence)", value: "Max 7 MB per file" },
  { icon: "🔄", label: "Sync frequency", value: "Every 4–6 hours" },
  { icon: "📋", label: "Supported types", value: "DOC, DOCX, XLS, XLSX, PPT, PPTX, PDF" },
  { icon: "🚫", label: "Not supported", value: "Classic ASPX pages, SPFx components, Document Libraries, password-protected or Confidential/Highly Confidential labelled files" },
  { icon: "🔐", label: "Auth requirement", value: "Microsoft / Entra ID only — manual auth not supported" },
  { icon: "📌", label: "Selection limit", value: "Max 15 files or folders selected at once when adding knowledge" },
];

const LimitsTable = ({ color }) => (
  <div style={{ marginTop: 20, marginBottom: 8 }}>
    <div style={{ fontSize: 11, color: "#8899aa", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>
      SharePoint Knowledge Source — Official Limits
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      {SP_LIMITS.map((l, i) => (
        <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid #1e2d3d", borderRadius: 7, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ fontSize: 11, color: "#8899aa", fontFamily: "system-ui, sans-serif" }}>{l.icon} {l.label}</div>
          <div style={{ fontSize: 12, color: "#e8edf5", fontFamily: "system-ui, sans-serif", lineHeight: 1.4 }}>{l.value}</div>
        </div>
      ))}
    </div>
    <div style={{ marginTop: 8, fontSize: 11, color: "#666", fontFamily: "system-ui, sans-serif" }}>
      Source: <span style={{ color: color }}>Microsoft Learn — Quotas and limits for Copilot Studio</span>
    </div>
  </div>
);

const results = {
  result_sp_semantic: {
    recommendation: "SharePoint",
    badge: "Recommended",
    badgeColor: "#0f7b0f",
    title: "SharePoint + Tenant Graph Grounding",
    summary: "The optimal low-friction path. Your content is already in M365, your users authenticate with Microsoft, you have the licences to unlock semantic search, and your document volumes are within SharePoint's limits.",
    steps: [
      "Add SharePoint site(s) as knowledge source in Copilot Studio",
      "Enable Tenant Graph Grounding with Semantic Search in Generative AI Settings",
      "Ensure authentication is set to 'Authenticate with Microsoft'",
      "Run a PoC and validate response quality before going further",
    ],
    caveat: "If response quality still isn't good enough after enabling semantic search, revisit Azure AI Search.",
    color: "#0078d4",
    showLimits: true,
  },
  result_sp_semantic_large: {
    recommendation: "SharePoint (with care)",
    badge: "Proceed with caution",
    badgeColor: "#c17f24",
    title: "SharePoint + Tenant Graph Grounding — Large File Warning",
    summary: "You have the right licences and auth setup, but some of your files are between 7–200 MB. With an M365 Copilot licence these are supported, but files above 200 MB won't be indexed. Consider splitting very large documents.",
    steps: [
      "Audit your document library — identify any files over 200 MB and split them",
      "Add SharePoint site(s) as knowledge source in Copilot Studio",
      "Enable Tenant Graph Grounding with Semantic Search in Generative AI Settings",
      "Confirm authentication is set to 'Authenticate with Microsoft'",
      "Test retrieval on your larger documents specifically — quality may degrade on very large files",
    ],
    caveat: "Files above 200 MB won't be indexed at all. Files in the 7–200 MB range are supported only because you have an M365 Copilot licence — without it, the hard limit drops to 7 MB.",
    color: "#c17f24",
    showLimits: true,
  },
  result_sp_basic: {
    recommendation: "SharePoint (Basic)",
    badge: "Proceed with caution",
    badgeColor: "#c17f24",
    title: "SharePoint — Keyword Search Only",
    summary: "You can use SharePoint as a knowledge source, but without M365 Copilot licences you're limited to keyword-based search and a hard 7 MB per-file limit for generative answers.",
    steps: [
      "Add SharePoint as a knowledge source in Copilot Studio",
      "Set search query parameters and filters to narrow the scope",
      "Test thoroughly — keyword search struggles with natural language questions",
      "Consider acquiring M365 Copilot licences to unlock semantic search and raise the file size limit to 200 MB",
    ],
    caveat: "If test results are poor, move to Azure AI Search — it provides semantic/vector quality without requiring M365 Copilot licences.",
    color: "#c17f24",
    showLimits: true,
  },
  result_sp_basic_oversize: {
    recommendation: "Azure AI Search",
    badge: "Recommended",
    badgeColor: "#0f7b0f",
    title: "Azure AI Search — Required for Large Files Without M365 Copilot",
    summary: "Without M365 Copilot licences, Copilot Studio can only use SharePoint files under 7 MB for generative answers. Your documents exceed this threshold. Azure AI Search removes this constraint and adds semantic/vector quality.",
    steps: [
      "Use the SharePoint Online indexer in Azure AI Search to crawl your SharePoint content",
      "Enable Integrated Vectorization using Azure OpenAI embeddings",
      "Enable Semantic Ranker for re-ranking results",
      "Add Azure AI Search as a knowledge source in Copilot Studio",
      "Include a sourceUrl field in your index so citations point back to SharePoint documents",
    ],
    caveat: "If you later acquire M365 Copilot licences, you could switch back to direct SharePoint grounding — but Azure AI Search gives you more control long-term.",
    color: "#0078d4",
    showLimits: false,
  },
  result_ais_standard: {
    recommendation: "Azure AI Search",
    badge: "Recommended",
    badgeColor: "#0f7b0f",
    title: "Azure AI Search — Standard Setup",
    summary: "Your content, auth requirements, or search quality needs point to Azure AI Search as the right knowledge source.",
    steps: [
      "Create an Azure AI Search resource and index your content",
      "Use Integrated Vectorization to embed content at index time",
      "Enable Semantic Ranker in Azure AI Search",
      "Add Azure AI Search as a knowledge source in Copilot Studio",
      "Include a URL/citation field in your index for document references",
    ],
    caveat: "Note: only one vector index can be added natively. For full query control (filters, hybrid queries), use the Custom Knowledge Source pattern.",
    color: "#0078d4",
    showLimits: false,
  },
  result_ais_custom: {
    recommendation: "Azure AI Search + Custom Knowledge Source",
    badge: "Advanced",
    badgeColor: "#5c2d91",
    title: "Azure AI Search with Custom Knowledge Source",
    summary: "The native integration doesn't expose query type, reranking or filter controls. Use the Custom Knowledge Source feature with the Power Platform AI Search connector for full control.",
    steps: [
      "Create your Azure AI Search index with vectorization and semantic ranker enabled",
      "In Copilot Studio, implement a Custom Knowledge Source topic using the OnKnowledgeRequested trigger",
      "Use the Power Platform AI Search connector — configure query type (hybrid), filters, and reranking",
      "Map System.SearchQuery and write results to System.SearchResults",
      "Test with System.KeywordSearchQuery vs System.SearchQuery to compare retrieval quality",
    ],
    caveat: "This is a low-code approach but requires more setup than the native integration. Worth it if relevance tuning matters.",
    color: "#5c2d91",
    showLimits: false,
  },
  result_ais_unified: {
    recommendation: "Azure AI Search",
    badge: "Recommended",
    badgeColor: "#0f7b0f",
    title: "Azure AI Search — Unified Index",
    summary: "When your document volumes exceed SharePoint's per-source limits (1,000 files / 50 folders / 10 subfolder layers), or significant data lives outside SharePoint, index everything into Azure AI Search to create a single unified knowledge source.",
    steps: [
      "Index your SharePoint content into Azure AI Search via the SharePoint Online indexer",
      "Index your external content (SQL, APIs, blobs) using appropriate indexers or push API",
      "Apply AI enrichment skillsets to extract entities, OCR, etc.",
      "Use a single AI Search index as the knowledge source in Copilot Studio",
      "Set citation URLs to point back to the original document locations",
    ],
    caveat: "SharePoint permissions won't be inherited — plan your security trimming strategy in AI Search.",
    color: "#0078d4",
    showLimits: false,
  },
  result_ais_enrichment: {
    recommendation: "Azure AI Search",
    badge: "Recommended",
    badgeColor: "#0f7b0f",
    title: "Azure AI Search — With AI Enrichment",
    summary: "Unstructured documents outside M365 are a core use case for Azure AI Search. Use indexers with AI enrichment skillsets to extract meaning from raw files.",
    steps: [
      "Upload documents to Azure Blob Storage",
      "Create an Azure AI Search indexer with AI enrichment (OCR, entity extraction, language detection)",
      "Enable Integrated Vectorization using Azure OpenAI embeddings",
      "Enable Semantic Ranker for re-ranking results",
      "Connect to Copilot Studio as a knowledge source",
    ],
    caveat: "Enrichment pipelines incur Azure AI Services costs. Size your index and skillset to match your document volume.",
    color: "#0078d4",
    showLimits: false,
  },
  result_ais_structured: {
    recommendation: "Azure AI Search",
    badge: "Consider carefully",
    badgeColor: "#c17f24",
    title: "Azure AI Search — Structured Data via Push API",
    summary: "Azure AI Search can index structured data but is optimised for retrieval, not computation. For complex aggregations or calculations, consider a connector + action instead.",
    steps: [
      "Push structured data into an AI Search index using the Push API or Azure Data Factory",
      "Design your index schema carefully — flatten nested structures for retrieval",
      "Use filters and facets for structured querying",
      "For complex queries (SUM, AVG, GROUP BY), consider a separate action/connector to your database rather than relying on AI Search",
    ],
    caveat: "If users will ask calculation-heavy questions (totals, averages), a direct database connector or Power Automate action alongside AI Search will give better results.",
    color: "#c17f24",
    showLimits: false,
  },
  result_ais_mapped: {
    recommendation: "Azure AI Search",
    badge: "Recommended",
    badgeColor: "#0f7b0f",
    title: "Azure AI Search — Indexing SharePoint for Non-Microsoft Auth",
    summary: "You can still surface SharePoint documents via Azure AI Search, with citations pointing back to SharePoint. This decouples retrieval from M365 auth requirements.",
    steps: [
      "Use the SharePoint Online indexer in Azure AI Search to crawl your SharePoint content",
      "Add a sourceUrl metadata field pointing to the SharePoint document URL",
      "Map this field as the citation field in your AI Search index",
      "Connect to Copilot Studio — citations will link back to SharePoint even without a SharePoint knowledge source",
    ],
    caveat: "Users won't have SharePoint permission enforcement at query time — ensure your agent auth model accounts for who can access the agent itself.",
    color: "#0078d4",
    showLimits: false,
  },
};

const COLORS = {
  bg: "#0a0e1a",
  card: "#111827",
  border: "#1e2d3d",
  accent: "#0078d4",
  text: "#e8edf5",
  muted: "#8899aa",
  highlight: "#00b4d8",
};

const ProgressBar = ({ history, total = 6 }) => {
  const pct = Math.min((history.length / total) * 100, 100);
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ color: COLORS.muted, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase" }}>Decision Progress</span>
        <span style={{ color: COLORS.accent, fontSize: 11, fontWeight: 700 }}>{history.length} step{history.length !== 1 ? "s" : ""} taken</span>
      </div>
      <div style={{ height: 3, background: COLORS.border, borderRadius: 2, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS.accent}, ${COLORS.highlight})`, borderRadius: 2, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
};

const PathCrumb = ({ history, allQ }) => {
  if (history.length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24 }}>
      {history.map((h, i) => (
        <span key={i} style={{ fontSize: 11, color: COLORS.muted, background: COLORS.border, padding: "2px 10px", borderRadius: 20 }}>
          {allQ[h.qId]?.text?.slice(0, 28)}{allQ[h.qId]?.text?.length > 28 ? "…" : ""}
        </span>
      ))}
    </div>
  );
};

export default function KnowledgeDecisionFlow() {
  const [currentId, setCurrentId] = useState("start");
  const [history, setHistory] = useState([]);
  const [resultId, setResultId] = useState(null);
  const [animating, setAnimating] = useState(false);

  const current = questions[currentId];
  const result = resultId ? results[resultId] : null;

  const choose = (option) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setHistory(h => [...h, { qId: currentId, choice: option.label }]);
      if (results[option.next]) {
        setResultId(option.next);
      } else {
        setCurrentId(option.next);
      }
      setAnimating(false);
    }, 180);
  };

  const reset = () => {
    setCurrentId("start");
    setHistory([]);
    setResultId(null);
  };

  const back = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setResultId(null);
    setCurrentId(prev.qId);
    setHistory(h => h.slice(0, -1));
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: COLORS.bg,
      fontFamily: "'Georgia', 'Times New Roman', serif",
      padding: "40px 20px",
      color: COLORS.text,
    }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 40, borderBottom: `1px solid ${COLORS.border}`, paddingBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.accent }} />
            <span style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: COLORS.accent, fontFamily: "monospace" }}>
              Copilot Studio · Knowledge Source Advisor
            </span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: "normal", margin: 0, lineHeight: 1.3, color: COLORS.text }}>
            SharePoint or Azure AI Search?
          </h1>
          <p style={{ color: COLORS.muted, fontSize: 14, marginTop: 8, marginBottom: 0, fontFamily: "system-ui, sans-serif" }}>
            Answer a few questions to get a tailored recommendation for your Copilot Studio agent.
          </p>
        </div>

        <ProgressBar history={history} />
        <PathCrumb history={history} allQ={questions} />

        {/* Question */}
        {!result && current && (
          <div style={{ opacity: animating ? 0 : 1, transition: "opacity 0.18s ease" }}>
            <div style={{
              background: COLORS.card,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 12,
              padding: "32px 28px",
              marginBottom: 16,
            }}>
              <div style={{ fontSize: 11, color: COLORS.accent, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 12 }}>
                Question {history.length + 1}
              </div>
              <h2 style={{ fontSize: 20, fontWeight: "normal", margin: "0 0 8px", lineHeight: 1.4 }}>{current.text}</h2>
              {current.subtitle && (
                <p style={{ color: COLORS.muted, fontSize: 13, margin: "0 0 24px", fontFamily: "system-ui, sans-serif" }}>{current.subtitle}</p>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {current.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => choose(opt)}
                    style={{
                      background: "transparent",
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      padding: "14px 18px",
                      color: COLORS.text,
                      textAlign: "left",
                      cursor: "pointer",
                      fontSize: 14,
                      fontFamily: "system-ui, sans-serif",
                      lineHeight: 1.5,
                      transition: "all 0.15s ease",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = COLORS.accent;
                      e.currentTarget.style.background = "rgba(0,120,212,0.08)";
                      e.currentTarget.style.color = "#fff";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = COLORS.text;
                    }}
                  >
                    <span style={{ width: 22, height: 22, border: `1px solid ${COLORS.border}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, flexShrink: 0, fontFamily: "monospace", color: COLORS.muted }}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {history.length > 0 && (
              <button onClick={back} style={{ background: "none", border: "none", color: COLORS.muted, cursor: "pointer", fontSize: 13, fontFamily: "system-ui, sans-serif", padding: "4px 0" }}>
                ← Back
              </button>
            )}
          </div>
        )}

        {/* Result */}
        {result && (
          <div>
            <div style={{
              background: COLORS.card,
              border: `1px solid ${result.color}44`,
              borderRadius: 12,
              overflow: "hidden",
            }}>
              <div style={{ background: `${result.color}18`, borderBottom: `1px solid ${result.color}33`, padding: "20px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 11, color: result.color, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 6 }}>
                    Recommendation
                  </div>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: "normal" }}>{result.title}</h2>
                </div>
                <span style={{ background: result.badgeColor, color: "#fff", fontSize: 11, padding: "4px 12px", borderRadius: 20, fontFamily: "monospace", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>
                  {result.badge}
                </span>
              </div>

              <div style={{ padding: "24px 28px" }}>
                <p style={{ color: "#cdd8e3", fontSize: 15, lineHeight: 1.7, margin: "0 0 24px", fontFamily: "system-ui, sans-serif" }}>
                  {result.summary}
                </p>

                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 12 }}>
                    Suggested Next Steps
                  </div>
                  {result.steps.map((s, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, marginBottom: 10, alignItems: "flex-start" }}>
                      <span style={{ width: 20, height: 20, background: `${result.color}22`, border: `1px solid ${result.color}44`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: result.color, flexShrink: 0, fontFamily: "monospace", marginTop: 1 }}>
                        {i + 1}
                      </span>
                      <span style={{ fontSize: 13, color: "#b8c8d8", lineHeight: 1.6, fontFamily: "system-ui, sans-serif" }}>{s}</span>
                    </div>
                  ))}
                </div>

                {result.caveat && (
                  <div style={{ background: "rgba(255,200,0,0.05)", border: "1px solid rgba(255,200,0,0.15)", borderRadius: 8, padding: "12px 16px", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "#f0c040", fontFamily: "monospace", letterSpacing: "0.08em" }}>⚠ NOTE  </span>
                    <span style={{ fontSize: 13, color: "#c8b880", fontFamily: "system-ui, sans-serif" }}>{result.caveat}</span>
                  </div>
                )}

                {result.showLimits && <LimitsTable color={result.color} />}
              </div>
            </div>

            {/* Decision Path */}
            <div style={{ marginTop: 20, padding: "16px 20px", background: COLORS.card, border: `1px solid ${COLORS.border}`, borderRadius: 10 }}>
              <div style={{ fontSize: 11, color: COLORS.muted, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>Your Decision Path</div>
              {history.map((h, i) => (
                <div key={i} style={{ fontSize: 12, color: COLORS.muted, fontFamily: "system-ui, sans-serif", marginBottom: 6, paddingLeft: 12, borderLeft: `2px solid ${COLORS.border}` }}>
                  <span style={{ color: COLORS.text }}>{questions[h.qId]?.text?.slice(0, 40)}{questions[h.qId]?.text?.length > 40 ? "…" : ""}</span>
                  <br />
                  <span style={{ color: COLORS.accent }}>→ {h.choice.slice(0, 60)}{h.choice.length > 60 ? "…" : ""}</span>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button onClick={back} style={{ background: "none", border: `1px solid ${COLORS.border}`, color: COLORS.muted, cursor: "pointer", fontSize: 13, fontFamily: "system-ui, sans-serif", padding: "8px 18px", borderRadius: 6 }}>
                ← Back
              </button>
              <button onClick={reset} style={{ background: "none", border: `1px solid ${COLORS.border}`, color: COLORS.muted, cursor: "pointer", fontSize: 13, fontFamily: "system-ui, sans-serif", padding: "8px 18px", borderRadius: 6 }}>
                Start over
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}