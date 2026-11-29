ACADEMIC PROJECT  /  2026
INTERVIEW
OS
AI Interview Preparation Assistant
PROJECT REPORT

Prepared by
Harshal Gajare
Project ID: 150096726036
HTML5  ·  CSS3  ·  JavaScript  ·  Google Gemini API
Submitted: 26 November 2026
Executive Summary
INTERVIEW OS is a browser-based AI Interview Preparation Assistant designed to help computer science students prepare for technical interviews. The prototype combines a question generator, mock interview workflow, prompt-engineering laboratory, activity dashboard and project information page. It uses Google Gemini through the REST generateContent endpoint to produce technical questions, sample answers, follow-up questions and written feedback.
The front end is implemented with HTML5, CSS3 and JavaScript. The browser sends prompts to Gemini, parses the returned text or JSON, renders the result and stores selected activity metrics in localStorage. The application does not train a model; it consumes a hosted generative model through an API.


Project at a glance


Report contents
1. Introduction, problem statement and objectives
2. Generative AI concepts applied in the project
3. Solution design and system architecture
4. Technology stack and application modules
5. Gemini API workflow and data handling
6. Prompt engineering techniques and prompt examples
7. AI tools and their roles
8. Testing, output verification and observations
9. Limitations, responsible AI and future improvements
10. Conclusion and references
1. Introduction
1.1 Background
Technical interviews test more than the ability to recall definitions. Candidates may be asked to explain concepts, write code, compare alternatives, reason about scenarios and respond to follow-up questions. Students often prepare using separate notes, question lists and online tutorials. That fragmented process can make it difficult to move from reading a topic to practising how to explain it.
Generative AI can support this process by creating practice material on demand. A learner can specify a subject, difficulty and question type, then request an answer explanation or a follow-up question. A second workflow can simulate a short interview and provide feedback on a written response. These outputs should be treated as learning aids and independently checked.
1.2 Problem statement
Students preparing for technical interviews may lack a single, structured environment to generate topic-specific questions, review sample answers, practise follow-up questions and receive consistent formative feedback. The project addresses this problem through a lightweight AI-assisted web application.
1.3 Objectives
Generate technical questions for selected subjects and difficulty levels.
Provide sample answers and relevant follow-up questions.
Offer a mock-interview workflow with AI-generated feedback.
Demonstrate six prompt-engineering techniques through a Prompt Laboratory.
Display basic practice activity using locally stored question counts.
Explain responsible AI use, hallucination risk and output verification.
1.4 Scope
The prototype focuses on text-based technical interview preparation. It does not train a machine-learning model, provide a verified recruitment score, connect to a user account system, or synchronise history across devices. The dashboard uses local browser storage. The current direct-browser API configuration is intended as a controlled academic demonstration, not as a secure public deployment.
2. Generative AI Concepts Applied
2.1 Artificial Intelligence, Machine Learning and Deep Learning
Artificial Intelligence (AI) is the broader field of building systems that perform tasks associated with human intelligence, such as language understanding, classification or decision support. Machine Learning (ML) is a subset of AI in which systems learn patterns from data. Deep Learning is a subset of ML that uses multi-layer neural networks to learn complex representations.
2.2 Generative AI and Large Language Models
Generative AI creates new content such as text, code, images or audio from learned patterns. A Large Language Model (LLM) is trained to process and generate language. In this project, Gemini is used as a hosted model that receives a prompt and returns generated text. The application does not train or fine-tune the model.
2.3 Tokens and context windows
Models process text as tokens rather than as whole words. A token may represent a word, part of a word, punctuation or another text unit. The context window is the amount of input and conversation content a model can consider in a request. This prototype sends focused, single-task prompts rather than maintaining a long multi-turn conversation history.
2.4 Hallucinations and output verification
A hallucination is a plausible-sounding model output that may be inaccurate, unsupported or fabricated. For technical interview preparation, this can include incorrect definitions, invalid code, outdated API details or misleading comparisons. The prototype validates the response structure where JSON is expected, but parsing valid JSON does not prove that the content is true.
2.5 Responsible AI use
Use model responses as study aids, not as unquestionable authority.
Verify important technical claims against official documentation, textbooks and executable examples.
Do not submit generated material without understanding, editing and disclosing AI assistance as required by institutional rules.
Do not place credentials or personal information in prompts unnecessarily.
Protect API keys and apply usage limits before sharing an application.
3. Solution Design and Architecture
3.1 High-level architecture
The current prototype has three front-end files. index.html defines the pages, controls and content containers. style.css provides the visual theme and responsive layouts. script.js handles navigation, prompt construction, API requests, response parsing, rendering and activity tracking. Google Gemini is the external generation service. localStorage stores selected activity data in the user’s browser.


