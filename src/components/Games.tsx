import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import SimpleSnakeGame from './games/SimpleSnakeGame';
import PuzzleGame from './games/PuzzleGame';
import MemoryGame from './games/MemoryGame';

const Games: React.FC = () => {
  const { dbUser } = useAuth();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const games = [
    {
      id: 'snake',
      name: 'Rắn săn mồi',
      description: 'Game rắn săn mồi cổ điển',
      icon: '🐍',
      component: SimpleSnakeGame,
    },
    {
      id: 'puzzle',
      name: 'Xếp số',
      description: 'Game xếp số từ 1 đến 8',
      icon: '🧩',
      component: PuzzleGame,
    },
    {
      id: 'memory',
      name: 'Trí nhớ',
      description: 'Game lật thẻ kiểm tra trí nhớ',
      icon: '🧠',
      component: MemoryGame,
    },
  ];

  const handleGameSelect = (gameId: string) => {
    setSelectedGame(gameId);
  };

  const handleBackToGames = () => {
    setSelectedGame(null);
  };

  const handleGameComplete = async (gameType: string, score: number, duration: number) => {
    if (!dbUser) return;

    try {
      await fetch('/api/game-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: dbUser.id,
          gameType,
          score,
          duration,
          completed: true,
        }),
      });
    } catch (error) {
      console.error('Error saving game session:', error);
    }
  };

  if (selectedGame) {
    const game = games.find(g => g.id === selectedGame);
    if (game) {
      const GameComponent = game.component;
      return (
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <button
              onClick={handleBackToGames}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              ← Quay lại
            </button>
          </div>
          <GameComponent
            onGameComplete={(score: number, duration: number) => 
              handleGameComplete(game.name, score, duration)
            }
          />
        </div>
      );
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-4">🎮 Trò chơi</h1>
        <p className="text-gray-300">Chơi game và chia sẻ thành tích với bạn bè</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <div
            key={game.id}
            className="game-card cursor-pointer transform hover:scale-105 transition-transform"
            onClick={() => handleGameSelect(game.id)}
          >
            <div className="text-center">
              <div className="text-4xl mb-4">{game.icon}</div>
              <h3 className="text-xl font-bold mb-2">{game.name}</h3>
              <p className="text-gray-200 mb-4">{game.description}</p>
              <button className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-6 py-2 rounded-lg transition-colors">
                Chơi ngay
              </button>
            </div>
          </div>
        ))}
      </div>

      {dbUser && (
        <div className="mt-12 bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-bold text-white mb-4">Thống kê của bạn</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">{dbUser.level}</div>
              <div className="text-gray-300">Cấp độ</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">{dbUser.experience}</div>
              <div className="text-gray-300">Kinh nghiệm</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{dbUser.coins}</div>
              <div className="text-gray-300">Xu</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Games;