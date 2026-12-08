# IT3119 Student Records System

A student records management system built using HTML, CSS, JavaScript, Vite, and Supabase.

## About the Project

This project is designed to help manage student information in an organized and convenient way. It allows users to view, add, update, and manage student records using a simple web interface.

## Features

- Display student records
- Add new student information
- Edit existing student records
- Delete student records with confirmation
- Search and filter student information
- User authentication using Supabase
- Responsive and user-friendly interface

## Technology Stack

- VS Code
- Node.js
- HTML
- CSS
- JavaScript
- Vite
- Supabase (PostgreSQL, Auth, RLS)
- GitHub
- Vercel

## Links

**Live System:**
https://vercel.com/jeff-8872
**Repository:**
https://github.com/jeffreldarroca62-netizen/it3119-student-management
## Local Setup

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase Project URL and publishable key.
6. Run `npm run dev`.
7. Open the local URL shown in your terminal.

## Database Information

The project uses Supabase PostgreSQL to store student records.

The database contains student information such as:

- Student ID
- Student Number
- Full Name
- Email
- Department ID

## Security Notes

- Never upload `.env.local` to GitHub.
- Never share your password or secret/service-role key.
- Use Supabase Row Level Security (RLS) to protect student records.
- Use sample student data for classroom demonstrations.

## Project Purpose

This project was created as a final requirement for IT3119 Web System Technologies. It demonstrates the development of a web-based student records system using modern web technologies.
