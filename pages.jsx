// pages.jsx — 7 brochure pages. Exposes window.BrochurePages, window.PAGE_TABS.

const COLORS = {
  navy: "#050A28",
  navyDeep: "#02061A",
  red: "#FF0100",
  paleBlue: "#D0E2F6",
  paleBlueSoft: "#E6EEF8",
  white: "#FFFFFF",
  gray25: "#F5F6F8",
  gray50: "#ECEDF0",
  gray100: "#D9DCE2",
  gray200: "#B5BAC4",
  gray400: "#6A707D",
  gray600: "#3A3E47",
  ink: "#15171C"
};

// edAttr — stamps an element so the editor can select/override it.
// type: text | image | box | module. label shows in the inspector.
function edAttr(eid, type, label) {
  return { "data-eid": eid, "data-edit": type || "text", "data-elabel": label || "" };
}

// Per-page layer of user-added free elements (text + images).
function EdCustomLayer({ pageId, edit }) {
  const Render = typeof window !== "undefined" && window.EdCustomItems || null;
  if (!Render || !edit) return null;
  const items = edit.custom && edit.custom[pageId] || [];
  return <Render pageId={pageId} items={items} />;
}

// ============ Primitives ============

function TopStripe({ navy, eid }) {
  const attrs = eid ? edAttr(eid, "box", "Top accent stripe") : {};
  return (
    <React.Fragment>
      {navy &&
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        height: 6, background: COLORS.navy
      }} />
      }
      <div {...attrs} style={{
        position: "absolute", top: navy ? 6 : 0, left: 0, right: 0,
        height: 6, background: COLORS.red
      }} />
    </React.Fragment>);

}

function PageFooter({ num, total }) {
  const t = total || 7;
  return (
    <div style={{
      position: "absolute", bottom: 24, left: 48, right: 48,
      display: "flex", justifyContent: "space-between", alignItems: "center",
      fontSize: 10, color: COLORS.gray400, letterSpacing: "0.08em"
    }}>
      <span style={{ textTransform: "uppercase", fontWeight: 600 }}>Deepchill · Confidential proposal</span>
      <span style={{ fontVariantNumeric: "tabular-nums" }}>{String(num).padStart(2, "0")} / {String(t).padStart(2, "0")}</span>
    </div>);

}

function Eyebrow({ children, color, top, left, eid }) {
  const attrs = eid ? edAttr(eid, "text", "Eyebrow") : {};
  return (
    <div {...attrs} style={{
      position: "absolute",
      top: top != null ? top : 0,
      left: left != null ? left : 0,
      fontSize: 11, fontWeight: 700,
      letterSpacing: "0.14em", textTransform: "uppercase",
      color: color || COLORS.red
    }}>{children}</div>);

}

function AccentBar({ width, height, color, top, left, radius, eid }) {
  const attrs = eid ? edAttr(eid, "box", "Accent bar") : {};
  return (
    <div {...attrs} style={{
      position: "absolute",
      top, left,
      width: width != null ? width : 28,
      height: height != null ? height : 4,
      background: color || COLORS.red,
      borderRadius: radius != null ? radius : 0
    }} />);

}

function ContainImage({ src, alt, top, left, right, bottom, width, height, placeholder, eid, elabel }) {
  const attrs = eid ? edAttr(eid, "image", elabel || "Image") : {};
  const box = {
    position: "absolute", top, left, right, bottom, width, height,
    background: "transparent",
    display: "flex", alignItems: "center", justifyContent: "center",
    overflow: "hidden"
  };
  if (src) {
    return (
      <div {...attrs} style={box}>
        <img src={src} alt={alt || ""} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
      </div>);

  }
  return (
    <div {...attrs} style={{ ...box, background: COLORS.gray25, border: "1px dashed " + COLORS.gray100 }}>
      <div style={{ fontSize: 11, color: COLORS.gray400, textAlign: "center", padding: 12 }}>
        {placeholder || "Image"}
      </div>
    </div>);

}

