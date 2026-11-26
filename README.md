# Track It

A daily habit and progress tracker built as an installable **PWA** (Progressive Web App). Add it to your iPhone home screen and it runs full-screen like a native app.

**No account and no server.** Everything is stored on your device in the browser's local storage.

## Features

- **Daily checklist**: tick off each activity per day; it scrolls to today automatically.
- **Monthly activities**: each month has its own list, and you can copy last month's list in one tap.
- **Main targets**: long-term, text-based goals.
- **Countdowns**: give an event a title and a date and see how many days are left (or how long ago it was).
- **Tabbed navigation**: Habits, Progress, Targets and Countdowns, with a bottom tab bar on phones.
- **Charts**: daily, weekly and per-activity completion (Recharts).
- **Backup / restore**: the drive icon in the header saves a `.json` backup (on iPhone it opens the share sheet, so you can pick "Save to Files" or iCloud) and restores from one.
- **Works offline** once installed, with light and dark themes.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # static site written to ./out
npm start          # serves ./out locally
```

`out/` is plain HTML/CSS/JS, so you can host it on any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages).

## Installing on iPhone

1. Deploy `out/` to an **HTTPS** host. iOS only enables offline support over HTTPS.
2. Open the URL in **Safari** → Share → **Add to Home Screen**.
3. Open it from the home screen icon.

### About your data

- Data belongs to the address (domain) the app is served from. If you move the app to a new URL, it starts empty, so use **Save backup** first and **Restore** at the new address.
- The home-screen app and Safari keep **separate** storage on iOS. Always use the home-screen icon.
- Deleting the home-screen app deletes its data. Save a backup now and then.
