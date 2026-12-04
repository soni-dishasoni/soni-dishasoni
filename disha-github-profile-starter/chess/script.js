import { Chess } from "https://esm.sh/chess.js@1.4.0";

const game = new Chess();
const boardEl = document.querySelector("#board");
const turnLabel = document.querySelector("#turn-label");
const stateLabel = document.querySelector("#game-state");
const moveList = document.querySelector("#move-list");
const modeEl = document.querySelector("#mode");
const whiteClockEl = document.querySelector("#white-clock");
const blackClockEl = document.querySelector("#black-clock");

const pieceGlyph = {
  w: { k:"♔", q:"♕", r:"♖", b:"♗", n:"♘", p:"♙" },
  b: { k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" }
};

let selected = null;
let legalTargets = [];
let flipped = false;
let thinking = false;
let gameOver = false;
let clocks = { w: 600, b: 600 };
let clockHandle = null;
let lastTick = Date.now();

function squareName(row, col) {
  return "abcdefgh"[col] + (8 - row);
}
function displayRows() {
  const rows = Array.from({length:8}, (_,i) => i);
  const cols = Array.from({length:8}, (_,i) => i);
  if (flipped) { rows.reverse(); cols.reverse(); }
  return {rows, cols};
}
function render() {
  boardEl.innerHTML = "";
  const {rows, cols} = displayRows();
  const board = game.board();
  const checkedKing = game.isCheck() ? findKingSquare(game.turn()) : null;

  for (const r of rows) {
    for (const c of cols) {
      const sq = squareName(r,c);
      const piece = board[r][c];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `square ${(r+c)%2===0 ? "light":"dark"}`;
      btn.setAttribute("aria-label", `${sq}${piece ? " " + piece.color + " " + piece.type : ""}`);
      if (selected === sq) btn.classList.add("selected");
      if (legalTargets.includes(sq)) {
        btn.classList.add("legal");
        if (piece) btn.classList.add("capture");
      }
      if (checkedKing === sq) btn.classList.add("check");
      if (piece) {
        btn.textContent = pieceGlyph[piece.color][piece.type];
        btn.title = `${piece.color === "w" ? "White" : "Black"} ${piece.type}`;
      }
      btn.addEventListener("click", () => onSquareClick(sq));
      boardEl.appendChild(btn);
    }
  }
  updateStatus();
  updateMoveList();
  updateClocks();
}
function findKingSquare(color) {
  const board = game.board();
  for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
    const p=board[r][c];
    if (p && p.type==="k" && p.color===color) return squareName(r,c);
  }
  return null;
}
function onSquareClick(sq) {
  if (gameOver || thinking) return;
  if (modeEl.value === "computer" && game.turn() === "b") return;

  const piece = game.get(sq);
  if (selected && legalTargets.includes(sq)) {
    makeMove(selected, sq);
    return;
  }
  if (piece && piece.color === game.turn()) {
    selected = sq;
    legalTargets = game.moves({square:sq, verbose:true}).map(m => m.to);
  } else {
    selected = null;
    legalTargets = [];
  }
  render();
}
function makeMove(from,to) {
  try {
    game.move({from,to,promotion:"q"});
    selected = null;
    legalTargets = [];
    afterMove();
  } catch (err) {
    selected = null;
    legalTargets = [];
    render();
  }
}
function afterMove() {
  render();
  if (game.isGameOver()) {
    gameOver = true;
    stopClock();
    updateStatus();
    return;
  }
  if (modeEl.value === "computer" && game.turn() === "b") {
    thinking = true;
    stateLabel.textContent = "COMPUTER THINKING";
    window.setTimeout(computerMove, 450);
  }
}
function computerMove() {
  if (gameOver) return;
  const moves = game.moves({verbose:true});
  if (!moves.length) { thinking=false; finishIfNeeded(); return; }
  // Lightweight opponent: choose a legal move, preferring captures and checks.
  const captures = moves.filter(m => m.captured);
  const pool = captures.length && Math.random() < 0.55 ? captures : moves;
  const move = pool[Math.floor(Math.random()*pool.length)];
  game.move({from:move.from,to:move.to,promotion:"q"});
  thinking = false;
  afterMove();
}
function finishIfNeeded() {
  if (game.isGameOver()) { gameOver=true; stopClock(); }
  render();
}
function updateStatus() {
  const side = game.turn() === "w" ? "WHITE" : "BLACK";
  turnLabel.textContent = gameOver ? "GAME OVER" : `${side} TO MOVE`;
  if (game.isCheckmate()) stateLabel.textContent = `CHECKMATE — ${game.turn()==="w"?"BLACK":"WHITE"} WINS`;
  else if (game.isDraw()) stateLabel.textContent = "DRAW";
  else if (game.isCheck()) stateLabel.textContent = "CHECK";
  else if (gameOver) stateLabel.textContent = "FINISHED";
  else stateLabel.textContent = "IN PROGRESS";
}
function updateMoveList() {
  const history = game.history();
  moveList.innerHTML = "";
  if (!history.length) {
    const li=document.createElement("li"); li.className="empty"; li.textContent="Moves will appear here."; moveList.appendChild(li); return;
  }
  for (let i=0;i<history.length;i+=2) {
    const li=document.createElement("li");
    li.textContent = `${Math.floor(i/2)+1}. ${history[i]}${history[i+1] ? "  " + history[i+1] : ""}`;
    moveList.appendChild(li);
  }
  moveList.scrollTop = moveList.scrollHeight;
}
function formatTime(seconds) {
  const s=Math.max(0,seconds);
  return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
}
function updateClocks() {
  whiteClockEl.textContent=formatTime(clocks.w);
  blackClockEl.textContent=formatTime(clocks.b);
}
function stopClock() {
  if (clockHandle) window.clearInterval(clockHandle);
  clockHandle=null;
}
function startClock() {
  stopClock();
  lastTick=Date.now();
  clockHandle=window.setInterval(() => {
    if (gameOver || thinking) { lastTick=Date.now(); return; }
    const now=Date.now();
    const elapsed=Math.floor((now-lastTick)/1000);
    if (elapsed<1) return;
    lastTick += elapsed*1000;
    clocks[game.turn()] = Math.max(0,clocks[game.turn()]-elapsed);
    if (clocks[game.turn()]===0) {
      gameOver=true; stopClock();
      stateLabel.textContent = `${game.turn()==="w"?"BLACK":"WHITE"} WINS ON TIME`;
    }
    updateClocks();
  },250);
}
function resetGame() {
  game.reset();
  selected=null; legalTargets=[]; thinking=false; gameOver=false;
  clocks={w:600,b:600};
  render(); startClock();
}
document.querySelector("#new-game").addEventListener("click",resetGame);
document.querySelector("#undo").addEventListener("click",() => {
  if (thinking || gameOver) return;
  game.undo();
  if (modeEl.value==="computer" && game.history().length && game.turn()==="b") game.undo();
  selected=null; legalTargets=[]; render();
});
document.querySelector("#flip").addEventListener("click",() => { flipped=!flipped; render(); });
modeEl.addEventListener("change",resetGame);

render();
startClock();
