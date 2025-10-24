import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          ジュニアエンジニアテストシステム
        </Link>

        <div className="navbar-menu">
          <Link to="/dashboard" className="navbar-link">
            ダッシュボード
          </Link>

          {user?.role === 'examinee' && (
            <>
              <Link to="/test" className="navbar-link">
                テスト受験
              </Link>
              <Link to="/history" className="navbar-link">
                受験履歴
              </Link>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <Link to="/admin/questions" className="navbar-link">
                問題管理
              </Link>
              <Link to="/admin/results" className="navbar-link">
                結果管理
              </Link>
            </>
          )}

          <div className="navbar-user">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">
              ({user?.role === 'admin' ? '管理者' : '受験者'})
            </span>
            <button onClick={handleLogout} className="btn-logout">
              ログアウト
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