// ============ Page 00 — Cover ============

function PageCover({ c, meta, variant, edit }) {
  const imageForward = variant === "image-forward";
  const heroHeight = imageForward ? 460 : 360;
  return (
    <div className="brochure-page" data-page-id="cover" data-screen-label="00 Cover">
      <TopStripe navy eid="cover.topStripe" />
      <div {...edAttr("cover.hero", "box", "Cover hero panel")} style={{
        position: "absolute", top: 12, left: 0, right: 0, height: heroHeight,
        background: COLORS.navy, color: COLORS.white
      }}>
        <div {...edAttr("cover.wordmark", "text", "Wordmark")} style={{
          position: "absolute", top: 40, left: 48,
          fontSize: 11, fontWeight: 700, letterSpacing: "0.18em"
        }}>
          DEEPCHILL <span style={{ color: COLORS.red, margin: "0 6px" }}>·</span> EST. 1978
        </div>
        {(meta.clientName || meta.vesselName) &&
        <div {...edAttr("cover.preparedFor", "text", "Prepared-for block")} style={{
          position: "absolute", top: 40, right: 48, textAlign: "right",
          fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase",
          color: "rgba(255,255,255,0.55)"
        }}>
            <div style={{ fontWeight: 700 }}>Prepared for</div>
            {meta.clientName && <div style={{ marginTop: 6, color: COLORS.white, fontSize: 11 }}>{meta.clientName}</div>}
            {meta.vesselName && <div style={{ color: COLORS.white, fontSize: 11 }}>{meta.vesselName}</div>}
          </div>
        }
        <div {...edAttr("cover.eyebrow", "text", "Eyebrow")} style={{
          position: "absolute", left: 48, top: heroHeight - 248,
          fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase",
          color: COLORS.red
        }}>{c.eyebrow}</div>
        <div {...edAttr("cover.title", "text", "Cover title")} style={{
          position: "absolute", left: 48, right: 48, top: heroHeight - 220,
          fontWeight: 700, fontSize: 62, lineHeight: "66px", letterSpacing: "-0.02em"
        }}>
          <div>{c.titleLine1}</div>
          <div>{c.titleLine2}</div>
        </div>
        <div {...edAttr("cover.subtitle", "text", "Subtitle")} style={{
          position: "absolute", left: 48, right: 320, top: heroHeight - 78,
          fontSize: 14, lineHeight: "22px", color: "rgba(255,255,255,0.65)"
        }}>{c.subtitle}</div>
      </div>
      <div {...edAttr("cover.heroDivider", "box", "Hero divider line")} style={{
        position: "absolute", top: 12 + heroHeight, left: 0, right: 0, height: 4,
        background: COLORS.red
      }} />
      <div {...edAttr("cover.tagline", "text", "Tagline")} style={{
        position: "absolute", left: 48, right: 48, top: 12 + heroHeight + 28,
        fontWeight: 500, fontSize: 42, lineHeight: "48px",
        letterSpacing: "-0.02em", color: COLORS.ink
      }}>{c.tagline}</div>

      <div {...edAttr("cover.stats", "module", "Stat cards row")} style={{
        position: "absolute", left: 48, right: 48, top: 12 + heroHeight + 130,
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, height: 130
      }}>
        {(c.stats || []).slice(0, 3).map((s, i) =>
        <div key={i} {...edAttr("cover.stat." + i, "box", "Stat card " + (i + 1))} style={{
          background: COLORS.navy, borderRadius: 8, color: COLORS.white,
          padding: "18px 20px",
          display: "flex", flexDirection: "column", justifyContent: "center",
          position: "relative", overflow: "hidden"
        }}>
            <AccentBar eid={"cover.statBar." + i} width={28} height={3} color={COLORS.red} top={0} left={20} />
            <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 11, fontWeight: 500, color: COLORS.white, marginTop: 8, lineHeight: 1.35 }}>
              {s.label}
            </div>
          </div>
        )}
      </div>

      <ContainImage
        src={c.heroImage}
        eid="cover.heroImage" elabel="Cover image"
        placeholder="Cover image — vessel, catch, or system installed"
        left={48} right={48} top={12 + heroHeight + 290} bottom={64} />
      

      <EdCustomLayer pageId="cover" edit={edit} />
      <PageFooter num={1} />
    </div>);

}

