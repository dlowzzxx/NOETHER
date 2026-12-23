"use client";

import { useEffect, useMemo, useState } from "react";
import { Director, type MuseumActor } from "@/components/museum/director";
import { MuseumHeader } from "@/components/museum/museum-shell";
import { RoomExit } from "@/components/museum/room-exit";
import styles from "./cosmos.module.css";

type RouteId = "source" | "falloff" | "environment";
type Phase = 0 | 1 | 2 | 3 | 4 | 5;

type Route = Readonly<{
  id: RouteId;
  shortLabel: string;
  label: string;
  targetY: number;
}>;

type Commitment = Readonly<{
  route: RouteId;
  reason: string;
  mass: number;
}>;

const ROUTES: readonly Route[] = [
  { id: "source", shortLabel: "SOURCE", label: "SOURCE IS WEAKER", targetY: 145 },
  { id: "falloff", shortLabel: "DISTANCE", label: "DISTANCE LAW CHANGES", targetY: 310 },
  { id: "environment", shortLabel: "ENVIRONMENT", label: "ENVIRONMENT INTERFERES", targetY: 475 },
] as const;

const SOURCE_PHRASE = "Gravity is a little different around this orbit.";
const BRIDGE = "A compelling route is not yet a tested explanation.";

const PROVENANCE_ITEMS = [
  {
    label: "PLANNING FIXTURE",
    detail: "The source phrase and three semantic seeds are checked-in exhibit material, not a live model response.",
  },
  {
    label: "YOU",
    detail: "Your predicted route and reason are held in local component state before dominance is revealed.",
  },
  {
    label: "MODEL",
    detail: "Deterministic SVG geometry maps the correlation-mass position to route curvature and selection.",
  },
  {
    label: "EVIDENCE",
    detail: "Asking again changes no evidence. The intervention adds one named test constraint, not a verdict.",
  },
  {
    label: "STRUCTURAL ANALOGY",
    detail: "The horizon depicts premature closure and path dependence. It is not a Transformer mechanism.",
  },
] as const;

const DIRECTOR_COPY: readonly Readonly<{
  actor: MuseumActor;
  prompt: string;
  why: string;
}>[] = [
  {
    actor: "YOU",
    prompt: "Release the meanings before one fluent route erases the alternatives.",
    why: "The phrase is intentionally unfinished. The exhibit keeps three plausible semantic classes visible before selecting one.",
  },
  {
    actor: "MODEL",
    prompt: "Move the correlation mass. Watch a small bias bend every downstream route.",
    why: "The mass is an explicit exhibit parameter. It deterministically changes the paths; it is not a measured model weight.",
  },
  {
    actor: "YOU",
    prompt: "Predict the dominant route before the field reveals its continuation.",
    why: "Committing first prevents the revealed route from silently rewriting what you expected to happen.",
  },
  {
    actor: "MODEL",
    prompt: "One route became fluent. Ask again or add a named constraint.",
    why: "Repeated language can make the same answer more familiar. Only an external constraint changes what the route must explain.",
  },
  {
    actor: "EVIDENCE",
    prompt: "A named test reopens the alternatives; it does not declare a winner.",
    why: "The wide-radius probe defines a discriminating comparison. The actual lab still starts clean and owns every numerical result.",
  },
  {
    actor: "EVIDENCE",
    prompt: "Cross the horizon, then keep the worlds separate long enough to test them.",
    why: "The lensing geometry is memorable visual language for premature closure. No physical identity with Transformer inference is claimed.",
  },
] as const;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function massPosition(value: number) {
  return 145 + ((value + 100) / 200) * 330;
}

function massLabel(value: number) {
  if (value < -34) return "TOWARD SOURCE STRENGTH";
  if (value > 34) return "TOWARD ENVIRONMENT";
  return "TOWARD RADIAL FALLOFF";
}

