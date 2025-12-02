# Tech Stack Documentation

## Frontend
**Framework:** React Native with Expo 48+
**Language:** JavaScript (ES6+)
**State Management:** Context API
  - `AuthContext` - User authentication, login/logout, token management
  - `ThemeContext` - Dark mode/Light mode theme switching
**Navigation:** React Navigation (Bottom Tab Navigator)
  - Home Stack (Reminders)
  - Statistics Stack
  - History Stack
  - Profile Stack
**HTTP Client:** Axios 1.6.2
  - Request/response interceptors for authentication
  - Automatic Bearer token injection
  - Error handling with detailed logging
**UI Library:** React Native (Core components)
  - StyleSheet for cross-platform styling
  - Components: FlatList, TouchableOpacity, Modal, ScrollView, SafeAreaView
**Charts/Visualization:** react-native-chart-kit
  - PieChart for status distribution
  - BarChart for priority breakdown
**Date Handling:** react-native-calendars (Calendar component)
**Date/Time Picker:** @react-native-community/datetimepicker
**Styling:** React Native StyleSheet with dynamic theme support
  - Light theme (modern purple palette)
  - Dark theme (with light text on dark background)
**Build Tool:** Expo CLI (Metro Bundler)
**Package Manager:** npm

## Backend / API
**Runtime:** Node.js
**Framework:** Express.js 4.x
**Language:** JavaScript (Node.js)
**Port:** 3000
**Base URL:** http://0.0.0.0:3000/api

### API Routes
**Authentication Endpoints:**
- `POST /api/auth/signup` - User registration
- `POST /api/auth/register` - Registration alias
- `POST /api/auth/login` - User login

**User Endpoints:**
- `GET /api/user/profile` - Fetch user profile (authenticated)
- `PUT /api/user/profile` - Update user profile (authenticated)

**Reminder Endpoints:**
- `GET /api/reminders` - Get all user reminders (authenticated)
- `GET /api/reminders/:id` - Get single reminder by ID (authenticated)
- `POST /api/reminders` - Create new reminder (authenticated)
- `PUT /api/reminders/:id` - Update reminder (authenticated)
- `DELETE /api/reminders/:id` - Delete reminder (authenticated)
- `PATCH /api/reminders/:id/complete` - Mark reminder as completed (authenticated)
- `POST /api/reminders/update-missed` - Auto-update missed reminders (authenticated)

**Statistics Endpoints:**
- `GET /api/statistics` - Get user statistics (authenticated)
  - Total, completed, missed, pending reminder counts
  - Completion rate percentage
  - Category breakdown
  - Priority breakdown
  - Recent activity (last 7 days)

**History Endpoints:**
- `GET /api/history` - Get completed and missed reminders (authenticated)

### Authentication
**Method:** JWT (JSON Web Tokens)
**Token Type:** Bearer Token
**Secret Key:** `your-secret-key-change-in-production`
**Token Location:** Authorization header: `Bearer <token>`
**Middleware:** `authenticateToken` middleware verifies JWT on protected routes

### Middleware
- `cors()` - Cross-Origin Resource Sharing
- `express.json()` - Parse JSON request bodies
- `authenticateToken` - JWT verification for protected routes

## Database
**Type:** MongoDB (NoSQL)
**Connection String:** `mongodb://localhost:27017/reminderapp`
**Connection Library:** Mongoose 7.x (implied from backend structure)
**URI Options:**
- `useNewUrlParser: true`
- `useUnifiedTopology: true`

### Database Schemas

**User Schema**
```
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed with bcryptjs),
  theme: String (default: 'light'),
  createdAt: Date (default: Date.now)
}
```

**Reminder Schema**
```
{
  userId: ObjectId (reference to User, required),
  title: String (required),
  description: String (optional),
  dateTime: Date (required),
  category: String (default: 'General'),
  priority: String (enum: ['low', 'medium', 'high'], default: 'medium'),
  status: String (enum: ['pending', 'completed', 'missed'], default: 'pending'),
  completedAt: Date (optional),
  createdAt: Date (default: Date.now)
}
```

