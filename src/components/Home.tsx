import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import PostCard from './PostCard';
import CreatePost from './CreatePost';

interface Post {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  gameType?: string;
  score?: number;
  achievements?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  user: {
    id: number;
    displayName: string;
    photoURL: string;
    username: string;
    level: number;
  };
}

const Home: React.FC = () => {
  const { dbUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts?limit=20&offset=0');
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = () => {
    setShowCreatePost(false);
    fetchPosts(); // Refresh posts
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">
            Chào mừng, {dbUser?.displayName || 'Game thủ'}! 🎮
          </h1>
          <p className="text-gray-300">
            Chia sẻ thành tích game và kết nối với cộng đồng
          </p>
        </div>

        <button
          onClick={() => setShowCreatePost(true)}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-6 rounded-lg transition-colors mb-6"
        >
          ✨ Chia sẻ thành tích mới
        </button>

        {showCreatePost && (
          <CreatePost
            onClose={() => setShowCreatePost(false)}
            onPostCreated={handlePostCreated}
          />
        )}
      </div>

      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Chưa có bài đăng nào</p>
            <p className="text-gray-500">Hãy là người đầu tiên chia sẻ thành tích!</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
          ))
        )}
      </div>
    </div>
  );
};

export default Home;