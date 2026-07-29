# TrainerHub — Trainer Management System

A modern trainer management panel for managing classes, students, attendance, and timetables. Built with vanilla JavaScript, Tailwind CSS, and localStorage persistence.

## Features

- **Login / Authentication** — Demo credentials with session management
- **Dashboard** — Summary cards, today's schedule, recent attendance, quick actions
- **Class Management** — CRUD, search, filter by day/status, enrollment progress bars
- **Timetable** — Weekly grid view with color-coded class blocks, time conflict detection
- **Student Management** — Register, edit, deactivate, pagination, attendance stats
- **Attendance Portal** — Mark present/absent/leave per student, date picker, history with date range filter
- **Dark Mode** — Persistent toggle with sun/moon icon swap

## Design

- **Color Palette** — Teal (`#0d9488`) / Emerald (`#10b981`) with glass-morphism cards
- **Gradients** — Animated login background, gradient sidebar, text gradients
- **Responsive** — Mobile-first with collapsible sidebar
- **Animations** — Fade-in, slide, scale, float, pulse, and counter animations

## Tech Stack

| Technology | Usage |
|------------|-------|
| HTML5 + CSS3 | Structure and styling |
| Tailwind CSS (CDN) | Utility classes |
| Font Awesome 6.4 | Icons |
| Vanilla JavaScript | All logic (no framework) |
| localStorage | Data persistence |

## Project Structure

```
trainer management system/
├── index.html                  Login page
├── dashboard.html              Dashboard
├── classes.html                Class management
├── students.html               Student management
├── timetable.html              Weekly timetable
├── attendance.html             Attendance portal
├── javascript/
│   ├── data.js                 localStorage CRUD
│   ├── authentication.js       Login/logout
│   ├── components.js           Sidebar, header, modals
│   ├── theme.js                Dark mode toggle
│   ├── dashboard.js            Dashboard logic
│   ├── classes.js              Class management
│   ├── students.js             Student management
│   ├── timetable.js            Timetable grid
│   └── attendance.js           Attendance marking
├── style/
│   └── style.css               Animations, glass, responsive
└── assets/
    └── project-architecture.svg  Architecture diagram
```

## Getting Started

1. Open any HTML file in a browser (recommended: start with `index.html`)
2. Login with demo credentials: `trainer@demo.com` / `demo123`
3. No server or build step required — everything runs in the browser

## Demo Credentials

- **Email:** trainer@demo.com
- **Password:** demo123

## Data

All data is stored in `localStorage`. Demo data (3 classes, 7 students) is seeded automatically on first load. Use the UI to add, edit, or delete records — changes persist in your browser.