## Security
**Password Hashing:** bcryptjs 2.4.3
- Salt rounds: 10
- Algorithm: bcrypt

**Token Generation:** jsonwebtoken (JWT)
- Algorithm: HS256 (HMAC SHA-256)
- Token payload: `{ userId, email }`

## Key Dependencies

### Frontend
- `react-native` - UI framework
- `expo` - Development platform
- `@react-navigation/bottom-tabs` - Tab navigation
- `@react-navigation/native` - Navigation core
- `@react-navigation/stack` - Stack navigation
- `axios` - HTTP client
- `react-native-chart-kit` - Data visualization
- `react-native-calendars` - Calendar picker
- `@react-native-community/datetimepicker` - Date/time picker

### Backend
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `cors` - Cross-origin requests
- `dotenv` - Environment variables (recommended)

## Development Setup

### Frontend
```bash
npm install
npm start
# Runs on Expo Metro Bundler (port 8081)
# Access at: exp://192.168.0.109:8081
```

### Backend
```bash
cd backend
npm install
node server.js
# Runs on port 3000
# MongoDB must be running locally
```

## Project Structure
```
Final-Reminder/
├── frontend/
│   ├── src/
│   │   ├── screens/
│   │   │   ├── HomeScreen.jsx
│   │   │   ├── AddReminderScreen.jsx
│   │   │   ├── AddReminderDetailsScreen.jsx
│   │   │   ├── StatisticScreen.jsx
│   │   │   ├── HistoryScreen.jsx
│   │   │   ├── ProfileScreen.jsx
│   │   │   ├── LoginScreen.jsx
│   │   │   └── SignupScreen.jsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── services/
│   │   │   ├── apiService.js
│   │   │   └── locationService.js
│   │   ├── themes/
│   │   │   └── colors.js
│   │   ├── utils/
│   │   │   ├── dateUtils.js
│   │   │   └── validationUtils.js
│   │   └── components/
│   ├── App.jsx
│   ├── index.js
│   └── package.json
├── backend/
│   ├── server.js
│   └── package.json
└── TECH_STACK.md
```

## API Response Format
```json
{
  "message": "Success message",
  "token": "JWT token (if applicable)",
  "user": {
    "id": "user_id",
    "name": "User Name",
    "email": "user@email.com",
    "theme": "light"
  },
  "reminder": {
    "_id": "reminder_id",
    "title": "Reminder title",
    "status": "pending"
  }
}
```

## Error Handling
**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (missing token)
- `403` - Forbidden (invalid token)
- `404` - Not Found
- `500` - Server Error

**Error Response Format:**
```json
{
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Theme Colors
**Light Theme:**
- Background: `#F8F9FA`
- Primary: `#5B21B6` (Purple)
- Success: `#10B981`
- Danger: `#EF4444`
- Text: `#1A1A1A`
- Secondary Text: `#6B7280`

**Dark Theme:**
- Background: `#0F172A`
- Primary: `#8B5CF6` (Light Purple)
- Success: `#51CF66`
- Danger: `#FF6B6B`
- Text: `#F1F5F9`
- Secondary Text: `#CBD5E1`

## Environment Requirements
- **Node.js:** 14.x or higher
- **npm:** 6.x or higher
- **MongoDB:** 4.4 or higher (running locally on port 27017)
- **Expo CLI:** 48.x or higher
- **React Native:** 0.71+

## Performance Considerations
- JWT tokens stored in AsyncStorage for persistence
- Interceptors for automatic token refresh (if needed)
- Pagination support on history endpoint (limit: 100)
- Aggregation pipelines for statistics calculations
- Error logging on frontend and backend

## Future Enhancements
- Environment variable configuration
- Rate limiting on API endpoints
- Refresh token implementation
- Push notifications
- Offline support with local storage
- Email reminders
- Reminder recurrence patterns
