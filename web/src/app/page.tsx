import "./dome.css";
import "./home.css";
import Image from "next/image";
import { between, beta, clip, coachSide, finalCta, lesson, pocket, readiness } from "@/content/home";
import { DomeShell } from "@/components/dome/DomeShell";
import { HeroTitle, RolePicker } from "@/components/dome/HeroCopy";
import { SiteFooter, SiteNav } from "@/components/dome/SiteChrome";
import { WaitlistForm } from "@/components/dome/WaitlistForm";
import { PhoneFrame } from "@/components/dome/PhoneFrame";
import { WAVE_PATH } from "@/components/dome/wave";

// Scene markers (.mk1…6) and menu anchors are placed in svh along .journey.
// Anchors sit where their scene is complete (positions from the mockup).
const ANCHORS = [
  { id: "top", t: 0 },
  { id: "clip", t: 190 },
  { id: "lesson", t: 480 },
  { id: "ready", t: 1250 },
  { id: "app", t: 1485 },
  { id: "coachside", t: 2565 },
];

/** Animated counter: CSS counter on the registered --num property. */
function Count({ value, className }: { value: number; className: string }) {
  return (
    <span
      className={`ct ${className}`}
      role="img"
      aria-label={String(value)}
      style={{ "--num": value } as React.CSSProperties}
    />
  );
}