// ============ Page 01 — Exec Summary ============

function PageExec({ c, edit }) {
  return (
    <div className="brochure-page" data-page-id="exec" data-screen-label="01 Executive Summary" data-comment-anchor="c89a6e0d22-div-210-5">
      <TopStripe eid="exec.topStripe" />
      <Eyebrow eid="exec.eyebrow" top={64} left={48}>{c.eyebrow}</Eyebrow>
      <AccentBar eid="exec.accent" top={64} left={20} width={4} height={20} />
      <div {...edAttr("exec.title", "text", "Headline")} style={{
        position: "absolute", top: 100, left: 48, right: 48,
        fontSize: 36, fontWeight: 600, lineHeight: "44px", letterSpacing: "-0.02em",
        color: COLORS.ink, textWrap: "balance", padding: "0px", margin: "0px"
      }}>{c.title}</div>
      <div {...edAttr("exec.body", "text", "Body copy")} style={{
        position: "absolute", top: 240, left: 48, right: 48, bottom: 80,
        display: "flex", flexDirection: "column", gap: 16
      }}>
        {(c.paragraphs || []).map((p, i) =>
        <p key={i} style={{ margin: 0, fontSize: 15, lineHeight: "26px", color: COLORS.gray600 }}>{p}</p>
        )}
      </div>
      <EdCustomLayer pageId="exec" edit={edit} />
      <PageFooter num={2} />
    </div>);

}

// ============ Page 02 — What is Deepchill ============

function PageWhatIs({ c, variant, edit }) {
  const navyDominant = variant === "navy-dominant";
  return (
    <div className="brochure-page" data-page-id="whatIs" data-screen-label="02 What is Deepchill">
      <TopStripe eid="whatIs.topStripe" />
      <Eyebrow eid="whatIs.eyebrow" top={64} left={48}>{c.eyebrow}</Eyebrow>
      <AccentBar eid="whatIs.accent" top={64} left={20} width={4} height={20} />
      <div {...edAttr("whatIs.title", "text", "Title")} style={{
        position: "absolute", top: 100, left: 48, right: 48,
        fontSize: 44, fontWeight: 600, lineHeight: "50px", letterSpacing: "-0.02em"
      }}>{c.title}</div>
      <div {...edAttr("whatIs.intro", "text", "Intro")} style={{
        position: "absolute", top: 240, left: 48, right: 280,
        fontSize: 15, lineHeight: "26px", color: COLORS.gray600
      }}>{c.intro}</div>

      <div {...edAttr("whatIs.cards", "module", "Comparison cards")} style={{
        position: "absolute", top: 380, left: 48, right: 48,
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, height: 230
      }}>
        {(c.dcCards || []).slice(0, 2).map((card, i) => {
          const dark = navyDominant;
          return (
            <div key={i} {...edAttr("whatIs.card." + i, "box", "Card " + (i + 1))} style={{
              background: dark ? COLORS.navy : COLORS.gray25,
              color: dark ? COLORS.white : COLORS.ink,
              borderRadius: 8, padding: "24px 22px",
              position: "relative", overflow: "hidden"
            }}>
              <div {...edAttr("whatIs.cardBar." + i, "box", "Card accent " + (i + 1))} style={{
                position: "absolute", top: 0, left: 0, width: "40%", height: 4,
                background: COLORS.red
              }} />
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <div style={{
                  fontSize: 44, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1,
                  color: dark ? COLORS.white : COLORS.ink
                }}>{card.percent}</div>
                <div style={{
                  fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase",
                  color: dark ? COLORS.paleBlue : COLORS.gray400
                }}>{card.ice}</div>
              </div>
              <div style={{
                fontSize: 13, fontWeight: 600, marginTop: 6,
                color: dark ? COLORS.white : COLORS.ink
              }}>{card.label}</div>
              <div style={{
                position: "relative", marginTop: 14,
                height: 6, background: dark ? "rgba(255,255,255,0.08)" : COLORS.gray100,
                borderRadius: 999, overflow: "hidden"
              }}>
                <div style={{
                  position: "absolute", top: 0, left: 0, bottom: 0,
                  width: (card.bar || 0) + "%", background: COLORS.red
                }} />
              </div>
              <div style={{
                marginTop: 16, fontSize: 12, lineHeight: "20px",
                color: dark ? "rgba(255,255,255,0.7)" : COLORS.gray600
              }}>{card.copy}</div>
            </div>);

        })}
      </div>

      <div {...edAttr("whatIs.subhead", "text", "Subhead")} style={{
        position: "absolute", top: 640, left: 48, right: 48,
        fontSize: 20, fontWeight: 600, color: COLORS.ink, letterSpacing: "-0.01em"
      }}>{c.subhead}</div>
      <div {...edAttr("whatIs.subcopy", "text", "Subcopy")} style={{
        position: "absolute", top: 666, left: 48, right: 48,
        fontSize: 13, lineHeight: "20px", color: COLORS.gray400
      }}>{c.subcopy}</div>

      <ContainImage
        src={c.bottomImage}
        eid="whatIs.bottomImage" elabel="Bottom image"
        placeholder="System or use-case photo"
        left={48} right={48} top={720} bottom={65} />
      

      <EdCustomLayer pageId="whatIs" edit={edit} />
      <PageFooter num={3} />
    </div>);

}

