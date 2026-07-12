# Online Examination System

A full-stack exam management application built with Spring Boot and React.

## Tech Stack
**Backend:** Java 21, Spring Boot 4.1, Spring Security (JWT), JPA/Hibernate, MySQL  
**Frontend:** React, Vite, React-Bootstrap, Axios, React Router

## Features
### Admin
- Question bank management (create, edit, delete)
- Exam management (create, assign questions, publish)
- Role-based access control

### Student
- Browse and attempt published exams
- Server-authoritative countdown timer
- Auto-submit on navigation away or time expiry
- Instant results with score and percentage

## Setup

### Backend
1. Copy `EXAM-APP/src/main/resources/application.properties.example` to `application.properties`
2. Fill in your MySQL credentials and JWT secret (min 32 characters)
3. Run the Spring Boot application

### Frontend
1. `cd exam-app-frontend`
2. `npm install`
3. `npm run dev`

### Default Ports
- Backend: http://localhost:8080
- Frontend: http://localhost:5173
