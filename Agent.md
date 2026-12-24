# Kshan: agent rules, map and progress

Read this first, then open only the files your task touches.

## Rules

1. **Commit and push to `origin/main` after every change**, without waiting to be asked.
2. **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
3. Add an entry to "Progress" below with every change, and keep "Still to do" current.
4. Keep `noindex`. No real business's name, prices or photos, no invented reviews or ratings. No payment taken on the site: the only money step is a UPI link to the studio's own UPI id (`booking.upiId` in `site.ts`, empty by default), no gateway, no card data.
5. This repository is public: no lead data, no secrets.
6. Respect `prefers-reduced-motion`. Keep the page free of sideways scroll from 320px to 2560px.
7. Content width is at most 1550px (`wrap` in `src/index.css`).
5b. **Client galleries stay a demo (Aman's decision, 2026-12-19).** Never commit real client photos, locked or not; only `public/client/demo` (stock photos) is allowed. Real clients get their photos another way.
8. **Frontend only.** No backend, no database, no outside service or account (storage, auth, payment gateway). If an idea needs one, build the frontend part, say so, and list it under "Still to do" as out of scope instead of building it.

## Goal

A frontend-only sample website for photo studios (weddings, portraits, family and kids, product photos, events, newborn),
shown to owners in Bokaro Steel City to sell them a website. English. No backend.

- Live: https://aman-0402.github.io/Kshan/
- Code: https://github.com/Aman-0402/Kshan
- Stack: React 19, TypeScript, Vite 8, Tailwind CSS 4, lucide-react, Lenis (smooth scroll), three.js (hero only).
- Prices are guide prices (invented for the demo). The studio confirms the real price and date. No payment online.

## Pages

Separate HTML files, built by Vite (`build.rollupOptions.input` in `vite.config.ts`).

| URL | Page | Holds |
|---|---|---|
| `/` | Home | Hero with a 3D photo-print carousel round a lens (a soft glow without 3D), photo strip, what we shoot, counted numbers, shoot planner with a lens aperture, word band, steps, closing band |
| `/packages/` | Main | 3D drum hero, a card per shoot type with hours and add-ons, plus the booking list with date and time of day that sends on WhatsApp |
| `/about/` | About | 3D film-strip hero, story with a fanned photo stack, FAQ |
| `/gallery/` | Gallery | 3D corridor hero, photo wall with lightbox |
| `/contact/` | Contact | 3D globe hero, three cards (hours, address, WhatsApp) |

Home hands a plan to the shoots page with `packages/?add=id|hours|addon,addon` (read by `shootFromParam`).

## File map

| File | What it holds |
|---|---|
| `src/site.ts` | Name, phone, address, hours, shoot types with hourly price and limits, add-ons, time slots. Start here for a client. |
| `src/logic.js` | Quote, booking list, WhatsApp message, address parsing. Tested in `test/`. |
| `src/App.tsx` | All five pages plus header, footer and phone bar. `page` decides which one renders. |
| `src/Turn3D.tsx`, `src/turn3d.css` | Turning 3D renders on the shoot cards |
| `src/gallery-photos.ts` | Gallery photos and their filter groups |
| `src/extras.tsx` | `ShootForm` (hours, add-ons, live price), `ShootPlanner` (Home), `Aperture`, stats and marquee words |
| `src/DatePicker.tsx` | Month calendar on Shoots (3D tip-in on month change, picked day rises). Reads `public/availability.json` (dates the studio is full) with no-cache; falls back to all free if it cannot load |
| `src/ClientGallery.tsx`, `src/vault.js`, `tools/make-gallery.mjs`, `client/index.html` | Client photos page (`/client/?g=<code>`): password unlocks a locked gallery, photos decrypt in the browser as they scroll into view, download one or all. `vault.js` = AES-GCM + PBKDF2 (310k rounds), shared by browser and Node. The tool locks a folder of photos into `public/client/<code>/` |
| `src/ReviewsWall.tsx`, `src/reviews.ts` | Home reviews wall: a curved 3D wall of review cards (side columns angled in, tip forward on scroll, lift on hover; flat on phones). Reads only `reviews.ts`. Entries marked `sample: true` are placeholders: unfilled stars, a Sample badge and a note; real entries get filled stars |
| `src/QrCard.tsx` | Contact page "Scan to book" card: QR code (made in the browser with `qrcode-generator`, error correction H) that opens `packages/#booking` on whatever address the site is served from. PNG (about 1600px, for cards) and SVG (for banners) downloads |
| `src/BeforeAfter.tsx`, `src/ba-pairs.ts` | Gallery page before-and-after sliders (drag, touch or arrow keys; a hidden range input does the work so it is keyboard and screen reader friendly). Reads only `ba-pairs.ts`. Placeholder pairs (`sample: true`) fake the raw look with a CSS filter on the same stock photo and carry a Sample label; real pairs are two .webp files in `public/photos/ba/` |
| `src/Loader.tsx`, `src/intro.css` | The 4.8 second opening, plain CSS and one photo (no WebGL, shows at once): a camera view finder with focus brackets, a focus pull on a wedding photo, flash, then the shot prints as a polaroid with the studio name. Once per visit (sessionStorage `kshan-intro`), `?intro` forces it, skipped for reduced motion. Has a Skip button |
| `src/frames.tsx` | `Facts` (hours, kinds, album, advance, from `PLACE`), `Frames` (photo bento on Home, each tile links to its shoot) and `Polaroids` (hero fan on phones, where the 3D scene is off) |
| `src/Hero3D.tsx`, `src/wants3d.ts` | The lazy 3D hero (a ring of eight floating photo prints round a glowing lens) and the check for who gets it (768px and wider, WebGL2, no reduced motion) |
| `src/Aperture3D.tsx` | Lazy 3D lens iris for the Home planner: twelve slim blades swing open with the hours slider (flat SVG `ApertureFlat` in `extras.tsx` without WebGL2). Slim curved blades of its own (`slimBlade`) |
| `src/About3D.tsx` | Lazy 3D hero for About: twelve film frames wind up a glowing rod between two gold rings, turning with the scroll and leaning to the pointer. Same gate as the Home hero (`wants3D`) |
| `src/Drum3D.tsx` | Lazy 3D hero for Shoots: a six-sided gold-framed drum with a face per kind of shoot (its colours, name and guide price painted on canvas from `site.ts`), turning with the scroll and leaning to the pointer. Same gate as the Home hero (`wants3D`) |
| `src/Corridor3D.tsx` | Lazy 3D hero for Gallery: a lit corridor with the site photos framed on both walls, a gold-lined floor and ceiling lamps. It drifts forward by itself, speeds up while you scroll and leans to the pointer. Same gate as the Home hero (`wants3D`) |
| `src/Globe3D.tsx` | Lazy 3D hero for Contact: a dotted globe (1500 dots, no continents) with a pulsing gold pin at Bokaro's real latitude and longitude (23.67 N, 86.15 E), two orbits with satellites and stars. The globe swings about 55 degrees either side so the pin keeps coming round to face you, turns more with scroll and leans to the pointer. Same gate as the Home hero (`wants3D`) |
| `src/flair.tsx` | Cursor glow, magnetic buttons, click burst, count-up numbers, word marquee |
| `src/fx.tsx`, `src/fx.css`, `src/sections.tsx` | Reveal and tilt, smooth scroll, steps, FAQ, band, gallery |
| `src/index.css` | Theme colours (ink, ember, gold), fonts, photo-frame tiles, aperture |
| `public/photos/`, `PHOTOS.md` | hero, s1 to s8 (webp) and their sources |

## Commands

`npm run dev` (port 5190), `npm test`, `npm run check`, `npm run build`.

If a deploy fails with "Fetching artifact metadata failed", re-run it: `gh run rerun <run id>`.

## Progress

- 2026-12-22: redesign and new opening. The 3D gimbal intro (`loader3d.ts`) is replaced by an instant CSS camera opening (`Loader.tsx`, `intro.css`). Home has a bigger headline, a facts strip over the hero, a longer photo strip, a "Frames we love" bento (`frames.tsx`) in place of the stat counters, and a polaroid fan in the hero on phones. Three new CC0 wedding photos (`wedding-5..7`, credits in `PHOTOS.md`); the gallery lists them. Base font size is 106.25%. Moving word band stroke darkened to pass contrast. Checked: tsc, 13 tests, build, axe 0 on all 5 pages at 1280 and 390, no sideways scroll 320 to 2560. Not tested: real iPhone, Mac or Android devices.
- 2026-12-22: `recover.ts` (a build plugin) adds `recover.js` to every page: if a script or stylesheet of the site 404s after a deploy (old cached HTML), the page reloads once by itself instead of staying blank.
- 2026-12-22: Retina and other high-density screens: the 3D canvases were drawn too big (zoomed and pushed to the bottom right, loading screen included). They now fit their boxes.
- 2026-12-21: Phone header. The row of page links that slid off the screen is gone. Below 768px one menu button opens a panel with every page, the opening hours, Call and WhatsApp (`src/PhoneMenu.tsx`, `src/menu.css`; page names, icons and hints are listed in `PhoneMenu.tsx`).
- 2026-12-20: Home hero: the photo ring no longer covers the headline on 1024 to 1535px screens.

- 2026-12-19: About hero: film frames now show the picture and sprocket holes on the back too.

- 2026-12-19: Spacing pass with the Impeccable skill (installed user-wide on the machine, not in this repo): tablet Home hero ring larger with less gap, booking box two columns on wide screens, QR card as wide as the cards above, two-column gallery on phones, step cards with a full thin border.

- 2026-12-19: 21 more CC0 photos (weddings, portraits, family, product, events, newborn). Gallery has filter buttons; the list is `src/gallery-photos.ts`. The Home photo strip uses the new ones. Portrait and family copies are 600px wide (the source site refuses scripted full-size downloads).

- 2026-12-19: Home hero ring: the photo cards now show the photo on the back too (the far side was plain white).

- 2026-12-19: Lazy loading: the Home planner's 3D lens code is fetched only when the planner is scrolled near (flat drawing until then), and the before-and-after photos load when near. Hero pictures stay eager on purpose.

- 2026-12-19: The six shoot cards (Home and Shoots) had blank colour blocks; each now has its own 3D render that turns with the mouse (with the scroll on touch screens): `src/Turn3D.tsx`, `public/shoots3d/`, scenes in `film/shoots.js` (see `film/README.md`). Also fixed the invisible second row of the word band and a heading-order issue on Shoots. Axe: 0 issues on all five pages at 1280, 390 and 320px. Live Lighthouse mobile speed before this change was 52 to 71: speed is the next job.

- 2026-12-18: added README.md (what the site is, live link, pages).
- Built from the Chhapai demo's structure: five pages, shoot planner, booking list to WhatsApp, 3D camera hero, flair effects, CC0 photos.

- Design polish from the design-taste checklist: balanced headings, no scale-from-zero animations, no repeating stripe gradients, a quicker ease-out on scroll reveals, pressed and invalid-field states, and the counted numbers redone as a left-aligned strip in the text colour (they were accent-coloured and unreadable on pale pages for the yellow and lime themes). Swapped the heading font from Fraunces to Outfit, the page from cream to a cool neutral, and the brass gold to an orange tone.

- 2026-12-19: new 3D intro loader (about 4 seconds): a lens with tumbling gold, steel and ember rings, a 9-blade iris that squeezes shut then snaps open with a flash, and a camera fly-through that dissolves into the page. Built with plain three.js (Skiper UI is a Framer Motion and shadcn kit, so it was not added). Shows once per visit, has a Skip button, and is skipped for reduced motion or no WebGL2. Next: more 3D upgrades to the pages.

- 2026-12-19: Home page, 3D step 1 (one page at a time; About, Shoots, Gallery and Contact come later). New hero in `src/Hero3D.tsx`: a ring of eight framed photo prints (s1 to s8 as textures) floats round a glowing gold lens, bobs, turns with the page scroll, leans to the pointer and lights up with a flash every four seconds, with drifting dust. Replaced the old box camera. Hero backdrop darkened in `App.tsx` so the prints stand out. Still 768px and wider with WebGL2 and no reduced motion; others keep the soft glow.

- 2026-12-19: Home page, 3D step 2 (rest of Home). Planner iris is now a real 3D lens (`Aperture3D.tsx`) that opens as the hours slider moves and leans to the pointer; works on any screen size with WebGL2. CSS 3D in `src/fx.css` under `main.home3d` (Home only): the photo strip has depth with perspective and alternating rows, the What-we-shoot cards tip forward into place on scroll, the planner panel tilts in, and the step numbers flip like coins (spin on hover). `wantsGL()` added to `wants3d.ts`. Home is now done; the next page is About.

- 2026-12-19: Home page fixes. Iris blades redone (12 slim curved blades, polished metal, instead of 9 chunky ones). Checked live with a browser: mouse lean on the hero ring, hours slider moving the iris and price (4 to 10 hours), 390px layout (hero, cards, planner, iris, steps), no sideways scroll at 390, 900 and 1440. Fixed: at 760 to 1023px the hero ring sat on top of the headline, so there it now sits in its own band under the text (`Hero3D` canvas `max-lg:h-[22rem]`, hero `max-lg:pb-[24rem]` in `App.tsx`). Not tested: the scroll-driven turn and the four-second flash were not seen in motion (code only), and phones under 760px keep the soft glow instead of the 3D ring by design.

- 2026-12-19: About page in 3D (About only; Shoots, Gallery and Contact still to do). New hero `src/About3D.tsx`: a spiral of film frames (with sprocket holes and s1 to s8 as pictures) round a glowing rod, between two spinning gold rings, with dust. The story photo is now a fanned stack of three prints that opens on hover (CSS 3D in `fx.css` under `main.about3d`), and the questions tip forward into place on scroll. Hero is inline in `App.tsx` for About (the shared `Head` is unchanged for the other pages). Checked in a browser at 1440, 900 and 390px: no sideways scroll, no console errors; at 760 to 1023px the spiral sits in its own band under the title. Not seen in motion: the scroll turn. Phones under 760px keep the plain photo hero.

- 2026-12-19: About page, live test (no code change needed). Measured in a real browser with a temporary probe (removed): scroll turn works (150px of scroll turns the spiral 0.585 rad, exactly 0.004 per px, and it eases back at the top); mouse lean works (spiral yaw -0.23 with the pointer far left, +0.22 far right); the photo stack fans out on hover on all three cards and returns on leave; the questions reveal on scroll and open on click. Reduced motion: no canvas, all content visible. Phones: plain hero, no sideways scroll. Not checked by eye in motion: the smoothness of the animations.

- 2026-12-19: Shoots page in 3D (Shoots only; Gallery and Contact still to do). New hero `src/Drum3D.tsx`: a hexagonal drum, one face per shoot type, painted from `PLACE.shoots` so it follows any change in `site.ts`; gold posts and caps; dust. CSS 3D in `fx.css` under `main.packages3d`: the shoot cards tip forward into place on scroll, the card photo frame lifts toward you on hover, and each line added to the booking flips in. Hero is inline in `App.tsx` (the shared `Head` is unchanged for Gallery and Contact). Tested in a browser: scroll turn (150px gives 0.600 rad, exact), mouse lean (-0.24 to +0.24), cards reveal (6 of 6), frame lift on hover, adding two shoots gives Booking (2) and a total of Rs 15,200, removing one leaves one line; no sideways scroll at 1440, 900 and 390px; no console errors. Not judged by eye in motion: smoothness. Phones and reduced motion keep the plain photo hero.

- 2026-12-19: Shoots page check and fixes (also helped every page). Found and fixed: (1) a #link in the address never scrolled anywhere, because pages are drawn by React after load; this broke the Home cards that link to one shoot (`packages/#family`) and the planner's landing on `#booking`. `useFx` in `fx.tsx` now jumps to the target after mount (instant, settles once more after 0.5 s). (2) At 760 to 767px the 3D check said yes but the canvas is hidden below 768px, which left a blank 24 to 28rem band in the Home, About and Shoots heroes; `wants3D()` now uses 768px. (3) On screens wider than 1550px the 3D canvas sat at the far edge of the screen outside the content column; all three heroes (`Hero3D`, `About3D`, `Drum3D`) now keep the canvas inside a centred 1550px box. Checked in a browser: widths 320, 390, 767, 768, 1023, 1024, 1440, 1920 and 2560 (no sideways scroll, no errors), reduced motion (no canvas, cards visible), the Home to Shoots handoff (`?add=portrait|3|album,look` gives one line, Rs 6,900), keyboard focus order, hash jumps. Frame rate in software WebGL is about 30 fps; a real GPU was not available, so smoothness on real devices is still unjudged.

- 2026-12-19: Gallery page in 3D (Gallery only; Contact still to do). New hero `src/Corridor3D.tsx`: a corridor of framed photos (the nine site photos) on both walls with fog, a floor with gold lines and ceiling lamps; frames loop endlessly, it drifts at 0.8 units a second, speeds up with scroll and leans to the pointer. Canvas is opaque and edge-masked so it blends into the hero, and sits inside the 1550px column. CSS 3D in `fx.css` under `main.gallery3d`: photos swing in on the wall from alternate sides, lift and tilt on hover or keyboard focus, and the lightbox photo turns in. Hero is inline in `App.tsx`. Tested in a browser: drift speed 0.81 a second, scroll boost 0.44 settling to 0, lean (camera x -0.49 to +0.49), all 9 photos reveal, hover lift, lightbox next, previous and Escape, widths 320, 390, 767, 768, 1024, 1920 and 2560 (no sideways scroll, no errors), reduced motion (no canvas, photos visible). Smoothness on a real GPU is still unjudged.

- 2026-12-19: Gallery page check and fixes. Found and fixed: (1) the page scrolled behind an open photo viewer (239px with one wheel flick); now `html:has(dialog[open])` is `overflow: hidden` with a stable scrollbar gutter, and the dialog has `data-lenis-prevent`; scrolling works again after close and the page width does not jump. (2) No swipe in the viewer on phones; `Gallery` in `sections.tsx` now changes photo on a horizontal swipe of more than 50px (touch and pen only, mostly-vertical moves and taps ignored), and the viewer image has `touch-action: pan-y`. (3) The corridor hero gave a speed rush when you scrolled back up to the top, because the scroll position was stale while it was off screen; it is now kept current. Checked: focus returns to the photo button after Escape, backdrop click closes, phone viewer buttons are 48px and in reach (iPhone 13 size), widths 320 to 2560 with no sideways scroll, reduced motion. Smoothness on a real GPU is still unjudged.

- 2026-12-19: Contact page in 3D (all five pages now have 3D). New hero `src/Globe3D.tsx` (see the file map). The three info blocks are now cards (`.contact-card` in `App.tsx`) that tip forward into place on scroll, with a round icon (clock, pin, chat) that flips in like a coin and spins on hover, CSS under `main.contact3d` in `fx.css`. Also fixed a bug from the Home round: the hover spin on the Home step numbers never ran, because the `.in` reveal rule out-ranked the hover rule; both hover rules now out-rank it (tested: the spin is under way 350 ms after hovering). Tested in a browser: the pin swings -0.95 to +0.95 rad (as coded), scroll adds 0.003 rad a pixel (0.356 at 120px, exact), mouse lean -0.19 to +0.18, all three cards reveal, the Maps link (query from `site.ts`) and WhatsApp link are right, widths 320 to 2560 (no sideways scroll, no errors), reduced motion (no canvas, cards visible). Smoothness on a real GPU is still unjudged.

- 2026-12-19: Feature 1, booking with dates and an advance (Shoots page). The date field is now a calendar (`DatePicker.tsx`): past days, days too soon (`leadDays` 2), Sundays (`closedWeekdays`), and dates listed in `public/availability.json` cannot be picked. The booking form shows the advance (`advancePercent` 20% of the guide total). With a studio UPI id in `site.ts` (`booking.upiId`) it shows a Pay advance by UPI button (`upi://pay` link) and an I have paid box that goes into the WhatsApp message; empty (default) it only shows the amount. Helpers `monthGrid`, `dayStatus`, `advanceAmount`, `upiLink` in `logic.js` with tests (10 pass). Rule 4 changed from No online payment to the UPI-only wording. Checked in a browser at 1440, 390, 320 (no sideways scroll, blocked/closed/past days disabled, missing date shows an error, message carries the advance, UPI link correct with a temporary id, removed). Honest limit: a static site cannot see a payment or share a live calendar, so the studio checks its UPI app and edits `availability.json` by hand.

- 2026-12-19: Feature 2, private client galleries (new page `/client/`, linked from the footer, not in the main nav). A static site has no logins, so galleries are locked, not hidden: `node tools/make-gallery.mjs --from <folder> --title "..." [--id code] [--password pw]` encrypts every photo (AES-GCM, key from the password with PBKDF2) and the photo list, and prints the code and password to send the client. The page asks for code and password, fetches the locked files, decrypts on the device (wrong password is refused), shows a 3D tip-in grid, lazy-decrypts each photo, and offers Download per photo and Download all (saves one after another, no zip). Real client folders under `public/client/` are git-ignored (rule 5, public repo); only `public/client/demo` (stock photos, code `demo`, password `kshan-demo`) is committed. For real clients set `VITE_GALLERY_BASE` (ends with a slash) at build time to a file host; the CSP in `vite.config.ts` then allows that origin. Build CSP now also allows `blob:` images. Tests: `test/vault.test.mjs` (13 pass in total). Checked at 1440 and 320 in dev and in the built page with its CSP: wrong password, wrong code, 6 photos open, downloaded file is byte-identical to the source, Lock returns to the form, no sideways scroll. Honest limits: no accounts, no way to revoke one client, no limit on password guesses (strong random passwords matter; the tool makes one by default), and a gallery needs somewhere to host the locked files.

- 2026-12-19: Reviews wall on Home (between the steps and the closing band). Frontend only, one data file `src/reviews.ts`. Per rule 4 no invented reviews or ratings: it holds six clearly marked placeholders (text says a real client's words go here, name "Client name", stars unfilled, Sample badge). To go live, replace the entries with real, permitted reviews (exact words, name as agreed, rating only if really given) and drop `sample: true`. Checked at 1440, 390, 320 (no sideways scroll, cards reveal, hover lift works) and reduced motion (cards visible and flat).

- 2026-12-19: QR code for visiting cards and banners (Contact page, above the closing band). Frontend only, no service: `qrcode-generator` (small npm library, added to dependencies) draws it in the browser. The code opens `packages/#booking`, built from the address the page is served from, so download it from the live site (https://aman-0402.github.io/Kshan/contact/), not from localhost, and re-download it if the site moves to its own domain. Downloads: PNG about 1600px with a white quiet border (A5 at 300 dpi) and SVG for banners. Checked: the downloaded PNG was decoded with a QR reader and gave the right address; 320px has no sideways scroll.

- 2026-12-19: Before-and-after sliders at the bottom of the Gallery page (frontend only). The repo has no real unedited/edited pairs, so two clearly labelled placeholders use stock photos with the "before" side flattened by a CSS filter (not a real raw shot; the page and the caption say Sample). To use the studio's own work: put the straight-from-camera and the edited image of the same frame in `public/photos/ba/` as .webp, then add `{ before: "ba/name-before", after: "ba/name-after", caption, alt }` to `src/ba-pairs.ts` and remove the samples; only share shots the client agreed to. Checked at 1440, 390, 320: mouse drag moves the divider (50% to about 20%), arrow keys step it, both sliders reveal, no sideways scroll.
- 2026-12-20: Polish: titles wrap with single spacing; removed the glow that followed the cursor; outline words in the moving band are clean now (no stray lines inside letters).
- 2026-12-20: `PLACE.phone` in `src/site.ts` is now the owner's own number (their decision), so WhatsApp messages
  and the Call buttons reach them while this is a demo. Put the client's number there for a real business.

- 2026-12-20: Reviews wall hidden while it holds only placeholders (owner's request). It shows again when a real
  review, without `sample: true`, is added to `src/reviews.ts`.

## Still to do

- Open the whole site on a real phone and a real desktop GPU: smoothness of the 3D heroes and the intro has only been measured in software WebGL (about 30 fps). All five pages have 3D now.
- Out of scope (rule 8, frontend only; noted for the record): real booking needs (Feature 1 beyond this): a small backend for live availability and payment confirmation, e.g. Supabase or Firebase plus a gateway such as Razorpay; Aman must create those accounts and keys. Also the studio's own UPI id in `site.ts`.
- Out of scope (rule 8): real client galleries with an outside file host: pick a file host for the locked files (Cloudflare R2, Supabase Storage, Firebase Storage or similar; Aman creates the account and the bucket with public read and CORS for the site) and set `VITE_GALLERY_BASE` in the deploy. A real login system (per-client accounts, revoking access, expiry) needs a backend such as Supabase Auth or Firebase Auth.
- Real reviews for `src/reviews.ts` from the studio (the wall stays hidden until then).
- Real before-and-after pairs from the studio for `src/ba-pairs.ts` (the sliders show placeholders until then).
- Real studio name, phone number, address, prices and add-ons from the client (`src/site.ts`).
- The owner's own photos in place of the stock ones (stock shows people who are not clients; full-size portrait and family pictures would also look sharper in the viewer).
- Speed: live mobile Lighthouse 52 to 71 (2026-12-19). Speed budget and uptime monitoring have not been done.

## Copyright header

Every source file starts with the copyright notice from LICENSE (`/*! ... */` in ts, tsx, js, mjs and css; an HTML comment in html). Put the same notice at the top of every new file and never remove it. Keep `LICENSE`, the README section and the package.json author and license fields.
