'use strict';

document.addEventListener('DOMContentLoaded', () => {

   console.log('DOMContentLoaded has loaded!');
   const cards = document.querySelectorAll('.card');
   const resetButton = document.getElementById('reset-button');
   const timeText = document.getElementById('time-text');
   const flipText = document.getElementById('flip-text');
   const bestTimeText = document.getElementById('best-time');
   const MAX_TIME = 120;


   let timeRemaining = MAX_TIME;
   let flips = 0;
   let matchedCard = 0;
   let disableDeck = false;
   let isPlaying = false;
   let cardOne, cardTwo, timer;


   console.log('cards', cards);
   console.log('resetButton', resetButton);
   console.log('timeText', timeText);
   console.log('flipText', flipText);
   console.log('bestTimeText', bestTimeText);


   function initializeTimer() {
      if(timeRemaining <= 0) {
         return clearInterval(timer);
      }
      timeRemaining--;
      timeText.innerText = timeRemaining;
   }

   function flipCard({target: clickedCard}) {
      if(!isPlaying) {
         isPlaying = true;
         timer = setInterval(initializeTimer, 1000);
      }
      if(clickedCard !== cardOne && !disableDeck && timeRemaining > 0) {
         flips++;
         flipText.innerText = flips;
         clickedCard.classList.add("flip");
         if(!cardOne) {
            return cardOne = clickedCard;
         }
         cardTwo = clickedCard;
         disableDeck = true;
         let cardOneImg = cardOne.querySelector(".back-view img").src,
            cardTwoImg = cardTwo.querySelector(".back-view img").src;
         matchCards(cardOneImg, cardTwoImg);
      }
   }

   function matchCards(image1, image2) {
      if(image1 === image2) {
         matchedCard++;
         if(matchedCard == 6 && timeRemaining > 0) {
            return clearInterval(timer);
         }

         cardOne.removeEventListener("click", flipCard);
         cardTwo.removeEventListener("click", flipCard);
         cardOne = cardTwo = "";
         return disableDeck = false;
      }

      setTimeout(() => {
         cardOne.classList.add("shake");
         cardTwo.classList.add("shake");
      }, 400);

      setTimeout(() => {
         cardOne.classList.remove("shake", "flip");
         cardTwo.classList.remove("shake", "flip");
         cardOne = cardTwo = "";
         disableDeck = false;
      }, 1200);
   }

   function shuffleCards() {
      timeRemaining = MAX_TIME;
      flips = matchedCard = 0;
      cardOne = cardTwo = "";
      clearInterval(timer);
      timeText.innerText = timeRemaining;
      flipText.innerText = flips;
      disableDeck = isPlaying = false;

      let arr = [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6];
      arr.sort(() => Math.random() > 0.5 ? 1 : -1);

      cards.forEach((card, index) => {
         card.classList.remove("flip");
         let imgTag = card.querySelector(".back-view img");
         setTimeout(() => {
            imgTag.src = `assets/img/coffee-${arr[index]}.png`;
         }, 500);
         card.addEventListener("click", flipCard);
      });
   }

   shuffleCards();

   resetButton.addEventListener('click', shuffleCards);

   cards.forEach(card => {
      card.addEventListener("click", flipCard);
   });

});