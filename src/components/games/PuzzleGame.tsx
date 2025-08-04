import React, { useState, useEffect } from 'react';

interface PuzzleGameProps {
  onGameComplete: (score: number, duration: number) => void;
}

const WINNING_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 0];

const PuzzleGame: React.FC<PuzzleGameProps> = ({ onGameComplete }) => {
  const [tiles, setTiles] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);

  const shuffleTiles = () => {
    let shuffled = [...WINNING_STATE];
    
    // Shuffle multiple times to ensure solvability
    for (let i = 0; i < 1000; i++) {
      const emptyIndex = shuffled.indexOf(0);
      const possibleMoves = [];
      
      // Add possible moves
      if (emptyIndex % 3 !== 0) possibleMoves.push(emptyIndex - 1); // Left
      if (emptyIndex % 3 !== 2) possibleMoves.push(emptyIndex + 1); // Right
      if (emptyIndex >= 3) possibleMoves.push(emptyIndex - 3); // Up
      if (emptyIndex < 6) possibleMoves.push(emptyIndex + 3); // Down
      
      const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
      [shuffled[emptyIndex], shuffled[randomMove]] = [shuffled[randomMove], shuffled[emptyIndex]];
    }
    
    return shuffled;
  };

  const startGame = () => {
    const shuffled = shuffleTiles();
    setTiles(shuffled);
    setMoves(0);
    setGameStarted(true);
    setGameWon(false);
    setStartTime(Date.now());
  };

  const moveTile = (index: number) => {
    if (!gameStarted || gameWon) return;

    const emptyIndex = tiles.indexOf(0);
    const canMove = 
      (index === emptyIndex - 1 && emptyIndex % 3 !== 0) || // Left
      (index === emptyIndex + 1 && emptyIndex % 3 !== 2) || // Right
      (index === emptyIndex - 3) || // Up
      (index === emptyIndex + 3);   // Down

    if (canMove) {
      const newTiles = [...tiles];
      [newTiles[index], newTiles[emptyIndex]] = [newTiles[emptyIndex], newTiles[index]];
      setTiles(newTiles);
      setMoves(prev => prev + 1);

      // Check if won
      if (JSON.stringify(newTiles) === JSON.stringify(WINNING_STATE)) {
        setGameWon(true);
        const duration = Date.now() - startTime;
        const score = Math.max(1000 - moves * 10 - Math.floor(duration / 1000), 100);
        onGameComplete(score, Math.floor(duration / 1000));
      }
    }
  };

  const resetGame = () => {
    setGameStarted(false);
    setGameWon(false);
    setMoves(0);
    setTiles([]);
  };

  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold text-white mb-4">🧩 Xếp số</h2>
      
      <div className="mb-4">
        <span className="text-xl text-white">Số nước: {moves}</span>
      </div>

      <div className="inline-block mb-6">
        <div className="grid grid-cols-3 gap-2 bg-gray-800 p-4 rounded-lg">
          {tiles.map((tile, index) => (
            <div
              key={index}
              onClick={() => moveTile(index)}
              className={`w-16 h-16 flex items-center justify-center text-xl font-bold rounded cursor-pointer transition-colors ${
                tile === 0
                  ? 'bg-gray-700'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {tile !== 0 && tile}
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
              <p>Bạn đã hoàn thành trong {moves} nước!</p>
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
          <p>Sắp xếp các số từ 1 đến 8 theo thứ tự</p>
          <p>Nhấp vào ô để di chuyển vào chỗ trống</p>
        </div>
      </div>
    </div>
  );
};

export default PuzzleGame;