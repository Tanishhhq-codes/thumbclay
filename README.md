# Thumbclay

An open-source library of clay-style 3D objects, and its website: [thumbclay.vercel.app](https://thumbclay.vercel.app).

- `package/` is the npm package, [thumbclay](package/README.md)
- `site/` is the website: static files, no build step
- `scripts/build.mjs` compiles the package and copies what the site needs
- `scripts/shoot.py` photographs every object in every palette (needs Chrome, Playwright and Pillow)

```bash
cd package && npm install && npm run build
npx serve ../site
```

## Publish the package

```bash
cd package
npm login
npm publish
```

## Deploy the site

Import the repository in Vercel, set the root directory to `site`, and choose the framework preset "Other".

## Licences

The code and objects are MIT. The site also ships three.js (MIT) and the Fredoka and Onest fonts (SIL Open Font License); their notices are in `site/vendor/licenses`.
