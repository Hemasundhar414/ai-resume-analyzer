# AI Resume Analyzer

Compare the skills in a PDF resume with a job description, review basic resume-quality checks, and generate a printable analysis report.

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License: TODO](https://img.shields.io/badge/license-TODO-lightgrey)](#license)

## Overview

Job seekers often need to compare a resume against a job description quickly and identify missing skills or missing resume sections. This project provides a small web application for that workflow.

The backend accepts a PDF resume and a pasted job description, extracts the PDF text with `pypdf`, compares recognized skills using deterministic keyword matching, and performs basic checks for common resume sections, contact information, and word count. The frontend displays the result as a dashboard, stores recent analyses in the browser, and can open a printable report.

Despite the project name, the current implementation is rule-based. It does not use a trained machine-learning model or an official applicant tracking system (ATS) API.

## Features

- Upload a PDF resume and paste a job description.
- Extract text from every page of the PDF.
- Detect required skills from the job description using a curated skill list.
- Identify matched and missing skills in the resume.
- Calculate a keyword-based match percentage.
- Check for common resume sections: Education, Skills, Projects, Experience, and Certifications.
- Detect email addresses and phone numbers.
- Count resume words and provide basic improvement suggestions.
- Display skill improvement suggestions for recognized missing skills.
- Save the latest 20 analyses in browser `localStorage`.
- Generate an on-screen printable report that can be saved as PDF through the browser.
- Expose JSON health and analysis endpoints through FastAPI.
- Automatically provide interactive API documentation at `/docs`.

## Tech stack

| Area | Technology |
| --- | --- |
| Backend language | Python |
| Backend framework | FastAPI |
| ASGI server | Uvicorn |
| PDF processing | pypdf |
| File upload handling | python-multipart |
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Browser storage | `localStorage` |
| Reporting | Browser-generated HTML and `window.print()` |
| Machine learning | None currently used |
| Database | None |

## System architecture / workflow

```mermaid
flowchart LR
    User([User]) --> UI[index.html + script.js]
    UI -->|Multipart POST /analyze| API[FastAPI backend in main.py]
    API --> PDF[pypdf text extraction]
    PDF --> Analysis[Skill matching and resume checks]
    Analysis --> JSON[JSON response]
    JSON --> UI
    UI --> Dashboard[Dashboard and skill suggestions]
    UI --> History[localStorage history]
    UI --> Report[Printable HTML report]
```

The main API endpoints are:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | Returns a backend status message. |
| `GET` | `/health` | Returns `{"status": "healthy"}` when the API is running. |
| `POST` | `/analyze` | Accepts `resume` as a PDF file and `job_description` as form text. |

## Project structure

```text
ai-resume-analyzer/
├── favicon.png       Browser tab icon used by the web page.
├── index.html        Static page containing the upload form, job-description input, and results area.
├── main.py           FastAPI backend, PDF text extraction, skill matching, and resume checks.
├── requirements.txt  Python dependencies required by the backend.
├── script.js         Browser logic for validation, API requests, results, history, and report generation.
└── style.css         Responsive styling for the web interface and result components.
```

## Installation

### Prerequisites

- Git
- Python 3.11 or newer
- `pip`

Python 3.11+ is recommended because the currently released dependency set resolves to packages that require Python 3.11 or newer.

### Setup

Clone the repository and enter the project directory:

```bash
git clone https://github.com/Hemasundhar414/ai-resume-analyzer.git
cd ai-resume-analyzer
```

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Activate it with the command for your operating system:

```bash
# macOS / Linux
source .venv/bin/activate
```

```powershell
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

```bat
# Windows Command Prompt
.venv\Scripts\activate.bat
```

Install the dependencies:

```bash
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

## Usage

### Run the backend

With the virtual environment activated, start the API:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:

```text
http://127.0.0.1:8000
```

Check that it is running:

```bash
curl http://127.0.0.1:8000/health
```

Expected response:

```json
{"status":"healthy"}
```

Open the interactive API documentation at:

```text
http://127.0.0.1:8000/docs
```

### Analyze a resume through the API

From the repository root, replace `resume.pdf` with your own PDF resume and run:

```bash
curl -X POST http://127.0.0.1:8000/analyze -F "resume=@resume.pdf" -F "job_description=We are hiring a Python developer who knows JavaScript, HTML, CSS, SQL, React, and Node.js. Experience with Django and FastAPI is preferred."
```

In Windows PowerShell, use `curl.exe` instead of `curl` if `curl` resolves to PowerShell's `Invoke-WebRequest` alias.

Example response, abbreviated:

```json
{
  "message": "Analysis completed successfully!",
  "filename": "resume.pdf",
  "extracted_char_count": 429,
  "job_description_length": 139,
  "required_skills": [
    "python",
    "javascript",
    "sql",
    "html",
    "css",
    "django",
    "fastapi",
    "react",
    "node.js"
  ],
  "matched_skills": [
    "python",
    "javascript",
    "sql",
    "html",
    "css",
    "django",
    "fastapi",
    "react",
    "node.js"
  ],
  "missing_skills": [],
  "match_percentage": 100.0,
  "ats_analysis": {
    "sections": {
      "Education": true,
      "Skills": true,
      "Projects": true,
      "Experience": true,
      "Certifications": true
    },
    "email_found": true,
    "phone_found": true,
    "word_count": 56,
    "suggestions": [
      "Your resume text is quite short. Consider adding relevant details, projects, and achievements."
    ]
  }
}
```

The real response also includes the complete `extracted_text`, so avoid sharing API responses containing private resume details.

### Open the web interface

In a second terminal, serve the static files:

```bash
python -m http.server 8001
```

Then open:

```text
http://localhost:8001/
```

Important current limitation: `script.js` is configured to send analysis requests to the hosted Render API, not automatically to a locally running Uvicorn server. To test the frontend against `localhost`, temporarily change the API URL in `script.js` to `http://127.0.0.1:8000`, or use the `/docs` page for local API testing.

## Results / screenshots

Add screenshots of the running application here.

![Web interface](images/web-interface.png)

![Analysis dashboard](images/analysis-dashboard.png)

![Generated analysis report](images/analysis-report.png)

## Known limitations

- The HTML file picker says PDF or DOCX, but the JavaScript and backend currently accept PDF files only.
- The frontend API URL is hardcoded to a hosted Render endpoint.
- Scanned PDFs or PDFs without a text layer cannot be analyzed because no readable text is extracted.
- Skill matching is keyword-based and may not understand context, seniority, or equivalent skills.
- The basic resume checks are not an official ATS compatibility score.
- `requirements.txt` does not pin dependency versions.
- The project does not currently include automated tests or a license file.

## Future improvements

- Make the frontend API URL configurable through an environment variable or deployment configuration.
- Resolve the PDF/DOCX mismatch by either implementing DOCX extraction or updating the UI to say PDF only.
- Add a configurable skill taxonomy instead of a fixed list in `main.py`.
- Add automated backend tests and a small sample PDF fixture.
- Pin dependency versions for reproducible installations.
- Add OCR support for scanned resumes.
- Add file-size limits, stronger upload validation, and production deployment documentation.
- Add authentication or rate limiting if the API will be used beyond a local/demo deployment.

## Team and acknowledgements

- Project members: TODO — add member names.
- Project guide: TODO — add guide name.
- Repository: https://github.com/Hemasundhar414/ai-resume-analyzer

Built with FastAPI, Uvicorn, pypdf, python-multipart, HTML, CSS, and vanilla JavaScript.

## License

No `LICENSE` file is currently included in the repository. TODO: choose and add an appropriate open-source license before public reuse or redistribution.
