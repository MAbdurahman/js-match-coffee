'use strict';
/*===============================================================
          preloader
==================================================================*/
document.addEventListener('DOMContentLoaded', () => {
   const preloader = document.getElementById("preloader");
   if (!preloader) return;

   const hidePreloader = () => {
      preloader.hidden = true;
   };

   // Hide immediately when reduced motion disables the transition.
   if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hidePreloader();
      return;
   }

   preloader.addEventListener("transitionend", (event) => {
      if (event.target === preloader && event.propertyName === "opacity") {
         hidePreloader();
      }
   }, { once: true });

   preloader.classList.add("is-hidden");
});



document.addEventListener('DOMContentLoaded', function () {
   // makes sure that whole site is loaded, so the 3000ms preloader coincides with
   // the delay of 3000ms for the header content animation
   const preloader = document.getElementById('preloader');
   const preloaderGif = document.getElementById('preloader-gif');

   if (preloaderGif) {
      preloaderGif.style.transition = 'opacity 15000s ease-in-out';
      preloaderGif.style.opacity = '0';

   }
   if (preloader) {
      preloader.style.transition = 'opacity 15000s ease-in-out';
      preloader.style.opacity = '0';
   }

   setTimeout(function () {
      preloaderGif.style.display = 'none';
      preloader.style.display = 'none';
   }, 15000);
});


document.addEventListener('DOMContentLoaded', () => {
   const gamePanel = document.getElementById('game-panel');
   const cards = Array.from(document.querySelectorAll('.card'));
   const resetButton = document.getElementById('reset-button');
   const timeText = document.getElementById('time-text');
   const flipText = document.getElementById('flip-text');
   const bestScoreText = document.getElementById('best-score');

   const STORAGE_KEY = 'matchGameBestTime';
   const TOTAL_PAIRS = cards.length / 2;

   let firstCard = null;
   let secondCard = null;
   let matchedPairs = 0;
   let flips = 0;
   let deckLocked = false;
   let gameFinished = false;
   let startTime = null;
   let timer = null;
   let shakeTimeout = null;
   let unflipTimeout = null;

   function formatTime(milliseconds) {
      return (milliseconds / 1000).toFixed(1);
   }

   function readBestTime() {
      try {
         const saved = localStorage.getItem(STORAGE_KEY);
         if (saved === null || saved.trim() === '') return null;

         const value = Number(saved);
         return Number.isFinite(value) && value >= 0 ? value : null;
      } catch {
         return null;
      }
   }

   function displayBestTime() {
      const bestTime = readBestTime();
      bestScoreText.textContent = bestTime === null
         ? '00.0'
         : `${formatTime(bestTime)} `;
   }

   function saveBestTime(elapsedMilliseconds) {
      const bestTime = readBestTime();

      if (bestTime === null || elapsedMilliseconds < bestTime) {
         try {
            localStorage.setItem(STORAGE_KEY, String(elapsedMilliseconds));
            displayBestTime();
         } catch {
            // The game still works if storage is unavailable.
         }
      }
   }

   function updateTimer() {
      if (startTime !== null) {
         timeText.textContent = formatTime(performance.now() - startTime);
      }
   }

   function startTimer() {
      startTime = performance.now();
      timer = setInterval(updateTimer, 100);
   }

   function finishGame() {
      const elapsedMilliseconds = performance.now() - startTime;

      clearInterval(timer);
      timer = null;
      gameFinished = true;
      timeText.textContent = formatTime(elapsedMilliseconds);
      saveBestTime(elapsedMilliseconds);
   }

   function clearSelection() {
      firstCard = null;
      secondCard = null;
      deckLocked = false;
   }

   function handleCardClick(event) {
      // currentTarget is the card even when the user clicks an inner image.
      const clickedCard = event.currentTarget;

      if (
         deckLocked ||
         gameFinished ||
         clickedCard === firstCard ||
         clickedCard.classList.contains('matched')
      ) {
         return;
      }

      if (startTime === null) {
         startTimer();
      }

      clickedCard.classList.add('flip');
      flips += 1;
      flipText.textContent = String(flips);

      if (firstCard === null) {
         firstCard = clickedCard;
         return;
      }

      secondCard = clickedCard;
      deckLocked = true;

      const firstImage = firstCard.querySelector('.back-view img').src;
      const secondImage = secondCard.querySelector('.back-view img').src;

      if (firstImage === secondImage) {
         firstCard.classList.add('matched');
         secondCard.classList.add('matched');
         matchedPairs += 1;
         clearSelection();

         if (matchedPairs === TOTAL_PAIRS) {
            finishGame();
         }
         return;
      }

      shakeTimeout = setTimeout(() => {
         firstCard.classList.add('shake');
         secondCard.classList.add('shake');
         shakeTimeout = null;
      }, 500);

      unflipTimeout = setTimeout(() => {
         firstCard.classList.remove('shake', 'flip');
         secondCard.classList.remove('shake', 'flip');
         clearSelection();
         unflipTimeout = null;
      }, 1200);
   }

   // Fisher–Yates shuffle.
   function shuffle(array) {
      for (let i = array.length - 1; i > 0; i -= 1) {
         const j = Math.floor(Math.random() * (i + 1));
         [array[i], array[j]] = [array[j], array[i]];
      }
      return array;
   }

   function resetGame() {
      clearInterval(timer);
      clearTimeout(shakeTimeout);
      clearTimeout(unflipTimeout);

      timer = null;
      shakeTimeout = null;
      unflipTimeout = null;
      startTime = null;
      matchedPairs = 0;
      flips = 0;
      gameFinished = false;
      clearSelection();

      timeText.textContent = '0.0';
      flipText.textContent = '0';
      displayBestTime();

      const images = shuffle([
         1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6
      ]);

      cards.forEach((card, index) => {
         card.classList.remove('flip', 'shake', 'matched');
         card.querySelector('.back-view img').src =
            `assets/img/coffee-${images[index]}.png`;
      });
   }

   cards.forEach((card) => {
      card.addEventListener('click', handleCardClick);
   });

   // Prevent the form's native reset from changing the game state afterward.
   resetButton.addEventListener('click', (event) => {
      event.preventDefault();
      resetGame();
   });

   gamePanel.addEventListener('submit', (event) => {
      event.preventDefault();
   });

   resetGame();
});