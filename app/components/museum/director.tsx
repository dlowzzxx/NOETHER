export type MuseumActor = "YOU" | "GPT PROPOSAL" | "GPT-5.6" | "MODEL" | "EVIDENCE";

export type DirectorPip = Readonly<{
  plain: string;
  technical: string;
}>;

export const LAB_DIRECTOR_PIPS: readonly DirectorPip[] = Object.freeze([
  { plain: "SAY IT", technical: "CAPTURE" },
  { plain: "SPLIT IT", technical: "FORK" },
  { plain: "CALL IT", technical: "COMMIT" },
  { plain: "TEST IT", technical: "BREAK" },
  { plain: "OWN IT", technical: "REBUILD" },
]);

export function Director({
  actor,
  prompt,
  why,
  pips,
  activePip = 0,
}: Readonly<{
  actor: MuseumActor;
  prompt: string;
  why: string;
  pips?: readonly DirectorPip[];
  activePip?: number;
}>) {
  return (
    <section className="museum-director" data-has-pips={Boolean(pips)} aria-label="Exhibit Director">
      {pips && (
        <ol className="director-pips" aria-label={`Stage ${activePip + 1} of ${pips.length}`}>
          {pips.map((pip, index) => (
            <li key={pip.plain} data-active={index === activePip} data-complete={index < activePip}>
              <b>{pip.plain}</b>
              <span>{pip.technical}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="director-prompt">{prompt}</p>
      <div className={`director-owner director-owner--${actor.toLowerCase().replace(".", "-")}`}>
        <span>NOW</span>
        <b>{actor}</b>
      </div>
      <details className="director-why">
        <summary>WHY?</summary>
        <p>{why}</p>
      </details>
    </section>
  );
}
