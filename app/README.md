# NOETHER app

The website, and the small Cloudflare Worker that serves it. Start with the repository [README](../README.md) for
what each world does and what is real in it.

Everything runs in the browser from checked-in data and fixed formulas. There is no account, database, secret or
model call.

## Run and check

```bash
npm install
npm run dev

npm test              # builds the site, then runs every test
npm run lint
npm run typecheck
npm run smoke:worker  # starts the built site and checks every route
```

`npm run build:pages` writes the whole site as plain files into `pages-site/`, for GitHub Pages.
`.github/workflows/pages.yml` runs it and publishes the result on every push to `main`.

After `npm run build`, `npm run start` serves the built site through Wrangler. Use it instead of `vinext start`,
which does not work on Windows with this version.

## How a world is made

- `lib/scene/scene.ts` draws one frame: sky, balls, lines, dust, solid shapes, glass sheets, a landscape, and a black
  hole traced along curved light paths. Positions are measured from the eye, so a view can go from a metre to the Moon.
- `components/scene/stage.tsx` owns the canvas and the camera: dragging, zooming, keys, and gliding between views.
- `components/ui/kit.tsx` holds the layout every world shares.
- Each folder in `app/` pairs a `*-lab.tsx` (words and controls) with one or more scenes.

People who prefer less motion get a still picture that updates when they change something. Without WebGL 2 the text and
controls still work.
