// editor.jsx — Direct-manipulation editor layered over the brochure pages.
// Non-destructive: every change is stored in content._edit and applied imperatively
// on top of the untouched baseline render, so Reset always restores the original.
// Exposes: window.BrochureEditor, window.EdCustomItems

const { useState, useEffect, useLayoutEffect, useRef } = React;

// ---- palette + constants ----
const ED_PALETTE = [
{ name: "Navy", v: "#050A28" },
{ name: "Red", v: "#FF0100" },
{ name: "Ink", v: "#15171C" },
{ name: "Gray", v: "#3A3E47" },
{ name: "Muted", v: "#6A707D" },
{ name: "Pale", v: "#D0E2F6" },
{ name: "White", v: "#FFFFFF" }];

const ED_BG_PALETTE = [
{ name: "None", v: "transparent" },
{ name: "Navy", v: "#050A28" },
{ name: "Red", v: "#FF0100" },
{ name: "Pale", v: "#D0E2F6" },
{ name: "Gray", v: "#F5F6F8" },
{ name: "White", v: "#FFFFFF" }];

const ED_WEIGHTS = [400, 500, 600, 700];
// handle id -> [signX, signY]
const ED_HANDLES = [
["nw", -1, -1], ["n", 0, -1], ["ne", 1, -1], ["e", 1, 0],
["se", 1, 1], ["s", 0, 1], ["sw", -1, 1], ["w", -1, 0]];

const ED_PAGE_LIST = [
["cover", "00 Cover"], ["exec", "01 Exec"], ["whatIs", "02 What is"],
["why", "03 Why"], ["roi", "05 ROI"], ["specs", "06 Specs"], ["proof", "07 Proof"]];

// Stylized module presets the user can drop on any page via "+ Module".
// Each is a positioned custom item (type "module") with its own editable fields.
const ED_MODULES = [
{ variant: "accentCard", label: "Accent card", desc: "Red bar · heading + body", w: 290, h: 150,
  fields: [
  { k: "title", label: "Heading", default: "Heading goes here." },
  { k: "body", label: "Body", default: "Supporting copy for this block goes here." }] },

{ variant: "navyStat", label: "Navy stat", desc: "Big number on navy", w: 220, h: 120,
  fields: [
  { k: "value", label: "Value", default: "40+" },
  { k: "label", label: "Label", default: "What this number means." }] },

{ variant: "callout", label: "Callout", desc: "Pale-blue next-step box", w: 360, h: 118,
  fields: [
  { k: "kicker", label: "Kicker", default: "Next step." },
  { k: "body", label: "Message", default: "Add your call to action here." }] },

{ variant: "quote", label: "Quote", desc: "Italic quote + attribution", w: 300, h: 150,
  fields: [
  { k: "quote", label: "Quote", default: "A short, concrete customer quote." },
  { k: "attribution", label: "Attribution", default: "\u2014 Name, Company" }] }];


