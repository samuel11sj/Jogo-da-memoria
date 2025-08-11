document.addEventListener('DOMContentLoaded', () => {

  // Elementos DOM
  const startScreen = document.getElementById('startScreen');
  const difficultyScreen = document.getElementById('difficultyScreen');
  const gameContainer = document.getElementById('gameContainer');
  const winScreen = document.getElementById('winScreen');
  const rankingScreen = document.getElementById('rankingScreen');

  const playerNameInput = document.getElementById('playerName');
  const startBtn = document.getElementById('startBtn');
  const playerDisplay = document.getElementById('playerDisplay');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const message = document.getElementById('message');
  const gameBoard = document.getElementById('gameBoard');
  const winnerName = document.getElementById('winnerName');
  const finalScore = document.getElementById('finalScore');
  const restartBtn = document.getElementById('restartBtn');
  const rankingList = document.getElementById('rankingList');

  let playerName = '';
  let difficulty = 4; // 4x4 fácil
  let cards = [];
  let flippedCards = [];
  let matchedPairs = 0;
  let score = 0;
  let canClick = true;

  // Usando emojis como cartas para facilitar o funcionamento local
  const emojiList = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🐤','🐣','🦆','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜'];

  function shuffle(array) {
    let currentIndex = array.length, randomIndex;

    while(currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;

      [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
  }

  // Gera o array de pares de cartas (emojis) para o jogo
  function generateCards(pairsCount) {
    const selectedEmojis = emojiList.slice(0, pairsCount);
    const cardsArr = [...selectedEmojis, ...selectedEmojis];
    return shuffle(cardsArr);
  }

  // Cria carta DOM com emoji
  function createCard(content, index) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.index = index;
    card.dataset.content = content;

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">❓</div>
        <div class="card-back">${content}</div>
      </div>
    `;

    card.addEventListener('click', () => onCardClick(card));
    return card;
  }

  function onCardClick(card) {
    if(!canClick) return;
    if(card.classList.contains('flipped') || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    if(flippedCards.length === 2) {
      canClick = false;
      setTimeout(checkMatch, 1000);
    }
  }

  function checkMatch() {
    const [card1, card2] = flippedCards;

    if(card1.dataset.content === card2.dataset.content) {
      card1.classList.add('matched');
      card2.classList.add('matched');
      matchedPairs++;
      score += 5;
      message.textContent = 'Par encontrado! +5 pontos';
    } else {
      card1.classList.remove('flipped');
      card2.classList.remove('flipped');
      score -= 3;
      if(score < 0) score = 0;
      message.textContent = 'Tente novamente! -3 pontos';
    }

    scoreDisplay.textContent = score;
    flippedCards = [];
    canClick = true;

    if(matchedPairs === cards.length / 2) {
      endGame();
    }
  }

  async function initGame() {
    message.textContent = '';
    matchedPairs = 0;
    score = 0;
    scoreDisplay.textContent = score;
    flippedCards = [];
    canClick = true;

    gameBoard.parentElement.className = `level-${difficulty}`;

    const pairsCount = (difficulty * difficulty) / 2;
    cards = generateCards(pairsCount);

    gameBoard.innerHTML = '';

    cards.forEach((content, idx) => {
      gameBoard.appendChild(createCard(content, idx));
    });
  }

  function endGame() {
    message.textContent = 'Parabéns, você venceu!';
    winnerName.textContent = playerName;
    finalScore.textContent = score;

    saveScore(playerName, score);
    showRanking();

    gameContainer.classList.add('hidden');
    winScreen.classList.add('active');
  }

  function saveScore(name, score) {
    const storedScores = JSON.parse(localStorage.getItem('memoryScores')) || [];
    storedScores.push({ name, score });
    storedScores.sort((a,b) => b.score - a.score);
    if(storedScores.length > 5) storedScores.length = 5;
    localStorage.setItem('memoryScores', JSON.stringify(storedScores));
  }

  function showRanking() {
    rankingList.innerHTML = '';
    const storedScores = JSON.parse(localStorage.getItem('memoryScores')) || [];
    storedScores.forEach(({name, score}) => {
      const li = document.createElement('li');
      li.textContent = `${name}: ${score} pontos`;
      rankingList.appendChild(li);
    });
    rankingScreen.classList.add('active');
  }

  // Eventos

  startBtn.addEventListener('click', () => {
    const name = playerNameInput.value.trim();
    if(!name) {
      alert('Por favor, digite seu nome!');
      return;
    }
    playerName = name;
    playerDisplay.textContent = playerName;
    startScreen.classList.remove('active');
    difficultyScreen.classList.add('active');
  });

  difficultyScreen.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      difficulty = parseInt(btn.dataset.level);
      difficultyScreen.classList.remove('active');
      gameContainer.classList.remove('hidden');
      initGame();
    });
  });

  restartBtn.addEventListener('click', () => {
    winScreen.classList.remove('active');
    rankingScreen.classList.remove('active');
    gameContainer.classList.remove('hidden');
    message.textContent = '';
    initGame();
  });

});
