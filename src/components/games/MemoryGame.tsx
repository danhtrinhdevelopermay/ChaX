import React, { useState, useEffect } from 'react';

interface Card {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryGameProps {
  onGameComplete: (score: number, duration: number) => void;
}

const CARD_VALUES = ['🎮', '🎯', '🎲', '🎪', '🎨', '🎭', '🎸', '🎤'];

const MemoryGame: React.FC<MemoryGameProps> = ({ onGameComplete }) => {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);

  const initializeCards = () => {
    const shuffledValues = [...CARD_VALUES, ...CARD_VALUES]
      .sort(() => Math.random() - 0.5);
    
    return shuffledValues.map((value, index) => ({
      id: index,
      value,
      isFlipped: false,
      isMatched: false,
    }));
  };

  const startGame = () => {
    const newCards = initializeCards();
    setCards(newCards);
    setFlippedCards([]);
    setMoves(0);
    setGameStarted(true);
    setGameWon(false);
    setStartTime(Date.now());
  };

  const flipCard = (cardId: number) => {
    if (!gameStarted || gameWon || flippedCards.length >= 2) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    setCards(prev => prev.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    ));

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      const [firstId, secondId] = newFlippedCards;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);

      if (firstCard && secondCard && firstCard.value === secondCard.value) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === firstId || c.id === secondId 
              ? { ...c, isMatched: true } 
              : c
          ));
          setFlippedCards([]);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === firstId || c.id === secondId 
              ? { ...c, isFlipped: false } 
              : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setGameWon(true);
      const duration = Date.now() - startTime;
      const score = Math.max(2000 - moves * 50 - Math.floor(duration / 1000), 200);
      onGameComplete(score, Math.floor(duration / 1000));
    }
  }, [cards, moves, startTime, onGameComplete]);

  const resetGame = () => {
    setGameStarted(false);
    setGameWon(false);
    setMoves(0);
    setCards([]);
    setFlippedCards([]);
  };

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold text-white mb-4">🧠 Trí nhớ</h2>
      
      <div className="mb-4">
        <span className="text-xl text-white">Số lần thử: {moves}</span>
      </div>

      <div className="inline-block mb-6">
        <div className="grid grid-cols-4 gap-3 bg-gray-800 p-4 rounded-lg">
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={() => flipCard(card.id)}
              className={`w-16 h-16 flex items-center justify-center text-2xl font-bold rounded cursor-pointer transition-all transform ${
                card.isFlipped || card.isMatched
                  ? 'bg-white text-gray-800 scale-105'
                  : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
              } ${card.isMatched ? 'bg-green-500' : ''}`}
            >
              {card.isFlipped || card.isMatched ? card.value : '?'}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {!gameStarted && !gameWon && (
          <button
            onClick={startGame}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Bắt đầu chơi
          </button>
        )}

        {gameWon && (
          <div>
            <div className="bg-green-600 text-white p-4 rounded-lg mb-4">
              <h3 className="text-xl font-bold">Chúc mừng!</h3>
              <p>Bạn đã hoàn thành trong {moves} lần thử!</p>
            </div>
            <button
              onClick={resetGame}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
            >
              Chơi lại
            </button>
          </div>
        )}

        <div className="text-gray-300 text-sm">
          <p>Lật các thẻ để tìm cặp giống nhau</p>
          <p>Hoàn thành với ít lần thử nhất để có điểm cao</p>
        </div>
      </div>
    </div>
  );
};

export default MemoryGame;