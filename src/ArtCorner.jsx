import { useEffect, useRef, useState } from 'react';
import './corners.css';
import AmbientBackground from './AmbientBackground';

const DOODLE_COLORS = ['#5b9bd5', '#8ec7a0', '#f2b8c6', '#f5d68a', '#a99be0', '#36536b'];

const DOODLE_ACTIVITIES = [
  { id: 'free', name: 'Free doodle', steps: [] },
  {
    id: 'home',
    name: '🏠 A home',
    steps: [
      "Start with a square. That's the walls of your home.",
      'Add a triangle on top for the roof.',
      'Draw a small door in the middle, and a window to one side if you like.',
      'Add anything that makes it feel like yours: flowers, a path, a light on inside.',
    ],
  },
  {
    id: 'sun',
    name: '☀️ The sun',
    steps: [
      "Draw a circle in the middle. That's the sun.",
      'Add short lines around it, like rays of light.',
      'Give it a colour that feels warm to you.',
      'Add a small cloud, bird or hill if you want more sky.',
    ],
  },
  {
    id: 'safe',
    name: '🌿 My safe space',
    steps: [
      'Think of a place where you feel calm and safe. It can be real, remembered, or imagined.',
      'Follow the dashed circle as a gentle boundary, and draw your place inside it.',
      'Add the things that make it feel safe, like a blanket, a tree, the sea, or a friend.',
      'Notice how it feels to look at it. You can add anything else you like.',
    ],
  },
  {
    id: 'scribble',
    name: '🌀 Scribble to something',
    steps: [
      'Press "Scribble starter" for loose lines, or scribble freely for a moment.',
      'Look for any shape hiding in the lines. A face, an animal, a cloud?',
      'Trace that shape with a colour you like.',
      'Add one or two details until it becomes something you recognise.',
    ],
  },
  {
    id: 'worry',
    name: '💭 Turn a worry into art',
    steps: [
      'Scribble the worry as a messy, tight shape. It can be as messy as it needs to be.',
      'Draw a loose circle around it, so it has an edge and does not spread everywhere.',
      'Pick a calmer colour and add a soft line, a dot, or a light somewhere nearby.',
      'Look at the picture for a moment. What does it look like now?',
    ],
  },
];

const COLS = 120;
const ROWS = 90;
const SAND_SHADES = [
  [232, 200, 140],
  [220, 180, 110],
  [240, 215, 160],
];

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

// Light dashed outlines that help people start. They fade into the background.
function drawGuide(ctx, id) {
  if (id === 'free' || id === 'scribble' || id === 'worry') return;

  ctx.save();
  ctx.strokeStyle = '#c4d9e4';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.setLineDash([10, 10]);
  ctx.beginPath();

  if (id === 'home') {
    ctx.rect(240, 260, 240, 200); // walls
    ctx.moveTo(220, 260);
    ctx.lineTo(360, 140); // roof
    ctx.lineTo(500, 260);
    ctx.rect(340, 360, 50, 100); // door
    ctx.rect(262, 300, 50, 50); // window
  }

  if (id === 'sun') {
    ctx.arc(360, 270, 90, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      ctx.moveTo(360 + Math.cos(angle) * 120, 270 + Math.sin(angle) * 120);
      ctx.lineTo(360 + Math.cos(angle) * 160, 270 + Math.sin(angle) * 160);
    }
  }

  if (id === 'safe') {
    ctx.arc(360, 270, 220, 0, Math.PI * 2);
  }

  ctx.stroke();
  ctx.restore();
}

export default function ArtCorner({ onBack }) {
  const [tab, setTab] = useState('doodle');

  return (
    <main className="blue-app inner-screen has-ambient">
      <AmbientBackground />
      <header className="topbar">
        <div className="brand">
          <h2>Art Corner</h2>
        </div>

        <button className="back-button" onClick={onBack}>
          ← Calm Corner
        </button>
      </header>

      <section className="feature-content corner-content">
        <p className="corner-intro">
          Make something for no reason at all. There's no right or wrong here.
        </p>

        <div className="mode-picker corner-tabs">
          <button
            className={tab === 'doodle' ? 'mode-button active' : 'mode-button'}
            onClick={() => setTab('doodle')}
          >
            ✏️ Doodle
          </button>

          <button
            className={tab === 'sand' ? 'mode-button active' : 'mode-button'}
            onClick={() => setTab('sand')}
          >
            ⏳ Falling sand
          </button>
        </div>

        {tab === 'doodle' ? <Doodle /> : <FallingSand />}
      </section>
    </main>
  );
}

