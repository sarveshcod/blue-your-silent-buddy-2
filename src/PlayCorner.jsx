import { useEffect, useRef, useState } from 'react';
import './corners.css';
import AmbientBackground from './AmbientBackground';

// Common worries, written gently. Players pop them and let them float away.
const WORRY_WORDS = [
  "I'm not good enough",
  'What if it goes wrong?',
  'Everyone is judging me',
  "I'll never catch up",
  'I should have done more',
  "I can't handle this",
  'Nobody really understands',
  "I'm so behind",
];

// Block game settings. Short rounds on purpose, so it stays relaxing.
const ROWS = 20;
const COLS = 10;
const SESSION_SECONDS = 180; // 3 minutes
const FALL_SPEED_MS = 650;

const SHAPES = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
};

const PIECE_COLORS = {
  I: '#8ec7e0',
  O: '#f5d68a',
  T: '#b9a4e0',
  S: '#a8d8b0',
  Z: '#f2b8c6',
  J: '#9bb8e8',
  L: '#f5b98a',
};

export default function PlayCorner({ onBack }) {
  const [tab, setTab] = useState('bubbles');

  return (
    <main className="blue-app inner-screen has-ambient">
      <AmbientBackground />
      <header className="topbar">
        <div className="brand">
          <h2>Play Corner</h2>
        </div>

        <button className="back-button" onClick={onBack}>
          ← Calm Corner
        </button>
      </header>

      <section className="feature-content corner-content">
        <p className="corner-intro">
          Playing is allowed to be gentle. Pick whatever feels good today.
        </p>

        <div className="mode-picker corner-tabs">
          <button
            className={tab === 'bubbles' ? 'mode-button active' : 'mode-button'}
            onClick={() => setTab('bubbles')}
          >
            🫧 Pop the worries
          </button>

          <button
            className={tab === 'blocks' ? 'mode-button active' : 'mode-button'}
            onClick={() => setTab('blocks')}
          >
            🧱 Gentle blocks
          </button>
        </div>

        {tab === 'bubbles' ? <PopBubbles /> : <GentleBlocks />}
      </section>
    </main>
  );
}

// =====================================
// POP THE WORRIES
// =====================================

// Soft pastel colours for the worry bubbles
const BUBBLE_COLORS = ['#bfe3f2', '#d6c8f2', '#f8c9d8', '#c6ecd0', '#fbe3a6', '#b8d8f8'];

// Little sparkle pieces that fly out when a bubble pops
const POP_PARTICLES = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2;
  return {
    dx: Math.round(Math.cos(angle) * 85),
    dy: Math.round(Math.sin(angle) * 85),
    color: ['#ffffff', '#fbe3a6', '#f8c9d8', '#bfe3f2'][i % 4],
  };
});

function PopBubbles() {
  const [bubbles, setBubbles] = useState([]);
  const [popped, setPopped] = useState(0);
  const nextId = useRef(0);

  useEffect(() => {
    // Add a new worry bubble now and then (max 6 on screen)
    const spawn = setInterval(() => {
      nextId.current += 1;
      const id = nextId.current;
      const text = WORRY_WORDS[Math.floor(Math.random() * WORRY_WORDS.length)];
      const color = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];

      const bubble = {
        id,
        text,
        color,
        x: 15 + Math.random() * 70,
        y: 105,
        speed: 0.12 + Math.random() * 0.12,
        popping: false,
      };

      setBubbles(previous =>
        previous.length >= 6 ? previous : [...previous, bubble]
      );
    }, 1600);

    // Move bubbles upward, remove them once they float off the top
    const drift = setInterval(() => {
      setBubbles(previous =>
        previous
          .map(item => ({ ...item, y: item.y - item.speed }))
          .filter(item => item.y > -15)
      );
    }, 50);

    return () => {
      clearInterval(spawn);
      clearInterval(drift);
    };
  }, []);

  function popBubble(id) {
    // Mark it as popping first so the pop animation can play
    setBubbles(previous =>
      previous.map(item => (item.id === id ? { ...item, popping: true } : item))
    );
    setPopped(count => count + 1);

    // Remove it once the pop animation has finished
    setTimeout(() => {
      setBubbles(previous => previous.filter(item => item.id !== id));
    }, 380);
  }

  const message =
    popped === 0
      ? 'Pop any thought that feels heavy. 🫧'
      : popped < 5
        ? 'Nice. Those thoughts can float away now. 💙'
        : `You've let go of ${popped} thoughts. Be proud of that. 🌤️`;

  return (
    <div>
      <div className="bubble-field">
        {bubbles.map(item => (
          <button
            key={item.id}
            className={`thought-bubble ${item.popping ? 'is-popping' : ''}`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              background: item.color,
            }}
            onClick={() => popBubble(item.id)}
            disabled={item.popping}
          >
            <span className="thought-text">{item.text}</span>

            {item.popping &&
              POP_PARTICLES.map((particle, index) => (
                <span
                  key={index}
                  className="pop-particle"
                  style={{
                    '--dx': `${particle.dx}px`,
                    '--dy': `${particle.dy}px`,
                    background: particle.color,
                  }}
                />
              ))}
          </button>
        ))}
      </div>

      <p className="bubble-message">{message}</p>
    </div>
  );
}

