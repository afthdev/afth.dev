"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const COLS = 10;
const ROWS = 20;
const BASE_CELL = 28;
const BASE_W = COLS * BASE_CELL;
const BASE_H = ROWS * BASE_CELL;
const MIN_CELL = 10;
const MAX_CELL = 40;
const STORAGE_KEY = "afth-tetris-best-v1";
const LINES_PER_LEVEL = 10;
const MAX_START_LEVEL = 12;
const MAX_LOCK_RESETS = 12;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type LayoutMode = "portrait" | "two-col" | "three-col";
type Density = "ultra" | "compact" | "standard" | "spacious";

interface StageLayout {
  mode: LayoutMode;
  density: Density;
  cellSize: number;
  boardW: number;
  boardH: number;
  sideColW: number;
  horizontalNext: boolean;
  showKeyboardLegend: boolean;
  showQuip: boolean;
  compactHeader: boolean;
}

const DEFAULT_LAYOUT: StageLayout = {
  mode: "three-col",
  density: "standard",
  cellSize: 26,
  boardW: COLS * 26,
  boardH: ROWS * 26,
  sideColW: 224,
  horizontalNext: false,
  showKeyboardLegend: true,
  showQuip: true,
  compactHeader: false,
};

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function computeStageLayout(
  vpW: number,
  vpH: number,
  headerH: number,
  portraitSlot?: { w: number; h: number } | null,
): StageLayout {
  if (vpW <= 0 || vpH <= 0) return DEFAULT_LAYOUT;

  const isPortrait = vpW < 560 || (vpW < 820 && vpH > vpW * 1.12);
  const mode: LayoutMode = isPortrait
    ? "portrait"
    : vpW < 800 && vpH >= 480
      ? "two-col"
      : "three-col";

  if (mode === "portrait") {
    const density: Density =
      vpH < 560 || vpW < 340
        ? "ultra"
        : vpH < 720 || vpW < 380
          ? "compact"
          : vpH >= 860 && vpW >= 420
            ? "spacious"
            : "standard";

    let availBoardW: number;
    let availBoardH: number;

    if (portraitSlot && portraitSlot.w > 0 && portraitSlot.h > 0) {
      availBoardW = Math.min(portraitSlot.w, vpW) - 4;
      availBoardH = Math.min(portraitSlot.h, Math.max(120, vpH - headerH)) - 4;
    } else {
      const estHudAndPad =
        density === "ultra" ? 164 : density === "compact" ? 182 : 202;
      availBoardW = Math.min(vpW, 544) - 24;
      availBoardH = Math.max(160, vpH - headerH - estHudAndPad);
    }

    const cellSize = clampInt(
      Math.min(availBoardW / COLS, availBoardH / ROWS),
      MIN_CELL,
      MAX_CELL,
    );

    return {
      mode,
      density,
      cellSize,
      boardW: COLS * cellSize,
      boardH: ROWS * cellSize,
      sideColW: 0,
      horizontalNext: true,
      showKeyboardLegend: false,
      showQuip: false,
      compactHeader: vpW < 390,
    };
  }

  if (mode === "two-col") {
    const density: Density =
      vpH < 560 ? "compact" : vpH >= 720 ? "spacious" : "standard";
    const sideColW = vpW < 640 ? 228 : vpW < 720 ? 248 : 268;
    const padX = density === "compact" ? 24 : 32;
    const padY = density === "compact" ? 24 : 32;
    const gap = density === "compact" ? 14 : 20;

    const availBoardW = Math.max(100, vpW - 4 - padX - gap - sideColW);
    const availBoardH = Math.max(200, vpH - 4 - headerH - padY);
    const cellSize = clampInt(
      Math.min(availBoardW / COLS, availBoardH / ROWS),
      MIN_CELL,
      MAX_CELL,
    );
    const boardH = ROWS * cellSize;

    return {
      mode,
      density,
      cellSize,
      boardW: COLS * cellSize,
      boardH,
      sideColW,
      horizontalNext: boardH < 520,
      showKeyboardLegend: boardH >= 500,
      showQuip: vpW >= 690,
      compactHeader: false,
    };
  }

  // three-col: centered board with symmetrical side panels (wide desktop & short landscape)
  const density: Density =
    vpH < 480
      ? "ultra"
      : vpH < 600 || vpW < 900
        ? "compact"
        : vpH >= 780 && vpW >= 1100
          ? "spacious"
          : "standard";

  const sideColW =
    density === "ultra"
      ? vpW < 640
        ? 168
        : vpW < 760
          ? 184
          : 204
      : density === "compact"
        ? vpW < 880
          ? 190
          : 210
        : density === "standard"
          ? 224
          : 244;

  const padX =
    density === "ultra"
      ? 20
      : density === "compact"
        ? 28
        : density === "standard"
          ? 36
          : 44;
  const padY =
    density === "ultra"
      ? 16
      : density === "compact"
        ? 24
        : density === "standard"
          ? 32
          : 40;
  const gap =
    density === "ultra"
      ? 12
      : density === "compact"
        ? 16
        : density === "standard"
          ? 22
          : 28;

  const availBoardW = Math.max(100, vpW - 4 - padX - gap * 2 - sideColW * 2);
  const availBoardH = Math.max(200, vpH - 4 - headerH - padY);
  const cellSize = clampInt(
    Math.min(availBoardW / COLS, availBoardH / ROWS),
    MIN_CELL,
    MAX_CELL,
  );
  const boardH = ROWS * cellSize;

  return {
    mode,
    density,
    cellSize,
    boardW: COLS * cellSize,
    boardH,
    sideColW,
    horizontalNext: boardH < 480,
    showKeyboardLegend: density !== "ultra" && boardH >= 390,
    showQuip: density !== "ultra" && vpW >= 820,
    compactHeader: density === "ultra" && vpW < 640,
  };
}

