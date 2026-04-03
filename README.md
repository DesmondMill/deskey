# Deskey

A premium, full-featured project management platform built with Next.js, TypeScript, Tailwind CSS, and Prisma.

## Features

### ✅ Implemented Features

- **Premium Core Board**
  - High-performance Kanban engine
  - Create, edit, and destroy lists (Phases)
  - Create, edit, and destroy cards (Missions)
  - Seamless Drag and Drop with dnd-kit
  - Real-time inline title and mission statement editing

- **Advanced Mission Control (Card Modal)**
  - Professional grid-based interface
  - Interactive activity feeds and audit logs
  - Multi-checklist support with precision progress tracking
  - Due date management with visual urgency indicators
  - Member assignment and multi-label tagging

- **Global Intelligence**
  - **Notifications Hub**: Real-time activity tracking across all boards
  - **Advanced Filtering**: Precision search by title, labels, and members
  - **Archive System**: Clean up your workspace without losing data

- **Visual Excellence**
  - **Deskey Premium UI**: Custom glassmorphism and modern aesthetic
  - **Full Dark Mode**: Sophisticated dark theme integration
  - **Responsive Core**: Flawless experience from desktop to mobile
  - **Thematic Backgrounds**: Customizable board aesthetics

- **Technical Foundation**
  - **Authentication**: Secure NextAuth.js integration with hashed credentials
  - **Persistence**: SQLite with Prisma ORM for reliable data management
  - **State Management**: Zustand for ultra-responsive global state
  - **Optimistic UI**: Zero-latency interactions for high-speed workflows

## Tech Stack

- **Frontend**
  - Next.js 15+ (App Router)
  - TypeScript
  - Tailwind CSS (Premium Utilities)
  - dnd-kit (Drag & Drop)
  - Zustand (State)
  - Lucide React (Icons)

- **Backend**
  - Next.js API Routes (Edge Ready)
  - Firebase Firestore (NoSQL Database)
  - Firebase Auth & Google Login
  - Firebase Storage (Assets)
  - NextAuth.js (Security Integration)

## Getting Started

### Prerequisites

- Node.js 20+ 
- npm or pnpm
- Firebase Project

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd deskey
```

2. Install dependencies
```bash
npm install
```

3. Setup Environment Variables
Create a `.env.local` file:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
FIREBASE_SERVICE_ACCOUNT='{"type": "service_account", ...}'
```

4. Run Development Environment
```bash
npm run dev
```

5. Access Dashboard
Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Architecture

```
deskey/
├── prisma/             # Database Schema & Migrations
├── src/
│   ├── app/           # Next.js App Router & API Handlers
│   ├── components/    # Atomic UI Components & Modals
│   ├── lib/           # Global State & Utility Functions
│   └── hooks/         # Custom React Hooks
└── public/            # Static Assets
```

---
© 2026 Deskey Inc. Built for the ambitious.