export default function Home() {
  return (
    <DomeShell className="wb-home">
      <div className="wb-bgw" aria-hidden="true">
        <div />
      </div>
      <div className="pg" aria-hidden="true">
        <span />
      </div>
      <SiteNav />

      <main>
        <section className="journey">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className={`mk mk${n}`} />
          ))}
          {ANCHORS.map((a) => (
            <span key={a.id} id={a.id} className="anc" style={{ "--t": `${a.t}svh` } as React.CSSProperties} />
          ))}

          <div className="jpin">
            <div className="jgrp">
              {/* 1. Hero, the clip, into the microphone */}
              <div className="jl L1">
                <div className="o-glow" aria-hidden="true" />
                <div className="o-copy">
                  <RolePicker />
                  <HeroTitle />
                  <WaitlistForm id="wbEmailHero" />
                </div>
                <div className="o-head">
                  <span className="eye">{clip.eyebrow}</span>
                  <h2 className="wb-h2">
                    {clip.title} <span className="mbr">{clip.titleEnd}</span>
                  </h2>
                </div>
                <div className="o-specs">
                  {clip.specs.map((s, i) => (
                    <div key={s.value} className={`o-s o-s${i}`}>
                      <b className={s.number ? "wb-n" : undefined}>{s.value}</b>
                      <i>{s.label}</i>
                    </div>
                  ))}
                </div>
                <Image
                  className="o-clip"
                  src="/images/dome/clip.webp"
                  alt={clip.imageAlt}
                  width={720}
                  height={1536}
                  sizes="(max-width: 820px) 260px, 380px"
                  loading="eager"
                />
              </div>

              {/* 2. Inside the lesson */}
              <div className="jl L2">
                <div className="v-lab">
                  <u style={{ animationDelay: "-0.2s" }} aria-hidden="true" />
                  <u style={{ animationDelay: "-0.6s" }} aria-hidden="true" />
                  <u aria-hidden="true" />
                  <u style={{ animationDelay: "-0.4s" }} aria-hidden="true" />
                  <span>{lesson.live}</span>
                </div>
                <svg className="v-wave" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
                  <path d={WAVE_PATH} fill="none" stroke="#f0c24a" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </svg>
                {lesson.quotes.map((q, i) => (
                  <p key={i} className={`v-q v-q${i}`}>
                    “{q.before}
                    <b>{q.key}</b>
                    {q.after}”
                  </p>
                ))}
                <div className="v-end">
                  <h2 className="wb-h2">
                    {lesson.title[0]}
                    <br />
                    {lesson.title[1]}
                  </h2>
                  <span className="v-end-sub">{lesson.sub}</span>
                </div>
                <div className="v-cards">
                  {lesson.cards.map((c, i) => (
                    <div key={c.title} className={`v-c v-c${i}`}>
                      <div className="wb-card v-cb">
                        <span className="eye">{c.eyebrow}</span>
                        <b>{c.title}</b>
                        <i>{c.text}</i>
                      </div>
                      <s />
                    </div>
                  ))}
                </div>
                <div className="v-join" aria-hidden="true" />
              </div>

              {/* 3. Readiness */}
              <div className="jl L3">
                <div className="r-bg" aria-hidden="true" />
                <div className="r-stage">
                  <div className="r-cam">
                    <svg viewBox="0 0 1000 540" aria-hidden="true">
                      <defs>
                        <linearGradient id="rgG" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="960" y2="0">
                          <stop offset="0" stopColor="#e8b530" stopOpacity="0.85" />
                          <stop offset="0.55" stopColor="#f0c24a" />
                          <stop offset="1" stopColor="#f9df9b" />
                        </linearGradient>
                        <filter id="rgS" filterUnits="userSpaceOnUse" x="-60" y="-60" width="1120" height="680">
                          <feGaussianBlur stdDeviation="16" />
                        </filter>
                      </defs>
                      <g className="r-zoom">
                        <path className="r-track" d="M 40 510 A 460 460 0 0 1 960 510" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="3" />
                        <path className="r-arc r-glow" pathLength={100} d="M 40 510 A 460 460 0 0 1 960 510" fill="none" stroke="url(#rgG)" strokeWidth="34" strokeLinecap="round" filter="url(#rgS)" opacity="0.5" />
                        <path className="r-arc r-main" pathLength={100} d="M 40 510 A 460 460 0 0 1 960 510" fill="none" stroke="url(#rgG)" strokeWidth="10" strokeLinecap="round" />
                      </g>
                    </svg>
                    <div className="r-mid">
                      <span className="eye">{readiness.eyebrow}</span>
                      <div className="wb-n r-big">
                        <Count value={readiness.value} className="r-num" />
                        <small>%</small>
                      </div>
                      <span className="r-cap">{readiness.caption}</span>
                      <div className="r-ds" aria-hidden="true">
                        <u className="r-d0" />
                        <u className="r-d1" />
                        <u className="r-d2" />
                      </div>
                      <div className="r-wk">
                        {readiness.worked.map((w, i) => (
                          <span key={w} className={`r-w r-w${i}`} aria-hidden={i < 2 ? true : undefined}>
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {readiness.notes.map((n, i) => (
                  <div key={n.title} className={`r-n r-n${i + 1}`}>
                    <b>{n.title}</b>
                    <i>{n.text}</i>
                  </div>
                ))}
              </div>

              {/* 4. Between two lessons: stats, AI coach, lesson summary */}
              <div className="jl L4">
                <div className="pn pA">
                  <svg className="a-chart" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="acF" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#f0c24a" stopOpacity="0.22" />
                        <stop offset="1" stopColor="#f0c24a" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="acL" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="#e8b530" stopOpacity="0.2" />
                        <stop offset="1" stopColor="#f9df9b" />
                      </linearGradient>
                    </defs>
                    <path className="a-area" d="M 0 300 L 120 270 L 240 285 L 360 220 L 480 240 L 600 170 L 720 195 L 840 130 L 960 150 L 1080 90 L 1200 110 L 1320 50 L 1440 70 L 1440 400 L 0 400 Z" fill="url(#acF)" />
                    <path className="a-line" pathLength={1} d="M 0 300 L 120 270 L 240 285 L 360 220 L 480 240 L 600 170 L 720 195 L 840 130 L 960 150 L 1080 90 L 1200 110 L 1320 50 L 1440 70" fill="none" stroke="url(#acL)" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="a-head">
                    <div className="wb-wrap">
                      <span className="eye">{between.eyebrow}</span>
                      <h2 className="wb-h2">{between.title}</h2>
                      <div className="a-stats">
                        {between.stats.map((s, i) => (
                          <div key={s.label} className="a-st">
                            <span className="wb-n">
                              <Count value={s.value} className={["a-n38", "a-n10", "a-n71"][i]} />
                              <span className="a-unit">{s.unit}</span>
                            </span>
                            <i>{s.label}</i>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pn pB">
                  <div className="b-col">
                    <span className="eye">{between.ai.eyebrow}</span>
                    <h2 className="wb-h2">{between.ai.title}</h2>
                    {between.ai.bubbles.map((b, i) => (
                      <div key={i} className={`bb ${b.from === "user" ? "bb-u" : "bb-a"} b-${i}`}>
                        {b.text}
                        {b.source && (
                          <>
                            <br />
                            <em>{b.source}</em>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pn pC">
                  <div className="s-grid">
                    <div className="s-left">
                      <span className="eye">{between.summary.eyebrow}</span>
                      <span className="s-meta">{between.summary.meta}</span>
                      <h2 className="s-title">{between.summary.title}</h2>
                      <div className="s-tabs" aria-hidden="true">
                        {between.summary.tabs.map((t) => (
                          <span key={t.label}>
                            {t.label}
                            {t.count != null && <em>{t.count}</em>}
                          </span>
                        ))}
                      </div>
                      <span className="s-lab">{between.summary.lessonLabel}</span>
                      <p className="s-p">
                        <span className="rvt">{between.summary.lesson}</span>
                      </p>
                      <div className="s-next k-4">
                        <b>{between.summary.nextLabel}</b> {between.summary.next}
                      </div>
                    </div>
                    <div className="s-right">
                      <span className="s-lab k-0">{between.summary.keyLabel}</span>
                      {between.summary.keys.map((k, i) => (
                        <div key={k.title} className={`wb-card s-k ${k.warn ? "s-w" : ""} k-${i + 1}`}>
                          <b>{k.title}</b>
                          {k.points.map((p) => (
                            <i key={p}>{p}</i>
                          ))}
                          {k.quote && <q>{k.quote}</q>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. In your pocket (decorative phones) */}
            <div className="jl L5">
              <div className="l5bg" aria-hidden="true" />
              <div className="l5in">
                <h2 className="h5">
                  <span className="h5a">{pocket.title}</span>
                  <span className="h5b">{pocket.titleCoach}</span>
                </h2>
                <div className="p-b">
                  <PhoneFrame src="/images/dome/coach-home.webp" sizes="(max-width: 820px) 220px, 300px" />
                </div>
                <div className="p-a">
                  {/* Starts at ×4.4, so it needs the full-resolution screen. */}
                  <PhoneFrame src="/images/dome/student-home.webp" sizes="(max-width: 820px) 640px, 1200px" />
                </div>
              </div>
            </div>

            {/* 6. Coach side */}
            <div className="jl L6">
              <div className="wb-wrap c-grid">
                <div className="c-head">
                  <span className="eye">{coachSide.eyebrow}</span>
                  <h2 className="wb-h2">{coachSide.title}</h2>
                  <div className="c-big">
                    <span className="wb-n">
                      <Count value={coachSide.readiness} className="c-num" />
                      <span className="c-unit">%</span>
                    </span>
                    <i>
                      {coachSide.readinessLabel[0]}
                      <br />
                      {coachSide.readinessLabel[1]}
                    </i>
                  </div>
                  <div className="c-chip">
                    <b>{coachSide.chip.strong}</b>
                    <span>{coachSide.chip.text}</span>
                  </div>
                </div>
                <div className="c-tab" role="table" aria-label={coachSide.title}>
                  <div className="c-th" role="row">
                    <span role="columnheader">{coachSide.columns[0]}</span>
                    <span role="columnheader">{coachSide.columns[1]}</span>
                    <span role="columnheader" />
                  </div>
                  {coachSide.students.map((s, i) => (
                    <div key={s.name} className={`c-r c-r${i}`} role="row">
                      <div role="cell">
                        <b>{s.name}</b>
                        <i>{s.status}</i>
                      </div>
                      <u role="cell" aria-hidden="true">
                        <s style={{ width: `${s.value}%` }} />
                      </u>
                      <em role="cell" className="wb-n">
                        {s.value}
                        <small>%</small>
                      </em>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="wb-sec">
          <div className="wb-wrap beta">
            <div className="wb-hair" />
            <div className="rv beta-h">
              <span className="eye">{beta.eyebrow}</span>
              <h2>{beta.title}</h2>
            </div>
            <div className="wb-stats">
              {beta.stats.map((s) => (
                <div key={s.label}>
                  <Count value={s.value} className={`wb-n ctv ct${s.value}`} />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="wb-sec wb-ctasec s-cta">
          <svg aria-hidden="true" viewBox="0 0 1200 420" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ctaG" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="1160" y2="0">
                <stop offset="0" stopColor="#e8b530" stopOpacity="0.15" />
                <stop offset="0.5" stopColor="#f0c24a" stopOpacity="0.65" />
                <stop offset="1" stopColor="#f9df9b" />
              </linearGradient>
              <filter id="ctaS" filterUnits="userSpaceOnUse" x="-80" y="-80" width="1360" height="580">
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>
            <path className="arc-p" pathLength={1} d="M 40 400 A 792.0 792.0 0 0 1 1160 400" fill="none" stroke="url(#ctaG)" strokeWidth="30" strokeLinecap="round" filter="url(#ctaS)" opacity="0.45" />
            <path className="arc-p" pathLength={1} d="M 40 400 A 792.0 792.0 0 0 1 1160 400" fill="none" stroke="url(#ctaG)" strokeWidth="7" strokeLinecap="round" />
            <path d="M 40 480 A 744.0 744.0 0 0 1 1160 480" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          </svg>
          <div className="wb-wrap cta-h">
            <span className="eye">{finalCta.eyebrow}</span>
            <h2 className="wb-cta-h">
              {finalCta.title[0]}
              <br />
              {finalCta.title[1]}
            </h2>
            <WaitlistForm id="wbEmailEnd" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </DomeShell>
  );
}
