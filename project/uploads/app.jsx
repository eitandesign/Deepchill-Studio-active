// app.jsx — Top-level App: state, save/load, project picker, Tweaks, PDF download.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{"previewStyle":"classic","previewScale":62}/*EDITMODE-END*/;

const STORE_KEY = "deepchill_brochure_projects_v1";
const ACTIVE_KEY = "deepchill_brochure_active_v1";

const { useState, useEffect, useRef, useCallback } = React;

function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
function uid() { return "b_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7); }
function freshContent() { return clone(window.DEFAULT_CONTENT); }

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}
function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
}

// ============ Topbar dropdown ============

function useOutsideClose(ref, onClose) {
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, onClose]);
}

function ProjectsMenu({ store, activeId, onPick, onNew, onDuplicate, onExport, onImport, onClose }) {
  const ref = useRef(null);
  useOutsideClose(ref, onClose);
  const entries = Object.entries(store)
    .sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0));

  return (
    <div className="menu" ref={ref}>
      <div className="menu-section">Your brochures</div>
      {entries.length === 0 && (
        <div style={{ padding: "6px 10px", fontSize: 12, color: "var(--dc-gray-400)" }}>No saved brochures yet.</div>
      )}
      {entries.map(([id, rec]) => (
        <button
          key={id}
          className={"menu-item" + (id === activeId ? " active" : "")}
          onClick={() => { onPick(id); onClose(); }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {(rec.content && rec.content.meta && rec.content.meta.projectName) || "Untitled"}
          </span>
          <span className="menu-item-meta">{rec.updated ? new Date(rec.updated).toLocaleDateString() : ""}</span>
        </button>
      ))}
      <div className="menu-divider" />
      <button className="menu-item" onClick={() => { onNew(); onClose(); }}>New blank brochure</button>
      <button className="menu-item" onClick={() => { onDuplicate(); onClose(); }}>Duplicate current</button>
      <div className="menu-divider" />
      <button className="menu-item" onClick={() => { onExport(); onClose(); }}>Export current as JSON</button>
      <button className="menu-item" onClick={onImport}>Import from JSON…</button>
    </div>
  );
}

// ============ Tweaks panel ============

function Tweaks({ tweaks, setTweak, onClose }) {
  const styles = [
    { id: "classic", label: "Classic" },
    { id: "navy-dominant", label: "Navy" },
    { id: "image-forward", label: "Image" },
  ];
  return (
    <div className="tweaks">
      <div className="tweaks-head">
        <span className="tweaks-title">Tweaks</span>
        <button className="tweaks-close" onClick={onClose}>×</button>
      </div>
      <div className="tweak-row">
        <span className="tweak-label">Preview style</span>
        <div className="tweak-seg">
          {styles.map((s) => (
            <button
              key={s.id}
              className={tweaks.previewStyle === s.id ? "on" : ""}
              onClick={() => setTweak("previewStyle", s.id)}
            >{s.label}</button>
          ))}
        </div>
      </div>
      <div className="tweak-row">
        <span className="tweak-label">Preview scale</span>
        <div className="tweak-slider">
          <input
            type="range" min="35" max="100" step="1"
            value={tweaks.previewScale}
            onChange={(e) => setTweak("previewScale", Number(e.target.value))}
          />
          <span>{tweaks.previewScale}%</span>
        </div>
      </div>
    </div>
  );
}

// ============ App ============

