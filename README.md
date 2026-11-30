# Interview OS - AI Interview Preparation Assistant

Frontend (HTML/CSS/JS) on **GitHub Pages** + backend (Node/Express) on **Render** + **Google Gemini API**.

```
Browser (GitHub Pages)  --->  Render backend (holds GEMINI_API_KEY)  --->  Gemini API
```

The API key is stored only as an environment variable on Render. It is never in the
frontend code or in GitHub.

## Folder structure
```
interview-os/
├── frontend/              <- deployed to GitHub Pages
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   └── config.js          <- put your Render URL here
├── backend/               <- deployed to Render
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── .github/workflows/deploy-frontend.yml
├── render.yaml
└── .gitignore
```

## Step 0 - Get a NEW Gemini API key (important)
The key that was inside the original `aitoolsproject1.js` was visible in plain text.
Treat it as leaked: open https://aistudio.google.com/apikey, delete it and create a new one.

## Step 1 - Run locally (optional)
```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env and paste your new key into GEMINI_API_KEY
npm start                   # http://localhost:3000
```
Then serve `frontend/` with any static server, for example the VS Code "Live Server"
extension (port 5500) or `npx serve frontend`. On localhost the frontend automatically
uses `http://localhost:3000`. If you use a different port, add that origin to
`ALLOWED_ORIGINS` in `.env`.

## Step 2 - Push to GitHub
```bash
cd interview-os
git init
git add .
git commit -m "Interview OS"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/interview-os.git
git push -u origin main
```
Check that `.env` is NOT in the repository (it is listed in `.gitignore`).

## Step 3 - Deploy the backend on Render
1. Go to https://render.com -> **New +** -> **Web Service** -> connect your GitHub repo.
   (Alternative: **New +** -> **Blueprint**, which reads `render.yaml`.)
2. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Instance type:** Free
3. Under **Environment**, add:
   - `GEMINI_API_KEY` = your new key
   - `GEMINI_MODEL` = `gemini-2.5-flash`
   - `ALLOWED_ORIGINS` = `https://YOUR-GITHUB-USERNAME.github.io`
     (only the origin - no `/interview-os` path and no trailing slash)
4. Deploy, then open `https://YOUR-SERVICE.onrender.com/api/health`. You should see
   `{"status":"ok", ... "keyConfigured":true}`.

## Step 4 - Deploy the frontend on GitHub Pages
1. Edit `frontend/config.js` and set `BACKEND_URL` to your Render URL. Commit and push.
2. In the GitHub repo: **Settings -> Pages -> Source: GitHub Actions**.
3. The workflow runs on every push to `main`. Your site will be at
   `https://YOUR-USERNAME.github.io/interview-os/`.

## Notes
- **Cold starts:** on Render's free plan the server sleeps after ~15 minutes idle; the first
  request can take up to a minute. The sidebar shows "Waking up server...".
- **Rate limit:** 20 requests per minute per IP (change in `backend/server.js`).
- **Quota errors:** the free Gemini tier has daily/minute limits; the app shows a friendly message.
- **Changing the model:** set `GEMINI_MODEL` on Render, no code change needed.

## Troubleshooting
| Symptom | Fix |
|---|---|
| "Server unreachable" | Backend asleep (wait ~1 min) or wrong `BACKEND_URL` |
| "This website is not allowed to use the API" | `ALLOWED_ORIGINS` doesn't exactly match your site origin |
| "Gemini rejected the request" | Wrong/expired `GEMINI_API_KEY` or model name |
| "API key missing" in sidebar | `GEMINI_API_KEY` not set on Render |
| Page has no styling on GitHub Pages | Make sure files are in `frontend/` and Pages source is GitHub Actions |
