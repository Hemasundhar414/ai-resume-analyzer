
 // ==========================================
 // AI RESUME ANALYZER - COMPLETE JAVASCRIPT
 // ==========================================

 // 1. Get HTML elements

 const resumeInput = document.getElementById("resume");
 const jobDescription = document.getElementById("jobDescription");

 const fileName = document.getElementById("fileName");
 const charCount = document.getElementById("charCount");
 const wordCount = document.getElementById("wordCount");

 const analyzeBtn = document.getElementById("analyzeBtn");
 const clearBtn = document.getElementById("clearBtn");

 const resultMessage = document.getElementById("resultMessage");


 // 2. Create the Analysis History section

 const historySection = document.createElement("section");
 historySection.id = "analysisHistory";

 historySection.innerHTML = `
     <h2>Analysis History</h2>
     <p>Your previous resume analyses will appear here.</p>

     <div id="historyList"></div>

     <button type="button" id="clearHistoryBtn">
         Clear History
     </button>
 `;

 resultMessage.insertAdjacentElement("afterend", historySection);

 const historyList = document.getElementById("historyList");
 const clearHistoryBtn = document.getElementById("clearHistoryBtn");

 const HISTORY_KEY = "aiResumeAnalyzerHistory";


 // 3. Display selected resume filename

 resumeInput.addEventListener("change", function () {

     if (resumeInput.files.length === 0) {
         fileName.textContent = "No resume selected";
         return;
     }

     const file = resumeInput.files[0];

     if (!file.name.toLowerCase().endsWith(".pdf")) {

         fileName.textContent = "Please select a PDF file.";
         resumeInput.value = "";

         resultMessage.innerHTML = `
             <p class="empty-message">
                 Please upload a PDF resume.
             </p>
         `;

         return;
     }

     fileName.textContent = file.name;
 });


 // 4. Update job description character and word counts

 function updateCounters() {

     const text = jobDescription.value;

     charCount.textContent = text.length + " characters";

     const trimmedText = text.trim();

     const words = trimmedText === ""
         ? []
         : trimmedText.split(/\s+/);

     wordCount.textContent = words.length + " words";
 }

 jobDescription.addEventListener("input", updateCounters);

 updateCounters();


 // 5. Helper function to safely display text

 function escapeHTML(value) {

     return String(value ?? "")
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
 }


 // 6. Get saved history from localStorage

 function getHistory() {

     try {

         const savedHistory = localStorage.getItem(HISTORY_KEY);

         if (!savedHistory) {
             return [];
         }

         const parsedHistory = JSON.parse(savedHistory);

         return Array.isArray(parsedHistory)
             ? parsedHistory
             : [];

     } catch (error) {

         console.error("Could not read analysis history:", error);
         return [];
     }
 }


 // 7. Display saved analysis history

 function renderHistory() {

     const history = getHistory();

     if (history.length === 0) {

         historyList.innerHTML = `
             <p class="empty-message">
                 No analysis history yet. Analyze a resume to get started.
             </p>
         `;

         clearHistoryBtn.disabled = true;
         return;
     }

     clearHistoryBtn.disabled = false;

     historyList.innerHTML = history.map(item => `

         <div class="history-card">

             <h3>${escapeHTML(item.filename)}</h3>

             <p>
                 <strong>Date:</strong>
                 ${escapeHTML(item.date)}
             </p>

             <p>
                 <strong>Match Percentage:</strong>
                 ${escapeHTML(item.percentage)}%
             </p>

             <p>
                 <strong>Matched Skills:</strong>
                 ${escapeHTML(item.matchedCount)}
             </p>

             <p>
                 <strong>Missing Skills:</strong>
                 ${escapeHTML(item.missingCount)}
             </p>

         </div>

     `).join("");
 }


 // 8. Save a successful analysis to history

 function saveToHistory(analysis) {

     const history = getHistory();

     const newRecord = {
         id: Date.now(),
         filename: analysis.filename,
         date: new Date().toLocaleString(),
         percentage: analysis.percentage,
         matchedCount: analysis.matchedCount,
         missingCount: analysis.missingCount
     };

     history.unshift(newRecord);

     // Keep only the latest 20 analyses
     const limitedHistory = history.slice(0, 20);

     try {

         localStorage.setItem(
             HISTORY_KEY,
             JSON.stringify(limitedHistory)
         );

         renderHistory();

     } catch (error) {

         console.error("Could not save analysis history:", error);

         alert(
             "Analysis completed, but history could not be saved. " +
             "Your browser storage may be full or unavailable."
         );
     }
 }


 // 9. Prepare basic resume-check data safely

 function getATSAnalysis(data) {

     const fallback = {
         sections: {
             Education: false,
             Skills: false,
             Projects: false,
             Experience: false,
             Certifications: false
         },
         email_found: false,
         phone_found: false,
         word_count: 0,
         suggestions: [
             "Resume quality checks were not provided by the backend."
         ]
     };

     const ats = data.ats_analysis ?? fallback;

     return {
         sections: ats.sections ?? fallback.sections,
         email_found: Boolean(ats.email_found),
         phone_found: Boolean(ats.phone_found),
         word_count: Number(ats.word_count) || 0,
         suggestions: Array.isArray(ats.suggestions)
             ? ats.suggestions
             : []
     };
 }


 // 10. Generate personalized skill improvement suggestions

 function generateSkillSuggestions(missingSkills) {

     const suggestionsMap = {
         "python":
             "Practice Python fundamentals, functions, OOP, and problem-solving.",

         "java":
             "Practice Java basics, OOP concepts, collections, and coding problems.",

         "javascript":
             "Learn JavaScript fundamentals, arrays, objects, and DOM manipulation.",

         "c":
             "Practice C programming, pointers, arrays, and memory management.",

         "c++":
             "Learn C++ OOP, STL, and common data structures.",

         "sql":
             "Practice SQL queries, joins, subqueries, and database design.",

         "html":
             "Learn semantic HTML and build accessible web pages.",

         "css":
             "Practice CSS layouts using Flexbox, Grid, and responsive design.",

         "django":
             "Build a Django project with models, views, authentication, and forms.",

         "fastapi":
             "Build REST APIs using FastAPI, validation, and API documentation.",

         "react":
             "Learn React components, props, state, hooks, and build a small UI.",

         "node.js":
             "Practice Node.js and Express by building REST APIs.",

         "embedded c":
             "Practice Embedded C, GPIO, interrupts, and microcontroller programming.",

         "embedded systems":
             "Build a small embedded project using sensors and a microcontroller.",

         "iot":
             "Build an IoT project that sends sensor data to a dashboard.",

         "esp32":
             "Practice ESP32 GPIO, Wi-Fi connectivity, and sensor interfacing.",

         "arduino":
             "Build Arduino projects using sensors, actuators, and serial communication.",

         "stm32":
             "Learn STM32 GPIO, timers, interrupts, and peripheral programming.",

         "opencv":
             "Practice image processing and object or face detection using OpenCV.",

         "machine learning":
             "Learn model training, evaluation, and basic machine-learning algorithms.",

         "artificial intelligence":
             "Study AI fundamentals and build a small AI-based project.",

         "communication":
             "Practice explaining technical concepts clearly and presenting projects.",

         "problem solving":
             "Solve coding problems regularly and explain your approach and complexity."
     };

     if (!Array.isArray(missingSkills) || missingSkills.length === 0) {
         return [
             "No recognized skills are missing from this comparison. " +
             "Keep strengthening your existing skills and review the job requirements."
         ];
     }

     return missingSkills.map(skill => {

         const key = String(skill).toLowerCase();

         return suggestionsMap[key] ||
             `Review the job requirements for "${skill}" and practice it through a small project.`;
     });
 }


 // 11. Create dashboard HTML for basic resume checks

 function createATSAnalysisHTML(ats) {

     const sections = ats.sections ?? {};

     const sectionNames = [
         "Education",
         "Skills",
         "Projects",
         "Experience",
         "Certifications"
     ];

     const sectionChecks = sectionNames.map(section => {

         const found = Boolean(sections[section]);

         return `
             <div class="ats-check-card">
                 <span>${escapeHTML(section)}</span>
                 <strong class="${found ? "ats-found" : "ats-missing"}">
                     ${found ? "✓ Present" : "✗ Not detected"}
                 </strong>
             </div>
         `;
     }).join("");

     const emailStatus = ats.email_found;
     const phoneStatus = ats.phone_found;

     const contactChecks = `
         <div class="ats-check-card">
             <span>Email address</span>
             <strong class="${emailStatus ? "ats-found" : "ats-missing"}">
                 ${emailStatus ? "✓ Detected" : "✗ Not detected"}
             </strong>
         </div>

         <div class="ats-check-card">
             <span>Phone number</span>
             <strong class="${phoneStatus ? "ats-found" : "ats-missing"}">
                 ${phoneStatus ? "✓ Detected" : "✗ Not detected"}
             </strong>
         </div>
     `;

     const suggestions = ats.suggestions.length
         ? `
             <ul class="ats-suggestions">
                 ${ats.suggestions.map(item => `
                     <li>${escapeHTML(item)}</li>
                 `).join("")}
             </ul>
         `
         : `
             <p class="ats-no-suggestions">
                 No basic improvement suggestions were returned.
             </p>
         `;

     return `
         <section class="ats-analysis">

             <h3 class="results-section-title">
                 Basic Resume Checks
             </h3>

             <p class="ats-description">
                 These checks look for common resume sections and contact
                 information. They are simple checks, not a complete ATS
                 compatibility test.
             </p>

             <div class="ats-subsection">
                 <h4>Resume Sections</h4>
                 <div class="ats-check-grid">
                     ${sectionChecks}
                 </div>
             </div>

             <div class="ats-subsection">
                 <h4>Contact Information</h4>
                 <div class="ats-check-grid">
                     ${contactChecks}
                 </div>
             </div>

             <div class="ats-word-count">
                 <strong>Resume Word Count:</strong>
                 ${escapeHTML(ats.word_count)}
             </div>

             <div class="ats-subsection">
                 <h4>Suggestions to Improve Your Resume</h4>
                 ${suggestions}
             </div>

         </section>
     `;
 }


 // 12. Create personalized skill suggestions HTML

 function createSkillSuggestionsHTML(suggestions) {

     if (!Array.isArray(suggestions) || suggestions.length === 0) {
         return `
             <section class="skill-suggestions">
                 <h3 class="results-section-title">
                     Skill Improvement Suggestions
                 </h3>
                 <p>No suggestions are available.</p>
             </section>
         `;
     }

     const suggestionItems = suggestions.map(suggestion => `
         <li>${escapeHTML(suggestion)}</li>
     `).join("");

     return `
         <section class="skill-suggestions">

             <h3 class="results-section-title">
                 Skill Improvement Suggestions
             </h3>

             <p>
                 Use these suggestions to build skills relevant to
                 the job description. Add a skill to your resume only
                 when you have genuinely developed it.
             </p>

             <ul class="skill-improvement-list">
                 ${suggestionItems}
             </ul>

         </section>
     `;
 }


 // 13. Generate the professional downloadable report

 function downloadAnalysisReport(report) {

     // Open the report window directly from the button click
     const reportWindow = window.open("", "_blank");

     if (!reportWindow) {

         alert(
             "The report window was blocked. " +
             "Please allow pop-ups for this website and try again."
         );

         return;
     }

     const safe = (value) => escapeHTML(value ?? "");

     const requiredSkills = Array.isArray(report.requiredSkills)
         ? report.requiredSkills
         : [];

     const matchedSkills = Array.isArray(report.matchedSkills)
         ? report.matchedSkills
         : [];

     const missingSkills = Array.isArray(report.missingSkills)
         ? report.missingSkills
         : [];

     const skillSuggestions = Array.isArray(report.skillSuggestions)
         ? report.skillSuggestions
         : [];

     const percentage = Math.max(
         0,
         Math.min(100, Number(report.percentage) || 0)
     );

     const ats = report.ats ?? getATSAnalysis({});

     // Generate a list of skills
     function skillList(skills, emptyMessage, type) {

         if (!skills.length) {
             return `<p class="empty">${safe(emptyMessage)}</p>`;
         }

         return `
             <ul class="skill-list ${type}">
                 ${skills.map(skill => `
                     <li>
                         <span class="skill-dot"></span>
                         <span>${safe(skill)}</span>
                     </li>
                 `).join("")}
             </ul>
         `;
     }

     // Generate the resume-section checks for the report
     const sectionNames = [
         "Education",
         "Skills",
         "Projects",
         "Experience",
         "Certifications"
     ];

     const sectionRows = sectionNames.map(section => {

         const found = Boolean(ats.sections?.[section]);

         return `
             <tr>
                 <td>${safe(section)}</td>
                 <td class="${found ? "status-found" : "status-missing"}">
                     ${found ? "Present" : "Not detected"}
                 </td>
             </tr>
         `;
     }).join("");

     const suggestionHTML = ats.suggestions.length
         ? `
             <ul class="suggestion-list">
                 ${ats.suggestions.map(item => `
                     <li>${safe(item)}</li>
                 `).join("")}
             </ul>
         `
         : `<p class="empty">No suggestions provided.</p>`;

     const skillSuggestionHTML = skillSuggestions.length
         ? `
             <ul class="suggestion-list">
                 ${skillSuggestions.map(item => `
                     <li>${safe(item)}</li>
                 `).join("")}
             </ul>
         `
         : `<p class="empty">No skill suggestions provided.</p>`;

     const reportHTML = `
         <!DOCTYPE html>
         <html lang="en">

         <head>
             <meta charset="UTF-8">
             <meta name="viewport"
                   content="width=device-width, initial-scale=1.0">

             <title>AI Resume Analyzer - Report</title>

             <style>
                 * {
                     box-sizing: border-box;
                 }

                 body {
                     font-family: Arial, Helvetica, sans-serif;
                     max-width: 900px;
                     margin: 35px auto;
                     padding: 25px;
                     background: #f1f5f9;
                     color: #1e293b;
                     line-height: 1.6;
                 }

                 .report {
                     background: #ffffff;
                     border: 1px solid #e2e8f0;
                     border-radius: 18px;
                     overflow: hidden;
                     box-shadow: 0 10px 35px rgba(15, 23, 42, 0.08);
                 }

                 .header {
                     background: linear-gradient(
                         135deg,
                         #172554,
                         #4338ca,
                         #6d28d9
                     );
                     color: white;
                     padding: 35px;
                 }

                 .brand {
                     font-size: 13px;
                     font-weight: bold;
                     letter-spacing: 2px;
                     text-transform: uppercase;
                     opacity: 0.85;
                 }

                 .header h1 {
                     font-size: 30px;
                     margin: 12px 0 5px;
                 }

                 .header p {
                     margin: 0;
                     color: #e0e7ff;
                     font-size: 15px;
                 }

                 .content {
                     padding: 30px;
                 }

                 .section-label {
                     font-size: 12px;
                     font-weight: bold;
                     color: #64748b;
                     text-transform: uppercase;
                     letter-spacing: 1.3px;
                     margin-bottom: 12px;
                 }

                 .details {
                     display: grid;
                     grid-template-columns: 1fr 1fr;
                     gap: 15px;
                     margin-bottom: 28px;
                 }

                 .detail-box {
                     background: #f8fafc;
                     border: 1px solid #e2e8f0;
                     border-radius: 10px;
                     padding: 15px;
                     min-width: 0;
                 }

                 .detail-label {
                     color: #64748b;
                     font-size: 12px;
                     margin-bottom: 5px;
                 }

                 .detail-value {
                     font-weight: bold;
                     overflow-wrap: anywhere;
                 }

                 .score-panel {
                     background: #f8faff;
                     border: 1px solid #e0e7ff;
                     border-radius: 14px;
                     padding: 25px;
                     margin-bottom: 25px;
                 }

                 .score-heading {
                     display: flex;
                     justify-content: space-between;
                     align-items: center;
                     gap: 15px;
                     margin-bottom: 12px;
                 }

                 .score-heading h2 {
                     font-size: 18px;
                     margin: 0;
                 }

                 .score-number {
                     font-size: 30px;
                     font-weight: bold;
                     color: #4338ca;
                     white-space: nowrap;
                 }

                 .progress-track {
                     height: 12px;
                     width: 100%;
                     background: #e2e8f0;
                     border-radius: 20px;
                     overflow: hidden;
                 }

                 .progress-fill {
                     height: 100%;
                     width: ${percentage}%;
                     background: linear-gradient(90deg, #4f46e5, #8b5cf6);
                     border-radius: 20px;
                 }

                 .score-caption {
                     color: #64748b;
                     font-size: 13px;
                     margin: 12px 0 0;
                 }

                 .summary {
                     display: grid;
                     grid-template-columns: repeat(3, 1fr);
                     gap: 15px;
                     margin-bottom: 35px;
                 }

                 .stat-card {
                     padding: 20px 15px;
                     border: 1px solid #e2e8f0;
                     border-radius: 12px;
                     background: #ffffff;
                 }

                 .stat-label {
                     font-size: 13px;
                     color: #64748b;
                     margin-bottom: 8px;
                 }

                 .stat-value {
                     font-size: 28px;
                     font-weight: bold;
                     margin: 0;
                 }

                 .stat-matched { color: #15803d; }
                 .stat-missing { color: #dc2626; }
                 .stat-required { color: #4338ca; }

                 .skills-section,
                 .ats-section,
                 .skill-suggestions {
                     margin-top: 30px;
                 }

                 .skills-section h2,
                 .ats-section h2,
                 .skill-suggestions h2 {
                     font-size: 19px;
                     margin: 0 0 15px;
                     padding-bottom: 10px;
                     border-bottom: 1px solid #e2e8f0;
                 }

                 .skill-list {
                     list-style: none;
                     padding: 0;
                     margin: 0;
                     display: grid;
                     grid-template-columns: repeat(2, minmax(0, 1fr));
                     gap: 10px;
                 }

                 .skill-list li {
                     display: flex;
                     align-items: flex-start;
                     gap: 10px;
                     padding: 11px 13px;
                     border-radius: 8px;
                     font-size: 14px;
                     overflow-wrap: anywhere;
                     min-width: 0;
                 }

                 .skill-list.matched li {
                     background: #f0fdf4;
                     border: 1px solid #bbf7d0;
                 }

                 .skill-list.missing li {
                     background: #fef2f2;
                     border: 1px solid #fecaca;
                 }

                 .skill-list.required li {
                     background: #eef2ff;
                     border: 1px solid #c7d2fe;
                 }

                 .skill-dot {
                     width: 8px;
                     height: 8px;
                     min-width: 8px;
                     margin-top: 6px;
                     border-radius: 50%;
                     background: #64748b;
                 }

                 .matched .skill-dot { background: #16a34a; }
                 .missing .skill-dot { background: #dc2626; }
                 .required .skill-dot { background: #4f46e5; }

                 .empty {
                     padding: 15px;
                     background: #f8fafc;
                     border-radius: 8px;
                     color: #64748b;
                     font-size: 14px;
                 }

                 .ats-description {
                     color: #64748b;
                     font-size: 14px;
                 }

                 .ats-table {
                     width: 100%;
                     border-collapse: collapse;
                     margin: 15px 0 25px;
                 }

                 .ats-table th,
                 .ats-table td {
                     border: 1px solid #e2e8f0;
                     padding: 12px;
                     text-align: left;
                 }

                 .ats-table th {
                     background: #f8fafc;
                 }

                 .status-found {
                     color: #15803d;
                     font-weight: bold;
                 }

                 .status-missing {
                     color: #dc2626;
                     font-weight: bold;
                 }

                 .contact-grid {
                     display: grid;
                     grid-template-columns: 1fr 1fr;
                     gap: 12px;
                     margin: 15px 0;
                 }

                 .contact-box {
                     background: #f8fafc;
                     border: 1px solid #e2e8f0;
                     padding: 14px;
                     border-radius: 8px;
                 }

                 .word-count {
                     margin: 20px 0;
                     padding: 15px;
                     background: #eef2ff;
                     border-radius: 8px;
                 }

                 .suggestion-list li {
                     margin: 10px 0;
                     padding-left: 4px;
                 }

                 .note {
                     margin-top: 35px;
                     padding: 18px;
                     background: #fffbeb;
                     border: 1px solid #fde68a;
                     border-left: 4px solid #f59e0b;
                     border-radius: 8px;
                     font-size: 13px;
                     color: #78350f;
                 }

                 .footer {
                     text-align: center;
                     padding: 20px;
                     border-top: 1px solid #e2e8f0;
                     color: #94a3b8;
                     font-size: 12px;
                 }

                 .print-button {
                     display: block;
                     margin: 25px auto;
                     padding: 13px 25px;
                     background: #4338ca;
                     color: white;
                     border: none;
                     border-radius: 9px;
                     cursor: pointer;
                     font-size: 15px;
                     font-weight: bold;
                 }

                 .print-button:hover {
                     background: #3730a3;
                 }

                 @media (max-width: 600px) {
                     body {
                         margin: 0;
                         padding: 10px;
                     }

                     .header,
                     .content {
                         padding: 22px;
                     }

                     .header h1 {
                         font-size: 25px;
                     }

                     .summary,
                     .details,
                     .contact-grid {
                         grid-template-columns: 1fr;
                     }

                     .skill-list {
                         grid-template-columns: 1fr;
                     }

                     .score-heading {
                         align-items: flex-start;
                         flex-direction: column;
                     }
                 }

                 @page {
                     size: A4;
                     margin: 14mm;
                 }

                 @media print {
                     body {
                         max-width: none;
                         margin: 0;
                         padding: 0;
                         background: white;
                         print-color-adjust: exact;
                         -webkit-print-color-adjust: exact;
                     }

                     .report {
                         border: none;
                         border-radius: 0;
                         box-shadow: none;
                     }

                     .print-button {
                         display: none;
                     }

                     .score-panel,
                     .stat-card,
                     .detail-box,
                     .skills-section,
                     .ats-section,
                     .skill-suggestions,
                     .note {
                         break-inside: avoid;
                     }

                     .header {
                         print-color-adjust: exact;
                         -webkit-print-color-adjust: exact;
                     }
                 }
             </style>
         </head>

         <body>

             <div class="report">

                 <header class="header">
                     <div class="brand">AI Resume Analyzer</div>
                     <h1>Resume Analysis Report</h1>
                     <p>Your resume-to-job-description skill analysis</p>
                 </header>

                 <main class="content">

                     <div class="section-label">Report Information</div>

                     <div class="details">

                         <div class="detail-box">
                             <div class="detail-label">Resume File</div>
                             <div class="detail-value">
                                 ${safe(report.filename)}
                             </div>
                         </div>

                         <div class="detail-box">
                             <div class="detail-label">Report Date</div>
                             <div class="detail-value">
                                 ${safe(report.date)}
                             </div>
                         </div>

                     </div>

                     <section class="score-panel">

                         <div class="score-heading">
                             <h2>Overall Skill Match</h2>
                             <div class="score-number">${percentage}%</div>
                         </div>

                         <div class="progress-track">
                             <div class="progress-fill"></div>
                         </div>

                         <p class="score-caption">
                             Percentage of recognized job-description
                             skills found in your resume.
                         </p>

                     </section>

                     <div class="summary">

                         <div class="stat-card">
                             <div class="stat-label">Required Skills</div>
                             <p class="stat-value stat-required">
                                 ${requiredSkills.length}
                             </p>
                         </div>

                         <div class="stat-card">
                             <div class="stat-label">Matched Skills</div>
                             <p class="stat-value stat-matched">
                                 ${matchedSkills.length}
                             </p>
                         </div>

                         <div class="stat-card">
                             <div class="stat-label">Missing Skills</div>
                             <p class="stat-value stat-missing">
                                 ${missingSkills.length}
                             </p>
                         </div>

                     </div>

                     <section class="skills-section">
                         <h2>Required Skills</h2>
                         ${skillList(
                             requiredSkills,
                             "No recognized skills found.",
                             "required"
                         )}
                     </section>

                     <section class="skills-section">
                         <h2>Matched Skills</h2>
                         ${skillList(
                             matchedSkills,
                             "No matching skills found.",
                             "matched"
                         )}
                     </section>

                     <section class="skills-section">
                         <h2>Missing Skills</h2>
                         ${skillList(
                             missingSkills,
                             "No missing skills.",
                             "missing"
                         )}
                     </section>

                     <section class="skill-suggestions">

                         <h2>Skill Improvement Suggestions</h2>

                         <p class="ats-description">
                             These are learning suggestions based on
                             skills not detected in your resume.
                             They are not a guarantee of job eligibility.
                         </p>

                         ${skillSuggestionHTML}

                     </section>

                     <section class="ats-section">

                         <h2>Basic Resume Checks</h2>

                         <p class="ats-description">
                             These checks look for common resume sections
                             and contact information. A section marked
                             "Not detected" may use a different heading.
                         </p>

                         <table class="ats-table">
                             <thead>
                                 <tr>
                                     <th>Resume Section</th>
                                     <th>Status</th>
                                 </tr>
                             </thead>
                             <tbody>
                                 ${sectionRows}
                             </tbody>
                         </table>

                         <h3>Contact Information</h3>

                         <div class="contact-grid">
                             <div class="contact-box">
                                 <strong>Email:</strong>
                                 <span class="${
                                     ats.email_found
                                         ? "status-found"
                                         : "status-missing"
                                 }">
                                     ${
                                         ats.email_found
                                             ? "Detected"
                                             : "Not detected"
                                     }
                                 </span>
                             </div>

                             <div class="contact-box">
                                 <strong>Phone:</strong>
                                 <span class="${
                                     ats.phone_found
                                         ? "status-found"
                                         : "status-missing"
                                 }">
                                     ${
                                         ats.phone_found
                                             ? "Detected"
                                             : "Not detected"
                                     }
                                 </span>
                             </div>
                         </div>

                         <div class="word-count">
                             <strong>Resume Word Count:</strong>
                             ${safe(ats.word_count)}
                         </div>

                         <h3>Suggestions to Improve Your Resume</h3>
                         ${suggestionHTML}

                     </section>

                     <div class="note">
                         <strong>Important:</strong>
                         The match percentage is based on keyword-based
                         skill matching. The basic resume checks look for
                         selected headings and contact details. These are
                         not an official ATS score, a complete ATS
                         compatibility test, or a guarantee of recruitment.
                     </div>

                 </main>

                 <footer class="footer">
                     Generated by AI Resume Analyzer
                 </footer>

             </div>

             <button class="print-button"
                     onclick="window.print()">
                 Print / Save as PDF
             </button>

         </body>
         </html>
     `;

     reportWindow.document.open();
     reportWindow.document.write(reportHTML);
     reportWindow.document.close();
 }


 // 14. Analyze the resume

 analyzeBtn.addEventListener("click", async function () {

     // Check whether a resume is selected
     if (resumeInput.files.length === 0) {

         resultMessage.innerHTML = `
             <p class="empty-message">
                 Please select your PDF resume first.
             </p>
         `;

         return;
     }

     // Check whether job description is entered
     const jd = jobDescription.value.trim();

     if (jd === "") {

         resultMessage.innerHTML = `
             <p class="empty-message">
                 Please enter a job description.
             </p>
         `;

         return;
     }

     const file = resumeInput.files[0];

     // Check PDF extension
     if (!file.name.toLowerCase().endsWith(".pdf")) {

         resultMessage.innerHTML = `
             <p class="empty-message">
                 Only PDF resumes are supported currently.
             </p>
         `;

         return;
     }

     // Prepare data for backend
     const formData = new FormData();

     formData.append("resume", file);
     formData.append("job_description", jd);

     resultMessage.innerHTML = `
         <p class="empty-message">
             Analyzing your resume... Please wait.
         </p>
     `;

     analyzeBtn.disabled = true;

     try {

         // Send request to FastAPI backend
         const response = await fetch(
             "https://ai-resume-analyzer-api-witr.onrender.com",
             {
                 method: "POST",
                 body: formData
             }
         );

         const data = await response.json();

         // Handle backend errors
         if (!response.ok) {
             throw new Error(
                 data.detail || "Something went wrong."
             );
         }

         // Get skill-matching results
         const percentage = data.match_percentage ?? 0;

         const requiredSkills = Array.isArray(data.required_skills)
             ? data.required_skills
             : [];

         const matchedSkills = Array.isArray(data.matched_skills)
             ? data.matched_skills
             : [];

         const missingSkills = Array.isArray(data.missing_skills)
             ? data.missing_skills
             : [];

         // Get the basic resume checks
         const ats = getATSAnalysis(data);

         // Generate suggestions based on missing skills
         const skillSuggestions =
             generateSkillSuggestions(missingSkills);

         // Create required skill tags
         const requiredTags = requiredSkills.length
             ? requiredSkills.map(skill => `
                 <span class="skill-tag">
                     ${escapeHTML(skill)}
                 </span>
             `).join("")
             : "<p>No recognized skills found.</p>";

         // Create matched skill tags
         const matchedTags = matchedSkills.length
             ? matchedSkills.map(skill => `
                 <span class="skill-tag matched">
                     ✓ ${escapeHTML(skill)}
                 </span>
             `).join("")
             : "<p>No matching skills found.</p>";

         // Create missing skill tags
         const missingTags = missingSkills.length
             ? missingSkills.map(skill => `
                 <span class="skill-tag missing">
                     ${escapeHTML(skill)}
                 </span>
             `).join("")
             : "<p>No missing skills 🎉</p>";

         // Build the basic resume checks dashboard
         const atsHTML = createATSAnalysisHTML(ats);

         // Build personalized skill suggestions
         const skillSuggestionsHTML =
             createSkillSuggestionsHTML(skillSuggestions);

         // Display results dashboard
         resultMessage.innerHTML = `

             <p>
                 ${escapeHTML(data.message ?? "Analysis completed!")}
             </p>

             <p>
                 <strong>Resume:</strong>
                 ${escapeHTML(data.filename ?? file.name)}
             </p>

             <div class="results-summary">

                 <div class="summary-card">
                     <h3>Match Percentage</h3>
                     <p class="summary-value">
                         ${escapeHTML(percentage)}%
                     </p>
                 </div>

                 <div class="summary-card">
                     <h3>Matched Skills</h3>
                     <p class="summary-value">
                         ${matchedSkills.length}
                     </p>
                 </div>

                 <div class="summary-card">
                     <h3>Missing Skills</h3>
                     <p class="summary-value">
                         ${missingSkills.length}
                     </p>
                 </div>

             </div>

             <h3 class="results-section-title">
                 Required Skills (${requiredSkills.length})
             </h3>

             <div class="skill-list">
                 ${requiredTags}
             </div>

             <h3 class="results-section-title">
                 Matched Skills
             </h3>

             <div class="skill-list">
                 ${matchedTags}
             </div>

             <h3 class="results-section-title">
                 Missing Skills
             </h3>

             <div class="skill-list">
                 ${missingTags}
             </div>

             ${skillSuggestionsHTML}

             ${atsHTML}

             <p>
                 <strong>Extracted Characters:</strong>
                 ${escapeHTML(data.extracted_char_count ?? 0)}
             </p>

             <p>
                 <strong>Job Description Length:</strong>
                 ${escapeHTML(data.job_description_length ?? 0)}
                 characters
             </p>

             <p class="results-note">
                 Note: The match percentage represents keyword-based
                 skill matching. It is not an official ATS score.
             </p>
         `;

         // Prepare data for the downloadable report
         const currentReport = {
             filename: data.filename ?? file.name,
             date: new Date().toLocaleString(),
             percentage: percentage,
             requiredSkills: requiredSkills,
             matchedSkills: matchedSkills,
             missingSkills: missingSkills,
             skillSuggestions: skillSuggestions,
             ats: ats
         };

         // Add the Download Report button
         resultMessage.insertAdjacentHTML(
             "beforeend",
             `
                 <button type="button" id="downloadReportBtn">
                     Download Analysis Report
                 </button>
             `
         );

         // Connect the button to the report generator
         document.getElementById("downloadReportBtn")
             .addEventListener("click", function () {
                 downloadAnalysisReport(currentReport);
             });

         // Save this successful analysis to history
         saveToHistory({
             filename: data.filename ?? file.name,
             percentage: percentage,
             matchedCount: matchedSkills.length,
             missingCount: missingSkills.length
         });

     } catch (error) {

         resultMessage.innerHTML = `
             <p class="empty-message">
                 Error: ${escapeHTML(error.message)}
             </p>
         `;

     } finally {

         analyzeBtn.disabled = false;
     }

 });


 // 15. Clear all inputs and current results

 clearBtn.addEventListener("click", function () {

     resumeInput.value = "";
     jobDescription.value = "";

     fileName.textContent = "No resume selected";

     updateCounters();

     resultMessage.innerHTML = `
         <p class="empty-message">
             Your resume analysis will appear here.
         </p>
     `;

     analyzeBtn.disabled = false;
 });


 // 16. Clear saved analysis history

 clearHistoryBtn.addEventListener("click", function () {

     const confirmed = confirm(
         "Are you sure you want to delete all analysis history?"
     );

     if (!confirmed) {
         return;
     }

     try {

         localStorage.removeItem(HISTORY_KEY);
         renderHistory();

     } catch (error) {

         console.error("Could not clear analysis history:", error);

         alert("Unable to clear history. Please try again.");
     }
 });


 // 17. Load history when the page opens

 renderHistory();
