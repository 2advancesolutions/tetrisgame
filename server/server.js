const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Tetris game server running' });
});

// High scores API endpoint (could be extended with database)
let highScores = [];

app.get('/api/highscores', (req, res) => {
  res.json(highScores.slice(0, 10).sort((a, b) => b.score - a.score));
});

app.post('/api/highscores', (req, res) => {
  const { name, score, level } = req.body;
  if (!name || !score) {
    return res.status(400).json({ error: 'Name and score are required' });
  }
  highScores.push({ name, score, level, date: new Date() });
  highScores.sort((a, b) => b.score - a.score);
  highScores = highScores.slice(0, 10);
  res.json({ success: true, highScores });
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Tetris game server running on port ${PORT}`);
});
