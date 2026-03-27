# ScreenBreak

A production-ready static web app for reducing screen time, with full timer, habit challenge, points, history, and rewards.

## Features

- Login/guest mode with local storage persistence.
- Session timer and daily total tracking.
- Stand challenge with live timer and optional proof upload.
- Random micro-challenges and mini-games.
- Points and streak system with reward guidance.
- History log for session review.
- Responsive UI and accessible keyboard navigation.
- Service worker baseline for offline support.

## Installation

```bash
cd ScreenBreakApp
npm install
```

## Run

```bash
npm start
```

Then open `http://localhost:8080`.

## Production

The app is a static site and deployable to any static host (GitHub Pages, Netlify, Vercel, Firebase Hosting).

## File overview

- `index.html` - main app UI.
- `style.css` - styles and responsive layout.
- `script.js` - app state and logic.
- `manifest.webmanifest` - PWA metadata.
- `sw.js` - service worker for caching.

## License

MIT
