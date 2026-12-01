# Dream CV Resume Builder

**Live application:** [Dream CV](https://resume-builder-frontend-ruddy.vercel.app/)

## Description

Dream CV is a web-based resume builder that helps users create, edit, and manage professional CVs through a guided workflow. It organizes contact details, education, work experience, skills, projects, certifications, and a professional summary into a polished preview that can be printed or saved as a PDF.

## Purpose

Dream CV makes resume creation faster and easier by helping users structure their career information, keep it up to date, and prepare a professional CV for job applications.

## Features

- Guided resume creation for contact details, education, work experience, skills, projects, certifications, and a professional summary
- Save and update resume details through a user account
- Preview the CV with formatted contact details, including the full address
- Display education in a progression from school to PUC/intermediate, degree, postgraduate, and doctoral qualifications
- Display-only capitalization and basic punctuation formatting without changing saved values
- Print or save an A4 PDF, with education and certifications arranged two per row
- Three-column skills layout and project descriptions limited to three lines in print
- Account registration, login, and password reset
- Responsive layout for desktop and mobile

## Tech stack

- **Frontend:** HTML5, CSS3, vanilla JavaScript, Fetch API
- **Backend:** Node.js and Express
- **Database:** Supabase PostgreSQL with `postgres.js`
- **Authentication and security:** Clerk, JWT, bcrypt, Express Rate Limit
- **Email:** Resend
- **Hosting:** Vercel
