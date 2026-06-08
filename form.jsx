// form.jsx — Form primitives, AI helpers, per-section bodies.
// Exposes: window.FormPane, window.AppIcon

const { useState, useRef } = React;

// ============ Brand voice for AI ============

const VOICE_RULES = [
  "You are writing copy for Deepchill, a maker of commercial slurry-ice systems for fishing vessels.",
  "Voice: confident, technical, plain-spoken. Sentence case. Periods on headlines.",
  "No emoji. No exclamation points. No question-form headlines. No hype words",
  "(revolutionize, world-class, cutting-edge, seamless, unleash, game-changer, etc.).",
  "Lead with concrete numbers and capabilities. Be specific and grounded.",
].join(" ");

async function callClaude(prompt) {
  if (!window.claude || !window.claude.complete) {
    throw new Error("AI is unavailable in this environment.");
  }
  return await window.claude.complete(prompt);
}

async function aiPolish(text, extra) {
  const prompt =
    VOICE_RULES +
    "\n\nRewrite the following copy in the Deepchill voice. Keep the meaning and approximate length. " +
    "Preserve paragraph breaks (blank lines). Return only the rewritten copy, no preamble.\n" +
    (extra ? extra + "\n" : "") +
    "\nCOPY:\n" + text;
  return (await callClaude(prompt)).trim();
}

