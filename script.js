const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const btnRestart = document.getElementById('btn-restart');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnPvP = document.getElementById('btn-pvp');
const btnPvC = document.getElementById('btn-pvc');
const modal = document.getElementById('modal');
const modalMessage = document.getElementById('modal-message');

const scoreXElement = document.getElementById('score-x');
const scoreOElement = document.getElementById('score-o');
const scoreTiesElement = document.getElementById('score-ties');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let isGameActive = true;
let gameMode = 'PvP'; // PvP or PvC

let scores = {
    X: 0,
    O: 0,
    Ties: 0
};

const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Initialize Game
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', cellClicked);
    });
    btnRestart.addEventListener('click', restartGame);
    btnPlayAgain.addEventListener('click', () => {
        modal.classList.add('hidden');
        restartGame();
    });

    btnPvP.addEventListener('click', () => setMode('PvP'));
    btnPvC.addEventListener('click', () => setMode('PvC'));

    updateStatus();
}

function setMode(mode) {
    if (gameMode === mode) return;
    
    gameMode = mode;
    btnPvP.classList.toggle('active', mode === 'PvP');
    btnPvC.classList.toggle('active', mode === 'PvC');
    
    // Reset scores when changing modes
    scores = { X: 0, O: 0, Ties: 0 };
    updateScoreBoard();
    
    restartGame();
}

function cellClicked() {
    const cellIndex = this.getAttribute('data-index');

    if (board[cellIndex] !== '' || !isGameActive) {
        return;
    }

    makeMove(cellIndex, currentPlayer);

    if (isGameActive && gameMode === 'PvC' && currentPlayer === 'O') {
        // Computer's turn
        setTimeout(computerMove, 500); // slight delay for realism
    }
}

function makeMove(index, player) {
    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());

    checkWinner();

    if (isGameActive) {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateStatus();
    }
}

function updateStatus() {
    if (gameMode === 'PvC' && currentPlayer === 'O') {
        statusText.textContent = "Computer's Turn...";
        statusText.style.color = 'var(--o-color)';
    } else {
        statusText.textContent = `Player ${currentPlayer}'s Turn`;
        statusText.style.color = currentPlayer === 'X' ? 'var(--x-color)' : 'var(--o-color)';
    }
}

function checkWinner() {
    let roundWon = false;
    let winningCells = [];

    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningCells = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        isGameActive = false;
        highlightWinningCells(winningCells);
        showGameOverMessage(`Player ${currentPlayer} Wins!`, currentPlayer);
        scores[currentPlayer]++;
        updateScoreBoard();
        return;
    }

    if (!board.includes('')) {
        isGameActive = false;
        showGameOverMessage("It's a Tie!", null);
        scores.Ties++;
        updateScoreBoard();
    }
}

function highlightWinningCells(winningCells) {
    winningCells.forEach(index => {
        cells[index].classList.add('win');
    });
}

function showGameOverMessage(message, winner) {
    modalMessage.textContent = message;
    
    if (winner === 'X') {
        modalMessage.style.color = 'var(--x-color)';
        modalMessage.style.textShadow = 'var(--x-shadow)';
    } else if (winner === 'O') {
        modalMessage.style.color = 'var(--o-color)';
        modalMessage.style.textShadow = 'var(--o-shadow)';
    } else {
        modalMessage.style.color = 'var(--text-color)';
        modalMessage.style.textShadow = 'none';
    }

    setTimeout(() => {
        modal.classList.remove('hidden');
    }, 600); // Wait for animations
}

function updateScoreBoard() {
    scoreXElement.textContent = scores.X;
    scoreOElement.textContent = scores.O;
    scoreTiesElement.textContent = scores.Ties;
}

function restartGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    isGameActive = true;
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'win');
    });
    
    updateStatus();
    
    if (gameMode === 'PvC' && currentPlayer === 'O') {
        setTimeout(computerMove, 500);
    }
}

// Computer AI (Minimax Algorithm)
function computerMove() {
    if (!isGameActive) return;

    let bestScore = -Infinity;
    let move = -1;

    // Use Minimax for optimal move
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            board[i] = 'O'; // Computer is O
            let score = minimax(board, 0, false);
            board[i] = '';
            
            // Randomize slightly among equal best moves for variety early on, 
            // but for a strict minimax we just take the best.
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }

    // Failsafe: if minimax fails for some reason, pick random empty
    if (move === -1) {
        const emptyCells = board.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
        if(emptyCells.length > 0) {
            move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
    }

    if (move !== -1) {
        makeMove(move, 'O');
    }
}

function minimax(newBoard, depth, isMaximizing) {
    let result = checkWinnerForMinimax();
    if (result !== null) {
        if (result === 'O') return 10 - depth;
        if (result === 'X') return depth - 10;
        return 0; // Tie
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < newBoard.length; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = 'O';
                let score = minimax(newBoard, depth + 1, false);
                newBoard[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < newBoard.length; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = 'X';
                let score = minimax(newBoard, depth + 1, true);
                newBoard[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Helper for minimax without side effects
function checkWinnerForMinimax() {
    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    if (!board.includes('')) {
        return 'tie';
    }
    return null;
}

initGame();
