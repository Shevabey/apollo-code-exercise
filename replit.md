# Apollo Junior - Code Exercise Platform

## Overview
Apollo Junior is a clickable prototype for a code exercise platform designed for Indonesian children (SD 1-2, SD 3-6, SMP). The platform teaches programming logic through interactive block-based coding challenges.

## Tech Stack
- **Frontend**: React 19 with TypeScript
- **Routing**: Wouter
- **Styling**: TailwindCSS with custom design tokens (soft emerald theme)
- **Animation**: Framer Motion
- **UI Components**: Shadcn/ui (Radix UI)
- **Backend**: Express.js (minimal for this prototype)

## Project Structure
```
client/src/
├── App.tsx                    # Main routing
├── data/mock.ts               # Mock data for prototype
├── components/
│   └── theme-toggle.tsx       # Dark/light mode toggle
└── pages/
    ├── landing.tsx            # Landing page (/)
    ├── demo.tsx               # Mini demo (/demo)
    ├── auth/
    │   ├── login.tsx          # Login selection
    │   └── student.tsx        # Student adaptive login
    ├── student/
    │   ├── dashboard.tsx      # Student home
    │   ├── classroom.tsx      # Classroom detail
    │   ├── section.tsx        # Section challenges
    │   ├── play.tsx           # Code player
    │   └── progress.tsx       # Progress view
    ├── educator/
    │   ├── dashboard.tsx      # Educator home
    │   ├── sections.tsx       # Section preview
    │   ├── classroom-list.tsx # Class list
    │   ├── classroom-new.tsx  # Create classroom wizard
    │   ├── classroom-detail.tsx # Class management
    │   ├── studio.tsx         # Item library
    │   └── studio-editor.tsx  # Challenge editor
    └── admin/
        └── dashboard.tsx      # Admin overview
```

## Key Features
1. **Multi-role Support**: Student, Educator, Admin views
2. **Adaptive Login**: Different login methods per grade level
3. **4 Behavior Types**: Maze, Pixel Art, Music, Pose
4. **Block-based Coding**: Visual programming without typing
5. **Progress Tracking**: XP, stars, streaks, levels
6. **Dark Mode**: Dark-only theme matching ecosystem

## Design System
- **Theme**: Dark-only theme matching user's ecosystem
- **Background**: #020617 (Slate 950)
- **Surface/Card**: #0f172a (Slate 900)
- **Muted**: #1e293b (Slate 800)
- **Border**: #334155 (Slate 700)
- **Primary**: #0d9488 (Teal 600)
- **Primary Light**: #2dd4bf (Teal 400)
- **Text**: #f8fafc (Slate 50)
- Child-specific colors for stars, levels, streaks (amber, purple, orange gradients)
- 0.75rem border radius for clean feel
- Inter font for readability
- No light mode - dark theme only

## Running the App
```bash
npm run dev
```

The app runs on port 5000 with Vite dev server.

## Routes
- `/` - Landing page
- `/demo` - Try demo without login
- `/auth/login` - Login selection
- `/auth/student` - Student login flow
- `/student/dashboard` - Student home
- `/student/classroom/:id` - Classroom view
- `/student/section/:id` - Challenges list
- `/student/play/:id` - Code player
- `/educator/dashboard` - Educator home
- `/educator/classroom` - Manage classes
- `/educator/studio` - Create challenges
- `/admin/dashboard` - Admin overview

## Recent Changes
- Initial build with all pages and components
- Soft emerald color theme
- Mock data for demonstration
- Responsive design for tablet/desktop priority