function Doodle() {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const lastPoint = useRef(null);
  const [color, setColor] = useState(DOODLE_COLORS[0]);
  const [size, setSize] = useState(6);
  const [activityId, setActivityId] = useState('free');
  const [stepIndex, setStepIndex] = useState(0);

  const activity = DOODLE_ACTIVITIES.find(item => item.id === activityId);
  const steps = activity.steps;
  const isGuided = steps.length > 0;
  const isLastStep = stepIndex === steps.length - 1;
  const showScribbleStarter = activityId === 'scribble' || activityId === 'worry';

  function resetCanvas(id) {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGuide(ctx, id);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = 720;
    canvas.height = 540;
    resetCanvas('free');
  }, []);

  function chooseActivity(id) {
    setActivityId(id);
    setStepIndex(0);
    resetCanvas(id);
  }

  function getPoint(event) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function handlePointerDown(event) {
    drawing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    lastPoint.current = getPoint(event);
  }

  function handlePointerMove(event) {
    if (!drawing.current) return;

    const ctx = canvasRef.current.getContext('2d');
    const point = getPoint(event);

    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    lastPoint.current = point;
  }

  function stopDrawing() {
    drawing.current = false;
  }

  // Random loose lines to give someone a starting point
  function addScribbleStarter() {
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let line = 0; line < 6; line++) {
      ctx.strokeStyle = DOODLE_COLORS[Math.floor(Math.random() * DOODLE_COLORS.length)];
      ctx.lineWidth = randomBetween(4, 8);
      ctx.beginPath();
      ctx.moveTo(randomBetween(60, 660), randomBetween(60, 480));

      for (let curve = 0; curve < 5; curve++) {
        ctx.quadraticCurveTo(
          randomBetween(40, 680),
          randomBetween(40, 500),
          randomBetween(60, 660),
          randomBetween(60, 480)
        );
      }

      ctx.stroke();
    }
  }

  function saveDoodle() {
    const link = document.createElement('a');
    link.download = 'my-doodle.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  }

  return (
    <div>
      <div className="activity-chips">
        {DOODLE_ACTIVITIES.map(item => (
          <button
            key={item.id}
            className={activityId === item.id ? 'mode-button active' : 'mode-button'}
            onClick={() => chooseActivity(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>

      {isGuided && (
        <div className="guide-card">
          <h3>{activity.name}</h3>
          <p className="guide-step-count">
            Idea {stepIndex + 1} of {steps.length}
          </p>
          <p className="guide-text">{steps[stepIndex]}</p>

          <div className="tool-row">
            <button
              className="small-pill-button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex(index => index - 1)}
            >
              ← Back
            </button>

            <button
              className="small-pill-button"
              disabled={isLastStep}
              onClick={() => setStepIndex(index => index + 1)}
            >
              Next step →
            </button>
          </div>

          {isLastStep && (
            <p className="guide-text">
              Nothing has to be perfect. Keep going, or stop here. Either is fine.
            </p>
          )}
        </div>
      )}

      <div className="tool-row">
        {DOODLE_COLORS.map(item => (
          <button
            key={item}
            className={`color-dot ${color === item ? 'active' : ''}`}
            style={{ background: item }}
            onClick={() => setColor(item)}
            aria-label={`Choose colour ${item}`}
          />
        ))}

        <input
          className="size-slider"
          type="range"
          min="2"
          max="20"
          value={size}
          onChange={event => setSize(Number(event.target.value))}
          aria-label="Brush size"
        />
      </div>

      <canvas
        ref={canvasRef}
        className="corner-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrawing}
        onPointerCancel={stopDrawing}
      />

      <div className="tool-row">
        {showScribbleStarter && (
          <button className="small-pill-button" onClick={addScribbleStarter}>
            Scribble starter
          </button>
        )}

        <button className="small-pill-button" onClick={() => resetCanvas(activityId)}>
          Clear page
        </button>

        <button className="small-pill-button" onClick={saveDoodle}>
          Save my doodle
        </button>
      </div>
    </div>
  );
}

// Barrier cells: sand flows around these. Thin lines leave gaps, so sand keeps moving.
const WALL = 4;
const WALL_COLOR = [159, 195, 211];

function FallingSand() {
  const canvasRef = useRef(null);
  const grid = useRef(new Uint8Array(COLS * ROWS));
  const drawing = useRef(false);
  const lastCell = useRef(null);

  const [mode, setMode] = useState('draw'); // draw | erase
  const [flowing, setFlowing] = useState(true);

  // Refs let the animation and pointer handlers read the latest values
  const modeRef = useRef('draw');
  const flowingRef = useRef(true);

  function chooseMode(next) {
    modeRef.current = next;
    setMode(next);
  }

  function toggleFlow() {
    flowingRef.current = !flowingRef.current;
    setFlowing(flowingRef.current);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = COLS;
    canvas.height = ROWS;

    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(COLS, ROWS);
    const cells = grid.current;
    let frameId;

    // A gentle faucet at the top, in the middle of the box
    function spawnSand() {
      if (!flowingRef.current) return;

      for (let i = 0; i < 3; i++) {
        if (Math.random() < 0.6) {
          const x = Math.floor(COLS * 0.4 + Math.random() * COLS * 0.2);
          if (!cells[x]) {
            cells[x] = 1 + Math.floor(Math.random() * 3);
          }
        }
      }
    }

    function updateSand() {
      for (let y = ROWS - 2; y >= 0; y--) {
        const leftFirst = Math.random() < 0.5;

        for (let x = 0; x < COLS; x++) {
          const xx = leftFirst ? x : COLS - 1 - x;
          const i = y * COLS + xx;
          const value = cells[i];

          // Empty cells and barriers don't move
          if (!value || value === WALL) continue;

          const below = i + COLS;

          if (!cells[below]) {
            cells[below] = value;
            cells[i] = 0;
            continue;
          }

          // Try to slide diagonally around whatever is below
          const dir = Math.random() < 0.5 ? -1 : 1;

          for (const side of [dir, -dir]) {
            const nx = xx + side;
            if (nx < 0 || nx >= COLS) continue;

            const diagonal = below + side;

            if (!cells[diagonal]) {
              cells[diagonal] = value;
              cells[i] = 0;
              break;
            }
          }
        }
      }

      // Sand that reaches the bottom flows off the page
      for (let x = 0; x < COLS; x++) {
        cells[(ROWS - 1) * COLS + x] = 0;
      }
    }

    function drawSand() {
      const data = image.data;

      for (let i = 0; i < cells.length; i++) {
        const p = i * 4;
        const value = cells[i];

        if (value === WALL) {
          data[p] = WALL_COLOR[0];
          data[p + 1] = WALL_COLOR[1];
          data[p + 2] = WALL_COLOR[2];
        } else if (value) {
          const [r, g, b] = SAND_SHADES[value - 1];
          data[p] = r;
          data[p + 1] = g;
          data[p + 2] = b;
        } else {
          data[p] = 244;
          data[p + 1] = 251;
          data[p + 2] = 253;
        }

        data[p + 3] = 255;
      }

      ctx.putImageData(image, 0, 0);
    }

    function loop() {
      spawnSand();
      updateSand();
      drawSand();
      frameId = requestAnimationFrame(loop);
    }

    loop();

    return () => cancelAnimationFrame(frameId);
  }, []);

  function getCell(event) {
    const rect = canvasRef.current.getBoundingClientRect();

    return {
      x: Math.floor(((event.clientX - rect.left) / rect.width) * COLS),
      y: Math.floor(((event.clientY - rect.top) / rect.height) * ROWS),
    };
  }

  // Paints a small round brush, so lines don't leak through tiny gaps
  function stamp(cx, cy, value) {
    const cells = grid.current;
    const radius = 1;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue;

        const x = cx + dx;
        const y = cy + dy;

        if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue;

        cells[y * COLS + x] = value;
      }
    }
  }

  // Fills the gap between two points, so fast strokes stay connected
  function paintLine(from, to, value) {
    const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1);

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      stamp(
        Math.round(from.x + (to.x - from.x) * t),
        Math.round(from.y + (to.y - from.y) * t),
        value
      );
    }
  }

  function paintAt(cell) {
    const value = modeRef.current === 'erase' ? 0 : WALL;
    paintLine(lastCell.current || cell, cell, value);
    lastCell.current = cell;
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="corner-canvas sand-canvas"
        onPointerDown={event => {
          drawing.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          const cell = getCell(event);
          lastCell.current = null;
          paintAt(cell);
        }}
        onPointerMove={event => {
          if (!drawing.current) return;
          paintAt(getCell(event));
        }}
        onPointerUp={() => {
          drawing.current = false;
          lastCell.current = null;
        }}
        onPointerCancel={() => {
          drawing.current = false;
          lastCell.current = null;
        }}
      />

      <div className="tool-row">
        <button
          className={mode === 'draw' ? 'mode-button active' : 'mode-button'}
          onClick={() => chooseMode('draw')}
        >
          🧱 Draw a barrier
        </button>

        <button
          className={mode === 'erase' ? 'mode-button active' : 'mode-button'}
          onClick={() => chooseMode('erase')}
        >
          🧽 Erase
        </button>

        <button className="small-pill-button" onClick={toggleFlow}>
          {flowing ? '⏸ Pause the sand' : '▶ Let it fall'}
        </button>

        <button className="small-pill-button" onClick={() => grid.current.fill(0)}>
          Clear the page
        </button>
      </div>

      <p className="keyboard-hint">
        The sand keeps falling. Draw lines to give it something to flow around, and leave gaps so it can keep moving.
      </p>
    </div>
  );
}