"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const COLS = 10;
const ROWS = 20;
const CELL = 28;
const BOARD_W = COLS * CELL;
const BOARD_H = ROWS * CELL;
const STORAGE_KEY = "afth-tetris-best-v1";
const LINES_PER_LEVEL = 10;
const MAX_START_LEVEL = 12;
const MAX_LOCK_RESETS = 12;

// Classic progressive gravity curve (seconds per row) modeled after classic NES / Marathon Tetris
const LEVEL_GRAVITY_SECONDS = [
  0.72,  // Lv 1  (1.0x)
  0.52,  // Lv 2  (1.4x)
  0.38,  // Lv 3  (1.9x)
  0.27,  // Lv 4  (2.7x)
  0.19,  // Lv 5  (3.8x)
  0.135, // Lv 6  (5.3x)
  0.095, // Lv 7  (7.6x)
  0.068, // Lv 8  (10.6x)
  0.048, // Lv 9  (15.0x)
  0.034, // Lv 10 (21.2x)
  0.024, // Lv 11 (30.0x)
  0.017, // Lv 12 (42.4x — ~60Hz 1G)
  0.012, // Lv 13 (60.0x)
  0.009, // Lv 14 (80.0x)
  0.007, // Lv 15+ (killscreen)
] as const;

function getGravityInterval(level: number): number {
  const idx = Math.max(0, Math.min(level - 1, LEVEL_GRAVITY_SECONDS.length - 1));
  return LEVEL_GRAVITY_SECONDS[idx];
}

function getLockDelay(level: number): number {
  // Comfortably responsive early on, tightening progressively at high speeds
  return Math.max(0.24, 0.46 - Math.max(0, level - 1) * 0.016);
}

function formatSpeedMultiplier(level: number): string {
  const base = LEVEL_GRAVITY_SECONDS[0];
  const current = getGravityInterval(level);
  const ratio = base / current;
  if (ratio >= 10) return `${Math.round(ratio)}x`;
  return `${ratio.toFixed(1)}x`;
}

type PieceType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";
type GameStatus = "idle" | "playing" | "paused" | "gameover";

interface ActivePiece {
  type: PieceType;
  rotation: number;
  x: number;
  y: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const PIECE_TYPES: PieceType[] = ["I", "O", "T", "S", "Z", "J", "L"];

// Curated warm architectural pigment palette (harmonizes with #faf9f7 light & #121110 dark)
const PIECE_COLORS: Record<PieceType, { fill: string; hi: string; lo: string }> = {
  I: { fill: "#3B7A9E", hi: "#6AA4C6", lo: "#265570" },
  O: { fill: "#D49B35", hi: "#E9BF6B", lo: "#A3721B" },
  T: { fill: "#84569E", hi: "#AC7FC4", lo: "#5D3873" },
  S: { fill: "#3A8767", hi: "#65B090", lo: "#245E46" },
  Z: { fill: "#C44D4B", hi: "#E27B79", lo: "#912F2D" },
  J: { fill: "#4E5F9E", hi: "#7B8CC9", lo: "#334173" },
  L: { fill: "#B85D3B", hi: "#DA8463", lo: "#883F23" },
};

// Base 4x4 / 3x3 / 2x2 matrices in spawn orientation (SRS standard)
const SHAPES: Record<PieceType, number[][][]> = {
  I: [
    [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    [
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
    ],
    [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
    ],
    [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ],
  ],
  O: [
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 1],
    ],
  ],
  T: [
    [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  S: [
    [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 0, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  Z: [
    [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
  J: [
    [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 1],
      [0, 1, 0],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [0, 0, 1],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  ],
  L: [
    [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
    ],
    [
      [0, 0, 0],
      [1, 1, 1],
      [1, 0, 0],
    ],
    [
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 0],
    ],
  ],
};

// SRS wall-kick tests for smooth rotations near boundaries and stacks
const WALL_KICKS_JLSTZ: [number, number][] = [
  [0, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [-1, -1],
  [1, -1],
  [0, 1],
];

const WALL_KICKS_I: [number, number][] = [
  [0, 0],
  [-2, 0],
  [2, 0],
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, -2],
];

const IDLE_QUIPS = [
  "Classic speed curve — pieces accelerate every 10 lines.",
  "Built with 7-bag SRS kicks, ghost preview, and Web Audio.",
  "Take a 2-minute break — your high score saves locally.",
];

const CLEAR_LABELS: Record<number, string> = {
  1: "SINGLE",
  2: "DOUBLE",
  3: "TRIPLE",
  4: "TETRIS!",
};

function createEmptyBoard(): (PieceType | null)[][] {
  return Array.from({ length: ROWS }, () => Array<PieceType | null>(COLS).fill(null));
}

function createShuffledBag(): PieceType[] {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function getMatrix(type: PieceType, rotation: number): number[][] {
  return SHAPES[type][((rotation % 4) + 4) % 4];
}

function spawnPiece(type: PieceType): ActivePiece {
  const mat = getMatrix(type, 0);
  const x = Math.floor((COLS - mat[0].length) / 2);
  const y = type === "I" ? -1 : 0;
  return { type, rotation: 0, x, y };
}

function collides(
  board: (PieceType | null)[][],
  piece: ActivePiece,
  dx = 0,
  dy = 0,
  nextRot = piece.rotation,
): boolean {
  const mat = getMatrix(piece.type, nextRot);
  for (let r = 0; r < mat.length; r += 1) {
    for (let c = 0; c < mat[r].length; c += 1) {
      if (!mat[r][c]) continue;
      const nx = piece.x + c + dx;
      const ny = piece.y + r + dy;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx] !== null) return true;
    }
  }
  return false;
}

function getGhostY(board: (PieceType | null)[][], piece: ActivePiece): number {
  let y = piece.y;
  while (!collides(board, piece, 0, y - piece.y + 1)) {
    y += 1;
  }
  return y;
}

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 && parsed < 10_000_000 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // ignore storage restriction
  }
}

// Lightweight Web Audio synthesizer for crisp tactile arcade feedback
class ArcadeAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensure(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }

  move() {
    this.tone(240, 0.032, "triangle", 0.045);
  }

  rotate() {
    this.tone(420, 0.045, "sine", 0.055);
  }

  drop() {
    this.tone(135, 0.085, "triangle", 0.09);
  }

  hold() {
    this.tone(330, 0.05, "sine", 0.05);
    this.tone(495, 0.06, "sine", 0.045, 0.045);
  }

  clear(lines: number) {
    const notes =
      lines >= 4
        ? [523.25, 659.25, 783.99, 1046.5]
        : lines === 3
          ? [440, 554.37, 659.25]
          : lines === 2
            ? [392, 523.25]
            : [349.23, 440];
    notes.forEach((n, idx) => this.tone(n, 0.14, "triangle", 0.075, idx * 0.055));
  }

  levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => this.tone(n, 0.13, "triangle", 0.07, idx * 0.05));
  }

  gameOver() {
    this.tone(310, 0.14, "sawtooth", 0.045, 0);
    this.tone(240, 0.18, "sawtooth", 0.04, 0.12);
    this.tone(175, 0.28, "triangle", 0.055, 0.26);
  }
}