// ============ Page 03 — Why it Matters ============

function PageWhy({ c, edit }) {
  return (
    <div className="brochure-page" data-page-id="why" data-screen-label="03 Why It Matters">
      <TopStripe eid="why.topStripe" />
      <Eyebrow eid="why.eyebrow" top={64} left={48}>{c.eyebrow}</Eyebrow>
      <AccentBar eid="why.accent" top={64} left={20} width={4} height={20} />
      <div {...edAttr("why.title", "text", "Title")} style={{
        position: "absolute", top: 100, left: 48, right: 48,
        fontSize: 44, fontWeight: 600, lineHeight: "50px", letterSpacing: "-0.02em"
      }}>{c.title}</div>
      <div {...edAttr("why.intro", "text", "Intro")} style={{
        position: "absolute", top: 230, left: 48, right: 280,
        fontSize: 15, lineHeight: "26px", color: COLORS.gray600
      }}>{c.intro}</div>

      <div {...edAttr("why.benefits", "module", "Benefits grid")} style={{
        position: "absolute", top: 350, left: 48, right: 48,
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, height: 360
      }}>
        {(c.benefits || []).slice(0, 4).map((b, i) =>
        <div key={i} {...edAttr("why.benefit." + i, "box", "Benefit " + (i + 1))} style={{
          background: COLORS.white, border: "1px solid " + COLORS.gray50,
          borderRadius: 8, padding: "26px 22px 56px",
          position: "relative", overflow: "hidden"
        }}>
            <div {...edAttr("why.benefitBar." + i, "box", "Benefit accent " + (i + 1))} style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 4, background: COLORS.red
          }} />
            <div style={{
            fontSize: 17, fontWeight: 600, color: COLORS.ink, lineHeight: "22px",
            letterSpacing: "-0.01em"
          }}>{b.title}</div>
            <div style={{
            marginTop: 8, fontSize: 12.5, lineHeight: "20px", color: COLORS.gray600
          }}>{b.copy}</div>
            <div style={{
            position: "absolute", left: 0, right: 0, bottom: 0,
            background: COLORS.navy, color: COLORS.white,
            height: 28, display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 500, letterSpacing: "0.04em"
          }}>{b.stat}</div>
          </div>
        )}
      </div>

      <div {...edAttr("why.bottomRow", "module", "Quote + image row")} style={{
        position: "absolute", top: 740, left: 48, right: 48,
        display: "grid", gridTemplateColumns: "173px 1fr", gap: 16, height: 260
      }}>
        <div {...edAttr("why.quote", "box", "Side quote")} style={{
          background: COLORS.gray25, borderRadius: 8,
          position: "relative", overflow: "hidden",
          padding: "26px 18px 20px"
        }}>
          <div {...edAttr("why.quoteBar", "box", "Quote accent")} style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 4, background: COLORS.red
          }} />
          <div style={{
            fontSize: 13, lineHeight: "20px", color: COLORS.ink, fontStyle: "italic"
          }}>“{c.sideQuote}”</div>
        </div>
        <ContainImage
          src={c.image}
          eid="why.image" elabel="On-water photo"
          placeholder="On-water photo"
          left={0} right={0} top={0} bottom={0}
          width="100%" height="100%" />
        
      </div>

      <EdCustomLayer pageId="why" edit={edit} />
      <PageFooter num={4} />
    </div>);

}