async function aiCaption(label, context) {
  const prompt =
    VOICE_RULES +
    "\n\nWrite a single short caption or label, 5 to 9 words, in the Deepchill voice. " +
    "Return only the caption, no quotes, no preamble.\n" +
    (context ? "Context: " + context + "\n" : "") +
    "Current text: " + label;
  return (await callClaude(prompt)).trim().replace(/^["']|["']$/g, "");
}

async function aiExecSummary(notes) {
  const prompt =
    VOICE_RULES +
    "\n\nDraft an executive summary for a Deepchill vessel proposal based on the notes below. " +
    "Write exactly 5 short paragraphs separated by blank lines. Each paragraph 2 to 4 sentences. " +
    "Lead with numbers where possible. Return only the paragraphs.\n\nNOTES:\n" + notes;
  return (await callClaude(prompt)).trim();
}

// ============ Icons ============

function AppIcon({ name, size }) {
  const s = size || 14;
  const common = { width: s, height: s, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "sparkle":
      return <svg {...common}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></svg>;
    case "up":
      return <svg {...common}><path d="M18 15l-6-6-6 6" /></svg>;
    case "down":
      return <svg {...common}><path d="M6 9l6 6 6-6" /></svg>;
    case "trash":
      return <svg {...common}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "caret":
      return <svg {...common} width={s} height={s}><path d="M6 9l6 6 6-6" /></svg>;
    case "download":
      return <svg {...common}><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>;
    case "save":
      return <svg {...common}><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" /><path d="M17 21v-8H7v8M7 3v5h8" /></svg>;
    case "sliders":
      return <svg {...common}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>;
    case "folder":
      return <svg {...common}><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>;
    case "undo":
      return <svg {...common}><path d="M3 7v6h6" /><path d="M3.5 13a9 9 0 1 0 2.6-7.6L3 8" /></svg>;
    case "redo":
      return <svg {...common}><path d="M21 7v6h-6" /><path d="M20.5 13a9 9 0 1 1-2.6-7.6L21 8" /></svg>;
    default:
      return null;
  }
}

// ============ Primitives ============

function Field({ label, ai, hint, warnings, children }) {
  return (
    <div className="field">
      <div className="field-label-row">
        <span className="field-label">{label}</span>
        {ai && (
          <button className="field-ai" onClick={ai.onClick} disabled={ai.busy}>
            <span className="sparkle"><AppIcon name="sparkle" size={12} /></span>
            {ai.busy ? "Working…" : ai.label}
          </button>
        )}
      </div>
      {children}
      {hint && <div className="field-hint">{hint}</div>}
      {warnings && warnings.length > 0 && (
        <ul className="field-warnings">
          {warnings.map((w, i) => <li key={i}>{w}</li>)}
        </ul>
      )}
    </div>
  );
}

function TextField({ label, value, onChange, multiline, rows, placeholder, hint, lint, isHeadline, isLabel, ai }) {
  const [busy, setBusy] = useState(false);
  const warnings = lint ? window.lintCopy(value, { isHeadline, isLabel }) : null;

  const aiConfig = ai
    ? {
        label: ai.label || "Polish",
        busy,
        onClick: async () => {
          if (busy) return;
          setBusy(true);
          try {
            const out = await ai.run(value);
            if (out) onChange(out);
          } catch (e) {
            alert(e.message || "AI request failed.");
          } finally {
            setBusy(false);
          }
        },
      }
    : null;

  return (
    <Field label={label} ai={aiConfig} hint={hint} warnings={warnings}>
      {multiline ? (
        <textarea
          className="field-textarea"
          value={value}
          rows={rows || 4}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="field-input"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

function ImageField({ label, value, onChange, hint }) {
  const inputRef = useRef(null);
  const onFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };
  return (
    <Field label={label} hint={hint}>
      <div className="imgfield">
        <div className="imgfield-preview">
          {value
            ? <img src={value} alt="" />
            : <span className="imgfield-preview-empty">No image</span>}
        </div>
        <div className="imgfield-actions">
          <label>
            {value ? "Replace" : "Upload"}
            <input ref={inputRef} type="file" accept="image/*" onChange={onFile} style={{ display: "none" }} />
          </label>
          {value && <button onClick={() => onChange("")}>Remove</button>}
        </div>
      </div>
    </Field>
  );
}

function Repeater({ label, items, onChange, max, makeItem, renderItem }) {
  const move = (i, dir) => {
    const next = items.slice();
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    const tmp = next[i]; next[i] = next[j]; next[j] = tmp;
    onChange(next);
  };
  const remove = (i) => {
    const next = items.slice();
    next.splice(i, 1);
    onChange(next);
  };
  const add = () => {
    if (max && items.length >= max) return;
    onChange(items.concat([makeItem ? makeItem() : {}]));
  };
  const update = (i, patch) => {
    const next = items.slice();
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };

  return (
    <div className="rep">
      {items.map((it, i) => (
        <div className="rep-item" key={i}>
          <div className="rep-toolbar">
            <span className="rep-label">{label} {i + 1}</span>
            <div className="rep-actions">
              <button className="rep-btn" onClick={() => move(i, -1)} disabled={i === 0} title="Move up"><AppIcon name="up" size={12} /></button>
              <button className="rep-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} title="Move down"><AppIcon name="down" size={12} /></button>
              <button className="rep-btn" onClick={() => remove(i)} title="Delete"><AppIcon name="trash" size={12} /></button>
            </div>
          </div>
          {renderItem(it, (patch) => update(i, patch), i)}
        </div>
      ))}
      <button className="rep-add" onClick={add} disabled={max && items.length >= max}>
        + Add {label.toLowerCase()}{max ? "  (" + items.length + "/" + max + ")" : ""}
      </button>
    </div>
  );
}

function SectionHead({ title, desc }) {
  return (
    <div className="form-section-head">
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
    </div>
  );
}

// ============ Section bodies ============

function SectionMeta({ content, patch }) {
  const m = content.meta;
  const set = (k) => (v) => patch({ meta: { ...m, [k]: v } });
  return (
    <div>
      <SectionHead title="Project info" desc="Identifies the proposal. The client and vessel appear in the cover's “Prepared for” block." />
      <TextField label="Project name" value={m.projectName} onChange={set("projectName")} hint="Shows in the toolbar and is the PDF filename." />
      <TextField label="Client name" value={m.clientName} onChange={set("clientName")} />
      <TextField label="Vessel name" value={m.vesselName} onChange={set("vesselName")} />
      <div className="field-grid-2">
        <TextField label="Prepared date" value={m.preparedDate} onChange={set("preparedDate")} />
        <TextField label="Prepared by" value={m.preparedBy} onChange={set("preparedBy")} />
      </div>
    </div>
  );
}

function SectionCover({ content, patch }) {
  const c = content.cover;
  const set = (k) => (v) => patch({ cover: { ...c, [k]: v } });
  return (
    <div>
      <SectionHead title="Cover" desc="The navy hero, tagline, and three stat cards." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel
        ai={{ run: (t) => aiCaption(t, "Brochure cover eyebrow for a slurry-ice system") }} />
      <div className="field-grid-2">
        <TextField label="Title line 1" value={c.titleLine1} onChange={set("titleLine1")} isHeadline />
        <TextField label="Title line 2" value={c.titleLine2} onChange={set("titleLine2")} isHeadline />
      </div>
      <TextField label="Subtitle" value={c.subtitle} onChange={set("subtitle")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
      <TextField label="Tagline" value={c.tagline} onChange={set("tagline")} isHeadline
        ai={{ run: (t) => aiPolish(t, "This is a large display tagline. Keep it under 9 words.") }} />
      <Field label="Stat cards (max 3)">
        <Repeater
          label="Stat"
          items={c.stats}
          max={3}
          onChange={(v) => set("stats")(v)}
          makeItem={() => ({ value: "", label: "" })}
          renderItem={(it, up) => (
            <React.Fragment>
              <TextField label="Value" value={it.value} onChange={(v) => up({ value: v })} />
              <TextField label="Label" value={it.label} onChange={(v) => up({ label: v })} isLabel
                ai={{ label: "Suggest", run: (t) => aiCaption(t, "Stat card label, value is " + it.value) }} />
            </React.Fragment>
          )}
        />
      </Field>
      <ImageField label="Hero image" value={c.heroImage} onChange={set("heroImage")}
        hint="Sits below the tagline and stat cards. Contained, never cropped." />
    </div>
  );
}

function SectionExec({ content, patch }) {
  const c = content.exec;
  const [notes, setNotes] = useState("");
  const [drafting, setDrafting] = useState(false);
  const set = (k) => (v) => patch({ exec: { ...c, [k]: v } });

  const bodyText = (c.paragraphs || []).join("\n\n");
  const setBody = (text) => {
    const paras = text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
    set("paragraphs")(paras.length ? paras : [""]);
  };

  const draft = async () => {
    if (!notes.trim() || drafting) return;
    setDrafting(true);
    try {
      const out = await aiExecSummary(notes);
      setBody(out);
    } catch (e) {
      alert(e.message || "AI request failed.");
    } finally {
      setDrafting(false);
    }
  };

  return (
    <div>
      <SectionHead title="Executive summary" desc="One headline and the body. Separate paragraphs with a blank line." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel />
      <TextField label="Headline" value={c.title} onChange={set("title")} multiline rows={2} isHeadline
        ai={{ run: (t) => aiPolish(t, "This is a section headline. End with a period.") }} />

      <Field label="Generate from notes">
        <textarea
          className="field-textarea"
          rows={4}
          value={notes}
          placeholder="Paste rough notes — vessel size, catch, pain points… then draft."
          onChange={(e) => setNotes(e.target.value)}
        />
        <button className="rep-add" style={{ marginTop: 8 }} onClick={draft} disabled={drafting || !notes.trim()}>
          {drafting ? "Drafting…" : "Draft paragraphs"}
        </button>
      </Field>

      <TextField label="Body" value={bodyText} onChange={setBody} multiline rows={14}
        hint="Blank line between paragraphs = new paragraph in the document."
        ai={{ run: (t) => aiPolish(t, "Preserve the blank-line paragraph breaks exactly.") }} />
    </div>
  );
}

function SectionWhatIs({ content, patch }) {
  const c = content.whatIs;
  const set = (k) => (v) => patch({ whatIs: { ...c, [k]: v } });
  return (
    <div>
      <SectionHead title="What is Deepchill" desc="Definition, the surface-contact comparison cards, and a use-case photo." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel />
      <TextField label="Title" value={c.title} onChange={set("title")} isHeadline
        ai={{ run: (t) => aiPolish(t, "Section title, end with a period.") }} />
      <TextField label="Intro" value={c.intro} onChange={set("intro")} multiline rows={4}
        ai={{ run: (t) => aiPolish(t) }} />
      <TextField label="Subhead" value={c.subhead} onChange={set("subhead")} isHeadline />
      <TextField label="Subcopy" value={c.subcopy} onChange={set("subcopy")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
      <Field label="Comparison cards (max 2)">
        <Repeater
          label="Card"
          items={c.dcCards}
          max={2}
          onChange={(v) => set("dcCards")(v)}
          makeItem={() => ({ percent: "", label: "", ice: "", bar: 50, copy: "" })}
          renderItem={(it, up) => (
            <React.Fragment>
              <div className="field-grid-2">
                <TextField label="Percent" value={it.percent} onChange={(v) => up({ percent: v })} />
                <TextField label="Bar %" value={String(it.bar)} onChange={(v) => up({ bar: Number(v) || 0 })} />
              </div>
              <div className="field-grid-2">
                <TextField label="Label" value={it.label} onChange={(v) => up({ label: v })} isLabel />
                <TextField label="Ice type" value={it.ice} onChange={(v) => up({ ice: v })} isLabel />
              </div>
              <TextField label="Copy" value={it.copy} onChange={(v) => up({ copy: v })} multiline rows={3} />
            </React.Fragment>
          )}
        />
      </Field>
      <ImageField label="Bottom image" value={c.bottomImage} onChange={set("bottomImage")}
        hint="Full-width photo slot below the comparison cards." />
    </div>
  );
}

function SectionWhy({ content, patch }) {
  const c = content.why;
  const set = (k) => (v) => patch({ why: { ...c, [k]: v } });
  return (
    <div>
      <SectionHead title="Why it matters" desc="The 2×2 benefit grid, a customer quote, and an image." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel />
      <TextField label="Title" value={c.title} onChange={set("title")} isHeadline
        ai={{ run: (t) => aiPolish(t, "Section title, end with a period.") }} />
      <TextField label="Intro" value={c.intro} onChange={set("intro")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
      <Field label="Benefits (max 4)">
        <Repeater
          label="Benefit"
          items={c.benefits}
          max={4}
          onChange={(v) => set("benefits")(v)}
          makeItem={() => ({ title: "", copy: "", stat: "" })}
          renderItem={(it, up) => (
            <React.Fragment>
              <TextField label="Title" value={it.title} onChange={(v) => up({ title: v })} isHeadline />
              <TextField label="Copy" value={it.copy} onChange={(v) => up({ copy: v })} multiline rows={3}
                ai={{ run: (t) => aiPolish(t) }} />
              <TextField label="Stat chip" value={it.stat} onChange={(v) => up({ stat: v })} isLabel />
            </React.Fragment>
          )}
        />
      </Field>
      <TextField label="Side quote" value={c.sideQuote} onChange={set("sideQuote")} multiline rows={3} />
      <ImageField label="Image" value={c.image} onChange={set("image")} />
    </div>
  );
}

function SectionROI({ content, patch }) {
  const c = content.roi;
  const set = (k) => (v) => patch({ roi: { ...c, [k]: v } });
  return (
    <div>
      <SectionHead title="Return on investment" desc="Two headline metrics, the value list, and a CTA block." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel />
      <TextField label="Title" value={c.title} onChange={set("title")} isHeadline
        ai={{ run: (t) => aiPolish(t, "Section title, end with a period.") }} />
      <TextField label="Intro" value={c.intro} onChange={set("intro")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
      <Field label="Headline metrics (max 2)">
        <Repeater
          label="Metric"
          items={c.bigStats}
          max={2}
          onChange={(v) => set("bigStats")(v)}
          makeItem={() => ({ value: "", label: "", source: "" })}
          renderItem={(it, up) => (
            <React.Fragment>
              <div className="field-grid-2">
                <TextField label="Value" value={it.value} onChange={(v) => up({ value: v })} />
                <TextField label="Label" value={it.label} onChange={(v) => up({ label: v })} isLabel />
              </div>
              <TextField label="Source" value={it.source} onChange={(v) => up({ source: v })} />
            </React.Fragment>
          )}
        />
      </Field>
      <TextField label="Section title" value={c.sectionTitle} onChange={set("sectionTitle")} isHeadline />
      <Field label="Value items">
        <Repeater
          label="Item"
          items={c.items}
          onChange={(v) => set("items")(v)}
          makeItem={() => ({ title: "", copy: "" })}
          renderItem={(it, up) => (
            <React.Fragment>
              <TextField label="Title" value={it.title} onChange={(v) => up({ title: v })} isHeadline />
              <TextField label="Copy" value={it.copy} onChange={(v) => up({ copy: v })} multiline rows={2}
                ai={{ run: (t) => aiPolish(t) }} />
            </React.Fragment>
          )}
        />
      </Field>
      <TextField label="CTA copy" value={c.cta} onChange={set("cta")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
    </div>
  );
}

function SectionSpecs({ content, patch }) {
  const c = content.specs;
  const set = (k) => (v) => patch({ specs: { ...c, [k]: v } });
  return (
    <div>
      <SectionHead title="System specifications" desc="Three hero stats, the spec table, components, and product image." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel />
      <TextField label="Title" value={c.title} onChange={set("title")} isHeadline
        ai={{ run: (t) => aiPolish(t, "Product title, end with a period.") }} />
      <TextField label="Subtitle" value={c.subtitle} onChange={set("subtitle")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
      <Field label="Hero stats (max 3)">
        <Repeater
          label="Stat"
          items={c.heroStats}
          max={3}
          onChange={(v) => set("heroStats")(v)}
          makeItem={() => ({ value: "", label: "" })}
          renderItem={(it, up) => (
            <div className="field-grid-2">
              <TextField label="Value" value={it.value} onChange={(v) => up({ value: v })} />
              <TextField label="Label" value={it.label} onChange={(v) => up({ label: v })} isLabel />
            </div>
          )}
        />
      </Field>
      <Field label="Specifications table">
        <Repeater
          label="Row"
          items={c.specs}
          onChange={(v) => set("specs")(v)}
          makeItem={() => ({ label: "", value: "" })}
          renderItem={(it, up) => (
            <div className="field-grid-2">
              <TextField label="Label" value={it.label} onChange={(v) => up({ label: v })} isLabel />
              <TextField label="Value" value={it.value} onChange={(v) => up({ value: v })} />
            </div>
          )}
        />
      </Field>
      <Field label="System components">
        <Repeater
          label="Component"
          items={c.components}
          onChange={(v) => set("components")(v)}
          makeItem={() => ""}
          renderItem={(it, up, i) => (
            <TextField label={"Line " + (i + 1)} value={it} onChange={(v) => up_str(set, c, "components", i, v)} />
          )}
        />
      </Field>
      <ImageField label="Product image" value={c.productImage} onChange={set("productImage")} />
      <TextField label="Product caption" value={c.productCaption} onChange={set("productCaption")} isLabel />
    </div>
  );
}

// helper for string-array repeaters (components is string[])
function up_str(set, obj, key, i, v) {
  const next = obj[key].slice();
  next[i] = v;
  set(key)(next);
}

function SectionProof({ content, patch }) {
  const c = content.proof;
  const set = (k) => (v) => patch({ proof: { ...c, [k]: v } });
  return (
    <div>
      <SectionHead title="Global proof + CTA" desc="Closing page. Use a line break in the title for a forced wrap." />
      <TextField label="Eyebrow" value={c.eyebrow} onChange={set("eyebrow")} isLabel />
      <TextField label="Title" value={c.title} onChange={set("title")} multiline rows={2} isHeadline
        hint="A line break here forces a wrap in the headline." />
      <TextField label="Body" value={c.body} onChange={set("body")} multiline rows={3}
        ai={{ run: (t) => aiPolish(t) }} />
      <ImageField label="Image" value={c.image} onChange={set("image")} hint="Large image — world map or installation photography." />
      <Field label="Stat cards (max 3)">
        <Repeater
          label="Stat"
          items={c.stats}
          max={3}
          onChange={(v) => set("stats")(v)}
          makeItem={() => ({ value: "", label: "", sub: "" })}
          renderItem={(it, up) => (
            <React.Fragment>
              <div className="field-grid-2">
                <TextField label="Value" value={it.value} onChange={(v) => up({ value: v })} />
                <TextField label="Label" value={it.label} onChange={(v) => up({ label: v })} isLabel />
              </div>
              <TextField label="Sub" value={it.sub} onChange={(v) => up({ sub: v })} isLabel />
            </React.Fragment>
          )}
        />
      </Field>
      <TextField label="Customer quote" value={c.quote} onChange={set("quote")} multiline rows={3} />
      <TextField label="Quote attribution" value={c.quoteAttribution} onChange={set("quoteAttribution")} isLabel />
      <SectionHead title="Contact block" />
      <TextField label="CTA title" value={c.ctaTitle} onChange={set("ctaTitle")} isHeadline />
      <div className="field-grid-2">
        <TextField label="Email" value={c.ctaEmail} onChange={set("ctaEmail")} isLabel />
        <TextField label="Phone" value={c.ctaPhone} onChange={set("ctaPhone")} isLabel />
      </div>
      <div className="field-grid-2">
        <TextField label="Web" value={c.ctaWeb} onChange={set("ctaWeb")} isLabel />
        <TextField label="Address" value={c.ctaAddress} onChange={set("ctaAddress")} isLabel />
      </div>
    </div>
  );
}

const SECTIONS = {
  meta: SectionMeta,
  cover: SectionCover,
  exec: SectionExec,
  whatIs: SectionWhatIs,
  why: SectionWhy,
  roi: SectionROI,
  specs: SectionSpecs,
  proof: SectionProof,
};

function FormPane({ activeTab, content, patch }) {
  const Section = SECTIONS[activeTab] || SectionMeta;
  return (
    <div className="form-body">
      <Section content={content} patch={patch} />
    </div>
  );
}

window.FormPane = FormPane;
window.AppIcon = AppIcon;