// =====================================
// GENTLE BLOCKS (a 3-minute, Tetris-style game)
// =====================================

function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function randomPiece() {
  const keys = Object.keys(SHAPES);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const matrix = SHAPES[key];

  return {
    key,
    matrix,
    x: Math.floor((COLS - matrix[0].length) / 2),
    y: 0,
  };
}

function rotateMatrix(matrix) {
  return matrix[0].map((_, column) =>
    matrix.map(row => row[column]).reverse()
  );
}

function collides(board, matrix, x, y) {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[r].length; c++) {
      if (!matrix[r][c]) continue;

      const nx = x + c;
      const ny = y + r;

      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }

  return false;
}

function mergePiece(board, piece) {
  const next = board.map(row => [...row]);

  piece.matrix.forEach((row, r) => {
    row.forEach((filled, c) => {
      const ny = piece.y + r;
      if (filled && ny >= 0) {
        next[ny][piece.x + c] = piece.key;
      }
    });
  });

  return next;
}

function clearFullLines(board) {
  const kept = board.filter(row => row.some(cell => !cell));
  const cleared = ROWS - kept.length;
  const emptyRows = Array.from({ length: cleared }, () => Array(COLS).fill(null));

  return { board: [...emptyRows, ...kept], cleared };
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

function GentleBlocks() {
  const [game, setGame] = useState({
    status: 'ready', // ready | playing | paused | done | over
    board: emptyBoard(),
    piece: null,
    lines: 0,
  });
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);

  function startRound() {
    setSecondsLeft(SESSION_SECONDS);
    setGame({
      status: 'playing',
      board: emptyBoard(),
      piece: randomPiece(),
      lines: 0,
    });
  }

  function togglePause() {
    setGame(current => {
      if (current.status === 'playing') return { ...current, status: 'paused' };
      if (current.status === 'paused') return { ...current, status: 'playing' };
      return current;
    });
  }

  function movePiece(dx, dy, rotateIt = false) {
    setGame(current => {
      if (current.status !== 'playing' || !current.piece) return current;

      const matrix = rotateIt
        ? rotateMatrix(current.piece.matrix)
        : current.piece.matrix;
      const x = current.piece.x + dx;
      const y = current.piece.y + dy;

      if (collides(current.board, matrix, x, y)) return current;

      return { ...current, piece: { ...current.piece, matrix, x, y } };
    });
  }

  // One step down. If the piece can't move down, it locks into place.
  function fallStep() {
    setGame(current => {
      if (current.status !== 'playing' || !current.piece) return current;

      const { piece, board } = current;

      if (!collides(board, piece.matrix, piece.x, piece.y + 1)) {
        return { ...current, piece: { ...piece, y: piece.y + 1 } };
      }

      const merged = mergePiece(board, piece);
      const { board: cleanBoard, cleared } = clearFullLines(merged);
      const nextPiece = randomPiece();

      if (collides(cleanBoard, nextPiece.matrix, nextPiece.x, nextPiece.y)) {
        return {
          ...current,
          board: cleanBoard,
          piece: null,
          lines: current.lines + cleared,
          status: 'over',
        };
      }

      return {
        ...current,
        board: cleanBoard,
        piece: nextPiece,
        lines: current.lines + cleared,
      };
    });
  }

  function hardDrop() {
    setGame(current => {
      if (current.status !== 'playing' || !current.piece) return current;

      let y = current.piece.y;
      while (!collides(current.board, current.piece.matrix, current.piece.x, y + 1)) {
        y++;
      }

      return { ...current, piece: { ...current.piece, y } };
    });

    fallStep();
  }

  // Gravity and the 3-minute clock only run while playing
  useEffect(() => {
    if (game.status !== 'playing') return undefined;

    const fall = setInterval(fallStep, FALL_SPEED_MS);
    const clock = setInterval(
      () => setSecondsLeft(seconds => Math.max(0, seconds - 1)),
      1000
    );

    return () => {
      clearInterval(fall);
      clearInterval(clock);
    };
  }, [game.status]);

  // When time runs out, the round ends gently
  useEffect(() => {
    if (game.status === 'playing' && secondsLeft === 0) {
      setGame(current => ({ ...current, status: 'done', piece: null }));
    }
  }, [secondsLeft, game.status]);

  // Keyboard controls: arrows to move, up to rotate, space to drop
  useEffect(() => {
    function handleKey(event) {
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
      if (!keys.includes(event.key)) return;

      event.preventDefault();

      if (event.key === 'ArrowLeft') movePiece(-1, 0);
      if (event.key === 'ArrowRight') movePiece(1, 0);
      if (event.key === 'ArrowUp') movePiece(0, 0, true);
      if (event.key === 'ArrowDown') fallStep();
      if (event.key === ' ') hardDrop();
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const shownBoard = game.piece ? mergePiece(game.board, game.piece) : game.board;
  const isActive = game.status === 'playing' || game.status === 'paused';

  return (
    <div className="blocks-wrap">
      <div className="blocks-top">
        <span className="blocks-timer">⏱ {formatTime(secondsLeft)}</span>
        <span>Lines: {game.lines}</span>
      </div>

      <div
        className="blocks-board"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
      >
        {shownBoard.flat().map((cell, index) => (
          <div
            key={index}
            className="blocks-cell"
            style={cell ? { background: PIECE_COLORS[cell] } : undefined}
          />
        ))}
      </div>

      {game.status === 'ready' && (
        <>
          <p className="blocks-note">
            A gentle round lasts 3 minutes. You can stop whenever you like, and
            nothing bad happens if the blocks pile up.
          </p>
          <button className="primary-button" onClick={startRound}>
            Start a 3-minute round
          </button>
        </>
      )}

      {isActive && (
        <>
          <div className="blocks-controls">
            <button onClick={() => movePiece(-1, 0)} aria-label="Move left">←</button>
            <button onClick={() => movePiece(0, 0, true)} aria-label="Rotate">⟳</button>
            <button onClick={() => movePiece(1, 0)} aria-label="Move right">→</button>
            <button onClick={fallStep} aria-label="Move down">↓</button>
            <button onClick={hardDrop} aria-label="Drop">⤓</button>
            <button onClick={togglePause} aria-label="Pause">
              {game.status === 'paused' ? '▶' : '❚❚'}
            </button>
          </div>

          <p className="keyboard-hint">
            On a computer, you can also use the arrow keys and the space bar.
          </p>

          {game.status === 'paused' && (
            <p className="blocks-note">Paused. Take all the time you need.</p>
          )}
        </>
      )}

      {game.status === 'done' && (
        <>
          <p className="blocks-note">
            Time's up, and that's a good place to stop. You cleared {game.lines} lines.
            Let's rest for a bit now. 💙
          </p>
        </>
      )}

      {game.status === 'over' && (
        <>
          <p className="blocks-note">
            The blocks reached the top, and that's okay. It's only a game, and
            you can start fresh whenever you feel like it.
          </p>
          <button className="primary-button" onClick={startRound}>
            Start fresh
          </button>
        </>
      )}
    </div>
  );
}