// ============ Page 05 — ROI ============

function PageROI({ c, edit }) {
  return (
    <div className="brochure-page" data-page-id="roi" data-screen-label="05 ROI">
      <TopStripe eid="roi.topStripe" />
      <Eyebrow eid="roi.eyebrow" top={64} left={48}>{c.eyebrow}</Eyebrow>
      <AccentBar eid="roi.accent" top={64} left={20} width={4} height={20} />
      <div {...edAttr("roi.title", "text", "Title")} style={{
        position: "absolute", top: 100, left: 48, right: 48,
        fontSize: 40, fontWeight: 600, lineHeight: "46px", letterSpacing: "-0.02em"
      }}>{c.title}</div>
      <div {...edAttr("roi.intro", "text", "Intro")} style={{
        position: "absolute", top: 215, left: 48, right: 280,
        fontSize: 14, lineHeight: "24px", color: COLORS.gray600
      }}>{c.intro}</div>

      <div {...edAttr("roi.bigStats", "module", "Headline metrics")} style={{
        position: "absolute", top: 320, left: 48, right: 48,
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, height: 130
      }}>
        {(c.bigStats || []).slice(0, 2).map((s, i) =>
        <div key={i} {...edAttr("roi.bigStat." + i, "box", "Metric " + (i + 1))} style={{
          background: COLORS.navy, color: COLORS.white,
          borderRadius: 8, padding: "20px 22px",
          position: "relative", overflow: "hidden"
        }}>
            <AccentBar eid={"roi.bigStatBar." + i} width={28} height={3} top={0} left={22} />
            <div style={{
            fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em",
            marginTop: 6, lineHeight: 1
          }}>{s.value}</div>
            <div style={{
            fontSize: 12, color: COLORS.paleBlue, marginTop: 6, fontWeight: 500
          }}>{s.label}</div>
            <div style={{
            fontSize: 10, color: "rgba(255,255,255,0.5)", marginTop: 10,
            lineHeight: "14px"
          }}>{s.source}</div>
          </div>
        )}
      </div>

      <div {...edAttr("roi.sectionTitle", "text", "Section title")} style={{
        position: "absolute", top: 480, left: 48, right: 48,
        fontSize: 17, fontWeight: 600, color: COLORS.ink,
        paddingBottom: 12, borderBottom: "1px solid " + COLORS.gray50
      }}>{c.sectionTitle}</div>

      <div {...edAttr("roi.items", "module", "Value items")} style={{
        position: "absolute", top: 524, left: 48, right: 48, bottom: 200
      }}>
        {(c.items || []).map((it, i) =>
        <div key={i} style={{
          position: "relative", paddingLeft: 18, paddingTop: 12, paddingBottom: 12,
          borderBottom: i < c.items.length - 1 ? "1px solid " + COLORS.gray50 : "none"
        }}>
            <div {...edAttr("roi.itemBar." + i, "box", "Item rule " + (i + 1))} style={{
            position: "absolute", top: 12, bottom: 12, left: 0,
            width: 4, background: COLORS.red
          }} />
            <div style={{
            fontSize: 13.5, fontWeight: 600, color: COLORS.ink, lineHeight: "20px"
          }}>{it.title}</div>
            <div style={{
            marginTop: 4, fontSize: 12, lineHeight: "19px", color: COLORS.gray600
          }}>{it.copy}</div>
          </div>
        )}
      </div>

      <div {...edAttr("roi.cta", "box", "CTA block")} style={{
        position: "absolute", left: 48, right: 48, bottom: 64,
        background: COLORS.paleBlue, borderRadius: 8, padding: "20px 24px"
      }}>
        <div style={{
          fontSize: 11, fontWeight: 700, letterSpacing: "0.12em",
          textTransform: "uppercase", color: COLORS.navy
        }}>Next step.</div>
        <div style={{
          marginTop: 6, fontSize: 13.5, lineHeight: "20px", color: COLORS.navy, fontWeight: 500
        }}>{c.cta}</div>
      </div>

      <EdCustomLayer pageId="roi" edit={edit} />
      <PageFooter num={5} />
    </div>);

}

