import math

def accel(x, y, mu):
    r2 = x*x + y*y
    r3 = r2 * math.sqrt(r2)
    return -mu * x / r3, -mu * y / r3

def run(mu, T, dt):
    # circular orbit ICs for mu=1: r=(1,0), v=(0,1)
    x, y, vx, vy = 1.0, 0.0, 0.0, 1.0
    ax, ay = accel(x, y, mu)
    E0 = 0.5*(vx*vx+vy*vy) - mu/math.hypot(x, y)
    L0 = x*vy - y*vx
    maxdE = maxdL = 0.0
    n = int(round(T/dt))
    for _ in range(n):
        vx += 0.5*dt*ax; vy += 0.5*dt*ay
        x  += dt*vx;     y  += dt*vy
        ax, ay = accel(x, y, mu)
        vx += 0.5*dt*ax; vy += 0.5*dt*ay
        E = 0.5*(vx*vx+vy*vy) - mu/math.hypot(x, y)
        L = x*vy - y*vx
        maxdE = max(maxdE, abs((E-E0)/E0))
        maxdL = max(maxdL, abs((L-L0)/abs(L0)))
    return x, y, maxdE, maxdL

T = 2*math.pi
for dt in (1e-3, 2e-4):
    xt, yt, dEt, dLt = run(1.0, T, dt)
    xw, yw, dEw, dLw = run(0.8, T, dt)
    sep = math.hypot(xt-xw, yt-yw)
    print(f"dt={dt}:")
    print(f"  true(mu=1.0)  final=({xt:+.6f},{yt:+.6f})  max|dE/E|={dEt:.3e}  max|dL/L|={dLt:.3e}")
    print(f"  wrong(mu=0.8) final=({xw:+.6f},{yw:+.6f})  max|dE/E|={dEw:.3e}  max|dL/L|={dLw:.3e}")
    print(f"  separation after one true period: {sep:.4f} normalized units")
# wrong universe's own orbit params
E = 0.5 - 0.8; L = 1.0
a = -0.8/(2*E); e = math.sqrt(1 + 2*E*L*L/(0.8*0.8))
print(f"wrong universe: its own a={a:.4f}, e={e:.4f}, period={2*math.pi*math.sqrt(a**3/0.8):.4f} (vs true 6.2832)")
