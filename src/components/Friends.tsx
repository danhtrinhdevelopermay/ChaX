import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Friend {
  id: number;
  status: string;
  createdAt: string;
  friend: {
    id: number;
    displayName: string;
    photoURL: string;
    username: string;
    level: number;
  };
}

const Friends: React.FC = () => {
  const { dbUser } = useAuth();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchUsername, setSearchUsername] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    if (dbUser) {
      fetchFriends();
    }
  }, [dbUser]);

  const fetchFriends = async () => {
    if (!dbUser) return;
    
    try {
      const response = await fetch(`/api/friends/user/${dbUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setFriends(data);
      }
    } catch (error) {
      console.error('Error fetching friends:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchUsername.trim()) return;

    setSearchLoading(true);
    try {
      // This would need a search endpoint in the server
      // For now, we'll show a placeholder
      setSearchResult(null);
    } catch (error) {
      console.error('Error searching user:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const sendFriendRequest = async (friendId: number) => {
    if (!dbUser) return;

    try {
      const response = await fetch('/api/friends', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: dbUser.id,
          friendId,
        }),
      });

      if (response.ok) {
        fetchFriends();
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
    }
  };

  const updateFriendship = async (friendshipId: number, status: string) => {
    try {
      const response = await fetch(`/api/friends/${friendshipId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        fetchFriends();
      }
    } catch (error) {
      console.error('Error updating friendship:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'text-green-400';
      case 'pending': return 'text-yellow-400';
      case 'blocked': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted': return 'Bạn bè';
      case 'pending': return 'Chờ xác nhận';
      case 'blocked': return 'Đã chặn';
      default: return status;
    }
  };

  if (!dbUser) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-4">👥 Bạn bè</h1>
        <p className="text-gray-300">Kết nối và chia sẻ với bạn bè</p>
      </div>

      {/* Search Users */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-white mb-4">Tìm bạn bè</h2>
        <form onSubmit={searchUser} className="flex space-x-4">
          <input
            type="text"
            value={searchUsername}
            onChange={(e) => setSearchUsername(e.target.value)}
            placeholder="Nhập tên người dùng..."
            className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            type="submit"
            disabled={searchLoading}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50"
          >
            {searchLoading ? 'Đang tìm...' : 'Tìm kiếm'}
          </button>
        </form>

        {searchResult && (
          <div className="mt-4 p-4 bg-gray-700 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={searchResult.photoURL || '/default-avatar.png'}
                  alt={searchResult.displayName}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <h3 className="font-semibold text-white">{searchResult.displayName}</h3>
                  <p className="text-gray-400 text-sm">@{searchResult.username}</p>
                </div>
              </div>
              <button
                onClick={() => sendFriendRequest(searchResult.id)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
              >
                Kết bạn
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Friends List */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="bg-gray-700 px-6 py-4">
          <h2 className="text-xl font-bold text-white">Danh sách bạn bè</h2>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Đang tải danh sách bạn bè...</p>
          </div>
        ) : friends.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Bạn chưa có bạn bè nào</p>
            <p className="text-gray-500 text-sm mt-2">Hãy tìm kiếm và kết bạn với những game thủ khác!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {friends.map((friendship) => (
              <div
                key={friendship.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={friendship.friend.photoURL || '/default-avatar.png'}
                    alt={friendship.friend.displayName}
                    className="w-12 h-12 rounded-full"
                  />
                  
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-white">{friendship.friend.displayName}</h3>
                      <span className="level-badge">Lv.{friendship.friend.level}</span>
                    </div>
                    <p className="text-gray-400 text-sm">@{friendship.friend.username}</p>
                    <span className={`text-sm ${getStatusColor(friendship.status)}`}>
                      {getStatusText(friendship.status)}
                    </span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  {friendship.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateFriendship(friendship.id, 'accepted')}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                      >
                        Chấp nhận
                      </button>
                      <button
                        onClick={() => updateFriendship(friendship.id, 'blocked')}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                      >
                        Từ chối
                      </button>
                    </>
                  )}
                  
                  {friendship.status === 'accepted' && (
                    <button
                      onClick={() => updateFriendship(friendship.id, 'blocked')}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm"
                    >
                      Hủy kết bạn
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-bold text-white mb-4">Hướng dẫn</h3>
        <div className="space-y-2 text-gray-300 text-sm">
          <p>• Tìm kiếm bạn bè bằng tên người dùng</p>
          <p>• Gửi lời mời kết bạn và chờ xác nhận</p>
          <p>• Xem thành tích và tương tác với bài đăng của bạn bè</p>
          <p>• Cùng nhau thi đấu trên bảng xếp hạng!</p>
        </div>
      </div>
    </div>
  );
};

export default Friends;