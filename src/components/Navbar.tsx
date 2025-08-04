import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { dbUser, signOut } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Trang chủ', icon: '🏠' },
    { path: '/games', label: 'Trò chơi', icon: '🎮' },
    { path: '/leaderboard', label: 'Bảng xếp hạng', icon: '🏆' },
    { path: '/friends', label: 'Bạn bè', icon: '👥' },
    { path: '/profile', label: 'Hồ sơ', icon: '👤' },
  ];

  return (
    <nav className="bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-bold text-purple-400">
              Gaming Social
            </Link>
            
            <div className="hidden md:flex space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {dbUser && (
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-white">{dbUser.displayName}</p>
                  <div className="flex items-center space-x-2">
                    <span className="level-badge">Lv.{dbUser.level}</span>
                    <span className="text-xs text-yellow-400">💰 {dbUser.coins}</span>
                  </div>
                </div>
                
                {dbUser.photoURL && (
                  <img
                    src={dbUser.photoURL}
                    alt="Profile"
                    className="w-8 h-8 rounded-full"
                  />
                )}
              </div>
            )}
            
            <button
              onClick={signOut}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;