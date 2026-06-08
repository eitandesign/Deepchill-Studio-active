// schema.js — Default brochure content + brand-voice linter.
// Exposes: window.DEFAULT_CONTENT, window.lintCopy

(function () {
  const DEFAULT_CONTENT = {
    // _edit holds all direct-manipulation overrides layered over the baseline.
    // ov: per-element overrides keyed by data-eid. custom: free elements per page.
    // hiddenPages: whole pages toggled off. Persists per project + flows into PDF.
    _edit: {
      ov: {
        "cover.eyebrow": { dx: 1, dy: -27 },
        "cover.title": { dx: 1, dy: -27 },
        "cover.subtitle": { w: 614, dx: 1, dy: -27 },
        "cover.tagline": { dx: 0, dy: -11, w: 497 },
        "cover.stat.0": { dx: 0, dy: 10 },
        "cover.stat.1": { dx: 0, dy: 10 },
        "cover.stat.2": { dx: 0, dy: 10 },
        "cover.hero": { w: 816, h: 347, dx: 0, dy: 0 },
        "cover.heroDivider": { dx: 0, dy: -15 },
        "whatIs.intro": { dx: 0, dy: -69, w: 623 },
        "whatIs.card.0": { dx: 0, dy: -106 },
        "whatIs.card.1": { dx: 0, dy: -106 },
        "whatIs.subhead": { dx: 0, dy: -106 },
        "whatIs.subcopy": { dx: 0, dy: -106 },
        "whatIs.bottomImage": { w: 720, h: 361, dx: 0, dy: -90 },
        "why.intro": { dx: 0, dy: -68 },
        "why.benefit.0": { dx: 0, dy: -150 },
        "why.benefit.1": { dx: 0, dy: -150 },
        "why.benefit.2": { dx: 0, dy: -150 },
        "why.benefit.3": { dx: 0, dy: -150 },
        "why.image": { dx: 0, dy: -150, w: 720, h: 292 },
        "why.quote": { w: 712, h: 88, dx: 0, dy: 172 },
        "roi.intro": { dx: 0, dy: -52 },
        "roi.sectionTitle": { dx: 0, dy: -90 },
        "roi.bigStats": { dx: 0, dy: -90 },
        "roi.items": { dx: 0, dy: -90 },
        "roi.cta": { dx: 0, dy: -126 },
        "specs.subtitle": { dx: 0, dy: -53 },
        "specs.heroStats": { dx: 0, dy: -68 },
        "specs.heroStat.0": { dx: 0, dy: 4 },
        "specs.heroStat.1": { dx: 0, dy: 4 },
        "specs.heroStat.2": { dx: 0, dy: 4 },
        "specs.body": { w: 720, h: 601, dx: 3, dy: -51 },
        "specs.specCol": { dx: 0, dy: -4 },
        "specs.imageCol": { w: 322, h: 579, dx: 0, dy: -7 },
        "specs.productImage": { dx: 1, dy: 36, w: 357, h: 399 },
        "specs.caption": { dx: 3, dy: 429 },
        "specs.componentsBox": { dx: -3, dy: 40 },
        "specs.componentsLabel": { dx: 0, dy: 40, text: "SYSTEM COMPONENTS." },
        "proof.cta": { dx: 0, dy: -16 },
      },
      custom: { exec: [] },
      hiddenPages: {},
    },
    meta: {
      projectName: "North Atlantic Fisheries — 2026 Proposal",
      clientName: "North Atlantic Fisheries Co.",
      vesselName: "F/V Northern Light",
      preparedDate: "May 2026",
      preparedBy: "Deepchill Sales — Pacific Region",
    },
    cover: {
      eyebrow: "Commercial cold systems.",
      titleLine1: "Better ice.",
      titleLine2: "Better catch.",
      subtitle:
        "Deepchill produces sub-zero slurry ice that cools faster, holds longer, and protects more product than any flake or block system on the water.",
      tagline: "Engineered in Canada. Proven in 40+ countries.",
      stats: [
        { value: "40+", label: "Years of operation." },
        { value: "1200+", label: "Systems on the water." },
        { value: "40+", label: "Countries served." },
      ],
      heroImage: "",
    },
    exec: {
      eyebrow: "Executive summary.",
      title: "A faster, colder, gentler way to ice your catch.",
      paragraphs: [
        "Deepchill replaces flake and block ice with a pumpable slurry of sub-zero water and microscopic ice crystals. The result is a chilling medium that contacts every surface of the fish, drops core temperature in minutes, and holds product at a stable -2 °C through unloading.",
        "Operators using Deepchill report 30 to 40 percent reductions in spoilage on long sets, measurable gains in graded yield, and crew time recovered from manual icing. The system runs on the same power and footprint as the legacy equipment it replaces.",
        "This proposal outlines the model, capacity, and installation path matched to your vessel. It includes capital cost, projected ROI, system specifications, and a commissioning timeline.",
        "We have delivered systems on every type of hull, from 12 m day boats to factory trawlers. The Deepchill team handles design, install, training, and on-water support from one office.",
        "We would like to walk your team through the full proposal in a 45-minute meeting. Contact information is on the back page.",
      ],
    },
    whatIs: {
      eyebrow: "WHAT IS DEEPCHILL.",
      title: "Slurry ice, engineered for the boat.",
      intro:
        "Deepchill is a continuously generated mix of fresh or salt water and microscopic ice crystals, pumped through insulated lines into the hold or RSW tank. It chills product on every face at once and stays at -2 °C without melt.",
      subhead: "Can your ice do this?",
      subcopy:
        "Slurry contacts 100 percent of the surface area of each fish. Flake ice contacts roughly 40 percent. The difference shows up in core temperature, yield, and shelf life.",
      bottomImage: "",
      dcCards: [
        {
          percent: "100%",
          label: "Surface contact.",
          ice: "Slurry ice",
          bar: 100,
          copy:
            "Microscopic crystals flow around every contour. Every gill, fin, and belly cavity is cooled at the same rate.",
        },
        {
          percent: "40%",
          label: "Surface contact.",
          ice: "Flake ice",
          bar: 40,
          copy:
            "Flakes pack into voids and leave warm pockets. Crews top up, fish ride uneven, and core temperatures lag.",
        },
      ],
    },
    why: {
      eyebrow: "Why it matters.",
      title: "Cold that pays you back.",
      intro: "Inspector edit test for why intro.",
      sideQuote:
        "We pulled Deepchill in on the second set. The processor lifted our grade two points and held it for the season.",
      image: "",
      benefits: [
        {
          title: "Faster core temperature drop.",
          copy:
            "Whole fish reach 0 °C in under 30 minutes. Flake ice takes hours, and warm cores keep working long after the catch is on deck.",
          stat: "30 min to 0 °C.",
        },
        {
          title: "No bruise. No drip.",
          copy:
            "Slurry cushions the catch and prevents the abrasion and freezer burn typical of dry ice handling.",
          stat: "Zero bruise rate.",
        },
        {
          title: "Longer shelf life.",
          copy:
            "Lower, more stable temperature slows enzymatic and bacterial activity. Buyers consistently report 4 to 7 days additional shelf life.",
          stat: "+4 to 7 days.",
        },
        {
          title: "Less crew time on ice.",
          copy:
            "Pumped delivery eliminates manual shoveling and topping. Crews recover hours per landing.",
          stat: "8 hr saved per landing.",
        },
      ],
    },
    roi: {
      eyebrow: "Return on investment.",
      title: "The numbers behind the system.",
      intro:
        "Independent processor data and operator audits put the typical payback period under 14 months for vessels landing more than 200 tons annually.",
      sectionTitle: "Get more for your catch.",
      cta:
        "Talk to a Deepchill engineer about a build-out matched to your vessel and route. We will model your specific payback before you commit.",
      bigStats: [
        {
          value: "14 mo",
          label: "Typical payback period.",
          source: "Source: 2024 operator audit, North Atlantic fleet.",
        },
        {
          value: "+18%",
          label: "Average gain in graded yield.",
          source: "Source: SeaGrade processor study, 2023.",
        },
      ],
      items: [
        {
          title: "Higher grade out of the hold.",
          copy:
            "Stable -2 °C keeps top-grade flesh from sliding down the curve. Sashimi, A-grade fillet, and premium whole markets all open up.",
        },
        {
          title: "Less spoilage on long sets.",
          copy:
            "Crews can fish longer trips without losing the early catch. Deepchill operators routinely extend trip length by two to four days.",
        },
        {
          title: "Lower ice cost per landing.",
          copy:
            "Slurry is generated on board from sea water and a kilowatt of power. Eliminates dock-side ice purchases and transport.",
        },
        {
          title: "Crew time back.",
          copy:
            "Pumped slurry replaces shoveling, raking, and topping. Crews work the catch, not the ice.",
        },
      ],
    },
    specs: {
      eyebrow: "System specifications.",
      title: "Deepchill DC-200, built for your hull.",
      subtitle:
        "The DC-200 is our most-installed model. 4 t/hr slurry output, 380 V three-phase, 1.4 m × 0.9 m footprint, rated for North Atlantic and Pacific service.",
      productImage: "",
      productCaption: "DC-200 generator with 80 mm insulated delivery loop.",
      heroStats: [
        { value: "4 t/hr", label: "Slurry output." },
        { value: "-2 °C", label: "Stable hold temp." },
        { value: "380 V", label: "Three-phase power." },
      ],
      specs: [
        { label: "Output", value: "4,000 kg/hr at 25% IPF" },
        { label: "Power", value: "380 V / 3-phase / 22 kW" },
        { label: "Footprint", value: "1.4 × 0.9 × 1.6 m" },
        { label: "Weight (dry)", value: "920 kg" },
        { label: "Delivery line", value: "80 mm insulated, up to 35 m" },
        { label: "Refrigerant", value: "R-507A (low GWP option: R-454C)" },
        { label: "Control", value: "PLC + remote monitoring, IP66" },
        { label: "Service interval", value: "1,500 hr / annual" },
      ],
      components: [
        "DC-200 slurry generator unit",
        "Sea-water intake and pre-filter (40 µm)",
        "Insulated 80 mm delivery loop, up to 35 m run",
        "Return pump and tank-level sensors",
        "PLC control panel with touchscreen interface",
        "Remote monitoring + service uplink (cellular)",
      ],
    },
    proof: {
      eyebrow: "Global proof.",
      title: "Proven worldwide\nfor over 40 years.",
      body:
        "Deepchill systems work the same way on a 12 m herring boat off Newfoundland as they do on a factory trawler in the South Pacific. The engineering is the same; the install is matched to the hull.",
      image: "",
      quote:
        "We have run Deepchill across the fleet since 2014. It is the most reliable system on the boats and the easiest one to train new crew on.",
      quoteAttribution: "— Fleet Manager, Pacific Seafoods",
      ctaTitle: "Start a conversation with Deepchill.",
      ctaEmail: "sales@deepchill.com",
      ctaPhone: "+1 902 555 0144",
      ctaWeb: "deepchill.com",
      ctaAddress: "Deepchill Systems · 18 Pier Road, Halifax NS · Canada",
      stats: [
        { value: "40+", label: "Countries.", sub: "Active installations." },
        { value: "40+", label: "Years of operation.", sub: "Since 1978." },
        { value: "1978", label: "Founded in Canada.", sub: "Halifax NS." },
      ],
    },
  };

  // ============ Brand-voice linter ============

  const HYPE_WORDS = [
    "revolutionize", "revolutionary", "unleash", "world-class", "best-in-class",
    "cutting-edge", "game-changer", "game-changing", "next-generation",
    "groundbreaking", "innovative", "synergy", "leverage", "robust",
    "seamless", "unparalleled", "unmatched", "industry-leading", "transformative",
    "disruptive", "supercharge", "elevate",
  ];

  const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F100}-\u{1F1FF}]/u;

  function lintCopy(text, opts) {
    opts = opts || {};
    const warnings = [];
    if (!text || typeof text !== "string") return warnings;
    const t = text.trim();
    if (!t) return warnings;

    const lower = t.toLowerCase();
    const hits = HYPE_WORDS.filter((w) => {
      const re = new RegExp("\\b" + w.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&") + "\\b", "i");
      return re.test(lower);
    });
    if (hits.length) {
      warnings.push(
        "Hype word" + (hits.length > 1 ? "s" : "") + ": " + hits.join(", ") + ". Try a concrete number or capability instead."
      );
    }

    if (EMOJI_RE.test(t)) {
      warnings.push("Emoji detected. Deepchill brand voice avoids emoji.");
    }

    if (t.includes("!")) {
      warnings.push("Exclamation point. Brand voice keeps a flat, confident tone.");
    }

    if (opts.isHeadline) {
      const last = t.slice(-1);
      if (last !== "." && last !== "?" && last !== ":") {
        warnings.push("Headlines end with a period in this system.");
      }
      if (t.endsWith("?")) {
        warnings.push("Question-form headline. Prefer a declarative statement.");
      }
    }

    if (!opts.isLabel && t.length > 20 && t === t.toUpperCase() && /[A-Z]/.test(t)) {
      warnings.push("All-caps body copy. Use sentence case.");
    }

    return warnings;
  }

  window.DEFAULT_CONTENT = DEFAULT_CONTENT;
  window.lintCopy = lintCopy;
})();
