# Al-Moussawi Signs & More

The website for Al-Moussawi Signs & More, a sign workshop in Haret Hreik, Beirut, and for Plexi Class, its plexi store.

Live: https://ibrahimfneich.github.io/al-moussawi-signs/

## What is in it

- `signsinc-style/index.html`: the home page, with the sign types, the work gallery, the neon builder and the quote form.
- `signsinc-style/plexi.html`: the Plexi Class store. 313 pieces, search, and an order list sent as one WhatsApp message.
- `signsinc-style/builder.html`: the plexi builder. Ten pieces drawn in 3D, shown in a studio, in a room or at night.

It is a static site: HTML, CSS and JavaScript, with no build step and no server. The 3D view uses three.js, kept in `signsinc-style/vendor/three` with its licence.

## Run it

```sh
python3 -m http.server 8080 --directory signsinc-style
```

Then open http://localhost:8080/.

## Publish it

A push to `main` publishes `signsinc-style/` through GitHub Pages (`.github/workflows/pages.yml`).
