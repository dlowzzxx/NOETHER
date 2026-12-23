"use client";

import { sitePath } from "@/lib/site-path";
import { useState } from "react";
import { CASE_ENDS, CASE_TABS } from "@/app/orbit/tabs";
import { Choice, Facts, LineKey, More, Truth, World } from "@/components/ui/kit";
import { assertEvidenceArtifact, type ConservationEvidenceArtifact } from "@/lib/conservation";
import { DESIGN_COLORS } from "@/lib/design/tokens";
import diagnosticJson from "@/public/data/pinn/evidence/legacy-diagnostic-reconstructions.v1.json";
import fixedHighEJson from "@/public/data/pinn/evidence/fixed-high-e-analytic.v1.json";
import hybridInDomainJson from "@/public/data/pinn/evidence/hybrid-in-domain-analytic.v1.json";
import hybridOodJson from "@/public/data/pinn/evidence/hybrid-ood-e085-a45m-analytic.v1.json";
import legacyQuarantineJson from "@/public/data/pinn/evidence/quarantined-legacy-ood-e087-a24m.v1.json";
import { useStill } from "@/components/scene/stage";
import { CaseScene, ERROR_ZOOM, FairScene } from "@/app/orbit/case-scene";

const FIXED_HIGH_E = fixedHighEJson as unknown as ConservationEvidenceArtifact;
const HYBRID_IN_DOMAIN = hybridInDomainJson as unknown as ConservationEvidenceArtifact;
const HYBRID_OOD = hybridOodJson as unknown as ConservationEvidenceArtifact;
const LEGACY_QUARANTINE = legacyQuarantineJson as unknown as ConservationEvidenceArtifact;
const DIAGNOSTIC_RECONSTRUCTIONS = diagnosticJson as unknown as ConservationEvidenceArtifact;

[
  FIXED_HIGH_E,
  HYBRID_IN_DOMAIN,
  HYBRID_OOD,
  LEGACY_QUARANTINE,
  DIAGNOSTIC_RECONSTRUCTIONS,
].forEach(assertEvidenceArtifact);

const CULPRITS = [
  { id: "model", label: "The AI" },
  { id: "reference", label: "The answer sheet" },
  { id: "domain", label: "The orbit itself" },
  { id: "multiple", label: "More than one" },
] as const;

const BELIEFS = [
  "A small error score tells me…",
  "Keeping energy constant tells me…",
  "Testing inside the training range tells me…",
  "Before I trust a test, I should…",
] as const;

const TABLE = [
  ["The orbit it learned", FIXED_HIGH_E],
  ["Another AI, inside its range", HYBRID_IN_DOMAIN],
  ["That AI, outside its range", HYBRID_OOD],
  ["The broken test, repaired", LEGACY_QUARANTINE],
] as const;

const number = (value: number | undefined, digits = 2) => value === undefined ? "None" : value.toLocaleString("en-US", { maximumFractionDigits: digits });