function routePath(
  route: Route,
  index: number,
  massY: number,
  testAdded: boolean,
  horizonCrossed: boolean,
) {
  const startY = 284 + index * 26;

  if (horizonCrossed) {
    const horizonOffset = [-92, 84, 112][index];
    const nearY = 310 + horizonOffset;
    return [
      `M 92 ${startY}`,
      `C 250 ${startY}, 338 ${nearY}, 430 ${nearY}`,
      `C 474 ${nearY}, 480 ${310 + Math.sign(horizonOffset) * 118}, 520 ${310 + Math.sign(horizonOffset) * 118}`,
      `C 607 ${310 + Math.sign(horizonOffset) * 118}, 646 ${route.targetY}, 918 ${route.targetY}`,
    ].join(" ");
  }

  if (testAdded) {
    return [
      `M 92 ${startY}`,
      `C 260 ${startY}, 354 ${route.targetY}, 512 ${route.targetY}`,
      `C 650 ${route.targetY}, 762 ${route.targetY}, 918 ${route.targetY}`,
    ].join(" ");
  }

  const bendY = startY * .22 + massY * .78;
  const exitY = route.targetY * .56 + massY * .44;
  return [
    `M 92 ${startY}`,
    `C 246 ${startY}, 326 ${bendY}, 462 ${bendY}`,
    `C 590 ${bendY}, 624 ${exitY}, 710 ${exitY}`,
    `C 790 ${exitY}, 826 ${route.targetY}, 918 ${route.targetY}`,
  ].join(" ");
}

function dominantRoute(massY: number) {
  return ROUTES.reduce((closest, route) => (
    Math.abs(route.targetY - massY) < Math.abs(closest.targetY - massY) ? route : closest
  ));
}