// ============ Page 06 — System Specs ============

function PageSpecs({ c, edit }) {
  return (
    <div className="brochure-page" data-page-id="specs" data-screen-label="06 System Specs">
      <TopStripe eid="specs.topStripe" />
      <Eyebrow eid="specs.eyebrow" top={64} left={48}>{c.eyebrow}</Eyebrow>
      <AccentBar eid="specs.accent" top={64} left={20} width={4} height={20} />
      <div {...edAttr("specs.title", "text", "Title")} style={{
        position: "absolute", top: 100, left: 48, right: 48,
        fontSize: 40, fontWeight: 600, lineHeight: "46px", letterSpacing: "-0.02em"
      }}>{c.title}</div>
      <div {...edAttr("specs.subtitle", "text", "Subtitle")} style={{
        position: "absolute", top: 215, left: 48, right: 48,
        fontSize: 14, lineHeight: "22px", color: COLORS.gray600
      }}>{c.subtitle}</div>

      <div {...edAttr("specs.heroStats", "module", "Hero stats")} style={{
        position: "absolute", top: 290, left: 48, right: 48,
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, height: 100
      }}>
        {(c.heroStats || []).slice(0, 3).map((s, i) =>
        <div key={i} {...edAttr("specs.heroStat." + i, "box", "Stat " + (i + 1))} style={{
          background: COLORS.white, border: "1px solid " + COLORS.gray50,
          borderRadius: 8, padding: "18px 20px",
          position: "relative", overflow: "hidden"
        }}>
            <div {...edAttr("specs.heroStatBar." + i, "box", "Stat accent " + (i + 1))} style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 4,
            background: COLORS.red
          }} />
            <div style={{
            fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1,
            color: COLORS.ink, marginTop: 4
          }}>{s.value}</div>
            <div style={{
            fontSize: 11, color: COLORS.gray400, marginTop: 6, fontWeight: 500
          }}>{s.label}</div>
          </div>
        )}
      </div>

      <div {...edAttr("specs.body", "module", "Specs body")} style={{
        position: "absolute", top: 420, left: 48, right: 48, bottom: 64,
        display: "grid", gridTemplateColumns: "342px 322px", gap: 16
      }}>
        <div {...edAttr("specs.specCol", "box", "Specs column")}>
          <div {...edAttr("specs.specsLabel", "text", "Specifications label")} style={{
            fontSize: 11, fontWeight: 700, letterSpacing: "0.14em",
            textTransform: "uppercase", color: COLORS.red
          }}>Specifications.</div>
          <div style={{ marginTop: 12 }}>
            {(c.specs || []).map((row, i) =>
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "130px 1fr",
              gap: 12, padding: "9px 0", fontSize: 12,
              borderBottom: i < c.specs.length - 1 ? "1px solid " + COLORS.gray50 : "none"
            }}>
                <div style={{ color: COLORS.gray400, fontWeight: 500 }}>{row.label}</div>
                <div style={{ color: COLORS.ink }}>{row.value}</div>
              </div>
            )}
          </div>

          <div {...edAttr("specs.componentsLabel", "text", "Components label")} style={{
            marginTop: 24,
            fontSize: 11, fontWeight: 700, letterSpacing: "0.14em",
            textTransform: "uppercase", color: COLORS.red
          }}>System components.</div>
          <div {...edAttr("specs.componentsBox", "box", "Components box")} style={{
            marginTop: 12, background: COLORS.gray25, borderRadius: 8,
            padding: "14px 16px"
          }}>
            {(c.components || []).map((line, i) =>
            <div key={i} style={{
              fontSize: 12, lineHeight: "22px", color: COLORS.gray600,
              paddingLeft: 14, position: "relative"
            }}>
                <span style={{
                position: "absolute", left: 0, top: 8, width: 6, height: 6,
                background: COLORS.red, borderRadius: 1
              }} />
                {line}
              </div>
            )}
          </div>
        </div>

        <div {...edAttr("specs.imageCol", "box", "Image column")}>
          <ContainImage
            src={c.productImage}
            eid="specs.productImage" elabel="Product image"
            placeholder="DC-200 product image"
            left={0} right={0} top={0}
            width="100%" height={360} />
          
          {c.productCaption &&
          <div {...edAttr("specs.caption", "text", "Caption")} style={{
            marginTop: 12, fontSize: 11, color: COLORS.gray400, lineHeight: "16px",
            fontStyle: "italic"
          }}>{c.productCaption}</div>
          }
        </div>
      </div>

      <EdCustomLayer pageId="specs" edit={edit} />
      <PageFooter num={6} />
    </div>);

}

