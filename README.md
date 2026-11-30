# Interview OS - AI Interview Preparation Assistant

One small Node.js app: it serves the website AND talks to Google Gemini.
Deploy it once on **Render** (code stored on **GitHub**). No GitHub Pages, no CORS, no extra config.

```
Browser  --->  Render (server.js, holds GEMINI_API_KEY)  --->  Gemini API
```

## Folder structure
```
interview-os/
├── server.js        <- backend (no npm dependencies)
├── package.json
├── render.yaml      <- optional one-click Render setup
├── .env.example
├── .gitignore
└── public/          <- frontend
    ├── index.html
    ├── style.css
    └── app.js
```
`package.json` and `server.js` must be at the TOP level of your GitHub repo (not inside a subfolder).

## 1. Get a new Gemini API key
https://aistudio.google.com/apikey -> Create API key.
Delete any older key that was ever pasted into code or chat.

## 2. Run on your computer (optional)
```bash
cp .env.example .env      # Windows: copy .env.example .env
# open .env and paste your key after GEMINI_API_KEY=
npm start
```
Open http://localhost:3000

## 3. Put it on GitHub
Upload the CONTENTS of this folder to the root of your repo (so `server.js` is visible on the repo's first page).
```bash
git init
git add .
git commit -m "Interview OS"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```
Never upload `.env` (it is already in `.gitignore`).

## 4. Deploy on Render
Render dashboard -> **New +** -> **Web Service** -> pick your repo, then:

| Setting | Value |
|---|---|
| Language | Node |
| Branch | main |
| Root Directory | *(leave EMPTY)* |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

Environment variables (Environment tab):

| Key | Value |
|---|---|
| `GEMINI_API_KEY` | your new key |
| `GEMINI_MODEL` | `gemini-3.8-flash` |
| `NODE_VERSION` | `20` |

Click **Create Web Service**. When it says "Live", open your `https://....onrender.com` URL.
Check `https://....onrender.com/api/health` -> should show `"keyConfigured":true`.

## Notes
- Free Render services sleep after ~15 min idle; the first load can take about a minute.
- The server limits each visitor to 20 AI requests per minute.
- To change the AI model, edit `GEMINI_MODEL` on Render (no code change).

## Troubleshooting
| Message | Fix |
|---|---|
| Build: "Could not read package.json" | `package.json` is not at the repo root, or Root Directory is not empty |
| "API key missing" in sidebar | `GEMINI_API_KEY` not set on Render |
| "Gemini rejected the request" | Wrong/expired key, or invalid `GEMINI_MODEL` |
| "quota or rate limit reached" | Free Gemini limit hit; wait a bit |