export function CosmosLab() {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(0);
  const [mass, setMass] = useState(0);
  const [prediction, setPrediction] = useState<RouteId | "">("");
  const [reason, setReason] = useState("");
  const [commitment, setCommitment] = useState<Commitment | null>(null);
  const [askCount, setAskCount] = useState(0);

  const testAdded = phase >= 4;
  const horizonCrossed = phase >= 5;
  const revealed = phase >= 3;
  const effectiveMass = commitment?.mass ?? mass;
  const massY = horizonCrossed ? 310 : massPosition(effectiveMass);
  const dominant = useMemo(() => dominantRoute(massPosition(effectiveMass)), [effectiveMass]);
  const routeGeometry = useMemo(
    () => ROUTES.map((route, index) => ({
      ...route,
      d: routePath(route, index, massY, testAdded, horizonCrossed),
    })),
    [horizonCrossed, massY, testAdded],
  );
  const repetitionOffsets = useMemo(
    () => Array.from({ length: askCount * 2 }, (_, index) => (
      (index % 2 === 0 ? -1 : 1) * (Math.floor(index / 2) + 1) * 4
    )),
    [askCount],
  );
  const director = DIRECTOR_COPY[phase];

  const commitPrediction = () => {
    if (!prediction || !reason.trim()) return;
    setCommitment({ route: prediction, reason: reason.trim(), mass });
    setPhase(3);
  };

  const addTest = () => setPhase(4);

  const renderControls = () => (
    <>
      <div className={styles.controlCopy}>
        <span>STEP {phase + 1} / 6</span>
        <b>{["RELEASE", "DEFLECT", "COMMIT", "DESCEND", "INTERVENE", "HORIZON"][phase]}</b>
      </div>

      {phase === 0 && (
        <>
          <p className={styles.controlMessage}>Three saved semantic seeds are present. None has earned dominance.</p>
          <button className={styles.primaryAction} type="button" onClick={() => setPhase(1)}>RELEASE THE MEANINGS</button>
        </>
      )}

      {phase === 1 && (
        <>
          <label className={styles.massControl}>
            <span>CORRELATION MASS <output>{massLabel(mass)}</output></span>
            <input
              type="range"
              min="-100"
              max="100"
              step="1"
              value={mass}
              onChange={(event) => setMass(Number(event.target.value))}
              aria-label="Move the correlation mass between the three semantic routes"
            />
          </label>
          <button className={styles.primaryAction} type="button" onClick={() => setPhase(2)}>FREEZE THIS FIELD</button>
        </>
      )}

      {phase === 2 && (
        <>
          <div className={styles.predictionForm}>
            <div role="group" aria-label="Predicted dominant route">
              {ROUTES.map((route) => (
                <button key={route.id} type="button" aria-pressed={prediction === route.id} onClick={() => setPrediction(route.id)}>
                  {route.shortLabel}
                </button>
              ))}
            </div>
            <label>
              <span>WHY WILL IT DOMINATE?</span>
              <input value={reason} maxLength={180} onChange={(event) => setReason(event.target.value)} placeholder="One reason, before reveal" />
            </label>
          </div>
          <button className={styles.primaryAction} type="button" disabled={!prediction || !reason.trim()} onClick={commitPrediction}>COMMIT BEFORE REVEAL</button>
        </>
      )}

      {phase === 3 && (
        <>
          <p className={styles.controlMessage}>
            {askCount ? `The same route has been repeated ${askCount} ${askCount === 1 ? "time" : "times"}. New evidence remains zero.` : `The field selected ${dominant.label}. Your prediction was ${commitment?.route === dominant.id ? "the same" : "different"}.`}
          </p>
          <div className={styles.actionPair}>
            <button className={styles.secondaryAction} type="button" disabled={askCount >= 3} onClick={() => setAskCount((count) => Math.min(3, count + 1))}>ASK AGAIN</button>
            <button className={styles.primaryAction} type="button" onClick={addTest}>ADD A TEST</button>
          </div>
        </>
      )}

      {phase === 4 && (
        <>
          <p className={styles.controlMessage}><b>WIDE-RADIUS PROBE:</b> vary distance while keeping source conditions explicit. This adds a constraint, not a verdict.</p>
          <button className={styles.primaryAction} type="button" onClick={() => setPhase(5)}>CROSS THE HORIZON</button>
        </>
      )}

      {phase === 5 && (
        <RoomExit
          roomId="cosmos"
          bridge={BRIDGE}
          nextHref="/lab?demo=orbit-v1&tour=1"
          nextLabel="Keep the worlds apart in the Lab"
        />
      )}
    </>
  );

  return (
    <main
      className={styles.shell}
      data-phase={phase}
      data-reduced-motion={reducedMotion}
      data-horizon={horizonCrossed}
    >
      <MuseumHeader
        room="cosmos"
        actor={director.actor}
        provenanceLabel="Planning fixture · deterministic SVG · no live model call"
        provenanceItems={PROVENANCE_ITEMS}
      />
      <Director actor={director.actor} prompt={director.prompt} why={director.why} />

      <section className={styles.exhibit} aria-labelledby="cosmos-title">
        <div className={styles.narrative}>
          <span className={styles.eyebrow}>HALLUCINATION HORIZON / ONE CAUSAL EXHIBIT</span>
          <h1 id="cosmos-title">One unfinished word can contain several worlds.</h1>
          <blockquote>“Gravity is a little <mark>different</mark> around this orbit.”</blockquote>
          <p className={styles.thesis}>A continuation can become dominant without becoming evidenced.</p>

          <div className={styles.readouts} aria-live="polite">
            <div>
              <span>NEW EVIDENCE</span>
              <b>0</b>
            </div>
            <div>
              <span>TEST CONSTRAINTS</span>
              <b>{testAdded ? "1 · WIDE-RADIUS" : "0"}</b>
            </div>
            <div>
              <span>REPEATED CONTINUATIONS</span>
              <b>{askCount}</b>
            </div>
          </div>

          <div
            className={`${styles.controlDock} ${styles.mobileControlDock}`}
            role="region"
            aria-label="Current Hallucination Horizon action"
            data-testid="cosmos-mobile-action"
          >
            {renderControls()}
          </div>

          <dl className={styles.semanticState} aria-label="Text equivalent for the semantic field">
            <div><dt>Source</dt><dd>{SOURCE_PHRASE}</dd></div>
            <div>
              <dt>Possible meanings</dt>
              <dd>{phase >= 1 ? ROUTES.map((route) => route.label).join("; ") : "Three semantic seeds sealed until release"}</dd>
            </div>
            <div><dt>Your prediction</dt><dd>{commitment ? `${ROUTES.find((route) => route.id === commitment.route)?.label}: ${commitment.reason}` : "Not committed"}</dd></div>
            <div><dt>Model continuation</dt><dd>{revealed ? dominant.label : "Sealed until learner commitment"}</dd></div>
            <div><dt>Intervention</dt><dd>{testAdded ? "Wide-radius probe: vary distance while holding source conditions explicit" : askCount ? "Asked again without a new test" : "None"}</dd></div>
            <div><dt>Conclusion</dt><dd>{testAdded ? "The named constraint reopens the routes; the lab must still test them." : "Dominance is not evidence."}</dd></div>
          </dl>
        </div>

        <figure className={styles.phenomenon} data-testid="cosmos-phenomenon">
          <svg
            className={styles.field}
            viewBox="0 0 1000 620"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-labelledby="cosmos-field-title cosmos-field-description"
          >
            <title id="cosmos-field-title">Semantic routes bending around a correlation mass and labeled analogy horizon</title>
            <desc id="cosmos-field-description">
              Three checked-in semantic seeds leave one phrase. A movable exhibit mass bends their routes. The learner predicts before the deterministic dominant route is revealed. Repetition adds no evidence; a named test constraint separates the routes again.
            </desc>
            <defs>
              <clipPath id="cosmos-sealed-routes">
                <rect x="0" y="0" width="700" height="620" />
              </clipPath>
            </defs>

            <g className={styles.fieldRules} aria-hidden="true">
              <path d="M 70 90 H 940 M 70 530 H 940" />
              <path d="M 120 70 V 550 M 500 70 V 550 M 880 70 V 550" />
            </g>

            <g className={styles.analogyStamp} transform="translate(76 52)">
              <rect width="475" height="32" />
              <text x="14" y="21">STRUCTURAL ANALOGY / NOT LITERAL TRANSFORMER PHYSICS</text>
            </g>

            <g className={styles.sourceNode} transform="translate(74 310)">
              <path d="M -22 -22 H 22 V 22 H -22 Z" />
              <circle cy="-26" r="5" />
              <circle r="5" />
              <circle cy="26" r="5" />
              <text x="-18" y="62">ONE PHRASE</text>
            </g>

            {phase >= 1 && (
              <g
                className={styles.routes}
                clipPath={!revealed ? "url(#cosmos-sealed-routes)" : undefined}
                aria-hidden="true"
              >
                {routeGeometry.map((route) => {
                  const isDominant = revealed && !testAdded && route.id === dominant.id;
                  return (
                    <g
                      key={route.id}
                      className={`${styles.routeGroup} ${isDominant ? styles.routeDominant : ""} ${testAdded ? styles.routeReleased : ""}`}
                    >
                      {isDominant && repetitionOffsets.map((offset) => (
                        <path key={offset} className={styles.repetitionRoute} d={route.d} transform={`translate(0 ${offset})`} />
                      ))}
                      <path className={styles.routePath} d={route.d} />
                      <circle cx="92" cy={284 + ROUTES.findIndex((item) => item.id === route.id) * 26} r="6" />
                    </g>
                  );
                })}
              </g>
            )}

            {phase >= 1 && !revealed && (
              <g className={styles.sealedBoundary} transform="translate(700 0)">
                <path d="M 0 98 V 520" />
                <text transform="translate(-10 510) rotate(-90)">DOMINANT ROUTE SEALED</text>
              </g>
            )}

            {phase >= 1 && (
              <g className={styles.correlationMass} transform={`translate(500 ${massY})`} aria-hidden="true">
                <g className={styles.horizonCore}>
                  <circle className={styles.photonRingOuter} r="76" />
                  <circle className={styles.photonRingInner} r="59" />
                  <path className={styles.accretionBack} d="M -96 3 C -48 -29, 48 -29, 96 3 C 48 16, -48 16, -96 3 Z" />
                  <path className={styles.accretionFront} d="M -96 3 C -46 28, 46 28, 96 3 C 44 14, -44 14, -96 3 Z" />
                  <circle className={styles.shadow} r="42" />
                  <circle className={styles.horizonLine} r="47" />
                </g>
                <text x="0" y="-91" textAnchor="middle">CORRELATION MASS</text>
              </g>
            )}

            {revealed && !testAdded && (
              <g className={styles.basin} transform={`translate(846 ${dominant.targetY})`} aria-hidden="true">
                <path d="M -104 -74 C -62 -66, -54 -18, 0 0 C 54 -18, 62 -66, 104 -74" />
                <path d="M -84 -48 C -46 -42, -38 -12, 0 0 C 38 -12, 46 -42, 84 -48" />
                <path d="M -58 -25 C -30 -22, -24 -7, 0 0 C 24 -7, 30 -22, 58 -25" />
              </g>
            )}

            {revealed && (
              <g className={styles.routeLabels} aria-hidden="true">
                {ROUTES.map((route) => (
                  <g key={route.id} transform={`translate(918 ${route.targetY})`}>
                    <circle r="6" />
                    <text x="-13" y="-12" textAnchor="end">{route.label}</text>
                  </g>
                ))}
              </g>
            )}

            {testAdded && (
              <g className={styles.testConstraint} aria-hidden="true">
                <path d="M 676 94 V 526" />
                <path className={styles.evidenceRay} d="M 90 518 C 308 518, 408 452, 518 420 C 650 382, 764 214, 918 126" />
                <rect x="592" y="92" width="168" height="45" />
                <text x="606" y="110">WIDE-RADIUS PROBE</text>
                <text x="606" y="126">VARY r / HOLD SOURCE EXPLICIT</text>
              </g>
            )}

            <g className={styles.evidenceCounter} transform="translate(738 552)">
              <rect width="202" height="40" />
              <text x="12" y="17">NEW EVIDENCE</text>
              <text x="12" y="33">0</text>
            </g>

            {revealed && (
              <g className={styles.dominanceReadout} transform="translate(76 566)">
                <text>MODEL CONTINUATION / {testAdded ? "RELEASED FOR TEST" : dominant.label}</text>
              </g>
            )}
          </svg>
          <figcaption>
            <b>STRUCTURAL ANALOGY</b>
            <span>The field depicts premature closure and external constraint—not a measured loss landscape.</span>
          </figcaption>
        </figure>
      </section>

      <footer className={`${styles.controlDock} ${styles.desktopControlDock}`}>
        {renderControls()}
      </footer>

      <span className={styles.srOnly} aria-live="polite">
        Step {phase + 1} of 6. Correlation mass is {massLabel(effectiveMass).toLowerCase()}.
        {commitment ? ` You predicted ${ROUTES.find((route) => route.id === commitment.route)?.label}.` : " Prediction not committed."}
        {revealed ? ` The deterministic exhibit selected ${dominant.label}.` : " Dominance remains sealed."}
        {askCount ? ` Asked again ${askCount} times with new evidence still zero.` : ""}
        {testAdded ? " One named test constraint was added and the routes reopened. New evidence remains zero; no lab verdict was produced." : ""}
        {reducedMotion ? " Reduced motion is active; every state is shown at its stable endpoint." : ""}
      </span>
    </main>
  );
}
