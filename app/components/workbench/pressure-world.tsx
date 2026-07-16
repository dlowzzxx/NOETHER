"use client";

import type { CSSProperties } from "react";
import type { PressureMeasurement, PressureWorldConfig } from "@/lib/curiosity";
import styles from "./workbench.module.css";

interface Props {
  readonly config: PressureWorldConfig;
  readonly measurement: PressureMeasurement;
  readonly onAltitudeChange: (altitudeM: number) => void;
  readonly onBackToMap: () => void;
  readonly onRecord: () => void;
}

const PARTICLES = [[24, 20], [46, 16], [68, 23], [34, 35], [58, 39], [76, 47], [24, 54], [47, 58], [66, 66], [35, 76], [57, 82]] as const;
const kpa = (value: number) => (value / 1_000).toFixed(1);

export function PressureWorld({ config, measurement, onAltitudeChange, onBackToMap, onRecord }: Props) {
  const compression = Math.max(0.7, Math.min(1.1, measurement.equilibriumVolumeL / config.startingVolumeL));
  return (
    <section className={styles.pressureStage} aria-label="Mountain-to-coast bottle world">
      <div className={styles.worldBreadcrumb}>Your question <i /> outside pressure <i /> this world</div>
      <div className={styles.pressureScene}>
        <div className={styles.mountainScale} aria-hidden="true"><b>2,500 m</b><span>mountain air</span><i /><b>0 m</b><span>coast air</span></div>
        <div className={styles.bottleRig} style={{ "--bottle-compression": compression } as CSSProperties}>
          <div className={styles.pressureArrows} data-direction={measurement.drivingPressurePa >= 0 ? "in" : "out"} aria-hidden="true"><i /><i /><i /><i /></div>
          <div className={styles.bottle}><div className={styles.bottleNeck} /><div className={styles.gasField}>
            {PARTICLES.map(([left, top], index) => <i key={index} style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${index * -0.17}s` }} />)}
          </div><span>sealed at 2,500 m</span></div>
          <p>Direction only · wall stiffness is not modeled</p>
        </div>
        <div className={styles.altitudeControl}>
          <label htmlFor="altitude-control">Drag downhill</label><output>{Math.round(config.altitudeM).toLocaleString()} m</output>
          <input id="altitude-control" type="range" min="0" max="2500" step="25" value={config.altitudeM}
            onChange={(event) => onAltitudeChange(Number(event.target.value))} />
          <div><span>COAST</span><span>MOUNTAIN</span></div>
        </div>
      </div>
      <dl className={styles.pressureTelemetry}>
        <div><dt>OUTSIDE</dt><dd>{kpa(measurement.ambientPressurePa)} <span>kPa</span></dd></div>
        <div><dt>SEALED GAS*</dt><dd>{kpa(measurement.fixedVolumeGasPressurePa)} <span>kPa</span></dd></div>
        <div data-emphasis="true"><dt>PUSH DIFFERENCE</dt><dd>{kpa(Math.abs(measurement.drivingPressurePa))} <span>kPa {measurement.drivingPressurePa >= 0 ? "inward" : "outward"}</span></dd></div>
        <div><dt>IDEAL FLEXIBLE LIMIT</dt><dd>{measurement.equilibriumVolumeL.toFixed(2)} <span>L</span></dd></div>
      </dl>
      <p className={styles.worldScope}>*Gas pressure if volume stayed fixed. The ideal flexible limit omits wall stiffness and exact bottle shape.</p>
      <div className={styles.worldActions}><button type="button" onClick={onBackToMap}>Back to map</button>
        <button type="button" className={styles.primaryAction} onClick={onRecord}>Record this change</button></div>
      <p className="sr-only" aria-live="polite">Altitude {Math.round(config.altitudeM)} metres. Outside pressure {kpa(measurement.ambientPressurePa)} kilopascals, {kpa(Math.abs(measurement.drivingPressurePa))} kilopascals {measurement.drivingPressurePa >= 0 ? "above" : "below"} the fixed-volume sealed gas.</p>
    </section>
  );
}
