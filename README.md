# DoodleDaily (Sorai)

A playful all-in-one personal companion app styled like a hand-drawn scrapbook, with bold borders, doodles, and tactile buttons. It combines daily bite-sized news, habit and task tracking, money management, trip planning, and a visual vision board guided by a customizable pet assistant.

> Note: The package and Capacitor Android build currently use the name `sorai` (`com.sorai.app`).

## Features

### Whimsical Onboarding & Sign Up / Sign In
- A 7-step connected sign-up flow (`Auth`, `PetAdopt`, `Questions`, `Modules`, `Goals`, `Theme`, `Passport`) that asks about your role, rhythm, focus, interests, budget, and habits.
- Multi-account local persistence with Sign Up, Sign In, and a one-tap Demo Login.
- Builds a personalized dashboard, starter habits, vision card, and optional first trip or savings pot immediately after onboarding.

### Companion Pet Assistant
- Adopt and customize one of 6 animated SVG pets (**Pip**, **Mochi**, **Boba**, **Pebble**, **Nori**, **Ziggy**).
- Choose a custom name, one of 4 personalities (*Hype Cheerleader*, *Cozy Zen Buddy*, *Witty Coach*, *Chaotic Gremlin*), and 6 accessories (*Glasses*, *Crown*, *Sprout*, *Scarf*, *Headphones*, *Bowtie*).
- Your pet lives in the top header, reacts to completed habits, tasks, briefs, money logs, and goals, and hangs out in the Pet House modal where you can pat it and feed treats.

### Personalized Daily AI Note
- Your pet writes a morning note each day based on yesterday's check-in (mood, energy, biggest win, and note) and your active goals.
- Uses Gemini (`gemini-3-flash-preview`) when `VITE_GEMINI_API_KEY` is configured and falls back cleanly to an offline personalized note when no API key is set.
- Browse past daily notes or refresh the current note directly from the Today hub.

### Bite-Sized Short News ("Briefs")
- 16 curated news briefs across 8 fields (*AI & Tech*, *Design*, *Startups*, *Finance*, *Science*, *Culture*, *Productivity*, *Wellness*).
- Pin favorite fields, search by keyword, shuffle the feed, bookmark stories, and mark briefs read.
- Toggle between **Ultra-Short (<30 words)** and **Quick Read (<60 words)** summaries.

### Habit Tracker & To-Do List ("Do")
- **Habits:** Track daily habits with streaks and a 7-day weekly progress strip.
- **To-Do List:** Add tasks inline with priorities (`high`, `medium`, `low`) and categories, filter by `all`, `active`, or `done`, and clear completed tasks in one tap.

### Money Tracker
- **Everyday Wallet:** Track net balance, income, expenses, monthly budget progress, and a visual category breakdown bar.
- **Events & Item Pots:** Create dedicated savings/budget pots for items or events with progress bars, itemized entries, and optional wallet sync.
- **Trip Money:** View combined trip spending against budgets and log expenses per trip.

### Trip Planner
- Manage multiple trips with day countdowns, a day-by-day itinerary, linked trip expenses (with optional main-wallet sync), and a packing checklist.

### Monthly & Yearly Vision Board
- Switch between **This Month** and **This Year** boards styled with tilted cards and colored washi tape.
- Pick card visuals from **16 in-house SVG art cards**, **24 stickers**, or **device photo uploads** (auto-resized and compressed on the client via canvas).
- Cycle each goal between *Dreaming*, *In Progress*, and *Manifested*.

### 6 Light & Dark Themes
- Switch live between **Cream Paper**, **Matcha Sketch**, **Lavender Zine** (Light) and **Midnight Ink**, **Neon Arcade**, **Cozy Espresso** (Dark).

### Today Hub & Quick-Add Button
- The Today hub brings together your greeting, pet's Daily AI Note, daily momentum bar, featured news brief, and quick habit check-offs.
- A floating **`+`** button lets you jump straight into adding a to-do, habit, money transaction, savings pot, trip, or vision board card from any tab.

## Tech Stack

- **UI:** React 18, Vite 5, Tailwind CSS 3, Google Fonts (`Fredoka`, `Space Grotesk`, `Plus Jakarta Sans`, `Caveat`)
- **Mobile Packaging:** Capacitor 6 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`)
- **Storage:** Browser `localStorage` (`sorai_v3_accounts`, `sorai_v3_active_email`) + client-side canvas image compression
- **AI:** Google Gemini API (`gemini-3-flash-preview`) with offline fallback
- **CI/CD:** GitHub Actions APK builder (Node 22 + Java 21 Temurin + Gradle)

## Project Structure

```text
├── .github/workflows/build-apk.yml   # Cloud Android debug APK builder
├── android/                          # Capacitor Android project
├── src/
│   ├── assets/
│   │   ├── artCards/                 # 16 Vision Board SVG art cards
│   │   ├── pets/                     # 6 SVG pet components + accessories
│   │   └── stickers/                 # 24 stickers & washi tape colors
│   ├── components/
│   │   ├── common/                   # BrutalCard, BrutalButton, Modal, TopBar, BottomNav, modals
│   │   ├── media/                    # MediaPickerModal (Art, Stickers, Upload)
│   │   └── pet/                      # PetHouseDrawer, PetMoodBadge, DailyAINote
│   ├── context/
│   │   ├── AppContext.jsx            # Global state & localStorage persistence
│   │   └── ThemeContext.jsx          # 6 Light/Dark CSS variable themes
│   ├── data/                         # News library & shared constants
│   ├── pages/
│   │   ├── Onboarding/               # 7-step onboarding flow
│   │   ├── TodayPage.jsx
│   │   ├── BriefsPage.jsx
│   │   ├── DoPage.jsx
│   │   ├── MoneyPage.jsx
│   │   └── PlanPage.jsx
│   ├── services/
│   │   ├── gemini.js                 # Daily AI note API + offline fallback
│   │   ├── helpers.js                # Formatting, confetti, pet quips
│   │   └── storage.js                # localStorage & image compression
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── capacitor.config.json
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Optional: enable live Gemini notes
Create a `.env` file in the project root:
```env
VITE_GEMINI_API_KEY=your_api_key_here
```
Without this key, daily notes use the built-in offline generator.

### 3. Run the web app locally
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

### 5. Sync & build Android APK
Sync web assets into Capacitor:
```bash
npm run cap:sync
```
To build an APK without Android Studio, push to `main` (or trigger **Actions → Build Android APK** manually on GitHub). The workflow builds and uploads `DoodleDaily-Debug-APK`.