function App() {
  const [store, setStore] = useState(loadStore);
  const [activeId, setActiveId] = useState(() => localStorage.getItem(ACTIVE_KEY) || null);
  const [content, setContent] = useState(() => {
    const s = loadStore();
    const id = localStorage.getItem(ACTIVE_KEY);
    if (id && s[id] && s[id].content) return s[id].content;
    return freshContent();
  });
  const [activeTab, setActiveTab] = useState("meta");
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [showProjects, setShowProjects] = useState(false);
  const [showTweaks, setShowTweaks] = useState(false);
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const [downloading, setDownloading] = useState(false);

  const fileInputRef = useRef(null);
  const saveTimer = useRef(null);
  const firstRun = useRef(true);

  // ensure there's an active project on first mount
  useEffect(() => {
    if (!activeId) {
      const id = uid();
      const rec = { content: clone(content), updated: Date.now() };
      const next = { ...store, [id]: rec };
      setStore(next); saveStore(next);
      setActiveId(id);
      localStorage.setItem(ACTIVE_KEY, id);
    }
    // eslint-disable-next-line
  }, []);

  // autosave 800ms after edits
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    setSaveStatus("Unsaved changes");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (!activeId) return;
      setStore((prev) => {
        const next = { ...prev, [activeId]: { content: clone(content), updated: Date.now() } };
        saveStore(next);
        return next;
      });
      const t = new Date().toLocaleTimeString();
      setSaveStatus("Saved · " + t);
    }, 800);
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current); };
    // eslint-disable-next-line
  }, [content, activeId]);

  // host edit-mode tweak persistence
  useEffect(() => {
    function onMsg(e) {
      const d = e.data;
      if (!d || typeof d !== "object") return;
      if (d.type === "set_tweaks" && d.tweaks) setTweaks((t) => ({ ...t, ...d.tweaks }));
      if (d.type === "toggle_tweaks") setShowTweaks((v) => !v);
      if (d.type === "edit_mode" && typeof d.on === "boolean") setShowTweaks(d.on);
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const patch = useCallback((p) => {
    setContent((prev) => ({ ...prev, ...p }));
  }, []);

  const setTweak = (k, v) => {
    setTweaks((t) => {
      const next = { ...t, [k]: v };
      try {
        if (window.parent) {
          window.parent.postMessage({
            type: "__edit_mode_set_keys",
            file: "app.jsx",
            keys: next,
          }, "*");
        }
      } catch (e) {}
      return next;
    });
  };

  // project actions
  const pickProject = (id) => {
    if (saveStatus === "Unsaved changes" && !confirm("You have unsaved changes. Switch anyway?")) return;
    const rec = store[id];
    if (!rec) return;
    setContent(clone(rec.content));
    setActiveId(id);
    localStorage.setItem(ACTIVE_KEY, id);
    setSaveStatus("Saved");
    firstRun.current = true;
  };
  const newProject = () => {
    const id = uid();
    const c = freshContent();
    const next = { ...store, [id]: { content: c, updated: Date.now() } };
    setStore(next); saveStore(next);
    setContent(c); setActiveId(id);
    localStorage.setItem(ACTIVE_KEY, id);
    setActiveTab("meta");
    firstRun.current = true;
  };
  const duplicateProject = () => {
    const id = uid();
    const c = clone(content);
    if (c.meta) c.meta.projectName = (c.meta.projectName || "Untitled") + " (copy)";
    const next = { ...store, [id]: { content: c, updated: Date.now() } };
    setStore(next); saveStore(next);
    setContent(c); setActiveId(id);
    localStorage.setItem(ACTIVE_KEY, id);
    firstRun.current = true;
  };
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (content.meta.projectName || "brochure").replace(/[^\w.-]+/g, "_") + ".json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const importJSON = () => fileInputRef.current && fileInputRef.current.click();
  const onImportFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const id = uid();
        const next = { ...store, [id]: { content: data, updated: Date.now() } };
        setStore(next); saveStore(next);
        setContent(data); setActiveId(id);
        localStorage.setItem(ACTIVE_KEY, id);
        firstRun.current = true;
        setShowProjects(false);
      } catch (err) {
        alert("Could not parse that JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const setProjectName = (v) => patch({ meta: { ...content.meta, projectName: v } });

  // PDF download
  const downloadPDF = async () => {
    if (downloading) return;
    const jsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!window.html2canvas || !jsPDF) { alert("PDF libraries failed to load."); return; }
    setDownloading(true);

    const pages = Array.from(document.querySelectorAll(".preview-stack .brochure-page"));
    const saved = pages.map((p) => ({
      transform: p.style.transform,
      margin: p.style.margin,
      boxShadow: p.style.boxShadow,
    }));
    pages.forEach((p) => {
      p.style.transform = "none";
      p.style.margin = "0";
      p.style.boxShadow = "none";
    });

    try {
      const pdf = new jsPDF({ orientation: "portrait", unit: "in", format: "letter" });
      for (let i = 0; i < pages.length; i++) {
        const canvas = await window.html2canvas(pages[i], {
          scale: 2, width: 816, height: 1056,
          windowWidth: 816, windowHeight: 1056,
          backgroundColor: "#ffffff", useCORS: true,
        });
        const img = canvas.toDataURL("image/jpeg", 0.95);
        if (i > 0) pdf.addPage("letter", "portrait");
        pdf.addImage(img, "JPEG", 0, 0, 8.5, 11);
      }
      pdf.save((content.meta.projectName || "brochure").replace(/[^\w.-]+/g, "_") + ".pdf");
    } catch (err) {
      alert("PDF export failed: " + (err.message || err));
    } finally {
      pages.forEach((p, i) => {
        p.style.transform = saved[i].transform;
        p.style.margin = saved[i].margin;
        p.style.boxShadow = saved[i].boxShadow;
      });
      setDownloading(false);
    }
  };

  const variant = tweaks.previewStyle;
  const scale = tweaks.previewScale / 100;

  return (
    <div className="app">
      {/* Topbar */}
      <div className="topbar">
        <div className="topbar-brand">
          <span className="topbar-brand-dot" />
          Deepchill
        </div>
        <input
          className="topbar-projectname"
          value={content.meta.projectName}
          onChange={(e) => setProjectName(e.target.value)}
          spellCheck={false}
        />
        <span className={"topbar-save" + (saveStatus === "Unsaved changes" ? " unsaved" : "")}>{saveStatus}</span>

        <div className="topbar-spacer" />

        <button className="topbar-btn ghost" onClick={() => setShowTweaks((v) => !v)}>
          <AppIcon name="sliders" size={14} /> Tweaks
        </button>

        <div className="menu-wrap">
          <button className="topbar-btn" onClick={() => setShowProjects((v) => !v)}>
            <AppIcon name="folder" size={14} /> Projects <span className="caret">▾</span>
          </button>
          {showProjects && (
            <ProjectsMenu
              store={store}
              activeId={activeId}
              onPick={pickProject}
              onNew={newProject}
              onDuplicate={duplicateProject}
              onExport={exportJSON}
              onImport={importJSON}
              onClose={() => setShowProjects(false)}
            />
          )}
        </div>

        <button className="topbar-btn primary" onClick={downloadPDF} disabled={downloading}>
          <AppIcon name="download" size={14} /> {downloading ? "Rendering…" : "Download PDF"}
        </button>
      </div>

      {/* Main split */}
      <div className="main">
        <div className="formpane">
          <div className="tabs">
            {window.PAGE_TABS.map((t, i) => (
              <button
                key={t.id}
                className={"tab" + (activeTab === t.id ? " active" : "")}
                onClick={() => setActiveTab(t.id)}
              >
                <span className="tab-num">{String(i).padStart(2, "0")}</span>{t.label}
              </button>
            ))}
          </div>
          <FormPane activeTab={activeTab} content={content} patch={patch} />
        </div>

        <div className="preview">
          <div className="preview-stack">
            <PreviewStack content={content} variant={variant} scale={scale} />
          </div>
        </div>
      </div>

      {showTweaks && (
        <Tweaks tweaks={tweaks} setTweak={setTweak} onClose={() => setShowTweaks(false)} />
      )}

      <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={onImportFile} style={{ display: "none" }} />
    </div>
  );
}

// Wraps each brochure page with the scale transform + negative-margin compensation.
function PreviewStack({ content, variant, scale }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    const pages = ref.current.querySelectorAll(".brochure-page");
    pages.forEach((p) => {
      p.style.transform = "scale(" + scale + ")";
      p.style.transformOrigin = "top center";
      // compensate the collapsed height so the stack flows correctly
      const lost = 1056 * (1 - scale);
      p.style.marginBottom = (32 - lost) + "px";
    });
  }, [scale, variant, content]);

  return (
    <div ref={ref}>
      <BrochurePages content={content} variant={variant} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
