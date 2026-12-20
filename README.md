# TrackMe Interview Tracker

A cross-platform interview preparation tracker built with **Next.js 14** and **Tailwind CSS**. Runs on your phone, tablet, or computer — and deploys to Vercel with one click.

## Features

- **Add targets** — DSA problems, system design topics, behavioral stories, Spark/Big Data topics
- **Track progress** — Mark targets as completed, see completion percentage with progress bar
- **Categorize & prioritize** — Categories (spark, dsa, system-design, behavioral, technical, other) and priorities (high, medium, low)
- **Edit & delete** — Manage your targets anytime
- **Dark mode** — Toggle between light and dark themes
- **Offline-first** — Data saves to your browser's localStorage; works offline
- **Responsive** — Built for mobile phones, tablets, and desktop browsers

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS
- **Language:** TypeScript
- **Deployment:** Vercel (zero config)

## Local Development

```bash
# Navigate to the project
cd C:\Users\abhis\legget-webapp

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

## Deploy to Vercel

### Option 1: GitHub (Recommended)

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: TrackMe Interview Tracker"
   git remote add origin https://github.com/YOUR_USERNAME/legget-tracker.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **Add New Project**
3. Import your GitHub repository
4. Click **Deploy** — it auto-detects Next.js and deploys for free

### Option 2: Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Deploy from the project folder
vercel deploy
```

## Project Structure

```
legget-webapp/
├── app/
│   ├── layout.tsx        # Root layout with fonts + metadata
│   ├── page.tsx          # Main tracker page (client component)
│   └── globals.css       # Tailwind + base styles
├── components/           # (empty, ready for future components)
├── public/               # Static assets
├── package.json
├── tailwind.config.js
├── next.config.js
├── postcss.config.js
├── tsconfig.json
├── vercel.json           # Vercel deployment config
├── .gitignore
└── README.md
```

## Using the Tracker

1. **Add a target:** Type in the input field and click "Add Target"
2. **Mark complete:** Click the colored dot next to any target to toggle active/completed
3. **Edit:** Click ✏️ to change name, category, priority, or target date
4. **Delete:** Click 🗑️ to remove a target
5. **Theme:** Click 🌙/☀️ in the header to toggle dark mode

## Interview Prep Categories

| Category | Use For |
|----------|---------|
| spark / big data | Spark Structured Streaming, Kafka, data pipelines |
| dsa / java collections | LeetCode problems, Java collections practice |
| system-design | HLD/LLD architecture problems |
| behavioral | STAR method stories |
| technical | Java internals, concurrency, JVM |
| other | Anything else |

## License

MIT