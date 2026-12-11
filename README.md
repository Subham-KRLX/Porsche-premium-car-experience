# Porsche Premium Car Experience

Start a 1975 911 Turbo at night, then drive it with your scroll. A Porsche-inspired 3D frontend built with Next.js, React, TypeScript and Three.js.

[Live website](https://porsche-premium-car-experience-three.vercel.app/) | [Source code](https://github.com/Subham-KRLX/Porsche-premium-car-experience)

This is an independent portfolio project, not an official Porsche service. It demonstrates frontend development rather than a production dealership, booking or commerce platform.

## Features

- **Ignition**, a real-time 3D opening. Hold the key to start the engine, then scroll through the car's shape, an X-ray of its flat-six, a tunnel drive that speeds up with your scroll, and a studio where you repaint and turn the car.
- An H-pattern gear shifter that moves between chapters, and a live rev counter.
- An engine sound generated in the browser with Web Audio. It starts only on a deliberate press and can be muted.
- Lighter 3D on touch devices, a photo landing page where WebGL 2 is missing, and reduced-motion support.
- **911 Studio**, the same 3D car in seven colours, three wheel finishes and two ride heights. It opens in the colour you picked on the home page, and saves your cars, with photos, to a garage in the browser.
- **Workshop**, where scrolling takes the car apart and puts it back together.
- A model lineup told by where each car's engine sits, with a diagram for each.
- **Experience**, three panels for track, road and ice that open when you hover, tap or use the keyboard.
- A sample shop with a working bag, remembered by the browser. There is no checkout.
- Responsive navigation with active-route indicators, Escape-to-close behavior and keyboard focus handling on mobile.
- Smooth scrolling through Lenis, with native scrolling when reduced motion is requested.
- Drive request form that already knows which car you came for, with validation and focus management.

The request form runs entirely in the browser. It does not transmit or store details, contact a dealer or create a booking. The shop uses sample products and prices.

## Project Showcase

### Ignition

The 911 Turbo in Guards Red, rendered live in the browser.

![The 911 Turbo at the start, in profile, in X-ray and in the tunnel](public/screenshots/ignition.webp)

### Around the site

The 911 Studio, the Workshop, the model lineup and the Experience page.

![The 911 Studio, the Workshop, the model lineup and the Experience page](public/screenshots/pages.webp)

## Technology

| Area | Implementation |
| --- | --- |
| Framework | Next.js 15 App Router and React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber, drei and postprocessing |
| Sound | Web Audio API |
| Scroll animation | GSAP and ScrollTrigger |
| Interface transitions | Framer Motion |
| Smooth scrolling | Lenis |
| Images and navigation | Next.js Image and Link components |
| Icons | Lucide React |
| Checks | ESLint, TypeScript and Node.js test runner |

## How It Works

- **3D opening:** one scroll value drives everything. `src/lib/ignition.ts` holds the pure maths (camera path, chapters, revs), so it can be tested without a browser. The scene loads separately and stops rendering when it is off screen.
- **Flat-six note:** `src/lib/engine-sound.ts` builds the sound from the harmonics of a six-cylinder firing cycle and follows the rev counter.
- **One 3D scene, three pages:** the Studio and Workshop reuse the opening's scene through `ParkedCar`, and only set the camera, the options and how far apart the parts are.
- **Shared application shell:** the root layout provides navigation and scrolling behavior, and `globals.css` holds the shared look.
- **Animation lifecycle:** GSAP effects use scoped contexts and revert on unmount. The Lenis instance is destroyed when its component unmounts or the visitor switches to reduced motion.
- **Motion preferences:** reduced-motion visitors use native scrolling. Changes to that preference are handled without requiring a reload; this does not disable every GSAP or Framer Motion effect.
- **Local interface state:** menu visibility, the request form and the shop bag are managed in React. These interactions do not depend on a backend.
- **Image handling:** remote image hosts are explicitly listed in `next.config.ts`. Some photography is externally hosted, so its availability depends on the source provider.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Ignition, model lineup and drive request |
| `/models` | All four models, full screen |
| `/studio` | 911 Turbo in 3D: paint, wheels and ride height |
| `/studio/garage` | Reopen, rename and delete saved cars |
| `/service` | Workshop, the take-apart car |
| `/experience` | Track, road and ice |
| `/shop` | Sample shop |

Saved cars are stored under the versioned `porsche-911-studio.garage.v2` localStorage key, up to 12 of them, and are not synchronized across devices. Invalid saved data is never silently overwritten.

## Getting Started

Use Node.js 22 LTS and npm for local development. Run the following commands from a terminal:

```bash
git clone https://github.com/Subham-KRLX/Porsche-premium-car-experience.git
cd Porsche-premium-car-experience
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). If that port is occupied, use the URL printed by Next.js or select another port with `npm run dev -- --port 3001`.

No environment variables, database or external service credentials are required by the current application.

## Verification

Run these checks before submitting changes:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The smooth-scroll tests exercise managed animation frames, reduced-motion initialization, preference changes, and cleanup during unmount and remount. Studio tests cover option combinations, storage validation, capacity limits and save/update/delete behavior. Shop tests cover the bag. Workshop tests cover the take-apart sequence. Ignition tests cover the camera path, chapter order, rev counter and reduced motion. These use mocked interfaces; they are not end-to-end tests of the website.

For interface changes, also check navigation, the model lineup, the Studio, the Workshop and the drive request form at desktop and mobile widths. Use sample details in the form.

## Production

Build and preview locally:

```bash
npm run build
npm run start
```

For Vercel, import the repository using the Next.js preset, install with `npm ci` and build with `npm run build`. Keep the default output directory. The current application does not require deployment secrets.

## Project Structure

```text
src/
  app/
    page.tsx              Landing page
    layout.tsx            Shared application shell and metadata
    globals.css           Shared look and page styles
    models/               Model lineup
    studio/               911 Studio and garage
    service/              Workshop
    experience/           Track, road and ice
    shop/                 Sample shop
  components/
    ignition/             3D car, scene and opening
    studio/               Studio and garage
    Workshop.tsx          Take-apart car
    Models.tsx            Home page lineup
    Surfaces.tsx          Track, road and ice
    Shop.tsx              Products and bag
    BookingForm.tsx       Drive request
    Navbar.tsx, Footer.tsx, SmoothScroll.tsx
    Hero.tsx              Photo landing page, used where 3D is unavailable
  lib/
    ignition.ts           Ignition maths
    workshop.ts           Take-apart sequence
    engine-sound.ts       Engine sound
    models.ts, studio.ts, shop.ts
public/models/            3D car and asset credits
public/screenshots/       Website screenshots used above
tests/                    Ignition, studio, workshop, shop and smooth-scroll tests
next.config.ts            Next.js configuration and image host allowlist
```

## Project Scope

This repository is a frontend case study. Backend integration, real account management, payment processing and confirmed appointments would require separate implementation and testing.

The 3D car is based on ["FREE 1975 Porsche 911 (930) Turbo"](https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e) by [Karol Miklas](https://sketchfab.com/karolmiklas), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and modified. The Cayenne photo is by [Calreyn88](https://commons.wikimedia.org/wiki/File:2024_Porsche_Cayenne_Turbo_GT_E-Hybrid_Auto.jpg), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and resized. All asset credits are in [public/models/README.md](public/models/README.md).

A source-code license file has not yet been added to the repository. Porsche branding and third-party imagery are used as part of the showcase; this project does not claim affiliation with Porsche.
