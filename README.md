# Porsche Premium Car Experience

Start a 1975 911 Turbo at night, then drive it with your scroll. A Porsche-inspired 3D frontend built with Next.js, React, TypeScript and Three.js.

[Live website](https://porsche-premium-car-experience-three.vercel.app/) | [Source code](https://github.com/Subham-KRLX/Porsche-premium-car-experience)

This is an independent portfolio project, not an official Porsche service. It demonstrates frontend development rather than a production dealership, booking or commerce platform.

## Features

- **Ignition**, a real-time 3D opening. Hold the key to start the engine, then scroll through the car's shape, an X-ray of its flat-six, a tunnel drive that speeds up with your scroll, and a studio where you repaint and turn the car.
- An H-pattern gear shifter that moves between chapters, and a live rev counter.
- An engine sound generated in the browser with Web Audio. It starts only on a deliberate press and can be muted.
- Lighter 3D on touch devices, a photo landing page where WebGL 2 is missing, and reduced-motion support.
- Horizontal model showcase covering the 718, 911, Taycan and Cayenne.
- Dedicated model, experience, lifestyle shop and service pages.
- Responsive navigation with active-route indicators, Escape-to-close behavior and keyboard focus handling on mobile.
- Smooth scrolling through Lenis, with native scrolling when reduced motion is requested.
- Test-drive request preview with required fields, email and name validation, accessible labels, and focus management after submission and reset.
- Sample account dashboard with profile, order, wishlist and settings views.
- A separate 911 Studio with four paint choices, two wheel designs, three interior concepts, an itemized concept-price summary and a browser-saved garage.

The request form runs entirely in the browser. It does not transmit or store details, contact a dealer or create a booking. The shop and account pages use sample content; authentication, checkout and persistent account data are not implemented.

## Project Showcase

### Ignition

The 911 Turbo in Guards Red, rendered live in the browser.

![The 911 Turbo at the start, in profile, in X-ray and in the tunnel](public/screenshots/ignition.webp)

### Model Showcase

Scroll-driven panels introduce the vehicle lineup.

![Models Showcase](public/screenshots/model-detail.png)

### Lifestyle Collection

A product-grid demonstration with category labels, imagery and sample prices.

![Lifestyle Shop](public/screenshots/lifestyle-collection.png)

### Vehicle Photography

The 911 Carrera section uses full-width imagery to carry the visual identity.

![Heritage Section](public/screenshots/911-carrera.png)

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

## Implementation Notes

- **3D opening:** one scroll value drives everything. `src/lib/ignition.ts` holds the pure maths (camera path, chapters, revs), so it can be tested without a browser. The scene loads separately and stops rendering when it is off screen.
- **Flat-six note:** `src/lib/engine-sound.ts` builds the sound from the harmonics of a six-cylinder firing cycle and follows the rev counter.
- **Shared application shell:** the root layout provides navigation and scrolling behavior. Reusable components hold the opening, model showcase and request form; the studio has its own scoped layout and styles.
- **Animation lifecycle:** GSAP effects use scoped contexts and revert on unmount. The Lenis instance is destroyed when its component unmounts or the visitor switches to reduced motion.
- **Motion preferences:** reduced-motion visitors use native scrolling. Changes to that preference are handled without requiring a reload; this does not disable every GSAP or Framer Motion effect.
- **Local interface state:** menu visibility, request-preview completion and dashboard tabs are managed in React. These interactions do not depend on a backend.
- **Image handling:** remote image hosts are explicitly listed in `next.config.ts`. Some photography is externally hosted, so its availability depends on the source provider.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Ignition, model showcase and request preview |
| `/models` | All four models on one page |
| `/experience` | Brand-inspired experience page |
| `/shop` | Lifestyle product-grid demonstration |
| `/service` | Service and maintenance information |
| `/dashboard` | Sample account interface |
| `/studio` | 911 configuration study and build summary |
| `/studio/garage` | Save, reopen, rename and delete configurations on this browser |

### Studio Scope

The 911 Studio, unlike the home page, uses 2D exterior reference images, not an interactive 3D model. Paint, wheel and camera choices change the reference image; interior concepts appear in the summary only. Image references use Porsche's publicly accessible rendering service and can become unavailable if that service changes. An explicit error state and retry control preserve configuration choices when an image fails.

Prices and option combinations are illustrative, not official quotations or ordering specifications. Build names and choices are stored under the versioned `porsche-911-studio.garage.v1` localStorage key, with a limit of 12 builds. Data is not synchronized across devices. Invalid or unsupported saved data is not silently overwritten; resetting that garage requires explicit confirmation.

The studio is isolated in `src/app/studio`, `src/components/studio`, `src/lib/studio.ts` and `src/lib/studio-renders.json`. Its entry points in existing interface code are the `911 Studio` navigation link and the 911's `Configure` link. Removing those links and the studio files restores the original showcase. The visual layout takes inspiration from the [official Porsche configurator](https://configurator.porsche.com/en-US/mode/model/992142); this project is independent and does not claim rights to Porsche's imagery or branding.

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

The smooth-scroll tests exercise managed animation frames, reduced-motion initialization, preference changes, and cleanup during unmount and remount. Studio tests cover option combinations, price calculations, storage validation, capacity limits, save/update/delete behavior and image-reference coverage. Ignition tests cover the camera path, chapter order, rev counter and reduced motion. These use mocked interfaces; they are not end-to-end tests of the website.

For interface changes, also check navigation, model scrolling and the request-preview flow at desktop and mobile widths. Use sample details in the form.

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
    globals.css           Global styles and theme
    models/page.tsx       Vehicle lineup
    experience/page.tsx   Experience page
    shop/page.tsx         Lifestyle shop demonstration
    service/page.tsx      Service information
    dashboard/page.tsx    Sample account interface
  components/
    Navbar.tsx            Desktop and mobile navigation
    ignition/             3D opening: scene, car, tunnel and dashboard
    Hero.tsx              Photo landing page, used where 3D is unavailable
    Footer.tsx            Shared footer and credits
    Models.tsx            Horizontal model showcase
    BookingForm.tsx       Client-side request preview
    SmoothScroll.tsx      Lenis lifecycle and motion preferences
  lib/
    ignition.ts           Ignition maths
    engine-sound.ts       Engine sound
    models.ts             Model lineup data
public/models/            3D car and asset credits
public/screenshots/       Website screenshots used above
tests/                    Ignition, studio and smooth-scroll tests
next.config.ts            Next.js configuration and image host allowlist
```

## Project Scope

This repository is a frontend case study. Backend integration, real account management, payment processing and confirmed appointments would require separate implementation and testing.

The 3D car is based on ["FREE 1975 Porsche 911 (930) Turbo"](https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e) by [Karol Miklas](https://sketchfab.com/karolmiklas), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and modified. All 3D asset credits are in [public/models/README.md](public/models/README.md).

A source-code license file has not yet been added to the repository. Porsche branding and third-party imagery are used as part of the showcase; this project does not claim affiliation with Porsche.
