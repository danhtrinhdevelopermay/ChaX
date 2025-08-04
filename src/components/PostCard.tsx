import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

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

interface PostCardProps {
  post: Post;
  onUpdate: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onUpdate }) => {
  const { dbUser } = useAuth();
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  const handleLike = async () => {
    if (!dbUser) return;

    try {
      const response = await fetch('/api/likes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: dbUser.id,
          postId: post.id,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setLiked(result.liked);
        onUpdate();
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const loadComments = async () => {
    if (comments.length === 0) {
      setLoadingComments(true);
      try {
        const response = await fetch(`/api/comments/post/${post.id}`);
        if (response.ok) {
          const data = await response.json();
          setComments(data);
        }
      } catch (error) {
        console.error('Error loading comments:', error);
      } finally {
        setLoadingComments(false);
      }
    }
    setShowComments(!showComments);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUser || !newComment.trim()) return;

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: dbUser.id,
          postId: post.id,
          content: newComment.trim(),
        }),
      });

      if (response.ok) {
        setNewComment('');
        loadComments();
        onUpdate();
      }
    } catch (error) {
      console.error('Error creating comment:', error);
    }
  };

  const achievements = post.achievements ? JSON.parse(post.achievements) : [];

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <div className="flex items-start space-x-4">
        <img
          src={post.user.photoURL || '/default-avatar.png'}
          alt={post.user.displayName}
          className="w-12 h-12 rounded-full"
        />
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="font-semibold text-white">{post.user.displayName}</h3>
            <span className="level-badge">Lv.{post.user.level}</span>
            <span className="text-gray-400 text-sm">
              {new Date(post.createdAt).toLocaleDateString('vi-VN')}
            </span>
          </div>

          <h2 className="text-xl font-bold text-white mb-2">{post.title}</h2>
          <p className="text-gray-300 mb-4">{post.content}</p>

          {post.gameType && (
            <div className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm inline-block mb-2">
              🎮 {post.gameType}
            </div>
          )}

          {post.score && (
            <div className="bg-yellow-600 text-white px-3 py-1 rounded-full text-sm inline-block mb-2 ml-2">
              🏆 {post.score.toLocaleString()} điểm
            </div>
          )}

          {achievements.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {achievements.map((achievement: string, index: number) => (
                <span key={index} className="achievement-badge">
                  🏅 {achievement}
                </span>
              ))}
            </div>
          )}

          {post.imageUrl && (
            <img
              src={post.imageUrl}
              alt="Post image"
              className="w-full h-64 object-cover rounded-lg mb-4"
            />
          )}

          <div className="flex items-center space-x-6 pt-4 border-t border-gray-700">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                liked
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              <span>{liked ? '❤️' : '🤍'}</span>
              <span>{post.likesCount}</span>
            </button>

            <button
              onClick={loadComments}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600 transition-colors"
            >
              <span>💬</span>
              <span>{post.commentsCount}</span>
            </button>
          </div>

          {showComments && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <form onSubmit={handleComment} className="mb-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Viết bình luận..."
                    className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Gửi
                  </button>
                </div>
              </form>

              {loadingComments ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex space-x-3">
                      <img
                        src={comment.user.photoURL || '/default-avatar.png'}
                        alt={comment.user.displayName}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="bg-gray-700 rounded-lg p-3">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-white text-sm">
                              {comment.user.displayName}
                            </span>
                            <span className="text-gray-400 text-xs">
                              {new Date(comment.createdAt).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                          <p className="text-gray-300 text-sm">{comment.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostCard;