# Carlo V. Delos Santos: Portfolio

Personal portfolio built with **React + Vite + Tailwind CSS v4 + Framer Motion + Lucide icons**.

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

## Interactive features

| Feature | Where | How to customize |
| --- | --- | --- |
| **Interactive terminal** | Hero | Commands live in `components/Terminal.jsx` (`execute` switch). Content comes from `src/data/`. |
| **Bug Hunt game** | 6 hidden bugs + tracker (bottom-right) | Bug list in `context/BugHuntContext.jsx` (`BUGS`). Place one with `<HiddenBug id="..." />`. Progress is saved in the visitor's browser. |
| **Command palette** | <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> or the search button | Items in `components/CommandPalette.jsx`. |
| **Project filter** | Projects | `FILTERS` in `components/Projects.jsx`. |
| **Bug Smasher mini-game** | QA section button, terminal `play`, palette | `components/game/BugSmasher.jsx` (round length, points, ranks at the top). Best score is saved in the visitor's browser. |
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
    Navbar.jsx  Hero.jsx  HeroVisual.jsx  About.jsx  Skills.jsx
    Projects.jsx  TestingInterest.jsx  Journey.jsx  Contact.jsx  Footer.jsx
    projects/   ProjectCard, ProjectCover, ProjectModal
    ui/         Button, Container, Reveal, SectionHeading, SocialIcon, Spotlight
  data/         profile, skills, projects, journey, navigation
  hooks/        useActiveSection (nav indicator), useTypewriter (hero subtitle)
  assets/       your photo and screenshots
  App.jsx  main.jsx  index.css (theme colors + fonts in @theme)
```

**Theme:** colors and fonts are defined once in `src/index.css` under `@theme`. Change `--color-accent` to restyle the whole site (e.g. a red such as `#ff4d5e`).

**Accessibility:** semantic landmarks, skip link, keyboard-friendly menu and dialog (Esc closes, focus is trapped and restored), labelled form fields with inline errors, and all motion respects the OS "reduce motion" setting.