// ============ Page 07 — Global Proof + CTA ============

function PageProof({ c, edit }) {
  const titleLines = (c.title || "").split("\n");
  return (
    <div className="brochure-page" data-page-id="proof" data-screen-label="07 Global Proof and CTA">
      <TopStripe eid="proof.topStripe" />
      <Eyebrow eid="proof.eyebrow" top={64} left={48}>{c.eyebrow}</Eyebrow>
      <AccentBar eid="proof.accent" top={64} left={20} width={4} height={20} />
      <div {...edAttr("proof.title", "text", "Title")} style={{
        position: "absolute", top: 100, left: 48, right: 48,
        fontSize: 44, fontWeight: 600, lineHeight: "50px", letterSpacing: "-0.02em"
      }}>
        {titleLines.map((line, i) => <div key={i}>{line}</div>)}
      </div>

      <div {...edAttr("proof.body", "text", "Body")} style={{
        position: "absolute", top: 215, left: 48, right: 48,
        fontSize: 14, lineHeight: "23px", color: COLORS.gray600
      }}>{c.body}</div>

      <ContainImage
        src={c.image}
        eid="proof.image" elabel="Proof image"
        placeholder="World map or installation photography"
        left={48} right={48} top={290} height={380} />
      

      <div {...edAttr("proof.stats", "module", "Stat cards")} style={{
        position: "absolute", top: 690, left: 48, right: 48,
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, height: 100
      }}>
        {(c.stats || []).slice(0, 3).map((s, i) =>
        <div key={i} {...edAttr("proof.stat." + i, "box", "Stat " + (i + 1))} style={{
          background: COLORS.gray25, borderRadius: 8, padding: "20px 18px 16px",
          position: "relative", overflow: "hidden"
        }}>
            <div {...edAttr("proof.statBar." + i, "box", "Stat accent " + (i + 1))} style={{
            position: "absolute", top: 0, left: 16, width: 28, height: 4,
            background: COLORS.red
          }} />
            <div style={{
            fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1,
            color: COLORS.ink, marginTop: 4
          }}>{s.value}</div>
            <div style={{
            fontSize: 12, color: COLORS.ink, marginTop: 6, fontWeight: 600
          }}>{s.label}</div>
            {s.sub &&
          <div style={{
            fontSize: 10, color: COLORS.gray400, marginTop: 4
          }}>{s.sub}</div>
          }
          </div>
        )}
      </div>

      <div {...edAttr("proof.quote", "text", "Customer quote")} style={{
        position: "absolute", top: 810, left: 48, right: 48,
        fontSize: 15, lineHeight: "24px", color: COLORS.gray600,
        fontStyle: "italic"
      }}>
        “{c.quote}”
        <div style={{
          marginTop: 6, fontSize: 11, color: COLORS.gray400, fontStyle: "normal",
          letterSpacing: "0.02em"
        }}>{c.quoteAttribution}</div>
      </div>

      <div {...edAttr("proof.cta", "box", "CTA block")} style={{
        position: "absolute", top: 920, left: 48, right: 48,
        background: COLORS.navy, color: COLORS.white,
        borderRadius: 8, padding: "16px 20px"
      }}>
        <div style={{
          fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em"
        }}>{c.ctaTitle}</div>
        <div style={{
          marginTop: 8, display: "flex", alignItems: "center", gap: 12,
          fontSize: 12, color: COLORS.white
        }}>
          {c.ctaEmail && <span>{c.ctaEmail}</span>}
          {c.ctaEmail && c.ctaPhone &&
          <span {...edAttr("proof.ctaSep.0", "box", "Contact divider 1")} style={{ width: 12, height: 1, background: COLORS.red }} />
          }
          {c.ctaPhone && <span>{c.ctaPhone}</span>}
          {c.ctaPhone && c.ctaWeb &&
          <span {...edAttr("proof.ctaSep.1", "box", "Contact divider 2")} style={{ width: 12, height: 1, background: COLORS.red }} />
          }
          {c.ctaWeb && <span>{c.ctaWeb}</span>}
        </div>
        {c.ctaAddress &&
        <div style={{
          marginTop: 6, fontSize: 10, color: "rgba(255,255,255,0.55)"
        }}>{c.ctaAddress}</div>
        }
      </div>

      <EdCustomLayer pageId="proof" edit={edit} />
      <PageFooter num={7} />
    </div>);

}

// ============ Exports ============

const PAGE_TABS = [
{ id: "meta", label: "Project info" },
{ id: "cover", label: "Cover" },
{ id: "exec", label: "Exec" },
{ id: "whatIs", label: "What is" },
{ id: "why", label: "Why" },
{ id: "roi", label: "ROI" },
{ id: "specs", label: "Specs" },
{ id: "proof", label: "Proof + CTA" }];


function BrochurePages({ content, variant }) {
  const edit = content._edit || { ov: {}, custom: {}, hiddenPages: {} };
  return (
    <React.Fragment>
      <PageCover c={content.cover} meta={content.meta} variant={variant} edit={edit} />
      <PageExec c={content.exec} variant={variant} edit={edit} />
      <PageWhatIs c={content.whatIs} variant={variant} edit={edit} />
      <PageWhy c={content.why} variant={variant} edit={edit} />
      <PageROI c={content.roi} variant={variant} edit={edit} />
      <PageSpecs c={content.specs} variant={variant} edit={edit} />
      <PageProof c={content.proof} variant={variant} edit={edit} />
    </React.Fragment>);

}

window.BrochurePages = BrochurePages;
window.PAGE_TABS = PAGE_TABS;