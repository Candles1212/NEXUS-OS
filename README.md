# NEXUS OS

A responsive, browser-based desktop environment built with React, TypeScript, Vite, Framer Motion and Lucide icons.

> NEXUS OS is a web desktop simulation. It does not replace or control the host operating system.

## Features
- Animated boot screen and responsive desktop workspace
- Start menu, app launcher, taskbar and quick settings
- Window open, close, minimize, focus, drag and maximize
- Demo File Explorer with search
- Notes saved locally in the browser
- Safe simulated terminal, calculator and calendar
- Appearance, wallpaper, notification and battery-saver settings
- PWA manifest and service worker starter

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Install
Deploy the production build to an HTTPS host, then use Install app / Add to Home Screen in a supported browser.

## Security
The terminal is a command simulator and does not execute shell commands. Notes are stored in localStorage on this browser profile. Do not store passwords or sensitive data in this demo.
