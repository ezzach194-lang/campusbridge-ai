# CampusBridge AI

## 🎓 Overview

**CampusBridge AI** is an AI-powered web application designed to help students discover whether an educational opportunity is the right fit for them. Students often spend hours searching for scholarships, internships, fellowships, competitions, exchange programs, and courses, only to find out later that they are not eligible or are a poor match.

CampusBridge AI solves this problem by analyzing any opportunity based on a student's profile, including their education level, skills, interests, career goals, and citizenship. The AI provides a compatibility score, explains why the opportunity matches (or doesn't), highlights missing requirements, and recommends the next steps.

**Live Demo:** https://campusbridge-ai-two.vercel.app/

---

# Problem Statement

Students face several challenges when searching for educational and career opportunities:

* Opportunities are scattered across multiple websites.
* Eligibility requirements are often difficult to understand.
* Students waste time applying for opportunities that are not suit their profile.
* Many students do not know which opportunities best match their qualifications and career goals.

CampusBridge AI helps students make informed decisions before applying, saving time and helping them focus on opportunities that best fit their profile.

---

# Features

* User registration and login
* Student profile creation and management
* Secure profile storage
* AI-powered opportunity analyzer
* Analyze scholarships, internships, fellowships, competitions, exchange programs, and courses
* AI-generated compatibility score
* Personalized eligibility analysis
* Identification of missing requirements
* Personalized recommendations based on the student's profile
* Suggestions to improve chances of selection
* Direct opportunity search inside the app
* AI-powered scholarship recommendations
* Bookmark favorite opportunities
* Dashboard with application history
* Clean, modern, and responsive user interface

---

# AI Feature

CampusBridge AI uses **Google Gemini** through **Google AI Studio** to intelligently analyze educational and career opportunities.

Users simply paste the complete details of any opportunity into the application. The AI compares the opportunity with the student's profile and generates a detailed analysis to help them decide whether they should apply.

The AI performs the following tasks:

* Identifies the type of opportunity
* Extracts important eligibility requirements
* Compares requirements with the student's profile
* Calculates an estimated compatibility score
* Explains why the opportunity is or is not a good match
* Highlights missing qualifications or skills
* Recommends practical next steps
* Suggests whether the student should apply
* Recommends relevant opportunities based on the student's profile

### System Prompt (Summary)

The AI is instructed to act as an intelligent educational opportunity advisor.

It receives:

* Student profile

  * Citizenship
  * Education level
  * Skills
  * Interests
  * Career goals

* Opportunity description

The AI then:

1. Identifies the opportunity type.
2. Extracts eligibility requirements.
3. Compares the opportunity with the student's profile.
4. Calculates an estimated compatibility score.
5. Explains the reasoning behind the score.
6. Identifies missing qualifications.
7. Recommends relevant opportunities.
8. Provides personalized guidance and practical next steps.

---

# Technologies Used

## Frontend

* Google AI Studio
* HTML
* CSS
* JavaScript
* TypeScript

## Backend

* Supabase

## Authentication

* Supabase Authentication

## Database

* Supabase Database

## AI

* Google Gemini
* Google AI Studio

## Deployment

* Vercel

## Version Control

* GitHub

---

# Screenshots

Add at least three screenshots of the application.

### Home Page

![Home Page](home.png)

### Student Profile

![Student Profile](profile.png)

### Opportunity Analysis

![Opportunity Analysis](analysis.png)

---

# How to Run the Project

1. Clone the repository.

```bash
git clone https://github.com/ezzach194-lang/campusbridge-ai-1-
```

2. Navigate to the project folder.

```bash
cd CampusBridge-AI
```

3. Install the required dependencies.

```bash
npm install
```

4. Start the development server.

```bash
npm run dev
```

5. Open the local development URL displayed in your terminal to use the application.

---

# Author

**Name:** Ezza Yousaf

**Project name:** CampusBridge AI

**GitHub Repository**: https://github.com/ezzach194-lang/campusbridge-ai-1-

---

# License

This project is intended for educational and learning purposes.
