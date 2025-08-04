# Gaming Social Network - Project Documentation

## Overview

Ứng dụng mạng xã hội trò chơi hoàn chỉnh với React frontend và Node.js backend. Ứng dụng cho phép người dùng đăng nhập bằng Firebase, chơi game, chia sẻ thành tích, kết bạn và tham gia bảng xếp hạng.

## User Preferences

Preferred communication style: Simple, everyday language (Vietnamese).
User muốn tạo ứng dụng với web và Android, sử dụng Firebase authentication và database.

## System Architecture

### Frontend (React + Vite)
- **Framework**: React 19 với TypeScript
- **Styling**: Tailwind CSS 4 với custom game-themed classes
- **Routing**: React Router DOM for SPA navigation
- **Authentication**: Firebase Auth với Google sign-in
- **State Management**: React Context cho authentication

### Backend
- **Server**: Node.js HTTP server serving static files và API endpoints
- **Database**: PostgreSQL với Drizzle ORM
- **Authentication**: Firebase integration
- **API**: RESTful endpoints for users, posts, games, leaderboards

### Database Schema
- **users**: Firebase user data, levels, experience, coins
- **posts**: Game achievements và social posts
- **likes**: Post interactions
- **comments**: Post comments
- **friends**: Friend relationships
- **game_sessions**: Game play records
- **leaderboards**: High scores by game type

### Games Implemented
1. **Snake Game** (Rắn săn mồi): Classic snake game với keyboard controls
2. **Puzzle Game** (Xếp số): 8-puzzle sliding game
3. **Memory Game** (Trí nhớ): Card matching memory game

### Features
- Firebase Google authentication
- 3 mini-games với scoring system
- Social posts với likes và comments
- Friend system với requests
- Leaderboards cho từng game
- User profiles với stats
- Responsive design

## Configuration

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `VITE_FIREBASE_API_KEY`: Firebase API key
- `VITE_FIREBASE_APP_ID`: Firebase app ID  
- `VITE_FIREBASE_PROJECT_ID`: Firebase project ID

### Scripts
- `npm run dev`: Start Vite development server
- `npm run build`: Build for production
- `npm run server`: Start Node.js backend server
- `npm run db:push`: Push database schema changes

## Recent Changes (August 4, 2025)

### ✅ Completed Features
- Full React frontend với 7 major components
- Firebase authentication integration
- PostgreSQL database với 7 tables
- Simple HTTP server serving built React app
- 3 working mini-games
- Social features (posts, likes, comments, friends)
- Leaderboard system
- User profile management

### 🚀 Current Status
- Web application fully functional
- Database schema created và populated
- Frontend built và served successfully
- Server running on port 5000

### 📱 Next Steps for Android
- Set up React Native or Cordova for mobile app
- Configure GitHub Actions for APK builds
- Test mobile authentication flow