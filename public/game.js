const { useState, useEffect, useRef, useCallback } = React;

// Game Constants
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;
const PREVIEW_SIZE = 25;

// Tetromino Shapes
const SHAPES = {
  I: {
    shape: [[1, 1, 1, 1]],
    color: '#00FFFF'
  },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#FFFF00'
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: '#FF00FF'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: '#00FF00'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: '#FF0000'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: '#0000FF'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: '#FFA500'
  }
};

const SHAPE_NAMES = Object.keys(SHAPES);

// Game Component
function TetrisGame() {
  // UI State (causes re-renders)
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [linesCleared, setLinesCleared] = useState(0);

  // Game State (refs - no re-renders)
  const canvasRef = useRef(null);
  const nextCanvasRef = useRef(null);
  const gridRef = useRef(createEmptyGrid());
  const currentPieceRef = useRef(null);
  const nextPieceRef = useRef(null);
  const positionRef = useRef({ x: 0, y: 0 });
  const dropCounterRef = useRef(0);
  const lastTimeRef = useRef(0);
  const animationIdRef = useRef(null);

  // Create empty grid
  function createEmptyGrid() {
    return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  // Get random piece
  function getRandomPiece() {
    const shapeName = SHAPE_NAMES[Math.floor(Math.random() * SHAPE_NAMES.length)];
    return {
      shape: SHAPES[shapeName].shape,
      color: SHAPES[shapeName].color
    };
  }

  // Rotate piece
  function rotate(piece) {
    const rotated = piece[0].map((_, i) =>
      piece.map(row => row[i]).reverse()
    );
    return rotated;
  }

  // Check collision
  function checkCollision(piece, position, grid) {
    for (let y = 0; y < piece.length; y++) {
      for (let x = 0; x < piece[y].length; x++) {
        if (piece[y][x]) {
          const newY = position.y + y;
          const newX = position.x + x;
          
          if (newX < 0 || newX >= COLS || newY >= ROWS) {
            return true;
          }
          
          if (newY >= 0 && grid[newY][newX]) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Merge piece into grid
  function mergePiece(piece, position, color, grid) {
    const newGrid = grid.map(row => [...row]);
    piece.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          const gridY = position.y + y;
          const gridX = position.x + x;
          if (gridY >= 0 && gridY < ROWS && gridX >= 0 && gridX < COLS) {
            newGrid[gridY][gridX] = color;
          }
        }
      });
    });
    return newGrid;
  }

  // Clear completed lines
  function clearLines(grid) {
    let cleared = 0;
    const newGrid = grid.filter(row => {
      if (row.every(cell => cell !== null)) {
        cleared++;
        return false;
      }
      return true;
    });

    while (newGrid.length < ROWS) {
      newGrid.unshift(Array(COLS).fill(null));
    }

    return { grid: newGrid, cleared };
  }

  // Draw a 3D block
  function drawBlock(ctx, x, y, color, size = BLOCK_SIZE) {
    // Main block
    ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);

    // Top highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(x, y, size, size * 0.2);
    ctx.fillRect(x, y, size * 0.2, size);

    // Bottom shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(x, y + size * 0.8, size, size * 0.2);
    ctx.fillRect(x + size * 0.8, y, size * 0.2, size);

    // Border
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, size, size);
  }

  // Draw grid
  function drawGrid(ctx) {
    const grid = gridRef.current;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (grid[y][x]) {
          drawBlock(ctx, x * BLOCK_SIZE, y * BLOCK_SIZE, grid[y][x]);
        } else {
          // Draw grid lines
          ctx.strokeStyle = 'rgba(100, 100, 100, 0.2)';
          ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      }
    }
  }

  // Draw current piece
  function drawPiece(ctx, piece, position, color) {
    if (!piece) return;
    
    piece.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          const drawX = (position.x + x) * BLOCK_SIZE;
          const drawY = (position.y + y) * BLOCK_SIZE;
          if (position.y + y >= 0) {
            drawBlock(ctx, drawX, drawY, color);
          }
        }
      });
    });
  }

  // Draw next piece preview
  function drawNextPiece(ctx, piece, color) {
    if (!piece) return;
    
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Center the piece in preview
    const pieceWidth = piece[0].length;
    const pieceHeight = piece.length;
    const offsetX = (4 - pieceWidth) * PREVIEW_SIZE / 2;
    const offsetY = (4 - pieceHeight) * PREVIEW_SIZE / 2;
    
    piece.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          drawBlock(ctx, offsetX + x * PREVIEW_SIZE, offsetY + y * PREVIEW_SIZE, color, PREVIEW_SIZE);
        }
      });
    });
  }

  // Spawn new piece
  const spawnPiece = useCallback(() => {
    if (!nextPieceRef.current) {
      nextPieceRef.current = getRandomPiece();
    }
    
    currentPieceRef.current = nextPieceRef.current;
    nextPieceRef.current = getRandomPiece();
    
    const piece = currentPieceRef.current;
    positionRef.current = {
      x: Math.floor((COLS - piece.shape[0].length) / 2),
      y: 0
    };

    // Check if game over
    if (checkCollision(piece.shape, positionRef.current, gridRef.current)) {
      setGameOver(true);
      return false;
    }
    return true;
  }, []);

  // Move piece
  const movePiece = useCallback((dx, dy) => {
    if (!currentPieceRef.current || gameOver || isPaused) return false;

    const newPosition = {
      x: positionRef.current.x + dx,
      y: positionRef.current.y + dy
    };

    if (!checkCollision(currentPieceRef.current.shape, newPosition, gridRef.current)) {
      positionRef.current = newPosition;
      return true;
    }
    return false;
  }, [gameOver, isPaused]);

  // Rotate piece
  const rotatePiece = useCallback(() => {
    if (!currentPieceRef.current || gameOver || isPaused) return;

    const rotated = rotate(currentPieceRef.current.shape);
    
    // Try rotation with wall kicks
    const kicks = [
      { x: 0, y: 0 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: -1 }
    ];

    for (let kick of kicks) {
      const testPosition = {
        x: positionRef.current.x + kick.x,
        y: positionRef.current.y + kick.y
      };

      if (!checkCollision(rotated, testPosition, gridRef.current)) {
        currentPieceRef.current.shape = rotated;
        positionRef.current = testPosition;
        return;
      }
    }
  }, [gameOver, isPaused]);

  // Hard drop
  const hardDrop = useCallback(() => {
    if (!currentPieceRef.current || gameOver || isPaused) return;

    while (movePiece(0, 1)) {
      setScore(s => s + 2);
    }
    dropCounterRef.current = 1000; // Force lock
  }, [movePiece, gameOver, isPaused]);

  // Drop piece (called by game loop)
  const dropPiece = useCallback(() => {
    if (!movePiece(0, 1)) {
      // Lock piece
      const merged = mergePiece(
        currentPieceRef.current.shape,
        positionRef.current,
        currentPieceRef.current.color,
        gridRef.current
      );

      const { grid: clearedGrid, cleared } = clearLines(merged);
      gridRef.current = clearedGrid;

      if (cleared > 0) {
        const points = [0, 100, 300, 500, 800][cleared] * level;
        setScore(s => s + points);
        setLinesCleared(l => {
          const newLines = l + cleared;
          setLevel(Math.floor(newLines / 10) + 1);
          return newLines;
        });
      }

      if (!spawnPiece()) {
        return; // Game over
      }
    }
  }, [movePiece, spawnPiece, level]);

  // Game loop
  const gameLoop = useCallback((time = 0) => {
    if (gameOver || isPaused) {
      animationIdRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;
    dropCounterRef.current += deltaTime;

    const dropInterval = Math.max(100, 1000 - (level - 1) * 50);

    if (dropCounterRef.current > dropInterval) {
      dropPiece();
      dropCounterRef.current = 0;
    }

    // Render
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      drawGrid(ctx);
      drawPiece(ctx, currentPieceRef.current?.shape, positionRef.current, currentPieceRef.current?.color);
    }

    // Render next piece
    const nextCanvas = nextCanvasRef.current;
    if (nextCanvas && nextPieceRef.current) {
      const ctx = nextCanvas.getContext('2d');
      drawNextPiece(ctx, nextPieceRef.current.shape, nextPieceRef.current.color);
    }

    animationIdRef.current = requestAnimationFrame(gameLoop);
  }, [dropPiece, gameOver, isPaused, level]);

  // Keyboard controls
  const handleKeyPress = useCallback((e) => {
    if (gameOver) return;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        movePiece(-1, 0);
        break;
      case 'ArrowRight':
        e.preventDefault();
        movePiece(1, 0);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (movePiece(0, 1)) {
          setScore(s => s + 1);
        }
        break;
      case 'ArrowUp':
      case ' ':
        e.preventDefault();
        rotatePiece();
        break;
      case 'Enter':
        e.preventDefault();
        hardDrop();
        break;
      case 'p':
      case 'P':
        e.preventDefault();
        setIsPaused(p => !p);
        break;
    }
  }, [movePiece, rotatePiece, hardDrop, gameOver]);

  // Initialize game
  useEffect(() => {
    spawnPiece();
    animationIdRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [spawnPiece, gameLoop]);

  // Restart game loop when pause/unpause
  useEffect(() => {
    if (!gameOver && !isPaused) {
      lastTimeRef.current = performance.now();
      if (!animationIdRef.current) {
        animationIdRef.current = requestAnimationFrame(gameLoop);
      }
    }
  }, [isPaused, gameOver, gameLoop]);

  // Add keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Restart game
  const restartGame = () => {
    gridRef.current = createEmptyGrid();
    currentPieceRef.current = null;
    nextPieceRef.current = null;
    positionRef.current = { x: 0, y: 0 };
    dropCounterRef.current = 0;
    lastTimeRef.current = 0;
    setScore(0);
    setLevel(1);
    setLinesCleared(0);
    setGameOver(false);
    setIsPaused(false);
    spawnPiece();
  };

  return React.createElement('div', {
    style: {
      display: 'flex',
      gap: '30px',
      padding: '20px',
      alignItems: 'flex-start'
    }
  },
    // Game Canvas Container
    React.createElement('div', {
      style: {
        border: '8px ridge #808080',
        padding: '10px',
        backgroundColor: '#1a1a1a',
        boxShadow: 'inset 0 0 20px rgba(0,0,0,0.5)'
      }
    },
      React.createElement('canvas', {
        ref: canvasRef,
        width: COLS * BLOCK_SIZE,
        height: ROWS * BLOCK_SIZE,
        style: {
          display: 'block',
          backgroundColor: '#000'
        }
      })
    ),

    // Stats Panel
    React.createElement('div', {
      style: {
        width: '250px',
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
      }
    },
      // Next Piece
      React.createElement('div', {
        style: {
          border: '4px ridge #808080',
          padding: '15px',
          backgroundColor: '#1a1a1a',
          textAlign: 'center'
        }
      },
        React.createElement('div', {
          style: {
            fontSize: '20px',
            marginBottom: '15px',
            color: '#fff',
            fontWeight: 'bold',
            letterSpacing: '2px'
          }
        }, 'NEXT'),
        React.createElement('div', {
          style: {
            display: 'flex',
            justifyContent: 'center',
            backgroundColor: '#000',
            padding: '10px'
          }
        },
          React.createElement('canvas', {
            ref: nextCanvasRef,
            width: PREVIEW_SIZE * 4,
            height: PREVIEW_SIZE * 4,
            style: { display: 'block' }
          })
        )
      ),

      // Stats
      React.createElement('div', {
        style: {
          border: '4px ridge #808080',
          padding: '20px',
          backgroundColor: '#1a1a1a',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }
      },
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: '16px',
              color: '#fff',
              marginBottom: '5px',
              letterSpacing: '1px'
            }
          }, 'LEVEL'),
          React.createElement('div', {
            style: {
              fontSize: '36px',
              color: '#fff',
              fontFamily: '"Courier New", monospace',
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(255,255,255,0.5)'
            }
          }, level)
        ),
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: '16px',
              color: '#fff',
              marginBottom: '5px',
              letterSpacing: '1px'
            }
          }, 'SCORE'),
          React.createElement('div', {
            style: {
              fontSize: '36px',
              color: '#fff',
              fontFamily: '"Courier New", monospace',
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(255,255,255,0.5)'
            }
          }, score)
        ),
        React.createElement('div', null,
          React.createElement('div', {
            style: {
              fontSize: '16px',
              color: '#fff',
              marginBottom: '5px',
              letterSpacing: '1px'
            }
          }, 'LINES'),
          React.createElement('div', {
            style: {
              fontSize: '28px',
              color: '#fff',
              fontFamily: '"Courier New", monospace',
              fontWeight: 'bold'
            }
          }, linesCleared)
        )
      ),

      // Controls
      React.createElement('div', {
        style: {
          border: '4px ridge #808080',
          padding: '15px',
          backgroundColor: '#1a1a1a',
          fontSize: '12px',
          lineHeight: '1.8'
        }
      },
        React.createElement('div', {
          style: {
            fontSize: '16px',
            marginBottom: '10px',
            fontWeight: 'bold',
            letterSpacing: '1px'
          }
        }, 'CONTROLS'),
        React.createElement('div', null, '← → : Move'),
        React.createElement('div', null, '↓ : Soft Drop'),
        React.createElement('div', null, '↑ / SPACE : Rotate'),
        React.createElement('div', null, 'ENTER : Hard Drop'),
        React.createElement('div', null, 'P : Pause')
      ),

      // Pause/Game Over overlay
      isPaused && !gameOver && React.createElement('div', {
        style: {
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '48px',
          fontWeight: 'bold',
          color: '#fff',
          textShadow: '0 0 20px rgba(255,255,255,0.8)',
          zIndex: 1000
        }
      }, 'PAUSED'),

      // Game Over
      gameOver && React.createElement('div', {
        style: {
          border: '4px solid #f00',
          padding: '20px',
          backgroundColor: '#1a1a1a',
          textAlign: 'center'
        }
      },
        React.createElement('div', {
          style: {
            fontSize: '32px',
            color: '#f00',
            marginBottom: '20px',
            fontWeight: 'bold'
          }
        }, 'GAME OVER'),
        React.createElement('button', {
          onClick: restartGame,
          style: {
            padding: '15px 30px',
            fontSize: '18px',
            backgroundColor: '#00f',
            color: '#fff',
            border: '3px ridge #808080',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontWeight: 'bold',
            letterSpacing: '2px'
          }
        }, 'RESTART')
      )
    )
  );
}

// Render app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(TetrisGame));