function edClamp(n, lo, hi) {return Math.max(lo, Math.min(hi, n));}
function edRound(n) {return Math.round(n);}
function edUid() {return "x_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);}

// ---- text editing: map built-in text eids to their content fields ----
// field: single string · multiline: string with \n · lines: array of fields joined by \n
// paras: array-of-paragraphs field. Anything not listed falls back to a per-eid
// text override (applied via textContent); NOEDIT elements stay fixed (have child markup).
const ED_TEXT_MAP = {
  "cover.eyebrow": { field: ["cover", "eyebrow"] },
  "cover.title": { lines: [["cover", "titleLine1"], ["cover", "titleLine2"]] },
  "cover.subtitle": { field: ["cover", "subtitle"] },
  "cover.tagline": { field: ["cover", "tagline"] },
  "exec.eyebrow": { field: ["exec", "eyebrow"] },
  "exec.title": { field: ["exec", "title"] },
  "exec.body": { paras: ["exec", "paragraphs"] },
  "whatIs.eyebrow": { field: ["whatIs", "eyebrow"] },
  "whatIs.title": { field: ["whatIs", "title"] },
  "whatIs.intro": { field: ["whatIs", "intro"] },
  "whatIs.subhead": { field: ["whatIs", "subhead"] },
  "whatIs.subcopy": { field: ["whatIs", "subcopy"] },
  "why.eyebrow": { field: ["why", "eyebrow"] },
  "why.title": { field: ["why", "title"] },
  "why.intro": { field: ["why", "intro"] },
  "roi.eyebrow": { field: ["roi", "eyebrow"] },
  "roi.title": { field: ["roi", "title"] },
  "roi.intro": { field: ["roi", "intro"] },
  "roi.sectionTitle": { field: ["roi", "sectionTitle"] },
  "specs.eyebrow": { field: ["specs", "eyebrow"] },
  "specs.title": { field: ["specs", "title"] },
  "specs.subtitle": { field: ["specs", "subtitle"] },
  "specs.caption": { field: ["specs", "productCaption"] },
  "proof.eyebrow": { field: ["proof", "eyebrow"] },
  "proof.title": { multiline: ["proof", "title"] },
  "proof.body": { field: ["proof", "body"] }
};
// Text elements that contain meaningful child markup — keep their words fixed.
const ED_TEXT_NOEDIT = { "cover.wordmark": 1, "cover.preparedFor": 1, "proof.quote": 1 };

function edGetPath(o, p) {return p.reduce((a, k) => a == null ? a : a[k], o);}
function edSetPath(o, p, v) {
  let a = o;
  for (let i = 0; i < p.length - 1; i++) {if (a[p[i]] == null) a[p[i]] = {};a = a[p[i]];}
  a[p[p.length - 1]] = v;
}
function edTextEditable(desc) {
  if (!desc || desc.type !== "text") return false;
  if (desc.kind === "custom") return true;
  return !ED_TEXT_NOEDIT[desc.id];
}
function edGetText(content, edit, desc) {
  if (!desc) return "";
  if (desc.kind === "custom") {
    const o = (edit.custom[desc.page] || []).find((x) => x.id === desc.id) || {};
    return o.text || "";
  }
  const m = ED_TEXT_MAP[desc.id];
  if (!m) {
    const o = edit.ov[desc.id] || {};
    if (o.text != null) return o.text;
    const node = edFindNode(desc);
    return node ? node.innerText : "";
  }
  if (m.field) return edGetPath(content, m.field) || "";
  if (m.multiline) return edGetPath(content, m.multiline) || "";
  if (m.lines) return m.lines.map((p) => edGetPath(content, p) || "").join("\n");
  if (m.paras) return (edGetPath(content, m.paras) || []).join("\n\n");
  return "";
}

function edFindNode(sel) {
  if (!sel) return null;
  const root = document.querySelector(".preview-stack");
  if (!root) return null;
  if (sel.kind === "custom") return root.querySelector('[data-cid="' + sel.id + '"]');
  return root.querySelector('[data-eid="' + (window.CSS && CSS.escape ? CSS.escape(sel.id) : sel.id) + '"]');
}

function edDescFromNode(el) {
  const pageEl = el.closest("[data-page-id]");
  const page = pageEl ? pageEl.getAttribute("data-page-id") : null;
  const cid = el.getAttribute("data-cid");
  if (cid) return { kind: "custom", id: cid, type: el.getAttribute("data-edit"), label: el.getAttribute("data-elabel"), page };
  return { kind: "eid", id: el.getAttribute("data-eid"), type: el.getAttribute("data-edit"), label: el.getAttribute("data-elabel"), page };
}

// stable identity for a descriptor (used to dedupe / match the multi-selection)
function edKey(d) {
  if (!d) return "";
  return d.kind === "custom" ? "c:" + d.page + "/" + d.id : "e:" + d.id;
}
function edCssEsc(s) {return window.CSS && CSS.escape ? CSS.escape(s) : s;}

// Apply one override object's properties onto a node (base already restored).
function edApplyProps(node, o) {
  if (!o) return;
  if (o.text != null) node.textContent = o.text;
  if (o.dx || o.dy) node.style.transform = "translate(" + (o.dx || 0) + "px," + (o.dy || 0) + "px)";
  if (o.w != null) {node.style.width = o.w + "px";node.style.right = "auto";node.style.maxWidth = "none";}
  if (o.h != null) {node.style.height = o.h + "px";node.style.bottom = "auto";}
  if (o.fontSize != null) node.style.fontSize = o.fontSize + "px";
  if (o.lineHeight != null) node.style.lineHeight = o.lineHeight + "px";
  if (o.fontWeight != null) node.style.fontWeight = String(o.fontWeight);
  if (o.color != null) node.style.color = o.color;
  if (o.bg != null) node.style.background = o.bg;
  if (o.align != null) node.style.textAlign = o.align;
  if (o.hidden) node.style.display = "none";
}

// ============ Custom elements (rendered INSIDE each page by pages.jsx) ============

// A dropped-in stylized module. Rendered with fixed Deepchill styling; the user
// edits its text fields and freely moves / resizes it like any custom item.
function EdModuleBox({ it, attrs }) {
  const base = {
    position: "absolute", left: it.x, top: it.y, width: it.w, height: it.h,
    overflow: "hidden", borderRadius: 8, boxSizing: "border-box"
  };
  if (it.variant === "navyStat") {
    return (
      <div {...attrs} style={{ ...base, background: "#050A28", color: "#FFFFFF", padding: "20px 22px" }}>
        <div style={{ position: "absolute", top: 0, left: 22, width: 28, height: 3, background: "#FF0100" }} />
        <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1, marginTop: 6 }}>{it.value}</div>
        <div style={{ fontSize: 12, color: "#D0E2F6", marginTop: 8, fontWeight: 500, lineHeight: 1.35 }}>{it.label}</div>
      </div>);

  }
  if (it.variant === "callout") {
    return (
      <div {...attrs} style={{ ...base, background: "#D0E2F6", padding: "18px 22px" }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#050A28" }}>{it.kicker}</div>
        <div style={{ marginTop: 6, fontSize: 13.5, lineHeight: "20px", color: "#050A28", fontWeight: 500 }}>{it.body}</div>
      </div>);

  }
  if (it.variant === "quote") {
    return (
      <div {...attrs} style={{ ...base, background: "#F5F6F8", padding: "24px 20px 18px" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#FF0100" }} />
        <div style={{ fontSize: 13, lineHeight: "20px", color: "#15171C", fontStyle: "italic" }}>{"\u201C" + (it.quote || "") + "\u201D"}</div>
        <div style={{ marginTop: 8, fontSize: 11, color: "#6A707D" }}>{it.attribution}</div>
      </div>);

  }
  // accentCard (default)
  return (
    <div {...attrs} style={{ ...base, background: "#F5F6F8", padding: "24px 22px" }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: "40%", height: 4, background: "#FF0100" }} />
      <div style={{ fontSize: 17, fontWeight: 600, color: "#15171C", lineHeight: "22px", letterSpacing: "-0.01em" }}>{it.title}</div>
      <div style={{ marginTop: 8, fontSize: 12.5, lineHeight: "20px", color: "#3A3E47" }}>{it.body}</div>
    </div>);

}

function EdCustomItems({ items }) {
  if (!items || !items.length) return null;
  return (
    <React.Fragment>
      {items.map((it) => {
        const attrs = {
          "data-cid": it.id, "data-edit": it.type,
          "data-elabel": it.type === "image" ? "Added image" : it.type === "module" ? "Added module" : "Added text"
        };
        if (it.type === "module") {
          return <EdModuleBox key={it.id} it={it} attrs={attrs} />;
        }
        if (it.type === "image") {
          return (
            <div key={it.id} {...attrs} style={{
              position: "absolute", left: it.x, top: it.y, width: it.w, height: it.h,
              display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden"
            }}>
              {it.src ?
              <img src={it.src} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> :
              <span style={{ fontSize: 11, color: "#6A707D" }}>Image</span>}
            </div>);

        }
        return (
          <div key={it.id} {...attrs} style={{
            position: "absolute", left: it.x, top: it.y, width: it.w,
            fontSize: it.fontSize, fontWeight: it.fontWeight, color: it.color,
            lineHeight: 1.32, textAlign: it.align || "left", whiteSpace: "pre-wrap",
            letterSpacing: "-0.01em"
          }}>{it.text}</div>);

      })}
    </React.Fragment>);

}

// ============ Inspector ============
function EdNum({ label, value, onChange, step }) {
  return (
    <label className="ed-num">
      <span>{label}</span>
      <input type="number" value={value == null ? "" : value} step={step || 1}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
    </label>);

}

function EdSwatches({ value, options, onChange }) {
  return (
    <div className="ed-swatches">
      {options.map((o) =>
      <button key={o.v} title={o.name}
      className={"ed-swatch" + (value === o.v ? " on" : "") + (o.v === "transparent" ? " none" : "")}
      style={{ background: o.v === "transparent" ? "#fff" : o.v }}
      onClick={() => onChange(o.v)} />
      )}
      <input type="color" className="ed-swatch-custom"
      value={/^#[0-9a-fA-F]{6}$/.test(value || "") ? value : "#000000"}
      onChange={(e) => onChange(e.target.value)} />
    </div>);

}

function EdInspector({ sel, edit, content, setOv, setCustom, onText, onDelete, onReset, onSelectParent, onReplaceImage, onClose }) {
  const fileRef = useRef(null);
  const isEid = sel.kind === "eid";
  const o = isEid ? edit.ov[sel.id] || {} : null;
  const cust = !isEid ? (edit.custom[sel.page] || []).find((x) => x.id === sel.id) || {} : null;
  const node = edFindNode(sel);
  const hasParent = isEid && node && node.parentElement && node.parentElement.closest("[data-eid]");
  const type = sel.type;

  // live readout of current geometry for placeholder hints
  const curW = node ? Math.round(node.offsetWidth) : 0;
  const curH = node ? Math.round(node.offsetHeight) : 0;

  const pickImage = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      if (isEid) onReplaceImage(sel.id, r.result);else
      setCustom("src", r.result);
    };
    r.readAsDataURL(f);
    e.target.value = "";
  };

  return (
    <div className="ed-inspector ed-chrome">
      <div className="ed-insp-head">
        <div>
          <div className="ed-insp-kicker">{type}</div>
          <div className="ed-insp-title">{sel.label || sel.id}</div>
        </div>
        <button className="ed-insp-x" onClick={onClose}>×</button>
      </div>

      {hasParent &&
      <button className="ed-link" onClick={onSelectParent}>↥ Select containing module</button>
      }

      <div className="ed-insp-body">
        {/* BUILT-IN TEXT — edit the words */}
        {type === "text" && isEid && (
        edTextEditable(sel) ?
        <div className="ed-field">
              <span className="ed-flabel">Text</span>
              <textarea className="ed-textarea" rows={3} value={edGetText(content, edit, sel)}
          onChange={(e) => onText(e.target.value)} />
              <div className="ed-note">Tip: click this text on the page to type directly. Drag to move it.</div>
            </div> :

        <div className="ed-note">This text is set by the template — you can restyle or move it, but not retype it here.</div>)

        }

        {/* TEXT */}
        {type === "text" &&
        <React.Fragment>
            <div className="ed-row2">
              <EdNum label="Font size" value={o && o.fontSize != null ? o.fontSize : null}
            onChange={(v) => setOv("fontSize", v)} />
              <label className="ed-num">
                <span>Weight</span>
                <select value={o && o.fontWeight || ""} onChange={(e) => setOv("fontWeight", e.target.value === "" ? null : Number(e.target.value))}>
                  <option value="">—</option>
                  {ED_WEIGHTS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </label>
            </div>
            <div className="ed-field">
              <span className="ed-flabel">Text color</span>
              <EdSwatches value={o && o.color} options={ED_PALETTE} onChange={(v) => setOv("color", v)} />
            </div>
          </React.Fragment>
        }

        {/* BOX / MODULE (built-in) */}
        {(type === "box" || type === "module") && isEid &&
        <div className="ed-field">
            <span className="ed-flabel">Background</span>
            <EdSwatches value={o && o.bg} options={ED_BG_PALETTE} onChange={(v) => setOv("bg", v)} />
          </div>
        }

        {/* IMAGE (built-in slot) */}
        {type === "image" && isEid &&
        <div className="ed-field">
            <span className="ed-flabel">Image</span>
            <button className="ed-btn block" onClick={() => fileRef.current && fileRef.current.click()}>Replace image…</button>
            <input ref={fileRef} type="file" accept="image/*" onChange={pickImage} style={{ display: "none" }} />
          </div>
        }

        {/* CUSTOM TEXT */}
        {!isEid && type === "text" &&
        <React.Fragment>
            <div className="ed-field">
              <span className="ed-flabel">Text</span>
              <textarea className="ed-textarea" rows={3} value={cust.text || ""}
            onChange={(e) => setCustom("text", e.target.value)} />
            </div>
            <div className="ed-row2">
              <EdNum label="Font size" value={cust.fontSize} onChange={(v) => setCustom("fontSize", v)} />
              <label className="ed-num">
                <span>Weight</span>
                <select value={cust.fontWeight || 400} onChange={(e) => setCustom("fontWeight", Number(e.target.value))}>
                  {ED_WEIGHTS.map((w) => <option key={w} value={w}>{w}</option>)}
                </select>
              </label>
            </div>
            <div className="ed-field">
              <span className="ed-flabel">Color</span>
              <EdSwatches value={cust.color} options={ED_PALETTE} onChange={(v) => setCustom("color", v)} />
            </div>
            <div className="ed-field">
              <span className="ed-flabel">Align</span>
              <div className="ed-seg">
                {["left", "center", "right"].map((a) =>
              <button key={a} className={(cust.align || "left") === a ? "on" : ""} onClick={() => setCustom("align", a)}>{a[0].toUpperCase()}</button>
              )}
              </div>
            </div>
          </React.Fragment>
        }

        {/* CUSTOM IMAGE */}
        {!isEid && type === "image" &&
        <div className="ed-field">
            <span className="ed-flabel">Image</span>
            <button className="ed-btn block" onClick={() => fileRef.current && fileRef.current.click()}>{cust.src ? "Replace image…" : "Upload image…"}</button>
            <input ref={fileRef} type="file" accept="image/*" onChange={pickImage} style={{ display: "none" }} />
          </div>
        }

        {/* CUSTOM MODULE — edit its preset fields */}
        {!isEid && type === "module" &&
        (ED_MODULES.find((m) => m.variant === (cust && cust.variant)) || { fields: [] }).fields.map((f) =>
        <div className="ed-field" key={f.k}>
            <span className="ed-flabel">{f.label}</span>
            <textarea className="ed-textarea" rows={2} value={cust[f.k] || ""}
          onChange={(e) => setCustom(f.k, e.target.value)} />
          </div>
        )
        }

        {/* POSITION + SIZE */}
        <div className="ed-field">
          <span className="ed-flabel">{isEid ? "Nudge (from baseline)" : "Position"}</span>
          <div className="ed-row2">
            <EdNum label="X" value={isEid ? o.dx || 0 : cust.x} onChange={(v) => isEid ? setOv("dx", v || 0) : setCustom("x", v || 0)} />
            <EdNum label="Y" value={isEid ? o.dy || 0 : cust.y} onChange={(v) => isEid ? setOv("dy", v || 0) : setCustom("y", v || 0)} />
          </div>
        </div>
        {type !== "text" || !isEid ?
        <div className="ed-field">
            <span className="ed-flabel">Size</span>
            <div className="ed-row2">
              <EdNum label={"W (" + curW + ")"} value={isEid ? o.w : cust.w} onChange={(v) => isEid ? setOv("w", v) : setCustom("w", v)} />
              <EdNum label={"H (" + curH + ")"} value={isEid ? o.h : cust.h} onChange={(v) => isEid ? setOv("h", v) : setCustom("h", v)} />
            </div>
          </div> :

        <div className="ed-field">
            <span className="ed-flabel">Width (0 = auto)</span>
            <EdNum label={"W (" + curW + ")"} value={o.w} onChange={(v) => setOv("w", v)} />
          </div>
        }

        <div className="ed-actions">
          <button className="ed-btn danger" onClick={onDelete}>Delete</button>
          {isEid && <button className="ed-btn" onClick={onReset}>Reset</button>}
        </div>
        {isEid && o.hidden && <div className="ed-note">This element is hidden. Reset to bring it back.</div>}
      </div>
    </div>);

}

// ============ Multi-selection inspector ============
function EdMultiInspector({ list, onNudge, onAlign, onDistribute, onDelete, onClear }) {
  const n = list.length;
  return (
    <div className="ed-inspector ed-chrome">
      <div className="ed-insp-head">
        <div>
          <div className="ed-insp-kicker">Multiple</div>
          <div className="ed-insp-title">{n} items selected</div>
        </div>
        <button className="ed-insp-x" onClick={onClear}>×</button>
      </div>
      <div className="ed-insp-body">
        <div className="ed-note">Drag any selected item to move them together. Hold <b>Shift</b> while dragging to lock to one axis and keep alignment.</div>

        <div className="ed-field">
          <span className="ed-flabel">Align</span>
          <div className="ed-align-grid">
            <button className="ed-btn" onClick={() => onAlign("left")} title="Align left edges">⇤ Left</button>
            <button className="ed-btn" onClick={() => onAlign("hcenter")} title="Center horizontally">⇔ Center</button>
            <button className="ed-btn" onClick={() => onAlign("right")} title="Align right edges">Right ⇥</button>
            <button className="ed-btn" onClick={() => onAlign("top")} title="Align top edges">⇡ Top</button>
            <button className="ed-btn" onClick={() => onAlign("vcenter")} title="Center vertically">⇕ Middle</button>
            <button className="ed-btn" onClick={() => onAlign("bottom")} title="Align bottom edges">Bottom ⇣</button>
          </div>
        </div>

        {n >= 3 &&
        <div className="ed-field">
            <span className="ed-flabel">Distribute</span>
            <div className="ed-row2">
              <button className="ed-btn" onClick={() => onDistribute("h")}>Horizontally</button>
              <button className="ed-btn" onClick={() => onDistribute("v")}>Vertically</button>
            </div>
          </div>
        }

        <div className="ed-field">
          <span className="ed-flabel">Nudge all</span>
          <div className="ed-nudge-pad">
            <button className="ed-btn" onClick={() => onNudge(0, -8)}>↑</button>
            <div className="ed-row2">
              <button className="ed-btn" onClick={() => onNudge(-8, 0)}>←</button>
              <button className="ed-btn" onClick={() => onNudge(8, 0)}>→</button>
            </div>
            <button className="ed-btn" onClick={() => onNudge(0, 8)}>↓</button>
          </div>
        </div>

        <div className="ed-actions">
          <button className="ed-btn danger" onClick={onDelete}>Delete all</button>
          <button className="ed-btn" onClick={onClear}>Deselect</button>
        </div>
      </div>
    </div>);

}

// ============ Pages manager ============
function EdPagesMenu({ edit, onToggle, onResetPage, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    function h(e) {if (ref.current && !ref.current.contains(e.target)) onClose();}
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);
  return (
    <div className="ed-pagesmenu ed-chrome" ref={ref}>
      <div className="ed-pm-head">Pages</div>
      {ED_PAGE_LIST.map(([id, label]) => {
        const hidden = !!edit.hiddenPages[id];
        return (
          <div className="ed-pm-row" key={id}>
            <button className={"ed-pm-eye" + (hidden ? " off" : "")} onClick={() => onToggle(id)} title={hidden ? "Show page" : "Hide page"}>
              {hidden ? "🚫" : "👁"}
            </button>
            <span className={"ed-pm-label" + (hidden ? " muted" : "")}>{label}</span>
            <button className="ed-pm-reset" onClick={() => onResetPage(id)} title="Reset this page to baseline">Reset</button>
          </div>);

      })}
    </div>);

}

// ============ Module picker dropdown ============
function EdModulesMenu({ onAdd, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    function h(e) {if (ref.current && !ref.current.contains(e.target)) onClose();}
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [onClose]);
  return (
    <div className="ed-pagesmenu ed-chrome" ref={ref}>
      <div className="ed-pm-head">Add module</div>
      {ED_MODULES.map((m) =>
      <button className="ed-modrow" key={m.variant} onClick={() => onAdd(m.variant)}>
          <span className="ed-modrow-name">{m.label}</span>
          <span className="ed-modrow-desc">{m.desc}</span>
        </button>
      )}
    </div>);

}

// ============ Main editor ============
function BrochureEditor({ content, updateEdit, updateContent, setImage, editMode, scale }) {
  const edit = content._edit || { ov: {}, custom: {}, hiddenPages: {} };
  const [selList, setSelList] = useState([]);
  const [showPages, setShowPages] = useState(false);
  const [showModules, setShowModules] = useState(false);
  const [tbPos, setTbPos] = useState(null);
  const tbRef = useRef(null);
  const tbDragRef = useRef(null);
  const selListRef = useRef([]);
  const overlayRef = useRef(null);
  const handlesRef = useRef(null);
  const outlineRefs = useRef({});
  const addFileRef = useRef(null);
  const dragRef = useRef(null);
  const editingNodeRef = useRef(null);
  const editingDescRef = useRef(null);
  selListRef.current = selList;
  const sel = selList.length === 1 ? selList[0] : null;

  function selectOne(d) {const l = d ? [d] : [];selListRef.current = l;setSelList(l);}
  function clearSel() {selListRef.current = [];setSelList([]);}
  function setSel(d) {selectOne(d);} // legacy single-select shim
  function isSelectedKey(k) {return selListRef.current.some((s) => edKey(s) === k);}
  function toggleSel(d) {
    const k = edKey(d);
    const cur = selListRef.current;
    const next = cur.some((s) => edKey(s) === k) ? cur.filter((s) => edKey(s) !== k) : cur.concat([d]);
    selListRef.current = next;setSelList(next);
    return next;
  }

  // ---- apply overrides + page visibility imperatively after every render ----
  useLayoutEffect(() => {
    const root = document.querySelector(".preview-stack");
    if (!root) return;
    root.querySelectorAll("[data-eid]").forEach((n) => {
      if (n === editingNodeRef.current) return;
      if (n.__baseCss == null) n.__baseCss = n.getAttribute("style") || "";
      n.setAttribute("style", n.__baseCss);
      edApplyProps(n, edit.ov[n.getAttribute("data-eid")]);
    });
    root.querySelectorAll("[data-page-id]").forEach((p) => {
      if (p.__baseDisp === undefined) p.__baseDisp = p.style.display || "";
      p.style.display = edit.hiddenPages[p.getAttribute("data-page-id")] ? "none" : p.__baseDisp;
    });
    placeOverlay();
  });

  function placeOverlay() {
    const layer = overlayRef.current;
    if (!layer) return;
    const list = selListRef.current;
    if (!editMode || !list.length) {layer.style.display = "none";return;}
    layer.style.display = "block";
    // position one outline box per selected element
    list.forEach((d) => {
      const node = edFindNode(d);
      const box = outlineRefs.current[edKey(d)];
      if (!box) return;
      if (!node) {box.style.display = "none";return;}
      const r = node.getBoundingClientRect();
      box.style.display = "block";
      box.style.left = r.left + "px";
      box.style.top = r.top + "px";
      box.style.width = r.width + "px";
      box.style.height = r.height + "px";
    });
    // resize handles only when exactly one item is selected
    const hr = handlesRef.current;
    if (hr) {
      const node = list.length === 1 ? edFindNode(list[0]) : null;
      if (node) {
        const r = node.getBoundingClientRect();
        hr.style.display = "block";
        hr.style.left = r.left + "px";
        hr.style.top = r.top + "px";
        hr.style.width = r.width + "px";
        hr.style.height = r.height + "px";
      } else {hr.style.display = "none";}
    }
  }

  // reposition overlay on scroll / resize
  useEffect(() => {
    if (!editMode) {finishEdit();clearSel();return;}
    const pv = document.querySelector(".preview");
    const onScroll = () => placeOverlay();
    if (pv) pv.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      if (pv) pv.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line
  }, [editMode]);

  // ---- selection + drag delegation ----
  useEffect(() => {
    if (!editMode) return;
    function onDown(e) {
      if (e.button !== 0) return;
      // While inline-editing text: clicks inside the field place the caret;
      // a click anywhere else commits the edit, then proceeds normally.
      if (editingNodeRef.current) {
        if (editingNodeRef.current.contains(e.target)) return;
        finishEdit();
      }
      const handle = e.target.closest("[data-ed-handle]");
      if (handle) {e.preventDefault();startResize(e, handle.getAttribute("data-ed-handle"));return;}
      if (e.target.closest(".ed-chrome")) return;
      const el = e.target.closest(".preview-stack [data-eid], .preview-stack [data-cid]");
      if (!el) {if (!e.shiftKey) clearSel();return;}
      e.preventDefault();
      const desc = edDescFromNode(el);
      const k = edKey(desc);
      const additive = e.shiftKey;
      const already = isSelectedKey(k);

      if (additive) {
        // Shift+click toggles this item in/out of the multi-selection.
        // If it ends up selected, allow an immediate group drag.
        const next = already ? selListRef.current.filter((s) => edKey(s) !== k) : selListRef.current.concat([desc]);
        selListRef.current = next;setSelList(next);
        if (!already) startGroupMove(e, next, { onClick: null });
        return;
      }

      if (already && selListRef.current.length > 1) {
        // Dragging a member of a multi-selection moves the whole group.
        startGroupMove(e, selListRef.current, {
          onClick: () => selectOne(desc) // a plain click collapses to just this item
        });
        return;
      }

      // Single selection (default).
      selectOne(desc);
      const cx = e.clientX,cy = e.clientY;
      startGroupMove(e, [desc], { onClick: edTextEditable(desc) ? () => beginEdit(desc, el, cx, cy) : null });
    }
    document.addEventListener("mousedown", onDown, true);
    return () => {
      document.removeEventListener("mousedown", onDown, true);
    };
    // eslint-disable-next-line
  }, [editMode, scale, content]);

  // ---- inline text editing ----
  function beginEdit(desc, node, clickX, clickY) {
    if (!node) return;
    if (editingNodeRef.current && editingNodeRef.current !== node) finishEdit();
    editingNodeRef.current = node;
    editingDescRef.current = desc;
    node.setAttribute("contenteditable", "true");
    node.style.cursor = "text";
    node.style.whiteSpace = node.style.whiteSpace || "pre-wrap";
    node.focus();
    try {
      const s = window.getSelection();
      s.removeAllRanges();
      let placed = false;
      // place caret where the user clicked, if we have a point
      if (clickX != null) {
        let r = null;
        if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(clickX, clickY);else
        if (document.caretPositionFromPoint) {
          const cp = document.caretPositionFromPoint(clickX, clickY);
          if (cp) {r = document.createRange();r.setStart(cp.offsetNode, cp.offset);r.collapse(true);}
        }
        if (r && node.contains(r.startContainer)) {s.addRange(r);placed = true;}
      }
      if (!placed) {const r = document.createRange();r.selectNodeContents(node);s.addRange(r);}
    } catch (err) {}
    node.addEventListener("blur", onEditBlur);
    node.addEventListener("keydown", onEditKey);
  }
  function onEditBlur() {finishEdit();}
  function onEditKey(e) {
    if (e.key === "Escape") {e.preventDefault();finishEdit();}
  }
  function finishEdit() {
    const node = editingNodeRef.current;
    const desc = editingDescRef.current;
    if (!node) return;
    editingNodeRef.current = null;
    editingDescRef.current = null;
    node.removeEventListener("blur", onEditBlur);
    node.removeEventListener("keydown", onEditKey);
    node.removeAttribute("contenteditable");
    node.style.cursor = "";
    const text = (node.innerText || "").replace(/\u00A0/g, " ").replace(/\n+$/, "");
    applyTextEdit(desc, text);
  }
  function applyTextEdit(desc, text) {
    if (!desc) return;
    if (desc.kind === "custom") {
      updateEdit((ed) => {
        const o = (ed.custom[desc.page] || []).find((x) => x.id === desc.id);
        if (o) o.text = text;
      });
      return;
    }
    const m = ED_TEXT_MAP[desc.id];
    if (m && updateContent) {
      updateContent((n) => {
        if (m.field) edSetPath(n, m.field, text);else
        if (m.multiline) edSetPath(n, m.multiline, text);else
        if (m.lines) {
          const parts = text.split("\n");
          m.lines.forEach((p, i) => edSetPath(n, p, parts[i] != null ? parts[i] : ""));
        } else if (m.paras) {
          const arr = text.split(/\n+/).map((s) => s.trim()).filter(Boolean);
          edSetPath(n, m.paras, arr.length ? arr : [""]);
        }
      });
    } else {
      updateEdit((ed) => {ed.ov[desc.id] = Object.assign({}, ed.ov[desc.id], { text });});
    }
  }

  function getBaseGeom(desc, node) {
    if (desc.kind === "eid") {
      const o = edit.ov[desc.id] || {};
      return {
        dx: o.dx || 0, dy: o.dy || 0,
        w: o.w != null ? o.w : node.offsetWidth,
        h: o.h != null ? o.h : node.offsetHeight,
        font: o.fontSize != null ? o.fontSize : parseFloat(getComputedStyle(node).fontSize) || 16
      };
    }
    const c = (edit.custom[desc.page] || []).find((x) => x.id === desc.id) || {};
    return { dx: c.x || 0, dy: c.y || 0, w: c.w || node.offsetWidth, h: c.h || node.offsetHeight, font: c.fontSize || 16 };
  }

  function startGroupMove(e, list, opts) {
    opts = opts || {};
    const sx = e.clientX,sy = e.clientY;
    const items = list.map((desc) => {
      const node = edFindNode(desc);
      return node ? { desc, node, g: getBaseGeom(desc, node) } : null;
    }).filter(Boolean);
    if (!items.length) return;
    let moved = false;
    function move(ev) {
      let ddx = (ev.clientX - sx) / scale;
      let ddy = (ev.clientY - sy) / scale;
      if (Math.abs(ddx) + Math.abs(ddy) > 3) moved = true;
      if (!moved) return;
      // Hold Shift to lock to one axis — keeps items aligned to their row/column.
      if (ev.shiftKey) {
        if (Math.abs(ddx) >= Math.abs(ddy)) ddy = 0;else ddx = 0;
      }
      items.forEach((it) => {
        const ndx = edRound(it.g.dx + ddx),ndy = edRound(it.g.dy + ddy);
        it.ndx = ndx;it.ndy = ndy;
        if (it.desc.kind === "eid") it.node.style.transform = "translate(" + ndx + "px," + ndy + "px)";else
        {it.node.style.left = ndx + "px";it.node.style.top = ndy + "px";}
      });
      placeOverlay();
    }
    function up() {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
      if (!moved) {if (opts.onClick) opts.onClick();return;}
      commitGroupGeom(items.map((it) => ({ desc: it.desc, ndx: it.ndx, ndy: it.ndy })));
    }
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
  }

  // Commit a batch of {desc, ndx, ndy} position changes in a single history step.
  function commitGroupGeom(changes) {
    updateEdit((ed) => {
      changes.forEach(({ desc, ndx, ndy }) => {
        if (desc.kind === "eid") {
          ed.ov[desc.id] = Object.assign({}, ed.ov[desc.id], { dx: ndx, dy: ndy });
        } else {
          const arr = ed.custom[desc.page] || [];
          const o = arr.find((x) => x.id === desc.id);
          if (o) {o.x = ndx;o.y = ndy;}
        }
      });
    });
  }

  function startResize(e, handleId) {
    const desc = selListRef.current.length === 1 ? selListRef.current[0] : null;
    if (!desc) return;
    const node = edFindNode(desc);
    if (!node) return;
    const def = ED_HANDLES.find((h) => h[0] === handleId);
    const sgnX = def[1],sgnY = def[2];
    const sx = e.clientX,sy = e.clientY;
    const g = getBaseGeom(desc, node);
    const isText = desc.type === "text";
    let pending = {};
    function move(ev) {
      const ddx = (ev.clientX - sx) / scale;
      const ddy = (ev.clientY - sy) / scale;
      if (isText && sgnY !== 0) {
        // scale font
        const ratio = 1 + sgnY * ddy / Math.max(g.h, 1);
        const nf = edClamp(edRound(g.font * ratio), 8, 260);
        node.style.fontSize = nf + "px";
        pending = desc.kind === "eid" ? { fontSize: nf } : { fontSize: nf };
      } else if (isText) {
        // horizontal -> width (box wrap)
        let nw = g.w,ndx = g.dx;
        if (sgnX > 0) nw = g.w + ddx;else {nw = g.w - ddx;ndx = g.dx + ddx;}
        nw = edClamp(edRound(nw), 24, 2000);
        node.style.width = nw + "px";node.style.right = "auto";node.style.maxWidth = "none";
        if (sgnX < 0) {
          if (desc.kind === "eid") node.style.transform = "translate(" + edRound(ndx) + "px," + g.dy + "px)";else
          node.style.left = edRound(ndx) + "px";
        }
        pending = desc.kind === "eid" ?
        { w: nw, dx: edRound(ndx), dy: g.dy } :
        { w: nw, x: edRound(ndx) };
      } else {
        // box / image free resize
        let nw = g.w,nh = g.h,ndx = g.dx,ndy = g.dy;
        if (sgnX > 0) nw = g.w + ddx;else if (sgnX < 0) {nw = g.w - ddx;ndx = g.dx + ddx;}
        if (sgnY > 0) nh = g.h + ddy;else if (sgnY < 0) {nh = g.h - ddy;ndy = g.dy + ddy;}
        nw = edClamp(edRound(nw), 20, 2000);nh = edClamp(edRound(nh), 20, 2000);
        node.style.width = nw + "px";node.style.height = nh + "px";
        node.style.right = "auto";node.style.bottom = "auto";node.style.maxWidth = "none";
        if (desc.kind === "eid") node.style.transform = "translate(" + edRound(ndx) + "px," + edRound(ndy) + "px)";else
        {node.style.left = edRound(ndx) + "px";node.style.top = edRound(ndy) + "px";}
        pending = desc.kind === "eid" ?
        { w: nw, h: nh, dx: edRound(ndx), dy: edRound(ndy) } :
        { w: nw, h: nh, x: edRound(ndx), y: edRound(ndy) };
      }
      placeOverlay();
    }
    function up() {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
      if (Object.keys(pending).length) commitGeom(desc, pending);
    }
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
  }

  function commitGeom(desc, patch) {
    if (desc.kind === "eid") {
      updateEdit((ed) => {ed.ov[desc.id] = Object.assign({}, ed.ov[desc.id], patch);});
    } else {
      updateEdit((ed) => {
        const arr = ed.custom[desc.page] || [];
        const o = arr.find((x) => x.id === desc.id);
        if (o) Object.assign(o, patch);
      });
    }
  }

  // ---- inspector setters ----
  const setOv = (k, v) => updateEdit((ed) => {
    const o = Object.assign({}, ed.ov[sel.id]);
    if (v == null) delete o[k];else o[k] = v;
    ed.ov[sel.id] = o;
  });
  const setCustom = (k, v) => updateEdit((ed) => {
    const arr = ed.custom[sel.page] || [];
    const o = arr.find((x) => x.id === sel.id);
    if (o) o[k] = v;
  });

  const deleteSel = () => {
    if (!sel) return;
    if (sel.kind === "eid") {
      updateEdit((ed) => {ed.ov[sel.id] = Object.assign({}, ed.ov[sel.id], { hidden: true });});
    } else {
      updateEdit((ed) => {ed.custom[sel.page] = (ed.custom[sel.page] || []).filter((x) => x.id !== sel.id);});
      setSel(null);
    }
  };
  const resetSel = () => {
    if (!sel || sel.kind !== "eid") return;
    updateEdit((ed) => {delete ed.ov[sel.id];});
  };
  const selectParent = () => {
    const node = edFindNode(sel);
    const p = node && node.parentElement && node.parentElement.closest("[data-eid]");
    if (p) {selectOne(edDescFromNode(p));}
  };

  // ---- multi-selection group actions ----
  function selGeomItems() {
    return selListRef.current.map((desc) => {
      const node = edFindNode(desc);
      if (!node) return null;
      return { desc, node, g: getBaseGeom(desc, node), r: node.getBoundingClientRect() };
    }).filter(Boolean);
  }
  function nudgeAll(dx, dy) {
    const changes = selGeomItems().map((it) => ({ desc: it.desc, ndx: edRound(it.g.dx + dx), ndy: edRound(it.g.dy + dy) }));
    if (changes.length) commitGroupGeom(changes);
  }
  function alignSel(mode) {
    const items = selGeomItems();
    if (items.length < 2) return;
    const minL = Math.min.apply(null, items.map((it) => it.r.left));
    const maxR = Math.max.apply(null, items.map((it) => it.r.right));
    const minT = Math.min.apply(null, items.map((it) => it.r.top));
    const maxB = Math.max.apply(null, items.map((it) => it.r.bottom));
    const cx = (minL + maxR) / 2,cy = (minT + maxB) / 2;
    const changes = items.map((it) => {
      let ddx = 0,ddy = 0;
      if (mode === "left") ddx = minL - it.r.left;else
      if (mode === "right") ddx = maxR - it.r.right;else
      if (mode === "hcenter") ddx = cx - (it.r.left + it.r.right) / 2;else
      if (mode === "top") ddy = minT - it.r.top;else
      if (mode === "bottom") ddy = maxB - it.r.bottom;else
      if (mode === "vcenter") ddy = cy - (it.r.top + it.r.bottom) / 2;
      return { desc: it.desc, ndx: edRound(it.g.dx + ddx / scale), ndy: edRound(it.g.dy + ddy / scale) };
    });
    commitGroupGeom(changes);
  }
  function distributeSel(axis) {
    const items = selGeomItems();
    if (items.length < 3) return;
    const center = (r) => axis === "h" ? (r.left + r.right) / 2 : (r.top + r.bottom) / 2;
    items.sort((a, b) => center(a.r) - center(b.r));
    const first = center(items[0].r),last = center(items[items.length - 1].r);
    const step = (last - first) / (items.length - 1);
    const changes = items.map((it, i) => {
      const d = first + step * i - center(it.r);
      return axis === "h" ?
      { desc: it.desc, ndx: edRound(it.g.dx + d / scale), ndy: edRound(it.g.dy) } :
      { desc: it.desc, ndx: edRound(it.g.dx), ndy: edRound(it.g.dy + d / scale) };
    });
    commitGroupGeom(changes);
  }
  function deleteSelAll() {
    const list = selListRef.current.slice();
    updateEdit((ed) => {
      list.forEach((desc) => {
        if (desc.kind === "eid") ed.ov[desc.id] = Object.assign({}, ed.ov[desc.id], { hidden: true });else
        ed.custom[desc.page] = (ed.custom[desc.page] || []).filter((x) => x.id !== desc.id);
      });
    });
    clearSel();
  }

  // ---- toolbar actions ----
  function targetPage() {
    const pages = Array.prototype.slice.call(document.querySelectorAll(".preview-stack [data-page-id]")).
    filter((p) => p.style.display !== "none");
    if (!pages.length) return "cover";
    const mid = window.innerHeight / 2;
    let best = pages[0],bd = Infinity;
    pages.forEach((p) => {const r = p.getBoundingClientRect();const c = (r.top + r.bottom) / 2;const d = Math.abs(c - mid);if (d < bd) {bd = d;best = p;}});
    return best.getAttribute("data-page-id");
  }
  const addText = () => {
    const page = targetPage();
    const id = edUid();
    updateEdit((ed) => {
      if (!ed.custom[page]) ed.custom[page] = [];
      const n = ed.custom[page].length;
      ed.custom[page].push({ id, type: "text", x: 64 + n * 16, y: 120 + n * 16, w: 320, text: "New text", fontSize: 16, fontWeight: 500, color: "#15171C", align: "left" });
    });
    const d = { kind: "custom", id, type: "text", label: "Added text", page };
    selectOne(d);
  };
  const addModule = (variant) => {
    const cfg = ED_MODULES.find((m) => m.variant === variant);
    if (!cfg) return;
    const page = targetPage();
    const id = edUid();
    updateEdit((ed) => {
      if (!ed.custom[page]) ed.custom[page] = [];
      const n = ed.custom[page].length;
      const item = { id, type: "module", variant, x: 64 + n * 16, y: 150 + n * 16, w: cfg.w, h: cfg.h };
      cfg.fields.forEach((f) => {item[f.k] = f.default;});
      ed.custom[page].push(item);
    });
    selectOne({ kind: "custom", id, type: "module", label: cfg.label, page });
    setShowModules(false);
  };
  const addImage = () => addFileRef.current && addFileRef.current.click();
  const onAddImageFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const page = targetPage();
      const id = edUid();
      updateEdit((ed) => {
        if (!ed.custom[page]) ed.custom[page] = [];
        const n = ed.custom[page].length;
        ed.custom[page].push({ id, type: "image", x: 80 + n * 16, y: 140 + n * 16, w: 240, h: 180, src: r.result });
      });
      const d = { kind: "custom", id, type: "image", label: "Added image", page };
      selectOne(d);
    };
    r.readAsDataURL(f);
    e.target.value = "";
  };

  const togglePage = (id) => updateEdit((ed) => {
    if (ed.hiddenPages[id]) delete ed.hiddenPages[id];else ed.hiddenPages[id] = true;
  });
  const resetPage = (id) => {
    if (!confirm("Reset " + id + " to its baseline? This clears moves, resizes, colors and added elements on that page.")) return;
    updateEdit((ed) => {
      Object.keys(ed.ov).forEach((k) => {if (k === id || k.indexOf(id + ".") === 0) delete ed.ov[k];});
      ed.custom[id] = [];
      delete ed.hiddenPages[id];
    });
    if (sel && (sel.page === id || sel.id && sel.id.indexOf(id + ".") === 0 || sel.id === id)) clearSel();
  };

  if (!editMode) return null;

  // ---- draggable toolbar ----
  function onToolbarDragStart(e) {
    if (!tbRef.current) return;
    e.preventDefault();
    const rect = tbRef.current.getBoundingClientRect();
    tbDragRef.current = { ox: e.clientX - rect.left, oy: e.clientY - rect.top };
    setTbPos({ x: rect.left, y: rect.top });
    function move(ev) {
      const x = Math.max(4, Math.min(window.innerWidth - 80, ev.clientX - tbDragRef.current.ox));
      const y = Math.max(4, Math.min(window.innerHeight - 40, ev.clientY - tbDragRef.current.oy));
      setTbPos({ x, y });
    }
    function up() {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
    }
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
  }

  return (
    <React.Fragment>
      <div ref={tbRef} className="ed-toolbar ed-chrome" data-comment-anchor="8c478224ba-div-958-7"
        style={tbPos ? { position: "fixed", left: tbPos.x, top: tbPos.y, margin: 0 } : undefined}>
        <span className="ed-tb-grip" title="Drag to move this toolbar" onMouseDown={onToolbarDragStart}>⠿</span>
        <span className="ed-tb-title" title="Click to select · Shift-click to multi-select · drag to move · Shift-drag locks alignment">Edit</span>
        <button className="ed-btn" onClick={addText}>+ Text</button>
        <button className="ed-btn" onClick={addImage}>+ Image</button>
        <div className="ed-menu-wrap">
          <button className="ed-btn" onClick={() => setShowModules((v) => !v)}>+ Module ▾</button>
          {showModules && <EdModulesMenu onAdd={addModule} onClose={() => setShowModules(false)} />}
        </div>
        <div className="ed-menu-wrap">
          <button className="ed-btn" onClick={() => setShowPages((v) => !v)}>Pages ▾</button>
          {showPages && <EdPagesMenu edit={edit} onToggle={togglePage} onResetPage={resetPage} onClose={() => setShowPages(false)} />}
        </div>
        <input ref={addFileRef} type="file" accept="image/*" onChange={onAddImageFile} style={{ display: "none" }} />
      </div>

      {ReactDOM.createPortal(
        <div ref={overlayRef} className="ed-overlay ed-chrome" style={{ display: "none" }}>
          {selList.map((d) =>
          <div
            key={edKey(d)}
            ref={(el) => {if (el) outlineRefs.current[edKey(d)] = el;else delete outlineRefs.current[edKey(d)];}}
            className="ed-outline-box"
            style={{ display: "none" }} />

          )}
          <div ref={handlesRef} className="ed-handles" style={{ display: "none" }}>
            {ED_HANDLES.map(([id]) =>
            <div key={id} className={"ed-handle h-" + id} data-ed-handle={id} />
            )}
          </div>
        </div>,
        document.body
      )}

      {sel &&
      <EdInspector
        sel={sel} edit={edit} content={content}
        setOv={setOv} setCustom={setCustom}
        onText={(t) => applyTextEdit(sel, t)}
        onDelete={deleteSel} onReset={resetSel} onSelectParent={selectParent}
        onReplaceImage={setImage}
        onClose={clearSel} />

      }

      {selList.length > 1 &&
      <EdMultiInspector
        list={selList}
        onNudge={nudgeAll}
        onAlign={alignSel}
        onDistribute={distributeSel}
        onDelete={deleteSelAll}
        onClear={clearSel} />

      }
    </React.Fragment>);

}

window.EdCustomItems = EdCustomItems;
window.BrochureEditor = BrochureEditor;