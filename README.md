# Carlo V. Delos Santos: Portfolio

## 🌐 Live site: **[carlo-portfolio-wine.vercel.app](https://carlo-portfolio-wine.vercel.app)**

[![Portfolio preview: click to open the live site](public/og-image.jpg)](https://carlo-portfolio-wine.vercel.app)

Personal portfolio built with **React + Vite + Tailwind CSS v4 + Framer Motion + Lucide icons**, hosted on **Vercel**.

## Run it locally (VS Code)

1. Install [Node.js](https://nodejs.org) 20.19 or newer (LTS recommended).
2. Open the `carlo-portfolio` folder in VS Code (**File → Open Folder…**).
3. Open the terminal: **Terminal → New Terminal** (or <kbd>Ctrl</kbd>+<kbd>`</kbd>).
4. Install dependencies (first time only):
   ```bash
   npm install
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```
6. Open the URL it prints (usually http://localhost:5173). Edits reload instantly.

Other commands:

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run build`   | Builds an optimized site into `dist/`         |
| `npm run preview` | Serves the built `dist/` locally to check it  |

## Editing your content

All content lives in `src/data/`, so you rarely need to touch components.

| File                    | What to edit                                                        |
| ----------------------- | ------------------------------------------------------------------- |
| `data/profile.js`       | Name, school, status badge, **photo**, **CV**, **email**, **social links** |
| `data/skills.js`        | Skill categories and badges                                         |
| `data/projects.js`      | Projects, features, tech, **live/code links**, **screenshots**      |
| `data/journey.js`       | Learning-journey timeline (add `period: '2024'` to show dates)      |
| `data/navigation.js`    | Navbar / footer links                                               |

**Placeholders:** empty links (`''`) are hidden on the site (no broken or "coming soon" links for visitors). Fill them in when ready and they appear automatically: email, LinkedIn, Facebook, project live/code links, and your CV (`resume` in `data/profile.js`).

**CV / résumé:** put the PDF in `public/` (e.g. `public/carlo-delos-santos-cv.pdf`) and set `resume: '/carlo-delos-santos-cv.pdf'` in `data/profile.js`. A "Download CV" link appears in the hero and in Contact.

**Profile photo:** put e.g. `profile.jpg` in `src/assets/`, then in `data/profile.js`:
```js
import profilePhoto from '../assets/profile.jpg'   // replace the `const profilePhoto = null` line
```

**Project screenshots:** real front pages are in `src/assets/projects/` (1600 × 1000 WebP): the library system's live sign-in page, the CoolFix dashboard (with its built-in sample data), the Hapag weekly meal plan, the Carlo Café POS register screen and the M.A.R.I.N store-selection page. To add or replace one, put the image there, import it in `data/projects.js`, set `image` and a short `imageCaption`. Projects without one (the BAC proposal) show a labelled concept illustration.

**Featured vs. more projects:** `featured: true` puts a project on the main stage; the others are listed under "More projects" right after it (a sideways row on phones where the next card peeks in). `highlights` adds up to three at-a-glance number tiles to a project.

**Your photo is the single biggest upgrade you can make.** It replaces the globe in the hero (inside the glowing rings, color-graded teal/amber automatically) and appears on the hanging ID badge in Contact. A shoulders-up photo on a dark background works best.

**Location on the hero globe:** `coordinates` in `data/profile.js` (kept rounded on purpose).

**Share preview image:** `public/og-image.jpg` (1200×630) is what Facebook, Messenger and LinkedIn show when the link is shared. If you change the site's domain, update the URLs in the `og:`/`twitter:` tags and JSON-LD in `index.html`. Facebook caches previews; use the [Sharing Debugger](https://developers.facebook.com/tools/debug/) to refresh it.

## Interactive features

| Feature | Where | How to customize |
| --- | --- | --- |
| **Orbit hero** | Hero | `components/HeroOrbit.jsx`: a dotted globe pinned on your area (drag to spin; it drifts back home), glowing teal → amber rings with traveling lights, twinkling stars, drifting specks and a coordinates callout that follows the pin. Layers shift with the cursor for depth, and scrolling gives the globe a turn. With a profile photo, your portrait takes the globe's place. |
| **Featured work showcase** | Projects (desktop) | `components/projects/FeaturedWork.jsx`. The section pins while you scroll and each project takes the stage in turn (`01 / 04` counter, wipe transitions, progress buttons to jump) for the `featured` projects; the rest follow in a compact "More projects" list. On the way in, the stage grows from a rounded card to full screen. Phones get a stacking card deck, tablets and reduced motion a grid. |
| **Case-study panel** | "View project" anywhere | `components/projects/ProjectModal.jsx`. Slides in from the right (bottom sheet on phones) with the preview, a Planned → Built → Live stage line, highlight tiles, numbered features and tech; previous/next buttons and the ← → keys move between projects. |
| **Hanging ID badge** | Contact | `components/IdBadge.jsx`. Drops in when scrolled to; drag & throw (mouse), click/tap to flip; "Say hi" on the back jumps to the form. Text comes from `data/profile.js`. |
| **Build / Break lens** | Between Projects and QA | `components/BuildBreak.jsx`. The cursor reveals the hidden "I BREAK SOFTWARE." layer; on touch it drifts and a tap reveals it. |
| **Achievements** | Toasts + trophy case (Playground, footer, palette, terminal `achievements`) | List in `data/achievements.js`; unlock anywhere with `useAchievements().unlock('id')`. Saved in the visitor's browser. |
| **Playground** | Bento grid section | `components/Playground.jsx`: terminal, Bug Smasher, Bug Hunt, Debug Mode, achievements, palette. |
| **Interactive terminal** | Playground | Commands live in `components/Terminal.jsx` (`execute` switch). Typing skips the boot animation. Content comes from `src/data/`. |
| **Horizontal learning journey** | Experience (desktop) | `components/Journey.jsx`. A light travels along the timeline and lights up each stage it passes. Vertical timeline on phones/tablets and for reduced motion. |
| Decoding labels, scroll-speed marquee, interactive footer letters | Headings, nav hover, below hero, footer | `hooks/useScramble.js`, `ui/ScrambleText.jsx`, `Marquee.jsx`, `Footer.jsx`. |
| **Ambient section colors + cursor light** | Whole page | `components/AmbientBackground.jsx` (`SECTION_COLORS`). |
| **Sound effects** (opt-in) | Speaker button in the header | `lib/sound.js` (synthesized, no audio files), `components/SoundEffects.jsx`. Off by default; the choice is remembered. |
| **Section rail + back-to-top progress ring** | Right edge on wide screens (hidden on the hero) | `components/SectionRail.jsx`. |
| **Button fill + rolling label, floating glass header, flipping logo** | Buttons, header | `ui/Button.jsx`, `Navbar.jsx`, styles in `index.css`. |
| **Intro: orbit ring + iris reveal** | First visit per browser session, on computers (phones and tablets go straight to the content) | `components/Preloader.jsx` (`BOOT_LOG`, `DURATION`). A teal → amber ring fills while a boot log ticks by (about a second), then opens like an iris onto the site. Any click, key press or scroll skips it. |
| **Cursor-proximity letters** | Footer wordmark | `hooks/useProximityWeight.js` (uses the variable Plus Jakarta Sans font). |
| **Cursor-lit card borders** | Cards across the site | Add the `glow-card` class (plus a rounded corner class) to any card; `components/GlowTracker.jsx` feeds it the pointer position. |
| **Big outlined section numbers, drawn underlines, rotating badge** | Section headings, About, Contact | `SectionNumber` in `ui/SectionHeading.jsx`, `Highlight` in `About.jsx`, `ui/RotatingBadge.jsx`. |
| **Gradient headlines + sheen** | Hero, section titles | Wrap words in `*asterisks*` in a section title to give them the teal → amber gradient (`ui/SplitText.jsx`); `.text-gradient` / `.text-sheen` in `index.css`. |
| **Self-typing code card** | About | `components/CodeCard.jsx`. |
| **Data packets on the skill map** | Skills | `components/SkillMap.jsx`. |
| **Project colors** | Projects | `accent` per project in `data/projects.js` colors its illustration, card glow and the section tint while it's on stage. |
| **Glitching "I BUILD", flaky-test story, drawn underline** | Build/Break, QA | `index.css` (`.glitch`), `components/TestRunner.jsx`. |
| **Border beams** | Playground tiles, contact form | Add the `border-beam` class (plus a rounded corner class) to any element. |
| **Floating labels, paper plane** | Contact | `Contact.jsx`. |
| Small easter eggs | Browser tab & DevTools console | "Come back!" tab title when you switch tabs; a hello for developers in the console (`achievements/AchievementWatchers.jsx`). |
| **Bug Hunt game** | 6 hidden bugs + tracker (bottom-right) | Bug list in `context/BugHuntContext.jsx` (`BUGS`). Place one with `<HiddenBug id="..." />`. Progress is saved in the visitor's browser. |
| **Command palette** | <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> or the search button | Items in `components/CommandPalette.jsx`. |
| **Bug Smasher mini-game** | Playground, terminal `play`, palette | `components/game/BugSmasher.jsx` (round length, points, ranks at the top). Best score is saved in the visitor's browser. |
| **Debug Mode easter egg** | Konami code ↑↑↓↓←→←→BA, terminal `debug`, palette | `components/DebugMode.jsx`. |
| **Skills overview + skill map** | Skills section | Opens on an easy-to-scan overview of every skill group; the optional interactive map (tablet & desktop) is built from `data/skills.js`, with "used in" from project `tech` and journey `tags`. |
| 3D card tilt, scroll progress bar | Project cards, top of page | Disabled automatically for "reduce motion" users. |
| **Smooth scrolling** (Lenis) | Desktop mouse/trackpad | `lib/smoothScroll.js`. Off on touch devices and for reduced motion. Add `data-lenis-prevent` to any element that needs its own inner scrolling. |
| **Custom cursor** | Desktop | `components/Cursor.jsx`: a ring with a small orbiting satellite (faster over links). Opt elements in with `data-cursor="view"` + `data-cursor-label="Open"`. |
| **Marquee, scroll-lit statement, word reveals, count-up stats** | Below hero, About, all headings | `Marquee.jsx`, `ui/ScrollText.jsx`, `ui/SplitText.jsx`, `ui/CountUp.jsx`. |

## Connecting the contact form

The form validates input on the client. How it delivers messages:

1. **`VITE_CONTACT_ENDPOINT` set:** POSTs JSON (`name, email, subject, message`) to that URL.
2. **Otherwise, `contact.email` set** in `data/profile.js`: opens the visitor's email app with the message pre-filled.
3. **Neither set:** shows a friendly "not connected yet" notice.

Easiest setup with [Formspree](https://formspree.io) (free tier):
1. Create a form and copy its endpoint, e.g. `https://formspree.io/f/abcdwxyz`.
2. Copy `.env.example` to `.env` and set `VITE_CONTACT_ENDPOINT=https://formspree.io/f/abcdwxyz`.
3. Restart `npm run dev`. On Vercel/Netlify, add the same variable in the project's environment settings.

## Deploying

Any static host works. **Vercel** or **Netlify**: import the repo; build command `npm run build`, output directory `dist`.

## Project structure

```
src/
  components/
    Navbar  Hero  HeroOrbit  Marquee  About  CodeCard  Skills  SkillMap  Projects
    BuildBreak  TestingInterest  TestRunner  Playground  Terminal  Journey  Contact
    IdBadge  Footer  Preloader  Cursor  CommandPalette  DebugMode  ScrollProgress
    AmbientBackground  SectionRail  SoundEffects  GlowTracker  OffscreenPauser
    achievements/  AchievementToast, TrophyCase, AchievementWatchers
    bughunt/       HiddenBug, BugHuntHud
    game/          BugSmasher
    projects/      FeaturedWork, ProjectCard, ProjectCover, ProjectModal
    ui/            Button, Container, Reveal, SectionHeading, SplitText, ScrambleText,
                   ScrollText, CountUp, Magnetic, Spotlight, SocialIcon, RotatingBadge
  context/      IntroContext, AchievementsContext, BugHuntContext
  data/         profile, skills, projects, journey, navigation, achievements
  hooks/        useActiveSection, useScramble, useClock, useMediaQuery, useWindowEvent, useSound, useProximityWeight
  lib/          events (cross-component events), smoothScroll (Lenis), sound (sound effects), platform
  assets/       your photo and screenshots
  App.jsx       app shell: header, hero and the systems that run everywhere
  PageRest.jsx  everything below the hero (loaded as a second file, see Performance)
  main.jsx  index.css (theme colors + fonts in @theme)
```

**Theme:** colors and fonts are defined once in `src/index.css` under `@theme`: a deep blue-black background, teal `--color-accent` and warm amber `--color-warm`, with Plus Jakarta Sans for headings. Change `--color-accent` to restyle the whole site.

**Accessibility:** semantic landmarks, skip link, keyboard-friendly menu and dialog (Esc closes, focus is trapped and restored), labelled form fields with inline errors, visible focus on everything you can tab to, and all motion respects the OS "reduce motion" setting. The axe accessibility checker reports no issues at phone, tablet and desktop sizes, and Lighthouse scores 100 for Accessibility, Best Practices and SEO.

**Performance:**
- Fonts (Inter, Plus Jakarta Sans, JetBrains Mono) are self-hosted variable fonts from `@fontsource-variable`, so there's no render-blocking request to Google.
- The page loads in two parts: `App.jsx` (header + hero) shows first, while `src/PageRest.jsx` (everything below) downloads in parallel (a `modulepreload` link is added at build time in `vite.config.js`) and mounts section by section so slower phones stay responsive.
- The hero entrance is plain CSS (`.hero-in`, `.hero-rise` in `index.css`), so it plays smoothly while the page is still loading.
- Decorative loops (border beams, sheen, glitch, the hero orbit) pause while off screen (`components/OffscreenPauser.jsx`), and the globe draws at 30 fps on touch devices.
- The skill map and the project case-study panel are downloaded only when first opened.
