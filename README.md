# BudgetBoard

A static budgeting app for tracking income, expenses, savings, categories, totals, and category distribution.

## Project Structure

```text
.
├── app.js
├── assets
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
├── index.html
├── manifest.webmanifest
├── README.md
├── sw.js
└── styles.css
```

## Features

- Add, edit, and delete transactions.
- Track income, expenses, and savings as separate transaction types.
- Filter by transaction type, category, and search text.
- Dashboard totals for income, expenses, savings, and available balance.
- Expense category pie chart built with CSS.
- Optional details for transactions categorized as `Other`.
- Data persistence with `localStorage`.
- Mobile-friendly responsive layout for iPhone and desktop screens.
- iPhone Home Screen support with a web app manifest, Apple touch icon, and standalone display metadata.
- Offline support after the first hosted visit through a service worker cache.

## Run Locally

This project has no build step and no dependencies. Open `index.html` in a browser for a quick preview.

Use a local static server to test install/offline behavior, because service workers require `localhost` or HTTPS:

```bash
python3 -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

## Host On GitHub Pages

1. Create a GitHub repository.
2. Add `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `assets/`, and `README.md` to the repository root.
3. Commit and push the files.
4. In GitHub, go to `Settings` → `Pages`.
5. Under `Build and deployment`, choose `Deploy from a branch`.
6. Select the branch that contains these files, usually `main`, and choose `/root`.
7. Save. GitHub will publish the app at the Pages URL shown on that screen.

Budget data is stored in each visitor's browser with `localStorage`.

## Install On iPhone

1. Open the GitHub Pages URL in Safari.
2. Tap the Share button.
3. Choose `Add to Home Screen`.
4. Open `BudgetBoard` from the Home Screen. After the first successful load, the app shell is available offline.
