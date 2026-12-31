# Deploying Mrs. Crichton's Game On! to Vercel

This gets the app live on the public internet, so students can join from **any device, any WiFi** (including school WiFi where device-to-device connections are blocked).

---

## Step 1 — Push the code to GitHub (once)

If the repo isn't on GitHub yet:

```bash
cd "classroom-games"
git init
git add .
git commit -m "Initial Game On!"
# Create a new empty repo at https://github.com/new, then:
git remote add origin https://github.com/<your-username>/game-on.git
git push -u origin main
```

If you don't want GitHub, skip this — you can use `vercel` CLI directly from your laptop (step 2 alternative below).

---

## Step 2 — Create the Vercel project

### Option A — GitHub (recommended)

1. Go to <https://vercel.com/new>
2. Click **Import Git Repository** → pick your repo
3. Vercel auto-detects Next.js — just click **Deploy**
4. In ~90 seconds you'll get a URL like `https://game-on-abc123.vercel.app`

### Option B — No GitHub, via CLI

```bash
npm i -g vercel@latest
cd classroom-games
vercel        # answers "set up and deploy": y, link to new project, defaults
vercel --prod # ship to the public URL
```

---

## Step 3 — Enable multiplayer (Upstash Redis)

**You need this ONLY for the iPad-connected games** (Kahoot, Four Corners, Beat the Clock, Snowball Tug-of-War). Projector-only games work without it.

1. In your project's Vercel dashboard → **Storage** tab → **Create Database**
2. Pick **Upstash — Redis** (there's a free tier that's more than enough for a classroom)
3. Click **Continue** → **Connect to Project** → select your project
4. Vercel auto-sets these env vars: `KV_REST_API_URL` and `KV_REST_API_TOKEN`
5. Hit **Redeploy** (Deployments tab → latest → ⋯ → Redeploy)

The server code auto-detects these env vars and switches from in-memory rooms to Upstash. No code changes needed.

---

## Step 4 — Give Mom a friendly URL (optional)

In Vercel dashboard → your project → **Domains** → add a custom domain like `mrscrichton.com` or just rename the Vercel URL to something she can remember.

A clean approach: use the project settings to set a project name like `crichton-games` so the URL becomes `crichton-games.vercel.app`.

---

## How she uses it in class

1. **Her laptop:** open `https://crichton-games.vercel.app`, pick a game, click **▶ Create Room & Start** (for iPad games) or **▶ Play** (for projector games).
2. **Students on iPads/Chromebooks/phones:** open `https://crichton-games.vercel.app/join`, enter the 5-letter code, pick a name, tap Join.
3. Everyone can see the live scoreboard on the projector.

That's it. No app install, no login, no setup per student.

---

## Local development (your setup, not hers)

```bash
npm install
npm run dev
# http://localhost:3000 (or 3001 if 3000 is busy)
```

Multiplayer in dev uses in-memory state (no Upstash needed). iPads on the same WiFi can reach `http://<your-laptop-ip>:3000/join`.

---

## Notes

- **No database for her game content.** Every custom pack, edit, and game config lives in **her browser's localStorage**. If she uses the same laptop every day, everything persists. If she switches machines, she'd need to re-create her custom packs (we could add cloud sync later if she wants).
- **Rooms expire after 4 hours** or when the host closes the browser.
- **Upstash free tier** = 500K commands/month. A classroom game uses ~500 commands — enough for 1000+ games per month, free.
- **If you skip Upstash on Vercel**, iPad games may misbehave because serverless instances don't share memory. Everything else works perfectly.
