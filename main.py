# ============================================
# AI RESUME ANALYZER - BACKEND
# ============================================

# 1. Import required libraries

from io import BytesIO
import re

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader


# ============================================
# 2. CREATE FASTAPI APPLICATION
# ============================================

app = FastAPI(title="AI Resume Analyzer")


# ============================================
# 3. ALLOW FRONTEND TO CONNECT
# ============================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# HOME AND HEALTH CHECK
# ============================================

@app.get("/")
def home():
    return {
        "message": "AI Resume Analyzer backend is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# ============================================
# HELPER FUNCTION: FIND A SKILL IN TEXT
# ============================================

def contains_skill(text, skill):
    """
    Check whether a skill exists as a separate word
    or phrase in the given text.

    Examples:
    java should not match javascript.
    c should not match description.
    problem solving should match problem-solving.
    """

    # Convert text to lowercase
    text = text.lower()

    # Treat hyphens and underscores like spaces
    text = re.sub(r"[-_]+", " ", text)

    # Convert multiple spaces into one space
    text = re.sub(r"\s+", " ", text).strip()

    # Prepare the skill for matching
    skill = skill.lower()
    skill = re.sub(r"[-_]+", " ", skill)
    skill = re.sub(r"\s+", " ", skill).strip()

    # Allow one or more spaces between words
    skill_pattern = re.escape(skill).replace(
        r"\ ", r"\s+"
    )

    # Require word boundaries
    pattern = (
        r"(?<![a-z0-9])"
        + skill_pattern
        + r"(?![a-z0-9])"
    )

    return re.search(pattern, text) is not None


# ============================================
# ADVANCED ATS ANALYSIS
# ============================================

def analyze_resume_quality(text):

    # Convert resume text to lowercase
    text_lower = text.lower()

    # ----------------------------------------
    # CHECK IMPORTANT RESUME SECTIONS
    # ----------------------------------------

    section_patterns = {
        "Education": (
            r"\beducation\b"
            r"|\bacademic background\b"
            r"|\bqualification(s)?\b"
        ),

        "Skills": (
            r"\bskills\b"
            r"|\btechnical skills\b"
            r"|\bkey skills\b"
        ),

        "Projects": (
            r"\bprojects\b"
            r"|\bacademic projects\b"
            r"|\bpersonal projects\b"
        ),

        "Experience": (
            r"\bexperience\b"
            r"|\bwork history\b"
            r"|\binternship(s)?\b"
        ),

        "Certifications": (
            r"\bcertifications?\b"
            r"|\bcertificates?\b"
        )
    }

    sections = {}

    for section, pattern in section_patterns.items():
        sections[section] = bool(
            re.search(pattern, text_lower)
        )

    # ----------------------------------------
    # CHECK EMAIL ADDRESS
    # ----------------------------------------

    email_pattern = (
        r"\b[A-Za-z0-9._%+-]+"
        r"@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"
    )

    email_found = bool(
        re.search(email_pattern, text)
    )

    # ----------------------------------------
    # CHECK PHONE NUMBER
    # ----------------------------------------

    phone_pattern = (
        r"(?<!\w)"
        r"(?:\+?\d{1,3}[-.\s]?)?"
        r"(?:\d[-.\s]?){10}"
        r"(?!\w)"
    )

    phone_found = bool(
        re.search(phone_pattern, text)
    )

    # ----------------------------------------
    # COUNT RESUME WORDS
    # ----------------------------------------

    word_count = len(text.split())

    # ----------------------------------------
    # GENERATE SUGGESTIONS
    # ----------------------------------------

    suggestions = []

    if not email_found:
        suggestions.append(
            "Add a valid email address to your resume."
        )

    if not phone_found:
        suggestions.append(
            "Add a contact phone number."
        )

    for section, found in sections.items():

        if not found:
            suggestions.append(
                f"Consider adding a {section} section "
                "if relevant to your profile."
            )

    if word_count < 150:
        suggestions.append(
            "Your resume text is quite short. "
            "Consider adding relevant details, "
            "projects, and achievements."
        )

    if word_count > 1000:
        suggestions.append(
            "Your resume contains a large amount of text. "
            "Consider removing irrelevant details."
        )

    if not suggestions:
        suggestions.append(
            "Basic resume checks look good. "
            "Review the job-specific skills and "
            "achievements before applying."
        )

    # ----------------------------------------
    # RETURN ATS ANALYSIS
    # ----------------------------------------

    return {
        "sections": sections,
        "email_found": email_found,
        "phone_found": phone_found,
        "word_count": word_count,
        "suggestions": suggestions
    }


# ============================================
# MAIN RESUME ANALYSIS API
# ============================================

@app.post("/analyze")
async def analyze_resume(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):

    # ----------------------------------------
    # STEP 1: CHECK UPLOADED FILE
    # ----------------------------------------

    if (
        not resume.filename
        or not resume.filename.lower().endswith(".pdf")
    ):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF resume."
        )

    # ----------------------------------------
    # STEP 2: READ UPLOADED PDF
    # ----------------------------------------

    file_bytes = await resume.read()

    # ----------------------------------------
    # STEP 3: EXTRACT PDF TEXT
    # ----------------------------------------

    try:
        pdf = PdfReader(BytesIO(file_bytes))

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in pdf.pages
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read this PDF file."
        )

    # ----------------------------------------
    # STEP 4: CHECK EXTRACTED TEXT
    # ----------------------------------------

    if not extracted_text.strip():

        return {
            "message": (
                "PDF received, but no readable text was found."
            ),
            "filename": resume.filename,
            "extracted_text": "",
            "extracted_char_count": 0,
            "job_description_length": len(job_description),
            "required_skills": [],
            "matched_skills": [],
            "missing_skills": [],
            "match_percentage": 0,
            "ats_analysis": {
                "sections": {
                    "Education": False,
                    "Skills": False,
                    "Projects": False,
                    "Experience": False,
                    "Certifications": False
                },
                "email_found": False,
                "phone_found": False,
                "word_count": 0,
                "suggestions": [
                    "No readable text was found. "
                    "Try uploading a text-based PDF resume."
                ]
            }
        }

    # ----------------------------------------
    # STEP 5: SKILLS LIST
    # ----------------------------------------

    skills_list = [
        "python",
        "java",
        "javascript",
        "c",
        "c++",
        "sql",
        "html",
        "css",
        "django",
        "fastapi",
        "react",
        "node.js",
        "embedded c",
        "embedded systems",
        "iot",
        "esp32",
        "arduino",
        "stm32",
        "opencv",
        "machine learning",
        "artificial intelligence",
        "communication",
        "problem solving"
    ]

    # ----------------------------------------
    # STEP 6: FIND REQUIRED SKILLS
    # IN JOB DESCRIPTION
    # ----------------------------------------

    required_skills = [
        skill
        for skill in skills_list
        if contains_skill(job_description, skill)
    ]

    # ----------------------------------------
    # STEP 7: FIND MATCHED SKILLS
    # IN RESUME
    # ----------------------------------------

    matched_skills = [
        skill
        for skill in required_skills
        if contains_skill(extracted_text, skill)
    ]

    # ----------------------------------------
    # STEP 8: FIND MISSING SKILLS
    # ----------------------------------------

    missing_skills = [
        skill
        for skill in required_skills
        if skill not in matched_skills
    ]

    # ----------------------------------------
    # STEP 9: CALCULATE MATCH PERCENTAGE
    # ----------------------------------------

    if len(required_skills) > 0:

        match_percentage = round(
            (
                len(matched_skills)
                / len(required_skills)
            ) * 100,
            2
        )

        message = "Analysis completed successfully!"

    else:

        match_percentage = 0

        message = (
            "No recognized skills found in the job description. "
            "Please enter a detailed job description."
        )

    # ----------------------------------------
    # STEP 10: ADVANCED ATS ANALYSIS
    # ----------------------------------------

    ats_analysis = analyze_resume_quality(
        extracted_text
    )

    # ----------------------------------------
    # STEP 11: SEND RESULTS TO FRONTEND
    # ----------------------------------------

    return {
        "message": message,
        "filename": resume.filename,
        "extracted_text": extracted_text,
        "extracted_char_count": len(extracted_text),
        "job_description_length": len(job_description),
        "required_skills": required_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_percentage": match_percentage,
        "ats_analysis": ats_analysis
    }