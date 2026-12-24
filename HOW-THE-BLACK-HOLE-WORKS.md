# How the black hole works

[![Falling into the black hole](media/fall.webp)](https://dlowzzxx.github.io/NOETHER/gravity/light/)

[Fly into it here.](https://dlowzzxx.github.io/NOETHER/gravity/light/) There is no video and no 3D library behind it.
Your graphics card follows the light for every pixel, many times a second. This page explains how.

## Follow the light backwards

To know what you see in one direction, start at your eye and follow the light back to where it came from. In flat
space that is a straight line. Near a black hole the path bends, so the shader walks along it in small steps.

For a hole that does not spin, the path of a light ray has the same shape as the path of a particle in ordinary
space with this pull towards the centre:

```text
a = -3 h² x / r⁵        (units where the hole's mass is 1 and the horizon is at r = 2)
```

Here `x` is the position, `r` its distance from the centre, and `h` is the ray's angular momentum, which never
changes. This is not an approximation of the shape. It is the equation `u'' + u = 3u²` for `u = 1/r`, written in
x, y and z. The whole step is a few lines of GLSL:

```glsl
vec3 pull = -3. * h2 / (r2 * r2 * r) * p, q = p + v * dt + .5 * pull * dt * dt;
float q2 = dot(q, q);
v += .5 * dt * (pull - 3. * h2 / (q2 * q2 * sqrt(q2)) * q);
p = q;
```

That is the velocity Verlet method. Steps are long far away and short near the hole, with at most 260 per pixel at
the normal quality. A ray that reaches the horizon is black. A ray that gets away picks up the colour of the sky in
its final direction.

## Why the disk bends over the top

The disk is flat. You see its far side above and below the hole because light leaving the back of the disk is bent
around towards you. The thin ring inside is light that went around the hole before it reached you.

One side is brighter because the gas there is racing towards you. The shader works out each point's colour shift from
the speed of a circular orbit and the depth of the gravity there:

```glsl
float shift = sqrt(1. - 3. / rho) / (energy - pow(rho, -1.5) * spin.y);
```

The same number moves the colour, from orange towards blue-white, and changes the brightness.

## Falling in

Someone falling sees something different from someone hovering. Their speed squeezes the sky together ahead of them and
shifts its colours. So before a ray is traced, it is tilted to match the speed of a free fall from far away, which at
distance `r` is `sqrt(2 / r)` times the speed of light in these units.

This works on both sides of the horizon. Nothing special happens to you when you cross. Even inside, light from
outside keeps catching up with you, so you still see the sky, and the black area is not a wall.

## Why you cannot get out

The "Inside" chapter shows a second, exact way to write the same black hole, found by Gullstrand and Painlevé in 1921.
Space behaves like a river flowing towards the centre at `sqrt(1 / r)` times the speed of light, with `r` in horizon
radii. Light swims through the river at its own fixed speed. At the horizon the river is exactly as fast as light.
Further in, it is faster.

When you press the button to call home, the program sends rays in every direction and follows each one. The
[tests](app/tests/gravity-river.test.ts) check that every ray sent from inside ends at the centre, and that light sent
from outside can still get away.

## Making it fast

- Rays that miss by a lot are not traced step by step.
- A ray that starts far away jumps straight to where the bending begins.
- Each frame is mixed with the one before it, with a small random shift, which smooths the edges.
- If your device is slow, the page lowers the quality by itself.

## What is simplified

- The hole does not spin. Real ones do, and that would squash one side of the shadow.
- The gas is a pattern on a thin disk, not a simulation of hot plasma.
- The stars are made up.
- The fall is slowed down towards the end, or the last part would be over in a blink.

The code is in [`app/lib/scene/glsl.ts`](app/lib/scene/glsl.ts), under `HOLE_FRAGMENT`. If you find a mistake in the
physics, please [open an issue](https://github.com/dlowzzxx/NOETHER/issues).
