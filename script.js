const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const modePass = document.getElementById('modePass');
const modeAI = document.getElementById('modeAI');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let isAIMode = false;

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

modePass.addEventListener('click', () => setMode(false));
modeAI.addEventListener('click', () => setMode(true));

function setMode(ai) {
    isAIMode = ai;
    modePass.classList.toggle('active', !ai);
    modeAI.classList.toggle('active', ai);
    restartGame();
}

function handleCellClick(e) {
    const cell = e.target;
    const index = parseInt(cell.getAttribute('data-index'));

    if (board[index] !== '' || !gameActive) return;
    if (isAIMode && currentPlayer === 'O') return;

    makeMove(index, currentPlayer);

    if (gameActive && isAIMode && currentPlayer === 'O') {
        setTimeout(makeAIMove, 500);
    }
}

function makeMove(index, player) {
    board[index] = player;
    cells[index].classList.add(player.toLowerCase());
    cells[index].innerText = player;
    checkWin();
}

function checkWinFor(boardState, player) {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (boardState[a] === player && boardState[b] === player && boardState[c] === player) {
            return true;
        }
    }
    return false;
}

function minimax(newBoard, player) {
    const availSpots = newBoard.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
    
    if (checkWinFor(newBoard, 'X')) return { score: -10 };
    if (checkWinFor(newBoard, 'O')) return { score: 10 };
    if (availSpots.length === 0) return { score: 0 };
    
    let moves = [];
    for (let i = 0; i < availSpots.length; i++) {
        let move = {};
        move.index = availSpots[i];
        newBoard[availSpots[i]] = player;
        
        if (player === 'O') {
            move.score = minimax(newBoard, 'X').score;
        } else {
            move.score = minimax(newBoard, 'O').score;
        }
        
        newBoard[availSpots[i]] = '';
        moves.push(move);
    }
    
    let bestMove;
    if (player === 'O') {
        let bestScore = -10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = 10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }
    return moves[bestMove];
}

function makeAIMove() {
    if (!gameActive) return;
    const bestSpot = minimax([...board], 'O').index;
    makeMove(bestSpot, currentPlayer);
}

function checkWin() {
    let roundWon = false;
    let winningCells = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            winningCells = [a, b, c];
            break;
        }
    }

    if (roundWon) {
        statusText.innerText = `Player ${currentPlayer} Wins!`;
        gameActive = false;
        winningCells.forEach(index => cells[index].classList.add('win'));
        return;
    }

    if (!board.includes('')) {
        statusText.innerText = "It's a Draw!";
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    if (isAIMode && currentPlayer === 'O') {
        statusText.innerText = "AI is thinking...";
    } else {
        statusText.innerText = `Player ${currentPlayer}'s Turn`;
    }
}

function restartGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    statusText.innerText = `Player X's Turn`;
    cells.forEach(cell => {
        cell.innerText = '';
        cell.classList.remove('x', 'o', 'win');
    });
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', restartGame);
