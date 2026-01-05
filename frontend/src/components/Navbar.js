import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          大人の自由研究
        </Link>

        <button className="navbar-toggle" onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          <Link to="/" className="navbar-link" onClick={() => setMenuOpen(false)}>
            ホーム
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/create" className="navbar-link" onClick={() => setMenuOpen(false)}>
                投稿作成
              </Link>
              <Link 
                to={`/profile/${user.id}`} 
                className="navbar-link" 
                onClick={() => setMenuOpen(false)}
              >
                マイページ
              </Link>
              <button onClick={handleLogout} className="navbar-link navbar-btn">
                ログアウト
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link" onClick={() => setMenuOpen(false)}>
                ログイン
              </Link>
              <Link 
                to="/register" 
                className="navbar-link navbar-link-highlight" 
                onClick={() => setMenuOpen(false)}
              >
                新規登録
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