function MiniPiecePreview({ type, dimmed = false }: { type: PieceType | null; dimmed?: boolean }) {
  if (!type) {
    return (
      <div className="grid h-12 w-16 place-items-center font-mono text-[0.625rem] text-muted/45">
        —
      </div>
    );
  }

  const mat = getMatrix(type, 0);
  // Trim empty rows/cols so every preview sits centered
  const activeRows: number[] = [];
  const activeCols: number[] = [];
  for (let r = 0; r < mat.length; r += 1) {
    for (let c = 0; c < mat[r].length; c += 1) {
      if (mat[r][c]) {
        if (!activeRows.includes(r)) activeRows.push(r);
        if (!activeCols.includes(c)) activeCols.push(c);
      }
    }
  }
  const minR = Math.min(...activeRows);
  const maxR = Math.max(...activeRows);
  const minC = Math.min(...activeCols);
  const maxC = Math.max(...activeCols);
  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;
  const color = PIECE_COLORS[type];
  const cellSize = 11;

  return (
    <div
      className={`grid h-12 w-16 place-items-center transition-opacity ${dimmed ? "opacity-40" : "opacity-100"}`}
      aria-label={`${type} piece`}
    >
      <svg
        width={cols * cellSize + (cols - 1) * 1.5}
        height={rows * cellSize + (rows - 1) * 1.5}
        viewBox={`0 0 ${cols * (cellSize + 1.5)} ${rows * (cellSize + 1.5)}`}
        aria-hidden="true"
      >
        {activeRows.map((r) =>
          activeCols.map((c) => {
            if (!mat[r][c]) return null;
            const x = (c - minC) * (cellSize + 1.5);
            const y = (r - minR) * (cellSize + 1.5);
            return (
              <g key={`${r}-${c}`}>
                <rect x={x} y={y} width={cellSize} height={cellSize} rx="2.5" fill={color.fill} />
                <rect
                  x={x + 1.4}
                  y={y + 1.4}
                  width={cellSize - 2.8}
                  height={2.2}
                  rx="1"
                  fill={color.hi}
                  opacity="0.7"
                />
              </g>
            );
          }),
        )}
      </svg>
    </div>
  );
}

