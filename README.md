Interview OS — AI Interview Preparation Assistant

An AI-powered web app that helps computer science students prepare for technical interviews. It generates interview questions with sample answers, runs a mock interview with AI feedback, and includes a prompt-engineering lab — all powered by the Google Gemini API.

Features
Module	What it does
Question Studio	Generates 5, 10 or 15 interview questions for a chosen subject, difficulty and format, each with a detailed sample answer and two follow-up questions
Mock Interview	Asks five questions one at a time and evaluates your written answers with a score, strengths, gaps and a better sample answer
Prompt Laboratory	Compares six prompting techniques: zero-shot, one-shot, few-shot, role-based, contextual and iterative
Dashboard	Shows questions generated, sessions completed, a subject-wise activity chart and recent activity (stored in the browser's localStorage)
AI Toolkit & Project Info	Explains the AI tools used and the concepts demonstrated, including responsible AI use

Subjects: Python, Java, C++, JavaScript, Data Structures & Algorithms, SQL, DBMS, Operating Systems, Computer Networks, AI & Machine Learning.

Architecture
Browser (public/)  ──►  Node.js server (server.js)  ──►  Google Gemini API
                          • serves the website
                          • holds GEMINI_API_KEY
                          • validates input, rate-limits requests

The API key lives only in a server environment variable. It is never sent to the browser or committed to GitHub.

Tech stack
Frontend: HTML5, CSS3, vanilla JavaScript
Backend: Node.js 20 (built-in http module, no npm dependencies)
AI: Google Gemini API (gemini-3.8-flash by default)
Hosting: GitHub (source) + Render (deployment)
Project structure
interview-os/
├── server.js          # Backend: static files + Gemini API endpoints
├── package.json
├── render.yaml        # Optional one-click Render blueprint
├── .env.example       # Template for local environment variables
├── .gitignore
└── public/            # Frontend
    ├── index.html
    ├── style.css
    └── app.js
Run locally

Requirements: Node.js 20 or newer and a Gemini API key from https://aistudio.google.com/apikey

bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPO.git
cd YOUR-REPO

cp .env.example .env        # Windows: copy .env.example .env
# Open .env and paste your key after GEMINI_API_KEY=

npm start

Open http://localhost:3000

Deploy on Render
Push this project to GitHub, with server.js and package.json at the root of the repo.
In Render, choose New + → Web Service and select your repository.
Use these settings:
Setting	Value
Language	Node
Root Directory	(leave empty)
Build Command	npm install
Start Command	npm start
Instance Type	Free
Add environment variables:
Key	Value
GEMINI_API_KEY	Your Gemini API key
GEMINI_MODEL	gemini-3.8-flash
NODE_VERSION	20
Deploy, then open /api/health on your Render URL. You should see "keyConfigured": true.
Environment variables
Variable	Required	Default	Description
GEMINI_API_KEY	Yes	none	Your Gemini API key
GEMINI_MODEL	No	gemini-3.8-flash	Gemini model ID. Change this if Google retires a model
PORT	No	3000	Set automatically by Render
API endpoints
Method	Path	Purpose
GET	/api/health	Server status, model name, whether a key is configured
POST	/api/questions	Generate questions (subject, difficulty, quantity, type)
POST	/api/mock/start	Create five mock-interview questions (subject, difficulty)
POST	/api/mock/evaluate	Evaluate an answer (question, answer)
POST	/api/prompt	Run a prompt experiment (technique, task)
Security notes
The API key is read from an environment variable and sent to Google in a request header, never exposed to the client.
The browser can only call the endpoints above; it cannot send arbitrary prompts to Gemini.
Inputs are checked against allow-lists and length limits.
Each visitor is limited to 20 AI requests per minute.
Never commit a .env file. It is already listed in .gitignore.
Troubleshooting
Problem	Fix
Build error: could not read package.json	package.json must be at the repo root and Render's Root Directory must be empty
Sidebar shows "API key missing"	Set GEMINI_API_KEY in Render's Environment tab
"Gemini model not found or retired"	Set GEMINI_MODEL to a current model, e.g. gemini-3.8-flash
"Gemini rejected the request"	The API key is invalid or expired; create a new one
"Quota or rate limit reached"	The free Gemini limit was reached; wait and retry
Slow first load	Render's free plan sleeps when idle; wait about a minute
Limitations and responsible AI use
AI-generated answers can contain mistakes or outdated information. Verify important technical points against official documentation or textbooks.
Dashboard statistics are saved in the browser's localStorage and are not synced across devices.
The mock interview evaluates text answers only, and its scores are formative feedback, not a hiring assessment.
