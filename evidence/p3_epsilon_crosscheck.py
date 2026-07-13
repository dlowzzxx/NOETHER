"""P3 close-gate cross-check (DECISIONS [006]).

Independent verification of evidence/epsilon_precession_test.js written from the
force-law formula in BRIEF.md, NOT from the JS code: different language, different
integrator (classical RK4 vs velocity-Verlet), different periapsis detection
(quadratic-interpolated radial minima on an unwrapped angle vs discrete
three-sample minima on a wrapped angle).

Claims under test (BRIEF.md "The 60-second demo"):
  C1  eccentric e=0.4, eps=0.1 periapsis advance ~ 0.353 rad/orbit (Sol: 0.352981)
  C2  circular ICs are a trap: r=a=1, v=1 stays circular for eps=0.1
      (exact statement: at r=r0, |a| = mu/r^2 independent of eps, so v=sqrt(mu)
       is an exact circular solution for EVERY eps)
  C3  Kepler reference (eps=0) e=0.4 shows ~zero numerical advance
  C4  near-circular limit approaches the analytic apsidal formula
      2*pi*((1-eps)^-0.5 - 1) = 0.3398725 rad/orbit for eps=0.1
"""

import math

MU = 1.0
R0 = 1.0


def accel(x, y, eps):
    r = math.hypot(x, y)
    s = -MU * (R0 / r) ** eps / r**3
    return s * x, s * y


def rk4_step(x, y, vx, vy, dt, eps):
    def deriv(st):
        ax, ay = accel(st[0], st[1], eps)
        return (st[2], st[3], ax, ay)

    s0 = (x, y, vx, vy)
    k1 = deriv(s0)
    k2 = deriv(tuple(s0[i] + 0.5 * dt * k1[i] for i in range(4)))
    k3 = deriv(tuple(s0[i] + 0.5 * dt * k2[i] for i in range(4)))
    k4 = deriv(tuple(s0[i] + dt * k3[i] for i in range(4)))
    return tuple(
        s0[i] + dt / 6.0 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) for i in range(4)
    )


def run(eps, ecc, periods=8, dt=2e-4):
    a = 1.0
    x, y = a * (1 - ecc), 0.0
    vx, vy = 0.0, math.sqrt(MU * (1 + ecc) / (a * (1 - ecc)))

    theta_unwrapped = 0.0
    prev_angle = 0.0
    samples = []  # (t, r, theta_unwrapped)
    t = 0.0
    steps = round(periods * 2 * math.pi / dt)
    samples.append((t, math.hypot(x, y), theta_unwrapped))
    rmin, rmax = samples[0][1], samples[0][1]

    for _ in range(steps):
        x, y, vx, vy = rk4_step(x, y, vx, vy, dt, eps)
        t += dt
        r = math.hypot(x, y)
        ang = math.atan2(y, x)
        d = ang - prev_angle
        while d <= -math.pi:
            d += 2 * math.pi
        while d > math.pi:
            d -= 2 * math.pi
        theta_unwrapped += d
        prev_angle = ang
        samples.append((t, r, theta_unwrapped))
        rmin, rmax = min(rmin, r), max(rmax, r)

    # Quadratic-interpolated radial minima (skip the initial periapsis at i=0,
    # then include it as angle 0 reference).
    peri_thetas = [0.0]
    guard = int(0.4 * 2 * math.pi / dt)
    last_i = 0
    for i in range(1, len(samples) - 1):
        r_prev, r_here, r_next = samples[i - 1][1], samples[i][1], samples[i + 1][1]
        if r_here < r_prev and r_here <= r_next and i - last_i > guard:
            # parabola through three points; vertex offset in units of dt
            denom = r_prev - 2 * r_here + r_next
            delta = 0.5 * (r_prev - r_next) / denom if denom != 0 else 0.0
            th_here = samples[i][2]
            th_step = (samples[i + 1][2] - samples[i - 1][2]) / 2.0
            peri_thetas.append(th_here + delta * th_step)
            last_i = i

    advances = [
        peri_thetas[k] - peri_thetas[k - 1] - 2 * math.pi
        for k in range(1, len(peri_thetas))
    ]
    mean_adv = sum(advances) / len(advances) if advances else float("nan")
    return {
        "eps": eps,
        "e": ecc,
        "dt": dt,
        "n_periapsis": len(peri_thetas),
        "mean_advance_rad_per_orbit": mean_adv,
        "radial_span": rmax - rmin,
    }


if __name__ == "__main__":
    analytic_limit = 2 * math.pi * ((1 - 0.1) ** -0.5 - 1)

    c1a = run(0.1, 0.4, dt=5e-4)
    c1b = run(0.1, 0.4, dt=1e-4)
    c2 = run(0.1, 0.0, periods=3, dt=5e-4)
    c3 = run(0.0, 0.4, dt=5e-4)
    c4 = run(0.1, 0.01, periods=6, dt=1e-4)

    print("C1a eps=0.1 e=0.4  dt=5e-4:", f"{c1a['mean_advance_rad_per_orbit']:.6f} rad/orbit ({c1a['n_periapsis']} periapsides)")
    print("C1b eps=0.1 e=0.4  dt=1e-4:", f"{c1b['mean_advance_rad_per_orbit']:.6f} rad/orbit (convergence check)")
    print("     Sol/JS claim: 0.352981   BRIEF: ~0.353 (~20.2 deg:", f"{c1a['mean_advance_rad_per_orbit']*180/math.pi:.3f} deg)")
    print("C2  eps=0.1 e=0    radial span:", f"{c2['radial_span']:.3e}", "(exact circular solution; span is integrator noise)")
    print("C3  eps=0   e=0.4  advance:", f"{c3['mean_advance_rad_per_orbit']:.2e} rad/orbit (should be ~0)")
    print("C4  eps=0.1 e=0.01 advance:", f"{c4['mean_advance_rad_per_orbit']:.6f}", f"vs analytic near-circular limit {analytic_limit:.6f}")

    assert abs(c1a["mean_advance_rad_per_orbit"] - 0.352981) < 2e-3, "C1 mismatch vs JS evidence"
    assert abs(c1a["mean_advance_rad_per_orbit"] - c1b["mean_advance_rad_per_orbit"]) < 5e-4, "C1 not converged in dt"
    assert c2["radial_span"] < 1e-5, "C2 circular trap not reproduced"
    assert abs(c3["mean_advance_rad_per_orbit"]) < 1e-3, "C3 Kepler advance should vanish"
    assert abs(c4["mean_advance_rad_per_orbit"] - analytic_limit) < 5e-3, "C4 analytic limit mismatch"
    print("ALL CHECKS PASS")