export default function TetrisLounge() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<ArcadeAudio | null>(null);
  const calloutTimerRef = useRef<number | null>(null);

  const [status, setStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [startLevel, setStartLevel] = useState(1);
  const [combo, setCombo] = useState(0);
  const [holdPiece, setHoldPiece] = useState<PieceType | null>(null);
  const [holdLocked, setHoldLocked] = useState(false);
  const [nextQueue, setNextQueue] = useState<PieceType[]>(["T", "L", "I"]);
  const [soundOn, setSoundOn] = useState(true);
  const [callout, setCallout] = useState<{
    text: string;
    key: number;
    highlight?: boolean;
  } | null>(null);
  const [quipIdx, setQuipIdx] = useState(0);

  // Mutable high-frequency game engine state (zero 60fps React re-renders!)
  const engineRef = useRef<{
    board: (PieceType | null)[][];
    active: ActivePiece | null;
    bag: PieceType[];
    queue: PieceType[];
    hold: PieceType | null;
    holdUsed: boolean;
    status: GameStatus;
    score: number;
    best: number;
    lines: number;
    level: number;
    startLevel: number;
    combo: number;
    dropAcc: number;
    lockAcc: number;
    lockResets: number;
    lowestY: number;
    flashRows: number[];
    flashTimer: number;
    levelFlashTimer: number;
    shakeY: number;
    particles: DustParticle[];
    reducedMotion: boolean;
  }>({
    board: createEmptyBoard(),
    active: null,
    bag: [],
    queue: [],
    hold: null,
    holdUsed: false,
    status: "idle",
    score: 0,
    best: 0,
    lines: 0,
    level: 1,
    startLevel: 1,
    combo: -1,
    dropAcc: 0,
    lockAcc: 0,
    lockResets: 0,
    lowestY: -2,
    flashRows: [],
    flashTimer: 0,
    levelFlashTimer: 0,
    shakeY: 0,
    particles: [],
    reducedMotion: false,
  });

  useEffect(() => {
    audioRef.current = new ArcadeAudio();
    const saved = readBestScore();
    engineRef.current.best = saved;
    setBestScore(saved);
    if (typeof window.matchMedia === "function") {
      engineRef.current.reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
    }
    return () => {
      if (calloutTimerRef.current !== null) {
        window.clearTimeout(calloutTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.enabled = soundOn;
    }
  }, [soundOn]);

  const showCallout = useCallback((text: string, highlight = false) => {
    if (calloutTimerRef.current !== null) {
      window.clearTimeout(calloutTimerRef.current);
    }
    setCallout({ text, key: Date.now() + Math.random(), highlight });
    calloutTimerRef.current = window.setTimeout(() => {
      setCallout(null);
      calloutTimerRef.current = null;
    }, highlight ? 2100 : 1500);
  }, []);

  const adjustStartLevel = useCallback((delta: number) => {
    setStartLevel((prev) => {
      const next = Math.max(1, Math.min(MAX_START_LEVEL, prev + delta));
      engineRef.current.startLevel = next;
      if (engineRef.current.status === "idle") {
        engineRef.current.level = next;
        setLevel(next);
      }
      return next;
    });
  }, []);

  const pullNextFromQueue = useCallback((): PieceType => {
    const eng = engineRef.current;
    while (eng.queue.length < 5) {
      if (eng.bag.length === 0) {
        eng.bag = createShuffledBag();
      }
      eng.queue.push(eng.bag.pop()!);
    }
    const next = eng.queue.shift()!;
    setNextQueue(eng.queue.slice(0, 3));
    return next;
  }, []);

  const addLandingDust = useCallback((piece: ActivePiece) => {
    const eng = engineRef.current;
    if (eng.reducedMotion) return;
    const mat = getMatrix(piece.type, piece.rotation);
    const col = PIECE_COLORS[piece.type].hi;
    for (let r = 0; r < mat.length; r += 1) {
      for (let c = 0; c < mat[r].length; c += 1) {
        if (!mat[r][c]) continue;
        const px = (piece.x + c + 0.5) * CELL;
        const py = (piece.y + r + 1) * CELL;
        for (let k = 0; k < 2; k += 1) {
          eng.particles.push({
            x: px + (Math.random() - 0.5) * 12,
            y: py,
            vx: (Math.random() - 0.5) * 58,
            vy: -18 - Math.random() * 44,
            life: 1,
            color: col,
          });
        }
      }
    }
  }, []);

  const syncScoreState = useCallback(() => {
    const eng = engineRef.current;
    setScore(eng.score);
    setLines(eng.lines);
    setLevel(eng.level);
    setCombo(Math.max(0, eng.combo));
    if (eng.score > eng.best) {
      eng.best = eng.score;
      setBestScore(eng.best);
      saveBestScore(eng.best);
    }
  }, []);

  const spawnNextPiece = useCallback(
    (forcedType?: PieceType) => {
      const eng = engineRef.current;
      const type = forcedType ?? pullNextFromQueue();
      const next = spawnPiece(type);
      if (collides(eng.board, next)) {
        eng.active = null;
        eng.status = "gameover";
        setStatus("gameover");
        audioRef.current?.gameOver();
        showCallout("STACK TOPPED OUT");
        return;
      }
      eng.active = next;
      eng.dropAcc = 0;
      eng.lockAcc = 0;
      eng.lockResets = 0;
      eng.lowestY = next.y;
    },
    [pullNextFromQueue, showCallout],
  );

  const lockActivePiece = useCallback(
    (wasHardDrop = false) => {
      const eng = engineRef.current;
      const piece = eng.active;
      if (!piece) return;

      const mat = getMatrix(piece.type, piece.rotation);
      for (let r = 0; r < mat.length; r += 1) {
        for (let c = 0; c < mat[r].length; c += 1) {
          if (!mat[r][c]) continue;
          const by = piece.y + r;
          const bx = piece.x + c;
          if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) {
            eng.board[by][bx] = piece.type;
          }
        }
      }

      if (wasHardDrop) {
        addLandingDust(piece);
        if (!eng.reducedMotion) eng.shakeY = 4;
      }

      // Check completed lines
      const fullRows: number[] = [];
      for (let r = 0; r < ROWS; r += 1) {
        if (eng.board[r].every((cell) => cell !== null)) {
          fullRows.push(r);
        }
      }

      eng.holdUsed = false;
      setHoldLocked(false);

      if (fullRows.length > 0) {
        eng.flashRows = fullRows;
        eng.flashTimer = eng.reducedMotion ? 0.05 : 0.16;
        eng.combo += 1;

        const basePoints = [0, 100, 300, 500, 800][fullRows.length] ?? 800;
        const comboBonus = eng.combo > 0 ? eng.combo * 50 * eng.level : 0;
        eng.score += basePoints * eng.level + comboBonus;
        eng.lines += fullRows.length;

        const nextLevel = eng.startLevel + Math.floor(eng.lines / LINES_PER_LEVEL);
        const leveledUp = nextLevel > eng.level;
        eng.level = nextLevel;

        if (leveledUp) {
          eng.levelFlashTimer = eng.reducedMotion ? 0 : 0.55;
          audioRef.current?.levelUp();
        } else {
          audioRef.current?.clear(fullRows.length);
        }

        const clearWord = CLEAR_LABELS[fullRows.length] ?? "CLEAR!";
        const calloutText = leveledUp
          ? `SPEED UP · LVL ${String(nextLevel).padStart(2, "0")} (${formatSpeedMultiplier(nextLevel)})`
          : eng.combo >= 1
            ? `${clearWord} · ${eng.combo + 1}x COMBO`
            : clearWord;
        showCallout(calloutText, leveledUp);
        syncScoreState();

        // Clear rows after brief visual flash
        eng.active = null;
      } else {
        eng.combo = -1;
        syncScoreState();
        spawnNextPiece();
      }
    },
    [addLandingDust, showCallout, spawnNextPiece, syncScoreState],
  );

  const startNewGame = useCallback(() => {
    const eng = engineRef.current;
    eng.board = createEmptyBoard();
    eng.bag = createShuffledBag();
    eng.queue = [];
    eng.hold = null;
    eng.holdUsed = false;
    eng.score = 0;
    eng.lines = 0;
    eng.level = eng.startLevel;
    eng.combo = -1;
    eng.dropAcc = 0;
    eng.lockAcc = 0;
    eng.lockResets = 0;
    eng.lowestY = -2;
    eng.flashRows = [];
    eng.flashTimer = 0;
    eng.levelFlashTimer = 0;
    eng.particles = [];
    eng.status = "playing";

    setHoldPiece(null);
    setHoldLocked(false);
    setScore(0);
    setLines(0);
    setLevel(eng.startLevel);
    setCombo(0);
    setStatus("playing");
    setQuipIdx((i) => (i + 1) % IDLE_QUIPS.length);
    setCallout(null);
    spawnNextPiece();
    audioRef.current?.hold();
  }, [spawnNextPiece]);

  const togglePause = useCallback(() => {
    const eng = engineRef.current;
    if (eng.status === "playing") {
      eng.status = "paused";
      setStatus("paused");
    } else if (eng.status === "paused") {
      eng.status = "playing";
      setStatus("playing");
    }
  }, []);

  const moveHorizontal = useCallback((dx: number) => {
    const eng = engineRef.current;
    if (eng.status !== "playing" || !eng.active) return;
    if (!collides(eng.board, eng.active, dx, 0)) {
      eng.active.x += dx;
      if (collides(eng.board, eng.active, 0, 1)) {
        if (eng.lockResets < MAX_LOCK_RESETS) {
          eng.lockResets += 1;
          eng.lockAcc = 0;
        }
      } else {
        eng.lockAcc = 0;
      }
      audioRef.current?.move();
    }
  }, []);

  const softDrop = useCallback(() => {
    const eng = engineRef.current;
    if (eng.status !== "playing" || !eng.active) return;
    if (!collides(eng.board, eng.active, 0, 1)) {
      eng.active.y += 1;
      if (eng.active.y > eng.lowestY) {
        eng.lowestY = eng.active.y;
        eng.lockResets = 0;
      }
      eng.score += 1;
      eng.dropAcc = 0;
      syncScoreState();
    } else {
      lockActivePiece(false);
    }
  }, [lockActivePiece, syncScoreState]);

  const hardDrop = useCallback(() => {
    const eng = engineRef.current;
    if (eng.status !== "playing" || !eng.active) return;
    const targetY = getGhostY(eng.board, eng.active);
    const dist = Math.max(0, targetY - eng.active.y);
    eng.active.y = targetY;
    eng.score += dist * 2;
    audioRef.current?.drop();
    syncScoreState();
    lockActivePiece(true);
  }, [lockActivePiece, syncScoreState]);

  const rotateActive = useCallback((dir: 1 | -1) => {
    const eng = engineRef.current;
    if (eng.status !== "playing" || !eng.active) return;
    if (eng.active.type === "O") return;
    const nextRot = (((eng.active.rotation + dir) % 4) + 4) % 4;
    const kicks = eng.active.type === "I" ? WALL_KICKS_I : WALL_KICKS_JLSTZ;
    for (const [kx, ky] of kicks) {
      if (!collides(eng.board, eng.active, kx, ky, nextRot)) {
        eng.active.x += kx;
        eng.active.y += ky;
        eng.active.rotation = nextRot;
        if (eng.active.y > eng.lowestY) {
          eng.lowestY = eng.active.y;
          eng.lockResets = 0;
        }
        if (collides(eng.board, eng.active, 0, 1)) {
          if (eng.lockResets < MAX_LOCK_RESETS) {
            eng.lockResets += 1;
            eng.lockAcc = 0;
          }
        } else {
          eng.lockAcc = 0;
        }
        audioRef.current?.rotate();
        return;
      }
    }
  }, []);

  const triggerHold = useCallback(() => {
    const eng = engineRef.current;
    if (eng.status !== "playing" || !eng.active || eng.holdUsed) return;
    const currentType = eng.active.type;
    const prevHold = eng.hold;
    eng.hold = currentType;
    eng.holdUsed = true;
    setHoldPiece(currentType);
    setHoldLocked(true);
    audioRef.current?.hold();
    if (prevHold) {
      spawnNextPiece(prevHold);
    } else {
      spawnNextPiece();
    }
  }, [spawnNextPiece]);

  // Keyboard controls (only captures arrows/space while actively playing so scrolling works normally!)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const eng = engineRef.current;
      if (eng.status !== "playing" && eng.status !== "paused") return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (eng.status !== "playing") return;

      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          e.preventDefault();
          moveHorizontal(-1);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          e.preventDefault();
          moveHorizontal(1);
          break;
        case "ArrowDown":
        case "s":
        case "S":
          e.preventDefault();
          softDrop();
          break;
        case "ArrowUp":
        case "w":
        case "W":
        case "x":
        case "X":
          e.preventDefault();
          rotateActive(1);
          break;
        case "z":
        case "Z":
          e.preventDefault();
          rotateActive(-1);
          break;
        case " ":
          e.preventDefault();
          hardDrop();
          break;
        case "c":
        case "C":
        case "Shift":
          e.preventDefault();
          triggerHold();
          break;
        default:
          break;
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hardDrop, moveHorizontal, rotateActive, softDrop, togglePause, triggerHold]);

  // Main 60fps simulation & Retina canvas renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BOARD_W * dpr;
    canvas.height = BOARD_H * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;
    let lastTs = performance.now();

    const drawBlock = (
      x: number,
      y: number,
      type: PieceType,
      alpha = 1,
      ghost = false,
    ) => {
      const px = x * CELL;
      const py = y * CELL;
      const pad = 1.6;
      const size = CELL - pad * 2;
      const c = PIECE_COLORS[type];

      ctx.save();
      ctx.globalAlpha = alpha;
      if (ghost) {
        ctx.strokeStyle = c.fill;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.roundRect(px + pad + 0.5, py + pad + 0.5, size - 1, size - 1, 5);
        ctx.stroke();
        ctx.fillStyle = c.fill;
        ctx.globalAlpha = 0.12;
        ctx.fill();
        ctx.restore();
        return;
      }

      // Crisp architectural beveled tile
      ctx.fillStyle = c.fill;
      ctx.beginPath();
      ctx.roundRect(px + pad, py + pad, size, size, 5);
      ctx.fill();

      // Top highlight lip
      ctx.fillStyle = c.hi;
      ctx.globalAlpha = alpha * 0.55;
      ctx.beginPath();
      ctx.roundRect(px + pad + 2, py + pad + 1.8, size - 4, 3.6, 2);
      ctx.fill();

      // Subtle bottom tactile shadow lip
      ctx.fillStyle = c.lo;
      ctx.globalAlpha = alpha * 0.65;
      ctx.beginPath();
      ctx.roundRect(px + pad + 2, py + pad + size - 4.4, size - 4, 2.8, 1.5);
      ctx.fill();

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const eng = engineRef.current;

      // Update game physics
      if (eng.status === "playing") {
        if (eng.flashTimer > 0) {
          eng.flashTimer -= dt;
          if (eng.flashTimer <= 0) {
            // Remove cleared rows cleanly
            const rowSet = new Set(eng.flashRows);
            const remaining = eng.board.filter((_, idx) => !rowSet.has(idx));
            while (remaining.length < ROWS) {
              remaining.unshift(Array<PieceType | null>(COLS).fill(null));
            }
            eng.board = remaining;
            eng.flashRows = [];
            spawnNextPiece();
          }
        } else if (eng.active) {
          const gravityInterval = getGravityInterval(eng.level);
          const lockDelay = getLockDelay(eng.level);
          const touching = collides(eng.board, eng.active, 0, 1);

          if (touching) {
            eng.dropAcc = 0;
            eng.lockAcc += dt;
            if (eng.lockAcc >= lockDelay) {
              lockActivePiece(false);
            }
          } else {
            eng.lockAcc = 0;
            eng.dropAcc += dt;
            while (eng.dropAcc >= gravityInterval) {
              eng.dropAcc -= gravityInterval;
              if (!collides(eng.board, eng.active, 0, 1)) {
                eng.active.y += 1;
                if (eng.active.y > eng.lowestY) {
                  eng.lowestY = eng.active.y;
                  eng.lockResets = 0;
                }
              } else {
                eng.dropAcc = 0;
                break;
              }
            }
          }
        }
      }

      if (eng.levelFlashTimer > 0) {
        eng.levelFlashTimer = Math.max(0, eng.levelFlashTimer - dt);
      }

      // Decay drop shake & particles
      if (eng.shakeY > 0.05) {
        eng.shakeY *= Math.pow(0.001, dt);
      } else {
        eng.shakeY = 0;
      }

      for (let i = eng.particles.length - 1; i >= 0; i -= 1) {
        const p = eng.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 150 * dt;
        p.life -= dt * 2.4;
        if (p.life <= 0) eng.particles.splice(i, 1);
      }

      // Read live Light/Dark theme from documentElement
      const isDark = document.documentElement.classList.contains("dark");
      const bgFill = isDark ? "#171614" : "#f4f1ea";
      const gridDot = isDark ? "rgba(239, 234, 227, 0.09)" : "rgba(23, 21, 15, 0.09)";

      ctx.clearRect(0, 0, BOARD_W, BOARD_H);
      ctx.save();
      ctx.translate(0, eng.shakeY);

      // Board canvas background
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);

      // Subtle architectural coordinate dots
      ctx.fillStyle = gridDot;
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          ctx.fillRect(c * CELL + CELL / 2 - 0.8, r * CELL + CELL / 2 - 0.8, 1.6, 1.6);
        }
      }

      // Draw settled blocks
      const flashSet = new Set(eng.flashRows);
      for (let r = 0; r < ROWS; r += 1) {
        const isFlashing = flashSet.has(r);
        for (let c = 0; c < COLS; c += 1) {
          const cell = eng.board[r][c];
          if (!cell) continue;
          if (isFlashing) {
            ctx.fillStyle = isDark ? "#EFEAE3" : "#17150F";
            ctx.beginPath();
            ctx.roundRect(c * CELL + 2, r * CELL + 2, CELL - 4, CELL - 4, 5);
            ctx.fill();
          } else {
            drawBlock(c, r, cell, 1, false);
          }
        }
      }

      // Draw ghost + active piece
      if (eng.active) {
        const ghostY = getGhostY(eng.board, eng.active);
        const mat = getMatrix(eng.active.type, eng.active.rotation);

        if (ghostY !== eng.active.y) {
          for (let r = 0; r < mat.length; r += 1) {
            for (let c = 0; c < mat[r].length; c += 1) {
              if (!mat[r][c]) continue;
              if (ghostY + r >= 0) {
                drawBlock(eng.active.x + c, ghostY + r, eng.active.type, 0.72, true);
              }
            }
          }
        }

        for (let r = 0; r < mat.length; r += 1) {
          for (let c = 0; c < mat[r].length; c += 1) {
            if (!mat[r][c]) continue;
            if (eng.active.y + r >= 0) {
              drawBlock(eng.active.x + c, eng.active.y + r, eng.active.type, 1, false);
            }
          }
        }
      }

      // Draw landing dust particles
      for (const p of eng.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Subtle accent pulse around the playfield on classic level speed-up
      if (eng.levelFlashTimer > 0) {
        const pulse = eng.levelFlashTimer / 0.55;
        ctx.save();
        ctx.strokeStyle = isDark
          ? `rgba(227, 155, 127, ${(pulse * 0.75).toFixed(3)})`
          : `rgba(163, 80, 47, ${(pulse * 0.75).toFixed(3)})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, BOARD_W - 4, BOARD_H - 4);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [lockActivePiece, spawnNextPiece]);

  const displayLevel = status === "idle" ? startLevel : level;
  const linesInLevel = lines % LINES_PER_LEVEL;
  const linesToNext = LINES_PER_LEVEL - linesInLevel;
  const speedLabel = formatSpeedMultiplier(displayLevel);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-bg">
      {/* Top arcade header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          <span className="font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-fg">
            Pocket Tetris
          </span>
          <span className="hidden font-mono text-[0.6875rem] text-muted sm:inline">
            · {IDLE_QUIPS[quipIdx]}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={!soundOn}
            aria-label={soundOn ? "Mute game sound" : "Enable game sound"}
            className="rounded-full border border-line px-3 py-1 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:border-fg/30 hover:text-fg"
          >
            {soundOn ? "SFX On" : "SFX Off"}
          </button>

          {status === "playing" && (
            <button
              type="button"
              onClick={togglePause}
              className="rounded-full border border-line px-3 py-1 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-muted transition-colors hover:border-fg/30 hover:text-fg"
            >
              Pause
            </button>
          )}

          {(status === "playing" || status === "paused") && (
            <button
              type="button"
              onClick={startNewGame}
              className="rounded-full bg-fg px-3.5 py-1 font-mono text-[0.625rem] tracking-[0.12em] uppercase text-bg transition-opacity hover:opacity-85"
            >
              Restart
            </button>
          )}
        </div>
      </div>

      {/* Main interactive stage */}
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[auto_1fr] md:items-start">
        {/* Playfield Canvas */}
        <div className="mx-auto flex flex-col items-center">
          <div className="relative overflow-hidden rounded-xl border border-line shadow-sm">
            <canvas
              ref={canvasRef}
              style={{ width: BOARD_W, height: BOARD_H }}
              className="block touch-none"
              aria-label="Interactive Tetris game board"
            />

            {/* Floating line-clear / combo / speed-up callout */}
            {callout && status === "playing" && (
              <div
                key={callout.key}
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute inset-x-3 top-4 flex justify-center motion-safe:animate-[rise-in_0.25s_cubic-bezier(0.16,1,0.3,1)_both]"
              >
                <span
                  className={`rounded-full border px-3.5 py-1 font-mono text-[0.6875rem] font-semibold tracking-[0.12em] uppercase shadow-sm backdrop-blur-md ${
                    callout.highlight
                      ? "border-accent bg-accent text-bg"
                      : "border-line bg-bg/92 text-accent"
                  }`}
                >
                  {callout.text}
                </span>
              </div>
            )}

            {/* Idle / Paused / Game Over overlay */}
            {status !== "playing" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg/82 p-6 text-center backdrop-blur-[3px]">
                <span className="font-mono text-[0.625rem] tracking-[0.16em] uppercase text-accent">
                  {status === "idle"
                    ? "Breakroom Mini-Game"
                    : status === "paused"
                      ? "Game Paused"
                      : "Game Over"}
                </span>

                <h3 className="mt-2 font-display text-3xl tracking-tight text-fg">
                  {status === "idle"
                    ? "Feeling bored?"
                    : status === "paused"
                      ? "Take a breather"
                      : `${score.toLocaleString()} pts`}
                </h3>

                <p className="mt-2 max-w-[14.5rem] text-xs leading-relaxed text-muted">
                  {status === "idle"
                    ? "Classic escalating speed every 10 lines. Arrows or WASD, Space to hard drop, C to hold."
                    : status === "paused"
                      ? "Press P or Resume whenever you're ready to keep stacking."
                      : score > 0 && score >= bestScore
                        ? `New personal best at Level ${String(level).padStart(2, "0")}! Solid stack discipline.`
                        : `Reached Lv ${String(level).padStart(2, "0")} · ${lines} ${lines === 1 ? "line" : "lines"} · Best ${bestScore.toLocaleString()}`}
                </p>

                {status !== "paused" && (
                  <div className="mt-4 flex items-center gap-2.5">
                    <span className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                      Start Lv
                    </span>
                    <div className="inline-flex items-center rounded-full border border-line bg-bg/90 p-0.5">
                      <button
                        type="button"
                        onClick={() => adjustStartLevel(-1)}
                        disabled={startLevel <= 1}
                        aria-label="Decrease starting level"
                        className="grid h-6 w-6 place-items-center rounded-full font-mono text-xs text-muted transition-colors hover:bg-fg/5 hover:text-fg disabled:opacity-35"
                      >
                        −
                      </button>
                      <span className="min-w-[4.75rem] px-1.5 text-center font-mono text-[0.6875rem] font-medium tabular-nums text-fg">
                        {String(startLevel).padStart(2, "0")}
                        <span className="ml-1.5 text-[0.6rem] text-accent">
                          {formatSpeedMultiplier(startLevel)}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustStartLevel(1)}
                        disabled={startLevel >= MAX_START_LEVEL}
                        aria-label="Increase starting level"
                        className="grid h-6 w-6 place-items-center rounded-full font-mono text-xs text-muted transition-colors hover:bg-fg/5 hover:text-fg disabled:opacity-35"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={status === "paused" ? togglePause : startNewGame}
                  className="mt-5 rounded-full bg-fg px-5 py-2 text-xs font-medium text-bg transition-opacity hover:opacity-85"
                >
                  {status === "idle"
                    ? "Play Tetris"
                    : status === "paused"
                      ? "Resume Game"
                      : "Play Again"}
                </button>
              </div>
            )}
          </div>

          {/* Tactile Touch / Mouse Action Controls (always operable on mobile & desktop!) */}
          <div className="mt-4 w-full max-w-[280px] space-y-2" aria-label="Tetris touch controls">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={triggerHold}
                disabled={status !== "playing" || holdLocked}
                className="h-10 rounded-xl border border-line bg-bg font-mono text-[0.6875rem] uppercase text-muted transition-colors hover:border-fg/30 hover:text-fg active:scale-95 disabled:opacity-40"
              >
                Hold
              </button>
              <button
                type="button"
                onClick={() => rotateActive(1)}
                disabled={status !== "playing"}
                className="h-10 rounded-xl border border-line bg-bg font-mono text-[0.6875rem] uppercase text-fg transition-colors hover:border-fg/30 active:scale-95 disabled:opacity-40"
                aria-label="Rotate clockwise"
              >
                ↻ Rotate
              </button>
              <button
                type="button"
                onClick={hardDrop}
                disabled={status !== "playing"}
                className="h-10 rounded-xl bg-fg font-mono text-[0.6875rem] uppercase text-bg transition-opacity hover:opacity-85 active:scale-95 disabled:opacity-40"
              >
                Drop ⤓
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => moveHorizontal(-1)}
                disabled={status !== "playing"}
                className="h-11 rounded-xl border border-line bg-bg font-mono text-sm text-fg transition-colors hover:border-fg/30 active:scale-95 disabled:opacity-40"
                aria-label="Move left"
              >
                ←
              </button>
              <button
                type="button"
                onClick={softDrop}
                disabled={status !== "playing"}
                className="h-11 rounded-xl border border-line bg-bg font-mono text-sm text-fg transition-colors hover:border-fg/30 active:scale-95 disabled:opacity-40"
                aria-label="Soft drop"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => moveHorizontal(1)}
                disabled={status !== "playing"}
                className="h-11 rounded-xl border border-line bg-bg font-mono text-sm text-fg transition-colors hover:border-fg/30 active:scale-95 disabled:opacity-40"
                aria-label="Move right"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Right Telemetry, Hold, Next Queue & Shortcuts */}
        <div className="flex flex-col gap-5">
          {/* Scoreboard */}
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line px-4 py-3">
              <dt className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                Score
              </dt>
              <dd className="mt-1 font-display text-2xl tracking-tight tabular-nums">
                {score.toLocaleString()}
              </dd>
            </div>
            <div className="rounded-xl border border-line px-4 py-3">
              <dt className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                Best
              </dt>
              <dd className="mt-1 font-display text-2xl tracking-tight text-accent tabular-nums">
                {bestScore.toLocaleString()}
              </dd>
            </div>
            <div className="rounded-xl border border-line px-4 py-3">
              <dt className="flex items-center justify-between gap-2 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                <span>Level</span>
                <span
                  className={`tracking-[0.06em] normal-case tabular-nums ${
                    displayLevel >= 5 ? "text-accent" : "text-muted"
                  }`}
                >
                  {speedLabel}
                </span>
              </dt>
              <dd className="mt-1">
                <div className="font-mono text-lg font-medium tabular-nums">
                  {String(displayLevel).padStart(2, "0")}
                </div>
                <div
                  className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    style={{ width: `${(linesInLevel / LINES_PER_LEVEL) * 100}%` }}
                  />
                </div>
              </dd>
            </div>
            <div className="rounded-xl border border-line px-4 py-3">
              <dt className="flex items-center justify-between gap-2 font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                <span>Lines</span>
                {combo >= 1 ? (
                  <span className="tracking-[0.06em] normal-case text-accent tabular-nums">
                    {combo + 1}x
                  </span>
                ) : null}
              </dt>
              <dd className="mt-1">
                <div className="font-mono text-lg font-medium tabular-nums">
                  {lines}
                </div>
                <p className="mt-1.5 font-mono text-[0.6rem] tracking-[0.06em] text-muted tabular-nums">
                  {linesToNext} to Lv {String(displayLevel + 1).padStart(2, "0")}
                </p>
              </dd>
            </div>
          </dl>

          {/* Hold + Next Queue */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                  Hold
                </span>
                <span className="font-mono text-[0.6rem] text-muted/70">C</span>
              </div>
              <div className="mt-2 flex justify-center">
                <MiniPiecePreview type={holdPiece} dimmed={holdLocked} />
              </div>
            </div>

            <div className="rounded-xl border border-line p-3.5">
              <span className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
                Next Up
              </span>
              <div className="mt-2 flex flex-col items-center gap-1">
                {nextQueue.map((piece, idx) => (
                  <div
                    key={`${piece}-${idx}`}
                    className={idx === 0 ? "opacity-100" : "opacity-65 scale-90"}
                  >
                    <MiniPiecePreview type={piece} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Keyboard Controls Legend */}
          <div className="rounded-xl border border-line px-4 py-3.5">
            <p className="font-mono text-[0.625rem] tracking-[0.14em] uppercase text-muted">
              Keyboard Controls
            </p>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-muted">
              <li className="flex items-center justify-between gap-2">
                <span>Move</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-fg">
                  ← →
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Rotate</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-fg">
                  ↑ / Z
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Soft drop</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-fg">
                  ↓
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Hard drop</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-fg">
                  Space
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Hold</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-fg">
                  C
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Pause</span>
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-fg">
                  P
                </kbd>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
