import React, { useState, useEffect } from 'react';

interface LeaderboardEntry {
  rank: number;
  bestScore: number;
  updatedAt: string;
  user: {
    id: number;
    displayName: string;
    photoURL: string;
    username: string;
    level: number;
  };
}

const Leaderboard: React.FC = () => {
  const [selectedGame, setSelectedGame] = useState('Rắn săn mồi');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const gameTypes = [
    'Rắn săn mồi',
    'Xếp số',
    'Trí nhớ',
  ];

  useEffect(() => {
    fetchLeaderboard();
  }, [selectedGame]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/leaderboards/${encodeURIComponent(selectedGame)}?limit=20`);
      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-400';
      case 2: return 'text-gray-300';
      case 3: return 'text-orange-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-4">🏆 Bảng xếp hạng</h1>
        <p className="text-gray-300">Xem thành tích cao nhất của các game thủ</p>
      </div>

      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Chọn trò chơi:
        </label>
        <div className="flex flex-wrap gap-2">
          {gameTypes.map((gameType) => (
            <button
              key={gameType}
              onClick={() => setSelectedGame(gameType)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedGame === gameType
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {gameType}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="bg-gray-700 px-6 py-4">
          <h2 className="text-xl font-bold text-white">
            {selectedGame} - Top Players
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Đang tải bảng xếp hạng...</p>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Chưa có dữ liệu xếp hạng cho game này</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {leaderboard.map((entry, index) => (
              <div
                key={entry.user.id}
                className={`px-6 py-4 flex items-center space-x-4 hover:bg-gray-700 transition-colors ${
                  index < 3 ? 'bg-gray-750' : ''
                }`}
              >
                <div className={`text-2xl font-bold ${getRankColor(entry.rank)} min-w-[60px]`}>
                  {getRankIcon(entry.rank)}
                </div>

                <img
                  src={entry.user.photoURL || '/default-avatar.png'}
                  alt={entry.user.displayName}
                  className="w-12 h-12 rounded-full"
                />

                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-white">{entry.user.displayName}</h3>
                    <span className="level-badge">Lv.{entry.user.level}</span>
                  </div>
                  <p className="text-gray-400 text-sm">@{entry.user.username}</p>
                </div>

                <div className="text-right">
                  <div className="text-xl font-bold text-yellow-400">
                    {entry.bestScore.toLocaleString()}
                  </div>
                  <div className="text-gray-400 text-sm">
                    {new Date(entry.updatedAt).toLocaleDateString('vi-VN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-bold text-white mb-4">Thông tin</h3>
        <div className="space-y-2 text-gray-300 text-sm">
          <p>• Bảng xếp hạng được cập nhật real-time khi có kỷ lục mới</p>
          <p>• Chỉ tính điểm cao nhất của mỗi người chơi</p>
          <p>• Chơi game để cải thiện thứ hạng của bạn!</p>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;