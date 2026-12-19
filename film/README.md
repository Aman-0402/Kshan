# 3D pictures on the shoot cards

Source of `public/shoots3d/*.webp`: `shoots.js` (three.js scenes) and `shoots.html`. Not part of the site build.
Needs Chrome, Node and Python with Pillow. The Chrome path is set in `rec.mjs`. In this folder:

```
npm i --no-save three
PAGE=shoots.html node rec.mjs 560 300 frames $(for p in 0 1 2 3 4 5; do for f in $(seq 0 24); do echo -n "$((p*100+f)) "; done; done)
mkdir -p ../public/shoots3d && python sprites.py
```
