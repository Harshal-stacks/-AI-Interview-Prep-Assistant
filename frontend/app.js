// 1. BACKEND CONFIGURATION
// The Gemini API key lives ONLY on the backend (Render). The browser talks
// to our own backend, which talks to Gemini.

const BACKEND_URL = (() => {
    const configured = (window.APP_CONFIG && window.APP_CONFIG.BACKEND_URL || "").replace(/\/$/, "");
    const isPlaceholder = !configured || configured.includes("YOUR-RENDER-SERVICE");
    const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
    if (isPlaceholder && isLocal) return "http://localhost:3000";
    return isPlaceholder ? "" : configured;
})();


// 2. APPLICATION DATA

let questionHistory = [];
let sessionHistory = [];
let subjectHistory = {};

let mockQuestions = [];
let mockIndex = 0;

const promptDescriptions = {

    "Zero-shot":
        "Ask the AI to perform a task without providing any examples.",

    "One-shot":
        "Provide one example to demonstrate the expected format and response.",

    "Few-shot":
        "Provide multiple examples to establish a consistent response pattern.",

    "Role-based":
        "Assign the AI a professional role and define its expertise and behaviour.",

    "Contextual":
        "Provide relevant background information, constraints and context before the task.",

    "Iterative":
        "Improve an initial response through additional instructions and refinements."

};


// 3. INITIALISE APPLICATION

document.addEventListener("DOMContentLoaded", () => {

    loadStatistics();
    updateDate();

    document.getElementById("generateBtn")
        .addEventListener("click", generateQuestions);

    document.getElementById("startInterview")
        .addEventListener("click", startInterview);

    document.getElementById("nextInterviewQuestion")
        .addEventListener("click", nextInterviewQuestion);

    document.getElementById("evaluateAnswer")
        .addEventListener("click", evaluateAnswer);

    document.getElementById("runPrompt")
        .addEventListener("click", runPromptExperiment);

    document.getElementById("promptTechnique")
        .addEventListener("change", updatePromptExplanation);

    setupNavigation();

    checkAPIConfiguration();

});


// 4. DATE

function updateDate() {

    const date = new Date();

    document.getElementById("currentDate").textContent =
        date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

}


// 5. NAVIGATION

function setupNavigation() {

    const navigationButtons =
        document.querySelectorAll("[data-page]");

    navigationButtons.forEach(button => {

        button.addEventListener("click", () => {

            showPage(button.dataset.page);

        });

    });

    document.querySelectorAll("[data-go]").forEach(button => {

        button.addEventListener("click", () => {

            showPage(button.dataset.go);

        });

    });

}


function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {

        page.classList.remove("active");

    });

    document.querySelectorAll(".nav-item").forEach(button => {

        button.classList.remove("active");

    });

    const page = document.getElementById(pageId);

    if (!page) return;

    page.classList.add("active");

    const activeButton =
        document.querySelector(`[data-page="${pageId}"]`);

    if (activeButton) {
        activeButton.classList.add("active");
    }

    const pageNames = {

        dashboard: "Overview",
        practice: "Question studio",
        mock: "Mock interview",
        prompts: "Prompt laboratory",
        toolkit: "AI toolkit",
        about: "Project information"

    };

    document.getElementById("pageName").textContent =
        pageNames[pageId] || "Workspace";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// 6. BACKEND CONNECTION STATUS

async function checkAPIConfiguration() {

    const status = document.getElementById("connectionStatus");

    if (!BACKEND_URL) {
        status.textContent = "Backend URL not configured";
        return;
    }

    status.textContent = "Connecting to server...";

    // Free Render servers sleep when idle; the first request can take ~50 s.
    const wakeNote = setTimeout(() => {
        status.textContent = "Waking up server (up to 1 min)...";
    }, 4000);

    try {
        const response = await fetch(`${BACKEND_URL}/api/health`, {
            signal: AbortSignal.timeout(90000)
        });
        const data = await response.json();

        status.textContent = data.keyConfigured
            ? "Connected · Gemini ready"
            : "Server running · API key missing";

    } catch (error) {
        status.textContent = "Server unreachable";
    } finally {
        clearTimeout(wakeNote);
    }

}


// 7. BACKEND API FUNCTION

