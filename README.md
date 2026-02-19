# 🎮 Tetris Game

A classic Tetris game built with React and Canvas API, featuring authentic retro styling with 3D block rendering, smooth animations, and standard Tetris gameplay mechanics.

## ✨ Features

- **Classic Tetris Gameplay**: All 7 standard tetromino shapes (I, O, T, S, Z, J, L)
- **3D Block Rendering**: Blocks feature gradient shading with highlights and shadows for depth
- **Authentic Color Palette**: Yellow, Blue, Green, Red, Magenta, Cyan, and Orange pieces
- **Next Piece Preview**: See what's coming next in the side panel
- **Progressive Difficulty**: Speed increases with level progression
- **Line Clearing**: Complete rows disappear with proper scoring
- **Rotation System**: Wall kicks allow rotation near edges
- **Score Tracking**: Points awarded for drops and line clears
- **Retro UI**: Digital-style fonts and beveled gray borders

## 🎯 Game Controls

- **← →** : Move piece left/right
- **↓** : Soft drop (move down faster, earn points)
- **↑ / SPACE** : Rotate piece
- **ENTER** : Hard drop (instant drop to bottom)
- **P** : Pause/Unpause game

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tetrisgame
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## 🏗️ Architecture

### Frontend (React)
- **Functional components** with hooks
- **Canvas API** for rendering game graphics
- **useRef** for game state (position, velocity) - prevents unnecessary re-renders
- **useState** for UI state (score, level, gameOver) - triggers re-renders only when needed
- **requestAnimationFrame** game loop for smooth 60fps performance

### Backend (Node.js + Express)
- REST API for high scores
- Static file serving
- MVC pattern with middleware
- Health check endpoint

### Performance Optimizations
- Game state stored in refs to avoid re-render on every frame
- Single requestAnimationFrame loop for all rendering
- useCallback hooks prevent function recreation
- Canvas-based rendering for efficient graphics

## 🎨 Design Notes

The game features a retro aesthetic with:
- **3D beveled blocks** with lighting effects
- **Gray ridged borders** around game area and panels
- **Black background** for that classic arcade feel
- **Retro digital font** for score and level display
- **60/40 layout** - game grid on left, stats panel on right

## 🎲 Scoring System

- **Soft Drop**: 1 point per cell
- **Hard Drop**: 2 points per cell
- **Line Clear**: 
  - 1 line: 100 × level
  - 2 lines: 300 × level
  - 3 lines: 500 × level
  - 4 lines (Tetris): 800 × level

## 📊 API Endpoints

- `GET /api/health` - Server health check
- `GET /api/highscores` - Retrieve top 10 high scores
- `POST /api/highscores` - Submit a new high score

## 🔧 Tech Stack

- **Frontend**: React 18, Canvas API, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Architecture**: MVC pattern, REST API

## 🎮 Game Mechanics

The game follows standard Tetris rules:
- 10×20 playing field
- 7 unique tetromino shapes
- Random piece generation
- Rotation with wall kicks
- Line clearing when rows are completed
- Progressive speed increase every 10 lines
- Game over when pieces reach the top

## 🐛 Known Issues & Future Enhancements

- High scores are stored in memory (could be persisted to database)
- No touch controls for mobile (keyboard only)
- Could add ghost piece showing drop location
- Could add hold piece functionality

## 📝 License

MIT

---

Built with 💜 by Venus
