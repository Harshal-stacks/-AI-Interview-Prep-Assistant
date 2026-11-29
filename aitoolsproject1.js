// 1. API CONFIGURATION

const API_KEY = "AQ.Ab8RN6LsR1Cd-mDFvk5KBG8ovQXDz6KLsy1K2RPULX1m_ZiqdA";
const MODEL = "gemini-2.5-flash";

const API_URL =
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;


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


// 6. API CONNECTION STATUS

function checkAPIConfiguration() {

    const status =
        document.getElementById("connectionStatus");

    if (API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE") {

        status.textContent = "API key not configured";

    } else {

        status.textContent = "Key configured · Not yet tested";

    }

}


// 7. GEMINI API FUNCTION

async function askGemini(prompt, jsonMode = false) {

    if (!API_KEY || API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE") {

        throw new Error(
            "Add your Gemini API key in script.js first."
        );

    }

    const requestBody = {

        contents: [
            {
                role: "user",
                parts: [
                    {
                        text: prompt
                    }
                ]
            }
        ],

        generationConfig: {

            temperature: 0.7,
            maxOutputTokens: 5000,

            ...(jsonMode ? {
                responseMimeType: "application/json"
            } : {})

        }

    };

    const response = await fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(requestBody)

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error?.message || "Gemini API request failed."
        );

    }

    const text =
        data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("");

    if (!text) {

        throw new Error(
            "Gemini returned an empty response."
        );

    }

    return text;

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

        const prompt = `

You are an experienced technical interviewer.

Generate exactly ${quantity} interview questions.

Subject: ${subject}
Difficulty: ${difficulty}
Question type: ${type}

For each question provide:

1. A realistic technical interview question.
2. A detailed and accurate sample answer.
3. Two challenging follow-up questions.

Answers should be technically accurate, structured,
educational and easy to understand.

Return only valid JSON in this structure:

{
  "questions": [
    {
      "question": "Question",
      "answer": "Detailed sample answer",
      "followups": [
        "Follow-up one",
        "Follow-up two"
      ]
    }
  ]
}

Do not include Markdown code fences.

`;

        const response = await askGemini(prompt, true);

        const data = JSON.parse(response);

        if (!Array.isArray(data.questions)) {

            throw new Error("Invalid question format.");

        }

        const questions = data.questions.slice(0, Number(quantity));

        if (questions.length === 0) {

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
            "Connected · Request successful";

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

        const prompt = `

Act as a professional technical interviewer.

Create five ${difficulty} interview questions
about ${subject}.

The questions must be asked one at a time.

Return only valid JSON:

{
  "questions": [
    "Question one",
    "Question two",
    "Question three",
    "Question four",
    "Question five"
  ]
}

`;

        const response = await askGemini(prompt, true);

        const data = JSON.parse(response);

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

        const prompt = `

You are a strict but constructive technical interviewer.

Evaluate the student's response.

QUESTION:
${question}

STUDENT ANSWER:
${answer}

Evaluate based on:

1. Technical correctness
2. Conceptual understanding
3. Completeness
4. Communication clarity

Provide:

- Score out of 10
- What the student did well
- What is missing or incorrect
- A better sample answer
- One improvement suggestion

Be honest. Do not give high scores without justification.

`;

        const response = await askGemini(prompt);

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

    let instructions = "";

    switch (technique) {

        case "Zero-shot":

            instructions = `
Perform the following task without examples.
Use your own knowledge and provide a clear response.
`;

            break;


        case "One-shot":

            instructions = `
Use the following example as a guide.

Example:
Task: Explain a Python variable.
Answer: A variable stores a value that can be reused.

Now perform the requested task using a similar structure.
`;

            break;


        case "Few-shot":

            instructions = `
Use these examples to understand the expected format.

Example 1:
Question: What is Python?
Answer: Python is a high-level programming language.

Example 2:
Question: What is SQL?
Answer: SQL is used to manage relational databases.

Follow the same question-answer style for the new task.
`;

            break;


        case "Role-based":

            instructions = `
Act as a senior technical interviewer and experienced computer science educator.
Use your expertise to answer the task professionally.
`;

            break;


        case "Contextual":

            instructions = `
Context:
The user is a computer science student preparing for technical interviews.
Use beginner-friendly explanations, practical examples and relevant interview context.
`;

            break;


        case "Iterative":

            instructions = `
First develop a clear initial response.
Then improve it for accuracy, clarity and technical depth.
Return only the final improved response.
`;

            break;

    }

    button.disabled = true;
    button.textContent = "Running experiment...";

    output.classList.remove("hidden");
    output.textContent = "Gemini is processing your prompt...";

    try {

        const prompt = `

${instructions}

USER TASK:
${task}

Explain concepts clearly.
Use accurate technical information.
Mention any important limitations.

`;

        const response = await askGemini(prompt);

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

    chart.innerHTML = entries.slice(0, 7).map(([subject, count]) => {

        const height = Math.max(
            4,
            (count / maxValue) * 100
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
