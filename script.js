const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const modeSelect = document.getElementById("mode");

// Cells are numbered 0 to 8, row by row
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // columns
  [0, 4, 8], [2, 4, 6]               // diagonals
];

const score = { X: 0, O: 0, draw: 0 };

let board;          // 9 values: "X", "O" or ""
let turn;           // whose turn it is: "X" or "O"
let gameOver;
let computerTimer;

function findWinningLine() {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
}

function emptyCells() {
  return board.map((value, i) => i).filter((i) => board[i] === "");
}

function isComputerTurn() {
  return modeSelect.value === "computer" && turn === "O";
}

// Tries every possible move to the end of the game (minimax).
// The computer is O: a high score is good for O, a low score is good for X.
function bestMove(player, depth = 0) {
  if (findWinningLine()) return { score: player === "X" ? 10 - depth : depth - 10 };
  if (emptyCells().length === 0) return { score: 0 };

  let best = null;
  for (const i of emptyCells()) {
    board[i] = player;
    const result = bestMove(player === "O" ? "X" : "O", depth + 1).score;
    board[i] = "";
    if (!best || (player === "O" ? result > best.score : result < best.score)) {
      best = { index: i, score: result };
    }
  }
  return best;
}

function play(i) {
  board[i] = turn;
  const line = findWinningLine();

  if (line) {
    gameOver = true;
    score[turn]++;
    line.forEach((n) => cells[n].classList.add("win"));
  } else if (emptyCells().length === 0) {
    gameOver = true;
    score.draw++;
  } else {
    turn = turn === "X" ? "O" : "X";
    if (isComputerTurn()) {
      computerTimer = setTimeout(() => play(bestMove("O").index), 400);
    }
  }
  render(line);
}

function render(line) {
  cells.forEach((cell, i) => {
    cell.textContent = board[i];
    cell.classList.toggle("x", board[i] === "X");
    cell.classList.toggle("o", board[i] === "O");
    cell.setAttribute("aria-label", `Cell ${i + 1}: ${board[i] || "empty"}`);
  });

  if (line) statusText.textContent = `${turn} wins!`;
  else if (gameOver) statusText.textContent = "It's a draw!";
  else if (isComputerTurn()) statusText.textContent = "Computer is thinking...";
  else statusText.textContent = `${turn}'s turn`;

  document.getElementById("score-x").textContent = score.X;
  document.getElementById("score-o").textContent = score.O;
  document.getElementById("score-draw").textContent = score.draw;
}

function newGame() {
  clearTimeout(computerTimer);
  board = Array(9).fill("");
  turn = "X";
  gameOver = false;
  cells.forEach((cell) => cell.classList.remove("win"));
  render();
}

cells.forEach((cell, i) => {
  cell.addEventListener("click", () => {
    if (!gameOver && board[i] === "" && !isComputerTurn()) play(i);
  });
});

document.getElementById("new-game").addEventListener("click", newGame);

// A different opponent means a fresh score
modeSelect.addEventListener("change", () => {
  score.X = score.O = score.draw = 0;
  newGame();
});

newGame();