async function api(path, body) {

    if (!BACKEND_URL) {
        throw new Error(
            "Backend URL is not set. Edit frontend/config.js with your Render URL."
        );
    }

    let response;

    try {

        response = await fetch(`${BACKEND_URL}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(120000)
        });

    } catch (error) {

        throw new Error(
            "Could not reach the server. If it was idle, wait a minute and try again."
        );

    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || "Request failed.");
    }

    return data;

}


// 8. GENERATE INTERVIEW QUESTIONS

async function generateQuestions() {

    const subject =
        document.getElementById("subject").value;

    const difficulty =
        document.getElementById("difficulty").value;

    const quantity =
        document.getElementById("quantity").value;

    const type =
        document.getElementById("questionType").value;

    const button =
        document.getElementById("generateBtn");

    const status =
        document.getElementById("status");

    const results =
        document.getElementById("results");

    button.disabled = true;
    button.textContent = "Generating...";

    status.textContent =
        "✳ Gemini is preparing your questions...";

    results.innerHTML = "";

    try {

        const data = await api("/api/questions", {
            subject,
            difficulty,
            quantity: Number(quantity),
            type
        });

        const questions = data.questions;

        if (!Array.isArray(questions) || questions.length === 0) {

            throw new Error("No questions were generated.");

        }

        renderQuestions(questions);

        document.getElementById("totalQuestions").textContent =
            `${questions.length} QUESTIONS GENERATED`;

        questionHistory.push(...questions);

        subjectHistory[subject] =
            (subjectHistory[subject] || 0) + questions.length;

        sessionHistory.unshift({

            subject,
            difficulty,
            count: questions.length,
            date: new Date().toLocaleString()

        });

        saveStatistics();

        status.textContent =
            "✓ Your interview questions are ready.";

        document.getElementById("connectionStatus").textContent =
            "Connected · Gemini ready";

    } catch (error) {

        status.textContent = "Generation failed.";

        results.innerHTML = `
            <div class="empty-panel">
                <h3>Something went wrong.</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;

        console.error(error);

    } finally {

        button.disabled = false;
        button.innerHTML = 'Generate questions <span>↗</span>';

    }

}


// 9. DISPLAY GENERATED QUESTIONS

function renderQuestions(questions) {

    const results =
        document.getElementById("results");

    results.innerHTML = questions.map((item, index) => {

        const followups =
            Array.isArray(item.followups)
                ? item.followups
                : [];

        return `

            <article class="question-card">

                <div class="question-meta">

                    <span class="question-number">
                        QUESTION ${String(index + 1).padStart(2, "0")}
                    </span>

                    <span class="ai-badge">GEMINI GENERATED</span>

                </div>

                <h3>${escapeHTML(item.question)}</h3>

                <details class="content-block">

                    <summary>View sample answer +</summary>

                    <div class="content-body">
                        ${escapeHTML(item.answer)}
                    </div>

                </details>

                <div class="question-followups">

                    <h4>FOLLOW-UP QUESTIONS</h4>

                    ${followups.map(question => `
                        <p>↳ ${escapeHTML(question)}</p>
                    `).join("")}

                </div>

            </article>

        `;

    }).join("");

}


// 10. MOCK INTERVIEW

async function startInterview() {

    const subject =
        document.getElementById("mockSubject").value;

    const difficulty =
        document.getElementById("mockDifficulty").value;

    const button =
        document.getElementById("startInterview");

    button.disabled = true;
    button.textContent = "Preparing interview...";

    try {

        const data = await api("/api/mock/start", { subject, difficulty });

        if (!Array.isArray(data.questions) ||
            data.questions.length === 0) {

            throw new Error("No interview questions returned.");

        }

        mockQuestions = data.questions;
        mockIndex = 0;

        document.getElementById("interviewArea")
            .classList.remove("hidden");

        showMockQuestion();

        button.textContent = "Interview started";

        document.getElementById("connectionStatus")
            .textContent = "Interview session active";

    } catch (error) {

        button.textContent = "Start interview ↗";

        alert(error.message);

    } finally {

        button.disabled = false;

    }

}


function showMockQuestion() {

    document.getElementById("interviewNumber").textContent =
        `QUESTION ${String(mockIndex + 1).padStart(2, "0")} / ${mockQuestions.length}`;

    document.getElementById("mockQuestion").textContent =
        mockQuestions[mockIndex];

    document.getElementById("mockAnswer").value = "";

    document.getElementById("evaluation").classList.add("hidden");

}


async function nextInterviewQuestion() {

    if (mockIndex >= mockQuestions.length - 1) {

        alert("You have completed all interview questions.");

        document.getElementById("interviewArea")
            .classList.add("hidden");

        document.getElementById("startInterview").textContent =
            "Start another interview ↗";

        return;

    }

    mockIndex++;

    showMockQuestion();

}


// 11. EVALUATE STUDENT ANSWER

async function evaluateAnswer() {

    const answer =
        document.getElementById("mockAnswer").value.trim();

    const question =
        mockQuestions[mockIndex];

    const button =
        document.getElementById("evaluateAnswer");

    const evaluation =
        document.getElementById("evaluation");

    if (answer.length < 10) {

        alert("Please provide a more detailed answer first.");

        return;

    }

    button.disabled = true;
    button.textContent = "Evaluating...";

    evaluation.classList.remove("hidden");
    evaluation.textContent =
        "Gemini is analysing your answer...";

    try {

        const result = await api("/api/mock/evaluate", { question, answer });

        const response = result.text;

        evaluation.textContent = response;

        sessionHistory.unshift({

            subject: "Mock Interview",
            difficulty: "Evaluation",
            count: 1,
            date: new Date().toLocaleString()

        });

        saveStatistics();

    } catch (error) {

        evaluation.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Evaluate answer ↗";

    }

}


// 12. PROMPT ENGINEERING LABORATORY

function updatePromptExplanation() {

    const technique =
        document.getElementById("promptTechnique").value;

    document.getElementById("promptExplanation").textContent =
        technique + ": " + promptDescriptions[technique];

}


async function runPromptExperiment() {

    const technique =
        document.getElementById("promptTechnique").value;

    const task =
        document.getElementById("promptTask").value.trim();

    const button =
        document.getElementById("runPrompt");

    const output =
        document.getElementById("promptOutput");

    if (!task) {

        alert("Enter a task to experiment with.");

        return;

    }

    button.disabled = true;
    button.textContent = "Running experiment...";

    output.classList.remove("hidden");
    output.textContent = "Gemini is processing your prompt...";

    try {

        const result = await api("/api/prompt", { technique, task });

        const response = result.text;

        output.textContent = response;

        sessionHistory.unshift({

            subject: technique + " experiment",
            difficulty: "Prompt laboratory",
            count: 1,
            date: new Date().toLocaleString()

        });

        saveStatistics();

    } catch (error) {

        output.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Run experiment ↗";

    }

}


// 13. SAVE AND LOAD DASHBOARD STATISTICS

function saveStatistics() {

    localStorage.setItem(
        "interviewQuestions",
        JSON.stringify(questionHistory)
    );

    localStorage.setItem(
        "interviewSessions",
        JSON.stringify(sessionHistory)
    );

    localStorage.setItem(
        "interviewSubjects",
        JSON.stringify(subjectHistory)
    );

    loadStatistics();

}


function loadStatistics() {

    try {

        questionHistory = JSON.parse(
            localStorage.getItem("interviewQuestions") || "[]"
        );

        sessionHistory = JSON.parse(
            localStorage.getItem("interviewSessions") || "[]"
        );

        subjectHistory = JSON.parse(
            localStorage.getItem("interviewSubjects") || "{}"
        );

    } catch (error) {

        questionHistory = [];
        sessionHistory = [];
        subjectHistory = {};

    }

    document.getElementById("statQuestions").textContent =
        Object.values(subjectHistory).reduce(
            (total, value) => total + value, 0
        );

    document.getElementById("statSessions").textContent =
        sessionHistory.length;

    renderActivityChart();
    renderRecentActivity();

}


// 14. DYNAMIC BAR CHART

function renderActivityChart() {

    const chart =
        document.getElementById("activityChart");

    const entries =
        Object.entries(subjectHistory);

    if (entries.length === 0) {

        chart.innerHTML = `
            <div class="chart-empty">
                Generate questions to build your chart.
            </div>
        `;

        return;

    }

    const maxValue = Math.max(
        1,
        ...entries.map(entry => entry[1])
    );

    // Keep the y-axis labels in sync with the real data
    const labels = document.querySelectorAll(".chart-y-labels span");
    if (labels.length === 4) {
        const top = Math.max(3, Math.ceil(maxValue / 3) * 3);
        [top, Math.round(top * 2 / 3), Math.round(top / 3), 0]
            .forEach((value, index) => { labels[index].textContent = value; });
    }

    chart.innerHTML = entries.slice(0, 7).map(([subject, count]) => {

        const height = Math.max(
            4,
            (count / Math.max(3, Math.ceil(maxValue / 3) * 3)) * 100
        );

        const shortName =
            subject.length > 9
                ? subject.substring(0, 8) + "…"
                : subject;

        return `

            <div class="bar-group" title="${escapeHTML(subject)}: ${count} questions">

                <div class="bar" style="height:${height}%"></div>

                <span class="bar-label">
                    ${escapeHTML(shortName)}
                </span>

            </div>

        `;

    }).join("");

}


// 15. RECENT ACTIVITY

function renderRecentActivity() {

    const container =
        document.getElementById("recentActivity");

    if (sessionHistory.length === 0) {

        container.textContent =
            "Your activity will appear here after your first session.";

        container.className = "recent-empty";

        return;

    }

    container.className = "";

    container.innerHTML = sessionHistory.slice(0, 5).map(item => {

        return `

            <div class="activity-item">

                <span>
                    ${escapeHTML(item.subject)}
                    · ${escapeHTML(String(item.count))} item(s)
                </span>

                <span>${escapeHTML(item.date)}</span>

            </div>

        `;

    }).join("");

}


// 16. SAFE HTML OUTPUT

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);

}