function isSameLayout(a: StageLayout, b: StageLayout): boolean {
  return (
    a.mode === b.mode &&
    a.density === b.density &&
    a.cellSize === b.cellSize &&
    a.sideColW === b.sideColW &&
    a.horizontalNext === b.horizontalNext &&
    a.showKeyboardLegend === b.showKeyboardLegend &&
    a.showQuip === b.showQuip &&
    a.compactHeader === b.compactHeader
  );
}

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

const PREVIEW_SIZES = {
  xs: { cell: 6.5, box: "h-7 w-10" },
  sm: { cell: 8.5, box: "h-9 w-12" },
  md: { cell: 11, box: "h-12 w-16" },
} as const;

function MiniPiecePreview({
  type,
  dimmed = false,
  size = "md",
}: {
  type: PieceType | null;
  dimmed?: boolean;
  size?: keyof typeof PREVIEW_SIZES;
}) {
  const { cell: cellSize, box } = PREVIEW_SIZES[size];

  if (!type) {
    return (
      <div
        className={`grid ${box} place-items-center font-mono text-[0.625rem] text-muted/45`}
      >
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
  const gap = size === "xs" ? 1 : 1.5;
  const radius = size === "xs" ? 1.6 : 2.5;

  return (
    <div
      className={`grid ${box} place-items-center transition-opacity ${dimmed ? "opacity-40" : "opacity-100"}`}
      aria-label={`${type} piece`}
    >
      <svg
        width={cols * cellSize + (cols - 1) * gap}
        height={rows * cellSize + (rows - 1) * gap}
        viewBox={`0 0 ${cols * (cellSize + gap)} ${rows * (cellSize + gap)}`}
        aria-hidden="true"
      >
        {activeRows.map((r) =>
          activeCols.map((c) => {
            if (!mat[r][c]) return null;
            const x = (c - minC) * (cellSize + gap);
            const y = (r - minR) * (cellSize + gap);
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  rx={radius}
                  fill={color.fill}
                />
                <rect
                  x={x + cellSize * 0.13}
                  y={y + cellSize * 0.13}
                  width={cellSize * 0.74}
                  height={Math.max(1.2, cellSize * 0.2)}
                  rx={1}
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

function RepeatButton({
  onAction,
  disabled,
  className,
  ariaLabel,
  children,
}: {
  onAction: () => void;
  disabled?: boolean;
  className: string;
  ariaLabel: string;
  children: ReactNode;
}) {
  const actionRef = useRef(onAction);
  actionRef.current = onAction;

  const delayTimerRef = useRef<number | null>(null);
  const repeatTimerRef = useRef<number | null>(null);
  const pointerFiredRef = useRef(false);

  const stop = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (repeatTimerRef.current !== null) {
      window.clearInterval(repeatTimerRef.current);
      repeatTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (disabled) stop();
    return stop;
  }, [disabled, stop]);

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      className={className}
      onPointerDown={(e) => {
        if (disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
        pointerFiredRef.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture is unsupported
        }
        actionRef.current();
        stop();
        delayTimerRef.current = window.setTimeout(() => {
          repeatTimerRef.current = window.setInterval(() => {
            actionRef.current();
          }, 58);
        }, 175);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onClick={() => {
        if (pointerFiredRef.current) {
          pointerFiredRef.current = false;
          return;
        }
        if (!disabled) actionRef.current();
      }}
    >
      {children}
    </button>
  );
}

function ControlPad({
  status,
  holdLocked,
  compact = false,
  ultra = false,
  onHold,
  onRotate,
  onHardDrop,
  onLeft,
  onSoftDrop,
  onRight,
}: {
  status: GameStatus;
  holdLocked: boolean;
  compact?: boolean;
  ultra?: boolean;
  onHold: () => void;
  onRotate: () => void;
  onHardDrop: () => void;
  onLeft: () => void;
  onSoftDrop: () => void;
  onRight: () => void;
}) {
  const topHeight = ultra ? "h-9" : compact ? "h-9" : "h-10";
  const bottomHeight = ultra ? "h-10" : compact ? "h-10" : "h-11";
  const textClass = ultra ? "text-[0.625rem]" : "text-[0.6875rem]";
  const gapClass = ultra ? "gap-1.5" : "gap-2";
  const playing = status === "playing";

  return (
    <div
      className={ultra ? "w-full space-y-1.5" : "w-full space-y-2"}
      aria-label="Tetris touch controls"
    >
      <div className={`grid grid-cols-3 ${gapClass}`}>
        <button
          type="button"
          onClick={onHold}
          disabled={!playing || holdLocked}
          className={`${topHeight} cursor-pointer touch-manipulation select-none rounded-xl border border-line font-mono ${textClass} uppercase text-muted transition-colors hover:border-fg/30 hover:text-fg active:scale-[0.97] disabled:cursor-default disabled:opacity-40`}
        >
          Hold
        </button>
        <button
          type="button"
          onClick={onRotate}
          disabled={!playing}
          className={`${topHeight} cursor-pointer touch-manipulation select-none rounded-xl border border-line font-mono ${textClass} uppercase text-fg transition-colors hover:border-fg/30 active:scale-[0.97] disabled:cursor-default disabled:opacity-40`}
          aria-label="Rotate clockwise"
        >
          {ultra ? "↻ Rot" : "↻ Rotate"}
        </button>
        <button
          type="button"
          onClick={onHardDrop}
          disabled={!playing}
          className={`${topHeight} cursor-pointer touch-manipulation select-none rounded-xl bg-fg font-mono ${textClass} uppercase text-bg transition-opacity hover:opacity-85 active:scale-[0.97] disabled:cursor-default disabled:opacity-40`}
        >
          {ultra ? "⤓ Drop" : "Drop ⤓"}
        </button>
      </div>
      <div className={`grid grid-cols-3 ${gapClass}`}>
        <RepeatButton
          onAction={onLeft}
          disabled={!playing}
          className={`${bottomHeight} cursor-pointer touch-manipulation select-none rounded-xl border border-line font-mono text-sm text-fg transition-colors hover:border-fg/30 active:scale-[0.97] disabled:cursor-default disabled:opacity-40`}
          ariaLabel="Move left"
        >
          ←
        </RepeatButton>
        <RepeatButton
          onAction={onSoftDrop}
          disabled={!playing}
          className={`${bottomHeight} cursor-pointer touch-manipulation select-none rounded-xl border border-line font-mono text-sm text-fg transition-colors hover:border-fg/30 active:scale-[0.97] disabled:cursor-default disabled:opacity-40`}
          ariaLabel="Soft drop"
        >
          ↓
        </RepeatButton>
        <RepeatButton
          onAction={onRight}
          disabled={!playing}
          className={`${bottomHeight} cursor-pointer touch-manipulation select-none rounded-xl border border-line font-mono text-sm text-fg transition-colors hover:border-fg/30 active:scale-[0.97] disabled:cursor-default disabled:opacity-40`}
          ariaLabel="Move right"
        >
          →
        </RepeatButton>
      </div>
    </div>
  );
}

const KEYBOARD_SHORTCUTS = [
  { label: "Move", keys: "← →" },
  { label: "Rotate", keys: "↑ / Z" },
  { label: "Soft", keys: "↓" },
  { label: "Drop", keys: "Space" },
  { label: "Hold", keys: "C" },
  { label: "Pause", keys: "P" },
] as const;

function KeyboardLegend({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`rounded-xl border border-line ${compact ? "px-3 py-2.5" : "px-3.5 py-3"}`}
    >
      <p className="font-mono text-[0.6rem] tracking-[0.14em] uppercase text-muted">
        Keyboard
      </p>
      <ul
        className={`mt-2 grid grid-cols-2 ${compact ? "gap-x-2.5 gap-y-1 text-[0.6875rem]" : "gap-x-3 gap-y-1.5 text-xs"} text-muted`}
      >
        {KEYBOARD_SHORTCUTS.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-1.5">
            <span className="truncate">{item.label}</span>
            <kbd className="shrink-0 rounded border border-line px-1.5 py-0.5 font-mono text-[0.6rem] text-fg">
              {item.keys}
            </kbd>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function TetrisLounge() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const boardSlotRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<ArcadeAudio | null>(null);
  const calloutTimerRef = useRef<number | null>(null);

  const [layout, setLayout] = useState<StageLayout>(DEFAULT_LAYOUT);
  const boardSizeRef = useRef({
    width: DEFAULT_LAYOUT.boardW,
    height: DEFAULT_LAYOUT.boardH,
  });
  const vpSizeRef = useRef({ w: 0, h: 0 });
  const portraitSlotRef = useRef<{ w: number; h: number } | null>(null);

  boardSizeRef.current.width = layout.boardW;
  boardSizeRef.current.height = layout.boardH;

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

  const recalculateLayout = useCallback(() => {
    const vp = vpSizeRef.current;
    if (vp.w <= 0 || vp.h <= 0) return;
    const headerH = headerRef.current?.offsetHeight || (vp.h < 480 ? 36 : 44);
    const next = computeStageLayout(
      vp.w,
      vp.h,
      headerH,
      portraitSlotRef.current,
    );
    setLayout((prev) => (isSameLayout(prev, next) ? prev : next));
  }, []);

  // Measure available browser tab viewport & header height reactively
  useIsomorphicLayoutEffect(() => {
    const vpEl = viewportRef.current;
    if (!vpEl) return;

    const updateFromViewport = () => {
      const rect = vpEl.getBoundingClientRect();
      vpSizeRef.current = {
        w: Math.floor(rect.width),
        h: Math.floor(rect.height),
      };
      recalculateLayout();
    };

    updateFromViewport();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateFromViewport);
      return () => window.removeEventListener("resize", updateFromViewport);
    }

    const observer = new ResizeObserver(() => {
      updateFromViewport();
    });
    observer.observe(vpEl);
    if (headerRef.current) observer.observe(headerRef.current);

    return () => observer.disconnect();
  }, [recalculateLayout]);

  // In portrait mode, measure the exact flex-1 board slot between top HUD and bottom controls
  useIsomorphicLayoutEffect(() => {
    if (layout.mode !== "portrait") {
      portraitSlotRef.current = null;
      return;
    }

    const slotEl = boardSlotRef.current;
    if (!slotEl) return;

    const updateSlot = (width: number, height: number) => {
      const w = Math.floor(width);
      const h = Math.floor(height);
      if (w <= 0 || h <= 0) return;
      portraitSlotRef.current = { w, h };
      recalculateLayout();
    };

    const style = window.getComputedStyle(slotEl);
    const padX =
      Number.parseFloat(style.paddingLeft) +
      Number.parseFloat(style.paddingRight);
    const padY =
      Number.parseFloat(style.paddingTop) +
      Number.parseFloat(style.paddingBottom);
    updateSlot(slotEl.clientWidth - padX, slotEl.clientHeight - padY);

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSlot(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(slotEl);

    return () => observer.disconnect();
  }, [layout.mode, recalculateLayout]);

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
        const px = (piece.x + c + 0.5) * BASE_CELL;
        const py = (piece.y + r + 1) * BASE_CELL;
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

  // Main 60fps simulation & Retina canvas renderer (dynamically adapts to tab size, layout switches & DPR)
  useEffect(() => {
    let activeCanvas: HTMLCanvasElement | null = null;
    let ctx: CanvasRenderingContext2D | null = null;
    let rafId = 0;
    let lastTs = performance.now();

    const drawBlock = (
      c2d: CanvasRenderingContext2D,
      x: number,
      y: number,
      type: PieceType,
      alpha = 1,
      ghost = false,
    ) => {
      const px = x * BASE_CELL;
      const py = y * BASE_CELL;
      const pad = 1.6;
      const size = BASE_CELL - pad * 2;
      const c = PIECE_COLORS[type];

      c2d.save();
      c2d.globalAlpha = alpha;
      if (ghost) {
        c2d.strokeStyle = c.fill;
        c2d.lineWidth = 1.6;
        c2d.setLineDash([4, 3]);
        c2d.beginPath();
        c2d.roundRect(px + pad + 0.5, py + pad + 0.5, size - 1, size - 1, 5);
        c2d.stroke();
        c2d.fillStyle = c.fill;
        c2d.globalAlpha = 0.12;
        c2d.fill();
        c2d.restore();
        return;
      }

      // Crisp architectural beveled tile
      c2d.fillStyle = c.fill;
      c2d.beginPath();
      c2d.roundRect(px + pad, py + pad, size, size, 5);
      c2d.fill();

      // Top highlight lip
      c2d.fillStyle = c.hi;
      c2d.globalAlpha = alpha * 0.55;
      c2d.beginPath();
      c2d.roundRect(px + pad + 2, py + pad + 1.8, size - 4, 3.6, 2);
      c2d.fill();

      // Subtle bottom tactile shadow lip
      c2d.fillStyle = c.lo;
      c2d.globalAlpha = alpha * 0.65;
      c2d.beginPath();
      c2d.roundRect(px + pad + 2, py + pad + size - 4.4, size - 4, 2.8, 1.5);
      c2d.fill();

      c2d.restore();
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

      // Rebind canvas context transparently if layout mode remounts the canvas element
      const canvas = canvasRef.current;
      if (canvas !== activeCanvas) {
        activeCanvas = canvas;
        ctx = canvas ? canvas.getContext("2d") : null;
      }

      if (canvas && ctx) {
        // Sync backing buffer cleanly with responsive CSS dimensions & live DPR
        const { width: cssW, height: cssH } = boardSizeRef.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const targetW = Math.max(1, Math.round(cssW * dpr));
        const targetH = Math.max(1, Math.round(cssH * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        // Read live Light/Dark theme from documentElement
        const isDark = document.documentElement.classList.contains("dark");
        const bgFill = isDark ? "#171614" : "#f4f1ea";
        const gridDot = isDark
          ? "rgba(239, 234, 227, 0.09)"
          : "rgba(23, 21, 15, 0.09)";

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.setTransform(targetW / BASE_W, 0, 0, targetH / BASE_H, 0, 0);
        ctx.save();
        ctx.translate(0, eng.shakeY);

        // Board canvas background
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, BASE_W, BASE_H);

        // Subtle architectural coordinate dots
        ctx.fillStyle = gridDot;
        for (let r = 0; r < ROWS; r += 1) {
          for (let c = 0; c < COLS; c += 1) {
            ctx.fillRect(
              c * BASE_CELL + BASE_CELL / 2 - 0.8,
              r * BASE_CELL + BASE_CELL / 2 - 0.8,
              1.6,
              1.6,
            );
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
              ctx.roundRect(
                c * BASE_CELL + 2,
                r * BASE_CELL + 2,
                BASE_CELL - 4,
                BASE_CELL - 4,
                5,
              );
              ctx.fill();
            } else {
              drawBlock(ctx, c, r, cell, 1, false);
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
                  drawBlock(
                    ctx,
                    eng.active.x + c,
                    ghostY + r,
                    eng.active.type,
                    0.72,
                    true,
                  );
                }
              }
            }
          }

          for (let r = 0; r < mat.length; r += 1) {
            for (let c = 0; c < mat[r].length; c += 1) {
              if (!mat[r][c]) continue;
              if (eng.active.y + r >= 0) {
                drawBlock(
                  ctx,
                  eng.active.x + c,
                  eng.active.y + r,
                  eng.active.type,
                  1,
                  false,
                );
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
          ctx.strokeRect(2, 2, BASE_W - 4, BASE_H - 4);
          ctx.restore();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [lockActivePiece, spawnNextPiece]);

  const displayLevel = status === "idle" ? startLevel : level;
  const linesInLevel = lines % LINES_PER_LEVEL;
  const linesToNext = LINES_PER_LEVEL - linesInLevel;
  const speedLabel = formatSpeedMultiplier(displayLevel);
  const progressPct = `${(linesInLevel / LINES_PER_LEVEL) * 100}%`;

  const isUltra = layout.density === "ultra";
  const isCompact = layout.density === "compact" || isUltra;
  const isSpacious = layout.density === "spacious";
  const isTightOverlay = layout.boardW < 215 || layout.boardH < 430;
  const isTinyOverlay = layout.boardW < 175 || layout.boardH < 340;
  const isMicroOverlay = layout.boardW < 155 || layout.boardH < 290;
  const stackLevelPicker = layout.boardW < 245;

  const boardElement = (
    <div className="relative shrink-0 overflow-hidden rounded-xl border border-line shadow-sm">
      <canvas
        ref={canvasRef}
        style={{ width: layout.boardW, height: layout.boardH }}
        className="block touch-none"
        aria-label="Interactive Tetris game board"
      />

      {/* Floating line-clear / combo / speed-up callout */}
      {callout && status === "playing" && (
        <div
          key={callout.key}
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-x-2 top-3 flex justify-center motion-safe:animate-[rise-in_0.25s_cubic-bezier(0.16,1,0.3,1)_both]"
        >
          <span
            className={`max-w-full rounded-full border text-center font-mono font-semibold tracking-[0.1em] uppercase shadow-sm backdrop-blur-md ${
              isTightOverlay
                ? "px-2.5 py-0.5 text-[0.58rem]"
                : "px-3.5 py-1 text-[0.6875rem]"
            } ${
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
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center overflow-x-hidden overflow-y-auto rounded-[inherit] bg-bg/84 text-center backdrop-blur-[3px] ${
            isMicroOverlay
              ? "px-1.5 py-2"
              : isTinyOverlay
                ? "p-2.5"
                : isTightOverlay
                  ? "p-4"
                  : "p-6"
          }`}
        >
          <span
            className={`font-mono tracking-[0.16em] uppercase text-accent ${
              isMicroOverlay
                ? "text-[0.5rem]"
                : isTinyOverlay
                  ? "text-[0.55rem]"
                  : "text-[0.625rem]"
            }`}
          >
            {status === "idle"
              ? isTinyOverlay
                ? "Breakroom"
                : "Breakroom Mini-Game"
              : status === "paused"
                ? "Paused"
                : "Game Over"}
          </span>

          <h3
            className={`font-display tracking-tight text-fg ${
              isMicroOverlay
                ? "mt-1 text-lg leading-tight"
                : isTinyOverlay
                  ? "mt-1 text-xl leading-tight"
                  : isTightOverlay
                    ? "mt-1.5 text-2xl leading-tight"
                    : "mt-2 text-3xl"
            }`}
          >
            {status === "idle"
              ? "Feeling bored?"
              : status === "paused"
                ? "Take a breather"
                : `${score.toLocaleString()} pts`}
          </h3>

          {!isTinyOverlay && (
            <p
              className={`max-w-[14.5rem] leading-relaxed text-muted ${
                isTightOverlay ? "mt-1.5 text-[0.6875rem]" : "mt-2 text-xs"
              }`}
            >
              {status === "idle"
                ? "Classic escalating speed every 10 lines. Arrows or WASD, Space to drop, C to hold."
                : status === "paused"
                  ? "Press P or Resume whenever you're ready to keep stacking."
                  : score > 0 && score >= bestScore
                    ? `New personal best at Level ${String(level).padStart(2, "0")}! Solid stack discipline.`
                    : `Reached Lv ${String(level).padStart(2, "0")} · ${lines} ${lines === 1 ? "line" : "lines"} · Best ${bestScore.toLocaleString()}`}
            </p>
          )}

          {status !== "paused" && (
            <div
              className={`flex max-w-full items-center ${
                stackLevelPicker
                  ? "flex-col gap-1"
                  : "flex-row gap-2.5"
              } ${
                isMicroOverlay
                  ? "mt-2"
                  : isTinyOverlay
                    ? "mt-2.5"
                    : isTightOverlay
                      ? "mt-3"
                      : "mt-4"
              }`}
            >
              <span className="font-mono text-[0.55rem] tracking-[0.14em] uppercase text-muted">
                Start Lv
              </span>
              <div className="inline-flex max-w-full items-center rounded-full border border-line bg-bg/90 p-0.5">
                <button
                  type="button"
                  onClick={() => adjustStartLevel(-1)}
                  disabled={startLevel <= 1}
                  aria-label="Decrease starting level"
                  className={`grid shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full font-mono text-xs text-muted transition-colors hover:bg-fg/5 hover:text-fg disabled:cursor-default disabled:opacity-35 ${
                    isTinyOverlay ? "h-5 w-5" : "h-6 w-6"
                  }`}
                >
                  −
                </button>
                <span
                  className={`text-center font-mono font-medium tabular-nums text-fg ${
                    isMicroOverlay
                      ? "min-w-[2.9rem] px-0.5 text-[0.58rem]"
                      : isTinyOverlay
                        ? "min-w-[3.5rem] px-1 text-[0.625rem]"
                        : "min-w-[4.5rem] px-1 text-[0.6875rem]"
                  }`}
                >
                  {String(startLevel).padStart(2, "0")}
                  <span
                    className={`text-accent ${
                      isMicroOverlay ? "ml-0.5 text-[0.52rem]" : "ml-1 text-[0.58rem]"
                    }`}
                  >
                    {formatSpeedMultiplier(startLevel)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => adjustStartLevel(1)}
                  disabled={startLevel >= MAX_START_LEVEL}
                  aria-label="Increase starting level"
                  className={`grid shrink-0 cursor-pointer touch-manipulation place-items-center rounded-full font-mono text-xs text-muted transition-colors hover:bg-fg/5 hover:text-fg disabled:cursor-default disabled:opacity-35 ${
                    isTinyOverlay ? "h-5 w-5" : "h-6 w-6"
                  }`}
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={status === "paused" ? togglePause : startNewGame}
            className={`cursor-pointer touch-manipulation rounded-full bg-fg font-medium text-bg transition-opacity hover:opacity-85 ${
              isMicroOverlay
                ? "mt-2.5 px-3 py-1 text-[0.625rem]"
                : isTinyOverlay
                  ? "mt-3 px-4 py-1.5 text-[0.6875rem]"
                  : isTightOverlay
                    ? "mt-3.5 px-4 py-1.5 text-xs"
                    : "mt-5 px-5 py-2 text-xs"
            }`}
          >
            {status === "idle"
              ? "Play Tetris"
              : status === "paused"
                ? "Resume"
                : "Play Again"}
          </button>
        </div>
      )}
    </div>
  );

  const headerStrip = (
    <div
      ref={headerRef}
      className={`flex shrink-0 items-center justify-between gap-2 border-b border-line ${
        isUltra ? "px-3 py-1.5" : isCompact ? "px-4 py-2.5" : "px-5 py-3"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
        <span className="truncate font-mono text-[0.6875rem] tracking-[0.14em] uppercase text-fg">
          {layout.compactHeader ? "Tetris" : "Pocket Tetris"}
        </span>
        {layout.showQuip && (
          <span className="truncate font-mono text-[0.6875rem] text-muted">
            · {IDLE_QUIPS[quipIdx]}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-pressed={!soundOn}
          aria-label={soundOn ? "Mute game sound" : "Enable game sound"}
          className="cursor-pointer touch-manipulation rounded-full border border-line px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.1em] uppercase text-muted transition-colors hover:border-fg/30 hover:text-fg"
        >
          {layout.compactHeader
            ? soundOn
              ? "SFX"
              : "Mute"
            : soundOn
              ? "SFX On"
              : "SFX Off"}
        </button>

        {status === "playing" && (
          <button
            type="button"
            onClick={togglePause}
            className="cursor-pointer touch-manipulation rounded-full border border-line px-2.5 py-1 font-mono text-[0.6rem] tracking-[0.1em] uppercase text-muted transition-colors hover:border-fg/30 hover:text-fg"
          >
            Pause
          </button>
        )}

        {(status === "playing" || status === "paused") && (
          <button
            type="button"
            onClick={startNewGame}
            className="cursor-pointer touch-manipulation rounded-full bg-fg px-3 py-1 font-mono text-[0.6rem] tracking-[0.1em] uppercase text-bg transition-opacity hover:opacity-85"
          >
            Restart
          </button>
        )}
      </div>
    </div>
  );

  const controlsElement = (
    <ControlPad
      status={status}
      holdLocked={holdLocked}
      compact={isCompact}
      ultra={isUltra}
      onHold={triggerHold}
      onRotate={() => rotateActive(1)}
      onHardDrop={hardDrop}
      onLeft={() => moveHorizontal(-1)}
      onSoftDrop={softDrop}
      onRight={() => moveHorizontal(1)}
    />
  );

  // Adaptive card sizing: portrait fills tab height/width cleanly; landscape hugs board + panels
  const cardClass =
    layout.mode === "portrait"
      ? "flex h-full w-full max-w-[34rem] flex-col overflow-hidden rounded-2xl border border-line bg-bg"
      : "flex max-h-full max-w-full flex-col overflow-hidden rounded-2xl border border-line bg-bg";

  return (
    <div
      ref={viewportRef}
      className="flex h-full min-h-0 w-full items-center justify-center"
    >
      <div className={cardClass}>
        {headerStrip}

        {layout.mode === "portrait" ? (
          <>
            {/* Compact Mobile / Portrait HUD strip (Hold | Score, Best, Lv, Lines | Next) */}
            <div
              className={`grid shrink-0 grid-cols-[auto_1fr_auto] items-stretch gap-2 border-b border-line ${
                isUltra ? "px-2.5 py-1.5" : "px-3 py-2"
              }`}
            >
              {/* Tappable Hold slot */}
              <button
                type="button"
                onClick={triggerHold}
                disabled={status !== "playing" || holdLocked}
                aria-label="Hold current piece"
                className="flex cursor-pointer touch-manipulation flex-col items-center justify-center rounded-xl border border-line px-2 py-1 text-left transition-colors hover:border-fg/30 disabled:cursor-default"
              >
                <span className="font-mono text-[0.55rem] tracking-[0.14em] uppercase text-muted">
                  Hold
                </span>
                <div className="mt-0.5">
                  <MiniPiecePreview
                    type={holdPiece}
                    dimmed={holdLocked}
                    size={isUltra ? "xs" : "sm"}
                  />
                </div>
              </button>

              {/* Center telemetry stats */}
              <dl className="grid grid-cols-2 gap-x-2 gap-y-1 rounded-xl border border-line px-2.5 py-1.5">
                <div className="min-w-0">
                  <dt className="font-mono text-[0.525rem] tracking-[0.12em] uppercase text-muted">
                    Score
                  </dt>
                  <dd className="truncate font-display text-base leading-tight tracking-tight tabular-nums sm:text-lg">
                    {score.toLocaleString()}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="font-mono text-[0.525rem] tracking-[0.12em] uppercase text-muted">
                    Best
                  </dt>
                  <dd className="truncate font-display text-base leading-tight tracking-tight text-accent tabular-nums sm:text-lg">
                    {bestScore.toLocaleString()}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="flex items-center justify-between gap-1 font-mono text-[0.525rem] tracking-[0.1em] uppercase text-muted">
                    <span>Lv {String(displayLevel).padStart(2, "0")}</span>
                    <span
                      className={`normal-case tabular-nums ${
                        displayLevel >= 5 ? "text-accent" : "text-muted"
                      }`}
                    >
                      {speedLabel}
                    </span>
                  </dt>
                  <dd className="mt-1">
                    <div
                      className="h-1 w-full overflow-hidden rounded-full bg-line"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                        style={{ width: progressPct }}
                      />
                    </div>
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="flex items-center justify-between gap-1 font-mono text-[0.525rem] tracking-[0.1em] uppercase text-muted">
                    <span>Lines</span>
                    {combo >= 1 ? (
                      <span className="normal-case text-accent tabular-nums">
                        {combo + 1}x
                      </span>
                    ) : null}
                  </dt>
                  <dd className="font-mono text-xs font-medium leading-tight tabular-nums">
                    {lines}
                    <span className="ml-1 text-[0.55rem] font-normal text-muted">
                      ({linesToNext})
                    </span>
                  </dd>
                </div>
              </dl>

              {/* Next piece slot */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-line px-2 py-1">
                <span className="font-mono text-[0.55rem] tracking-[0.14em] uppercase text-muted">
                  Next
                </span>
                <div className="mt-0.5 flex items-center gap-0.5">
                  <MiniPiecePreview
                    type={nextQueue[0] ?? null}
                    size={isUltra ? "xs" : "sm"}
                  />
                  {!isUltra && nextQueue[1] && (
                    <div className="hidden opacity-55 min-[420px]:block">
                      <MiniPiecePreview type={nextQueue[1]} size="xs" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Dynamically measured flexible board slot */}
            <div
              ref={boardSlotRef}
              className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 py-1.5 sm:px-3 sm:py-2"
            >
              {boardElement}
            </div>

            {/* Ergonomic bottom touch pad */}
            <div
              className={`shrink-0 border-t border-line ${
                isUltra ? "px-2.5 py-2" : "px-3 py-2.5"
              }`}
            >
              <div className="mx-auto max-w-[22rem]">{controlsElement}</div>
            </div>
          </>
        ) : layout.mode === "two-col" ? (
          <div
            className={`flex items-start ${
              isCompact ? "gap-3.5 p-3" : "gap-5 p-4"
            }`}
          >
            {boardElement}

            <div
              style={{ width: layout.sideColW }}
              className={`flex shrink-0 flex-col ${isCompact ? "gap-2.5" : "gap-3.5"}`}
            >
              {/* Scoreboard */}
              <dl className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-line px-3 py-2">
                  <dt className="font-mono text-[0.58rem] tracking-[0.14em] uppercase text-muted">
                    Score
                  </dt>
                  <dd className="mt-0.5 truncate font-display text-xl tracking-tight tabular-nums">
                    {score.toLocaleString()}
                  </dd>
                </div>
                <div className="rounded-xl border border-line px-3 py-2">
                  <dt className="font-mono text-[0.58rem] tracking-[0.14em] uppercase text-muted">
                    Best
                  </dt>
                  <dd className="mt-0.5 truncate font-display text-xl tracking-tight text-accent tabular-nums">
                    {bestScore.toLocaleString()}
                  </dd>
                </div>
                <div className="rounded-xl border border-line px-3 py-2">
                  <dt className="flex items-center justify-between gap-1 font-mono text-[0.58rem] tracking-[0.12em] uppercase text-muted">
                    <span>Level</span>
                    <span
                      className={`normal-case tabular-nums ${
                        displayLevel >= 5 ? "text-accent" : "text-muted"
                      }`}
                    >
                      {speedLabel}
                    </span>
                  </dt>
                  <dd className="mt-0.5">
                    <div className="font-mono text-base font-medium tabular-nums">
                      {String(displayLevel).padStart(2, "0")}
                    </div>
                    <div
                      className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-line"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                        style={{ width: progressPct }}
                      />
                    </div>
                  </dd>
                </div>
                <div className="rounded-xl border border-line px-3 py-2">
                  <dt className="flex items-center justify-between gap-1 font-mono text-[0.58rem] tracking-[0.12em] uppercase text-muted">
                    <span>Lines</span>
                    {combo >= 1 ? (
                      <span className="normal-case text-accent tabular-nums">
                        {combo + 1}x
                      </span>
                    ) : null}
                  </dt>
                  <dd className="mt-0.5">
                    <div className="font-mono text-base font-medium tabular-nums">
                      {lines}
                    </div>
                    <p className="mt-0.5 font-mono text-[0.56rem] text-muted tabular-nums">
                      {linesToNext} to Lv {String(displayLevel + 1).padStart(2, "0")}
                    </p>
                  </dd>
                </div>
              </dl>

              {/* Hold + Next */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-line p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.58rem] tracking-[0.14em] uppercase text-muted">
                      Hold
                    </span>
                    <span className="font-mono text-[0.56rem] text-muted/70">C</span>
                  </div>
                  <div className="mt-1.5 flex justify-center">
                    <MiniPiecePreview
                      type={holdPiece}
                      dimmed={holdLocked}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-line p-2.5">
                  <span className="font-mono text-[0.58rem] tracking-[0.14em] uppercase text-muted">
                    Next Up
                  </span>
                  <div
                    className={`mt-1.5 flex items-center justify-center ${
                      layout.horizontalNext ? "flex-row gap-1" : "flex-col gap-0.5"
                    }`}
                  >
                    {(layout.horizontalNext ? nextQueue.slice(0, 2) : nextQueue).map(
                      (piece, idx) => (
                        <div
                          key={`${piece}-${idx}`}
                          className={idx === 0 ? "opacity-100" : "opacity-60"}
                        >
                          <MiniPiecePreview
                            type={piece}
                            size={idx === 0 ? "sm" : "xs"}
                          />
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>

              {controlsElement}

              {layout.showKeyboardLegend ? (
                <KeyboardLegend compact />
              ) : (
                <p className="text-center font-mono text-[0.58rem] tracking-[0.06em] text-muted">
                  ← → Move · ↑ Rotate · Space Drop · C Hold · P Pause
                </p>
              )}
            </div>
          </div>
        ) : (
          /* three-col: Balanced desktop & short landscape (Hold + Stats | Board | Next + Controls) */
          <div
            className="flex items-start"
            style={{
              gap: isUltra ? 12 : isCompact ? 16 : isSpacious ? 28 : 22,
              padding: isUltra
                ? "8px 10px"
                : isCompact
                  ? "12px 14px"
                  : isSpacious
                    ? "20px 22px"
                    : "16px 18px",
            }}
          >
            {/* Left Column: Hold + Telemetry */}
            <div
              style={{ width: layout.sideColW }}
              className={`flex shrink-0 flex-col ${
                isUltra ? "gap-2" : isCompact ? "gap-2.5" : "gap-3.5"
              }`}
            >
              {/* Hold Card */}
              <div
                className={`rounded-xl border border-line ${
                  isUltra
                    ? "flex items-center justify-between px-3 py-1.5"
                    : isCompact
                      ? "p-3"
                      : "p-3.5"
                }`}
              >
                <div
                  className={
                    isUltra
                      ? "flex flex-col"
                      : "flex items-center justify-between"
                  }
                >
                  <span className="font-mono text-[0.6rem] tracking-[0.14em] uppercase text-muted">
                    Hold
                  </span>
                  <span className="font-mono text-[0.58rem] text-muted/70">C</span>
                </div>
                <div className={isUltra ? "" : "mt-1.5 flex justify-center"}>
                  <MiniPiecePreview
                    type={holdPiece}
                    dimmed={holdLocked}
                    size={isUltra ? "sm" : isSpacious ? "md" : "sm"}
                  />
                </div>
              </div>

              {/* Telemetry */}
              {isUltra ? (
                <dl className="grid grid-cols-2 gap-1.5">
                  <div className="min-w-0 rounded-xl border border-line px-2.5 py-1.5">
                    <dt className="font-mono text-[0.54rem] tracking-[0.12em] uppercase text-muted">
                      Score
                    </dt>
                    <dd className="mt-0.5 truncate font-display text-lg leading-tight tracking-tight tabular-nums">
                      {score.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-0 rounded-xl border border-line px-2.5 py-1.5">
                    <dt className="font-mono text-[0.54rem] tracking-[0.12em] uppercase text-muted">
                      Best
                    </dt>
                    <dd className="mt-0.5 truncate font-display text-lg leading-tight tracking-tight text-accent tabular-nums">
                      {bestScore.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-0 rounded-xl border border-line px-2.5 py-1.5">
                    <dt className="flex items-center justify-between gap-1 font-mono text-[0.54rem] tracking-[0.1em] uppercase text-muted">
                      <span>Lv</span>
                      <span
                        className={`normal-case tabular-nums ${
                          displayLevel >= 5 ? "text-accent" : "text-muted"
                        }`}
                      >
                        {speedLabel}
                      </span>
                    </dt>
                    <dd className="mt-0.5">
                      <div className="font-mono text-sm font-medium leading-tight tabular-nums">
                        {String(displayLevel).padStart(2, "0")}
                      </div>
                      <div
                        className="mt-1 h-1 w-full overflow-hidden rounded-full bg-line"
                        aria-hidden="true"
                      >
                        <div
                          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                          style={{ width: progressPct }}
                        />
                      </div>
                    </dd>
                  </div>
                  <div className="min-w-0 rounded-xl border border-line px-2.5 py-1.5">
                    <dt className="flex items-center justify-between gap-1 font-mono text-[0.54rem] tracking-[0.1em] uppercase text-muted">
                      <span>Lines</span>
                      {combo >= 1 ? (
                        <span className="normal-case text-accent tabular-nums">
                          {combo + 1}x
                        </span>
                      ) : null}
                    </dt>
                    <dd className="mt-0.5">
                      <div className="font-mono text-sm font-medium leading-tight tabular-nums">
                        {lines}
                      </div>
                      <p className="font-mono text-[0.525rem] text-muted tabular-nums">
                        {linesToNext} left
                      </p>
                    </dd>
                  </div>
                </dl>
              ) : (
                <dl className={`flex flex-col ${isCompact ? "gap-2" : "gap-3"}`}>
                  <div
                    className={`rounded-xl border border-line ${
                      isSpacious ? "px-4 py-3.5" : "px-3.5 py-2.5"
                    }`}
                  >
                    <dt className="font-mono text-[0.6rem] tracking-[0.14em] uppercase text-muted">
                      Score
                    </dt>
                    <dd
                      className={`mt-0.5 truncate font-display tracking-tight tabular-nums ${
                        isSpacious ? "text-3xl" : "text-2xl"
                      }`}
                    >
                      {score.toLocaleString()}
                    </dd>
                  </div>

                  <div
                    className={`rounded-xl border border-line ${
                      isSpacious ? "px-4 py-3.5" : "px-3.5 py-2.5"
                    }`}
                  >
                    <dt className="font-mono text-[0.6rem] tracking-[0.14em] uppercase text-muted">
                      Best
                    </dt>
                    <dd
                      className={`mt-0.5 truncate font-display tracking-tight text-accent tabular-nums ${
                        isSpacious ? "text-3xl" : "text-2xl"
                      }`}
                    >
                      {bestScore.toLocaleString()}
                    </dd>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-line px-3 py-2.5">
                      <dt className="flex items-center justify-between gap-1 font-mono text-[0.58rem] tracking-[0.12em] uppercase text-muted">
                        <span>Level</span>
                        <span
                          className={`normal-case tabular-nums ${
                            displayLevel >= 5 ? "text-accent" : "text-muted"
                          }`}
                        >
                          {speedLabel}
                        </span>
                      </dt>
                      <dd className="mt-1">
                        <div className="font-mono text-lg font-medium leading-tight tabular-nums">
                          {String(displayLevel).padStart(2, "0")}
                        </div>
                        <div
                          className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-accent transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                            style={{ width: progressPct }}
                          />
                        </div>
                      </dd>
                    </div>

                    <div className="rounded-xl border border-line px-3 py-2.5">
                      <dt className="flex items-center justify-between gap-1 font-mono text-[0.58rem] tracking-[0.12em] uppercase text-muted">
                        <span>Lines</span>
                        {combo >= 1 ? (
                          <span className="normal-case text-accent tabular-nums">
                            {combo + 1}x
                          </span>
                        ) : null}
                      </dt>
                      <dd className="mt-1">
                        <div className="font-mono text-lg font-medium leading-tight tabular-nums">
                          {lines}
                        </div>
                        <p className="mt-1 font-mono text-[0.56rem] text-muted tabular-nums">
                          {linesToNext} to Lv {String(displayLevel + 1).padStart(2, "0")}
                        </p>
                      </dd>
                    </div>
                  </div>
                </dl>
              )}
            </div>

            {/* Center: Responsive Playfield Canvas */}
            {boardElement}

            {/* Right Column: Next Queue, Tactile Controls & Keyboard Legend */}
            <div
              style={{ width: layout.sideColW }}
              className={`flex shrink-0 flex-col ${
                isUltra ? "gap-2" : isCompact ? "gap-2.5" : "gap-3.5"
              }`}
            >
              {/* Next Queue */}
              <div
                className={`rounded-xl border border-line ${
                  isUltra ? "px-2.5 py-2" : isCompact ? "p-3" : "p-3.5"
                }`}
              >
                <span className="font-mono text-[0.6rem] tracking-[0.14em] uppercase text-muted">
                  Next Up
                </span>
                <div
                  className={
                    layout.horizontalNext
                      ? "mt-1.5 flex items-center justify-around gap-1"
                      : "mt-2 flex flex-col items-center gap-1"
                  }
                >
                  {nextQueue.map((piece, idx) => (
                    <div
                      key={`${piece}-${idx}`}
                      className={
                        idx === 0
                          ? "opacity-100"
                          : idx === 1
                            ? "opacity-70"
                            : "opacity-45"
                      }
                    >
                      <MiniPiecePreview
                        type={piece}
                        size={
                          layout.horizontalNext
                            ? idx === 0
                              ? "sm"
                              : "xs"
                            : isSpacious
                              ? idx === 0
                                ? "md"
                                : "sm"
                              : "sm"
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              {controlsElement}

              {layout.showKeyboardLegend && (
                <KeyboardLegend compact={isCompact} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