export function ConservationLab() {
  const [step, setStep] = useState<"fair" | "blamed">("fair");
  const [guess, setGuess] = useState<(typeof CULPRITS)[number]["id"] | null>(null);
  const [notes, setNotes] = useState<readonly string[]>(BELIEFS.map(() => ""));
  const still = useStill();
  const audit = LEGACY_QUARANTINE.quarantine!.endpointAudit;

  return <World id="broken-test" tabs={CASE_TABS} tab="evidence"
    stage={step === "fair" ? <FairScene artifact={FIXED_HIGH_E} still={still} /> : <CaseScene view={guess === null ? "whole" : "ends"} flown={1} glass={guess !== null} ends={guess === null ? null : CASE_ENDS} still={still} />}>
    {step === "fair" ? <>
      <h1>First, a fair test</h1>
      <p>This is the orbit the AI was trained on. It follows the true path so closely that you can only see its error when we draw it {ERROR_ZOOM} times too big.</p>
      <LineKey items={[[DESIGN_COLORS.engine, "True orbit"], [DESIGN_COLORS.learner, "The AI, on top of it"], [DESIGN_COLORS.vermilion, `Its error, ×${ERROR_ZOOM}`]]} />
      <Facts items={[
        ["Average error", `${number(FIXED_HIGH_E.metrics?.meanPositionErrorKm)} km`],
        ["Largest error", `${number(FIXED_HIGH_E.metrics?.maxPositionErrorKm)} km`],
        ["Energy change", `${number(FIXED_HIGH_E.metrics?.maxEnergyDriftPct, 3)}%`],
        ["Spin change", `${number(FIXED_HIGH_E.metrics?.maxAngularMomentumDriftPct, 3)}%`],
      ]} />
      <button type="button" className="main" onClick={() => setStep("blamed")}>Now the test that blamed it</button>
    </> : guess === null ? <>
      <h1>Who got this one wrong?</h1>
      <p>In another test, a report said an AI missed by {number(audit.legacyBrowserModelVsCoarseReferenceKm, 0)} km. Something went badly wrong. What do you think it was?</p>
      <Choice label="Pick one to see" value={guess} onChange={setGuess} options={CULPRITS} />
      <button type="button" onClick={() => setStep("fair")}>Back to the fair test</button>
    </> : <>
      <div className="result" aria-live="polite">
        <h1>{guess === "multiple" ? "Right: two things broke" : "Two things broke, and neither was the AI"}</h1>
        <p>The answer sheet was off by {number(audit.coarseReferenceVsAnalyticKm, 0)} km, and the orbit ran through solid Earth. The AI was off by about {number(audit.correctedModelVsAnalyticKm, 1)} km.</p>
      </div>
      <p>That doesn’t make the AI right about everything. It only means this test can’t be used against it.</p>
      <button type="button" onClick={() => { setGuess(null); setStep("fair"); }}>Start again</button>
      <a className="button" href={sitePath("/orbit")}>Meet two better AIs</a>
      <More title="Why was the answer sheet wrong?">
        <p>It moved the satellite in big steps, and each step added a little error. Smaller steps fix it:</p>
        <Facts items={(LEGACY_QUARANTINE.referenceAudit?.convergence ?? []).map((point) => [`${point.stepsPerOrbit.toLocaleString("en-US")} steps`, `${number(point.endpointPositionErrorKm, 3)} km off`] as const)} />
        <ul className="truth">{LEGACY_QUARANTINE.quarantine?.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
      </More>
      <More title="Write down what you learned">
        {BELIEFS.map((prompt, index) => <label key={prompt} className="field"><span>{prompt}</span>
          <textarea rows={2} maxLength={220} value={notes[index]} onChange={(event) => setNotes((current) => current.map((note, at) => at === index ? event.target.value : note))} />
        </label>)}
        <p>Your notes stay on this page and disappear when you leave it.</p>
      </More>
    </>}
    <More title="All four tests side by side">
      <div className="scroll"><table>
        <thead><tr><th>Test</th><th>Average error</th><th>Largest error</th><th>Energy change</th><th>Spin change</th></tr></thead>
        <tbody>{TABLE.map(([name, artifact]) => <tr key={name}><th>{name}</th><td>{number(artifact.metrics?.meanPositionErrorKm)} km</td><td>{number(artifact.metrics?.maxPositionErrorKm)} km</td><td>{number(artifact.metrics?.maxEnergyDriftPct, 3)}%</td><td>{number(artifact.metrics?.maxAngularMomentumDriftPct, 3)}%</td></tr>)}</tbody>
      </table></div>
    </More>
    <Truth items={[
      ["The AI paths", "were measured from the real saved networks."],
      ["The true orbits", "are exact solutions for simulated two-body orbits, not satellite data."],
      ["Left out:", `${DIAGNOSTIC_RECONSTRUCTIONS.sources.length} older “training stage” curves, because they were reconstructions and not measurements.`],
    ]} />
  </World>;
}
