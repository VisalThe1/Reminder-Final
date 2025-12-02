# Tech Stack Summary

## Frontend
• **Framework:** React Native + Expo
• **State Management:** Context API (Auth & Theme)
• **Navigation:** React Navigation (Tab-based)
• **HTTP Client:** Axios with JWT interceptors
• **Charts:** react-native-chart-kit
• **Date Picker:** react-native-calendars
• **Styling:** React Native StyleSheet + Dynamic Themes
• **Build Tool:** Expo CLI / Metro Bundler

## Backend
• **Runtime:** Node.js
• **Framework:** Express.js
• **Port:** 3000
• **Authentication:** JWT (Bearer Tokens)
• **Password Security:** bcryptjs (10 salt rounds)

## Database
• **Type:** MongoDB (NoSQL)
• **Connection:** Local (mongodb://localhost:27017/reminderapp)
• **Library:** Mongoose (implied)

## API Endpoints
• **Auth:** `/api/auth/signup`, `/api/auth/login`
• **Reminders:** GET, POST, PUT, DELETE `/api/reminders`
• **Statistics:** `/api/statistics` (aggregated data)
• **History:** `/api/history` (completed/missed reminders)
• **Profile:** GET/PUT `/api/user/profile`

## Key Features
• User registration & login with JWT tokens
• Create, edit, delete, and complete reminders
• Auto-mark missed reminders
• Statistics dashboard (pie charts & bar charts)
• Reminder history with filtering
• Dark mode / Light mode toggle
• Category & Priority management

## Theme Colors
• **Light:** Purple (#5B21B6), Green (#10B981), Red (#EF4444)
• **Dark:** Light Purple (#8B5CF6), Light Green (#51CF66), Light Red (#FF6B6B)

## Data Models
**User:** name, email, password (hashed), theme, createdAt

**Reminder:** userId, title, description, dateTime, category, priority, status, completedAt

## Project Structure
```
Final-Reminder/
├── frontend/          (React Native App)
│   └── src/
│       ├── screens/   (8 screen components)
│       ├── contexts/  (Auth & Theme)
│       ├── services/  (API calls)
│       └── themes/    (Colors)
└── backend/           (Express API)
    └── server.js      (All routes)
```

## Setup & Run
**Frontend:** `npm start` → Runs on Expo (port 8081)
**Backend:** `node server.js` → Runs on port 3000
**Database:** MongoDB running locally

## Security
• JWT tokens for authentication
• Password hashing with bcryptjs
• Bearer token in Authorization header
• Protected API routes with middleware