3.2 Request and response flow


3.3 Application modules


3.4 Data handling
The application stores question history, session/activity records and question counts by subject in localStorage. This storage is local to the browser profile and is not a cloud database. Clearing site data or using another browser/device may remove or separate the records. The current dashboard chart represents generated-question activity; it is not a validated measure of candidate skill or interview readiness.
4. Technology Stack and Implementation


4.1 Visual design
The interface uses an obsidian-black background, deep-purple surfaces, rose-gold accents and light text. The sidebar groups six application pages. Cards and typography establish hierarchy, while responsive CSS rules change the sidebar into a horizontally scrollable navigation strip on narrower screens. The design uses colour and spacing to distinguish generation controls, AI outputs, activity indicators and learning notes.
4.2 Gemini API request
The implementation calls the Gemini REST generateContent endpoint. It sets a model identifier in the URL, sends a JSON request containing a user message in the contents array, and includes the API key using the x-goog-api-key header. For question generation and mock-question generation, the request asks the service to return JSON-formatted output; JavaScript then parses and validates the result.


The model identifier in this report reflects the code version discussed for this project and the Google model catalogue checked on 26 November 2026. Model availability may differ by account, API project or future model lifecycle changes [1]. The generateContent request format and x-goog-api-key header are documented by Google [2].
4.3 Error handling
The API helper includes a 60-second timeout and reports common HTTP outcomes such as invalid requests, authentication or permission failures, missing models, quota limits and temporary service errors. A browser-level “Failed to fetch” message can also result from network, browser or cross-origin restrictions. These messages help diagnose the problem, but do not guarantee the API is reachable from every local setup.
5. Prompt Engineering Workflow
Prompt engineering is the practice of designing instructions so a generative model receives a clear task, context, constraints and output expectation. The project uses six techniques to demonstrate how the form of the instruction can change the response.


5.1 Prompt experiment 1: question generation
Initial prompt: “Give me Python interview questions.”
This prompt omits difficulty, question count, audience, content requirements and response structure.
Improved prompt: “Act as a senior Python interviewer. Generate five intermediate mixed questions for a computer science student. For each question, provide an accurate sample answer and two follow-up questions. Return valid JSON with question, answer and followups fields.”
Why it is improved: it defines a role, topic, learner, difficulty, quantity, question type, answer depth, follow-up requirement and machine-readable output format.
5.2 Prompt experiment 2: answer evaluation


5.3 Prompt experiment 3: prompt technique comparison
For a fair comparison, keep the underlying task constant and change only the prompt technique. For example, ask each technique to explain Python decorators to a first-year student. Record whether the answer is clear, sufficiently detailed, consistent, technically accurate and easy to verify. The student should save actual outputs rather than assume that one technique always performs best.
5.4 Minimum five prompts for the project
1. Generate five intermediate Python questions with sample answers and two follow-ups in JSON.
2. Create five beginner SQL interview questions that test concepts and practical query reasoning.
3. Evaluate a student’s answer for correctness, completeness and clarity; provide a justified score and improved answer.
4. Act as a senior interviewer and ask five DSA questions suitable for an intermediate candidate.
5. Explain a technical concept to a CSE student, using a real-world analogy and one interview-style example.
6. Review an initial answer, identify missing or inaccurate statements, then produce a refined final explanation.
6. AI Tools and Their Roles
The project uses Gemini as the primary generation service. ChatGPT was used in the development workflow to refine requirements, structure prompts and assist with code drafting. Other AI platforms can be used for independent comparisons and fact-checking, but their outputs should be recorded only after the student actually runs the same task on those platforms.




