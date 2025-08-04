import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface UserPost {
  id: number;
  title: string;
  content: string;
  gameType?: string;
  score?: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

const Profile: React.FC = () => {
  const { dbUser } = useAuth();
  const [userPosts, setUserPosts] = useState<UserPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    displayName: '',
    bio: '',
    username: '',
  });

  useEffect(() => {
    if (dbUser) {
      setProfileData({
        displayName: dbUser.displayName || '',
        bio: dbUser.bio || '',
        username: dbUser.username || '',
      });
      fetchUserPosts();
    }
  }, [dbUser]);

  const fetchUserPosts = async () => {
    if (!dbUser) return;
    
    try {
      const response = await fetch(`/api/posts/user/${dbUser.id}`);
      if (response.ok) {
        const data = await response.json();
        setUserPosts(data);
      }
    } catch (error) {
      console.error('Error fetching user posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUser) return;

    try {
      const response = await fetch(`/api/users/${dbUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (response.ok) {
        setEditMode(false);
        // Optionally refresh user data
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (!dbUser) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-lg p-6 mb-8">
        <div className="flex items-start space-x-6">
          <img
            src={dbUser.photoURL || '/default-avatar.png'}
            alt={dbUser.displayName}
            className="w-24 h-24 rounded-full"
          />
          
          <div className="flex-1">
            {editMode ? (
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tên hiển thị
                  </label>
                  <input
                    type="text"
                    value={profileData.displayName}
                    onChange={(e) => setProfileData(prev => ({ ...prev, displayName: e.target.value }))}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tên người dùng
                  </label>
                  <input
                    type="text"
                    value={profileData.username}
                    onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Giới thiệu
                  </label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                    rows={3}
                    className="w-full bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Giới thiệu về bản thân..."
                  />
                </div>
                
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
                  >
                    Lưu
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-2xl font-bold text-white">{dbUser.displayName}</h1>
                  <button
                    onClick={() => setEditMode(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Chỉnh sửa
                  </button>
                </div>
                
                <p className="text-gray-300 mb-4">@{dbUser.username}</p>
                
                {dbUser.bio && (
                  <p className="text-gray-300 mb-4">{dbUser.bio}</p>
                )}
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">{dbUser.level}</div>
                    <div className="text-gray-300 text-sm">Cấp độ</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-400">{dbUser.experience}</div>
                    <div className="text-gray-300 text-sm">Kinh nghiệm</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">{dbUser.coins}</div>
                    <div className="text-gray-300 text-sm">Xu</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-bold text-white mb-6">Bài đăng của tôi</h2>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
          </div>
        ) : userPosts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">Bạn chưa có bài đăng nào</p>
          </div>
        ) : (
          <div className="space-y-4">
            {userPosts.map((post) => (
              <div key={post.id} className="bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-white">{post.title}</h3>
                  <span className="text-gray-400 text-sm">
                    {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                
                <p className="text-gray-300 mb-3">{post.content}</p>
                
                <div className="flex items-center space-x-4">
                  {post.gameType && (
                    <span className="bg-purple-600 text-white px-2 py-1 rounded text-xs">
                      {post.gameType}
                    </span>
                  )}
                  {post.score && (
                    <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs">
                      {post.score.toLocaleString()} điểm
                    </span>
                  )}
                  <span className="text-gray-400 text-sm">
                    ❤️ {post.likesCount} • 💬 {post.commentsCount}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;