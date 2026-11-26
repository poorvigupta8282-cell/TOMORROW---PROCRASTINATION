# Tomorrow™ — Procrastination Tax Calculator

A responsive, browser-based procrastination calculator built with HTML, CSS, and vanilla JavaScript.

## Features
- Enter a task, postponement count, and estimated work hours
- Calculates estimated re-planning time lost (15 minutes per postponement)
- Displays remaining work time and a funny message
- Generates a small-step task breakdown
- Save tasks, mark them complete, view steps, or delete them
- Saves tasks in browser localStorage
- Responsive layout for desktop and mobile

## Run locally
1. Download and extract this folder.
2. Open `index.html` in a modern browser.

No build tools, server, API key, or database are required.

## How the calculation works
`time lost = number of postponements × 15 minutes`

The 15-minute value is a playful estimate used by the project, not a scientific measurement. Remaining work is the estimate entered by the user.

## Files
- `index.html` — page structure
- `style.css` — responsive styling
- `script.js` — calculations, task breakdown, local storage, and interactions

## Deployment
You can upload the contents to GitHub and enable GitHub Pages, or deploy the folder using Netlify or Vercel.
