# Carlo V. Delos Santos: Portfolio

## 🌐 Live site: **[carlo-portfolio-wine.vercel.app](https://carlo-portfolio-wine.vercel.app)**

[![Portfolio preview: click to open the live site](public/og-image.png)](https://carlo-portfolio-wine.vercel.app)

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
| `data/profile.js`       | Name, school, status badge, **photo**, **email**, **social links**  |
| `data/skills.js`        | Skill categories and badges                                         |
| `data/projects.js`      | Projects, features, tech, **live/code links**, **screenshots**      |
| `data/journey.js`       | Learning-journey timeline (add `period: '2024'` to show dates)      |
| `data/navigation.js`    | Navbar / footer links                                               |

**Placeholders:** empty links (`''`) render as "coming soon" instead of broken links. Fill them in when ready.

**Profile photo:** put e.g. `profile.jpg` in `src/assets/`, then in `data/profile.js`:
```js
import profilePhoto from '../assets/profile.jpg'   // replace the `const profilePhoto = null` line
```

**Project screenshots:** put an image in `src/assets/`, import it in `data/projects.js`, and set `image: yourImport` on that project. Until then, an illustrated preview is shown.

**Your photo also appears on the hanging ID badge** in the hero, so it's the single biggest upgrade you can make.

**Share preview image:** `public/og-image.png` (1200×630) is what Facebook, Messenger and LinkedIn show when the link is shared. If you change the site's domain, update the URLs in the `og:`/`twitter:` tags and JSON-LD in `index.html`. Facebook caches previews; use the [Sharing Debugger](https://developers.facebook.com/tools/debug/) to refresh it.

## Interactive features

| Feature | Where | How to customize |
| --- | --- | --- |
| **Hanging ID badge** | Hero | `components/IdBadge.jsx`. Drag & throw (mouse), click/tap to flip; holographic sheen follows the pointer. Text comes from `data/profile.js`. |
| **Build / Break lens** | Between Projects and QA | `components/BuildBreak.jsx`. The cursor reveals the hidden "I BREAK SOFTWARE." layer; on touch it drifts and a tap reveals it. |
| **Achievements** | Toasts + trophy case (Playground, footer, palette, terminal `achievements`) | List in `data/achievements.js`; unlock anywhere with `useAchievements().unlock('id')`. Saved in the visitor's browser. |
| **Playground** | Bento grid section | `components/Playground.jsx`: terminal, Bug Smasher, Bug Hunt, Debug Mode, achievements, palette. |
| **Interactive terminal** | Playground | Commands live in `components/Terminal.jsx` (`execute` switch). Typing skips the boot animation. Content comes from `src/data/`. |
| **Horizontal learning journey** | Experience (desktop) | `components/Journey.jsx`. Vertical timeline on phones/tablets and for reduced motion. |
| Decoding labels, scroll-speed marquee, interactive footer letters | Headings, nav hover, below hero, footer | `hooks/useScramble.js`, `ui/ScrambleText.jsx`, `Marquee.jsx`, `Footer.jsx`. |
| **Ambient section colors + cursor light** | Whole page | `components/AmbientBackground.jsx` (`SECTION_COLORS`). |
| **Sound effects** (opt-in) | Speaker button in the header | `lib/sound.js` (synthesized, no audio files), `components/SoundEffects.jsx`. Off by default; the choice is remembered. |
| **Section rail + back-to-top progress ring** | Right edge on wide screens | `components/SectionRail.jsx`. |
| **Button fill + rolling label, floating glass header, flipping logo** | Buttons, header | `ui/Button.jsx`, `Navbar.jsx`, styles in `index.css`. |
| **Intro boot log + curtain panels** | Intro | `components/Preloader.jsx` (`BOOT_LOG`, `PANELS`). |
| **Cursor-proximity letters + hero parallax** | Hero heading | `hooks/useProximityWeight.js` (uses the variable Space Grotesk font). |
| **Self-typing code card** | About | `components/CodeCard.jsx`. |
| **Data packets on the skill map** | Skills | `components/SkillMap.jsx`. |
| **Project color glow + phone card deck** | Projects | `accent` per project in `data/projects.js`; stacking in `components/Projects.jsx`. |
| **Glitching "I BUILD", flaky-test story, drawn underline** | Build/Break, QA | `index.css` (`.glitch`), `components/TestRunner.jsx`. |
| **Border beams** | Playground tiles, contact form | Add the `border-beam` class (plus a rounded corner class) to any element. |
| **Dotted globe, floating labels, paper plane** | Contact | `components/ContactGlobe.jsx`, `Contact.jsx`. |
| Small easter eggs | Browser tab & DevTools console | "Come back!" tab title when you switch tabs; a hello for developers in the console (`achievements/AchievementWatchers.jsx`). |
| **Bug Hunt game** | 6 hidden bugs + tracker (bottom-right) | Bug list in `context/BugHuntContext.jsx` (`BUGS`). Place one with `<HiddenBug id="..." />`. Progress is saved in the visitor's browser. |
| **Command palette** | <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> or the search button | Items in `components/CommandPalette.jsx`. |
| **Project filter** | Projects | `FILTERS` in `components/Projects.jsx`. |
| **Bug Smasher mini-game** | Playground, terminal `play`, palette | `components/game/BugSmasher.jsx` (round length, points, ranks at the top). Best score is saved in the visitor's browser. |
| **Debug Mode easter egg** | Konami code ↑↑↓↓←→←→BA, terminal `debug`, palette | `components/DebugMode.jsx`. |
| **Skill map** | Skills section (tablet & desktop) | Built automatically from `data/skills.js`; "used in" comes from project `tech` and journey `tags`. |
| Cursor grid glow, 3D card tilt, scroll progress bar | Hero, project cards, top of page | Disabled automatically for "reduce motion" users. |
| **Intro preloader** | First visit per browser session | `components/Preloader.jsx` (`DURATION`). |
| **Smooth scrolling** (Lenis) | Desktop mouse/trackpad | `lib/smoothScroll.js`. Off on touch devices and for reduced motion. Add `data-lenis-prevent` to any element that needs its own inner scrolling. |
| **Custom cursor** | Desktop | `components/Cursor.jsx`. Opt elements in with `data-cursor="view"` + `data-cursor-label="Open"`. |
| **Interactive dot field** | Hero background | `components/HeroField.jsx` (`GAP`, `RADIUS`). |
| **Marquee, scroll-lit statement, word reveals, count-up stats** | Below hero, About, all headings | `Marquee.jsx`, `ui/ScrollText.jsx`, `ui/SplitText.jsx`, `ui/CountUp.jsx`. |
| **Project index with floating preview** | Projects on desktop (cards on phone/tablet) | `components/projects/ProjectIndex.jsx`. |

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
    Navbar  Hero  IdBadge  HeroField  Marquee  About  Skills  SkillMap  Projects
    BuildBreak  TestingInterest  Playground  Terminal  Journey  Contact  Footer
    Preloader  Cursor  CommandPalette  DebugMode  ScrollProgress
    achievements/  AchievementToast, TrophyCase, AchievementWatchers
    bughunt/       HiddenBug, BugHuntHud
    game/          BugSmasher
    projects/      ProjectCard, ProjectCover, ProjectIndex, ProjectModal
    ui/            Button, Container, Reveal, SectionHeading, SplitText, ScrambleText,
                   ScrollText, CountUp, Magnetic, Spotlight, SocialIcon
  context/      IntroContext, AchievementsContext, BugHuntContext
  data/         profile, skills, projects, journey, navigation, achievements
  hooks/        useActiveSection, useTypewriter, useScramble, useClock, useMediaQuery, useWindowEvent
  lib/          events (cross-component events), smoothScroll (Lenis)
  assets/       your photo and screenshots
  App.jsx  main.jsx  index.css (theme colors + fonts in @theme)
```

**Theme:** colors and fonts are defined once in `src/index.css` under `@theme`. Change `--color-accent` to restyle the whole site (e.g. a red such as `#ff4d5e`).

**Accessibility:** semantic landmarks, skip link, keyboard-friendly menu and dialog (Esc closes, focus is trapped and restored), labelled form fields with inline errors, and all motion respects the OS "reduce motion" setting.