6.1 Suggested comparison method
Use one identical prompt, topic and difficulty in Gemini, ChatGPT and Claude.
Compare factual correctness, completeness, clarity, structure and follow-up relevance.
Use Perplexity or official documentation to verify at least two technical statements.
Record the date, model or platform, prompt and any differences found.
Avoid ranking tools using a single response; results can vary with the prompt and model settings.
7. Testing and Output Validation
Testing must cover interface operation, API connectivity, response format, feature workflows, responsive layout and factual correctness. The source code includes client-side checks for missing keys, HTTP errors, empty responses and malformed JSON. These checks are not a substitute for running the application and reviewing its outputs.


7.1 Output verification checklist
Check that the model has answered the selected subject rather than a related but different topic.
Validate code snippets by running them in a safe local environment.
Check definitions and API claims against official documentation.
Verify that the JSON response contains the required question, answer and follow-up fields.
Review sample answers for missing assumptions, outdated methods and misleading simplifications.
Keep screenshots of representative successful outputs and any corrected errors.
7.2 Evidence to attach before submission


8. Limitations, Security and Future Improvements
8.1 Current limitations
Client-side API key: the current prototype keeps the key in browser JavaScript. Anyone inspecting the site can retrieve it. This is not suitable for public deployment.
No server-side account system: there are no user accounts, roles or shared database.
Local-only history: localStorage is tied to the browser/device and can be cleared.
Limited interview memory: each evaluation request is self-contained; the current workflow does not maintain a rich adaptive conversation history.
Uncalibrated scoring: the score is model-generated formative feedback, not a validated measure of interview performance.
No automatic external fact-checking: the app does not independently verify every generated statement against trusted sources.
Model availability: model IDs, quotas and access can change or differ by API project.
8.2 Security recommendation
For a public or shared deployment, move Gemini requests to a server-side endpoint and store the API key as a server-side secret. Add usage limits, request validation, access controls and safe error logging. Google’s AI Studio Build documentation describes server-side secret handling for generated apps [3]. The API key previously shared during development should be revoked or rotated before public sharing. The key is intentionally omitted from this report and presentation.
8.3 Future improvements
Introduce a small backend to protect the API key and validate requests.
Add a database and user accounts for persistent cross-device progress.
Track completed interviews separately from prompt-lab experiments.
Add topic-wise skill tags and a review queue for weak concepts.
Support code-answer execution in a secure sandbox for programming questions.
Add citations or source links to factual explanations where available.
Improve mock interview state so follow-up questions adapt to previous answers.
9. Conclusion
INTERVIEW OS demonstrates how Generative AI and prompt engineering can be applied to a practical student problem. The prototype brings technical question generation, sample answers, follow-up questions, mock interview feedback and prompt experiments into a single browser interface. It uses HTML, CSS and JavaScript for the user experience and Google Gemini for content generation.
The project also demonstrates an important lesson: an AI response is not automatically reliable. The student must validate structure, check technical claims, test code and document the behaviour of the selected tools. Before final submission, the live Gemini connection, responsive layouts and output accuracy should be tested on the student’s own setup, with real screenshots and observations attached.


References
[1] Google AI for Developers. Gemini API – Models. Model catalogue and model identifiers. https://ai.google.dev/gemini-api/docs/models (accessed 26 November 2026).
[2] Google AI for Developers. Gemini API – Generate content. REST request structure, generateContent endpoint and x-goog-api-key header. https://ai.google.dev/api/generate-content (accessed 26 November 2026).
[3] Google AI for Developers. Build apps in Google AI Studio. Server-side secret handling for Gemini API keys. https://ai.google.dev/gemini-api/docs/aistudio-build-mode (accessed 26 November 2026).
[4] Google AI for Developers. Gemini API – Get started. Current API quickstart and structured-output examples. https://ai.google.dev/gemini-api/docs/get-started (accessed 26 November 2026).
Appendix A. Short Demonstration Script
1. Open the Overview page and identify the project modules.
2. In Question Studio, choose Python, Beginner, five questions and Mixed format.
3. Generate the questions; open one sample answer and discuss its follow-ups.
4. Open Mock Interview, start a session and submit a written response for evaluation.
5. Open Prompt Laboratory and run Role-based and Few-shot prompts using the same task.
6. Close by explaining output verification, API-key security and project limitations.
Appendix B. Screenshot placeholders
Insert screenshots captured from the actual running application in the spaces below. Keep the browser URL and API key out of view where possible.











