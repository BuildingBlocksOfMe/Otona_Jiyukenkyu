import React, { useState, useEffect } from 'react';
import { likesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './LikeButton.css';

function LikeButton({ postId, initialLikes }) {
  const { isAuthenticated } = useAuth();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikes || 0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      checkLikeStatus();
    }
  }, [postId, isAuthenticated]);

  const checkLikeStatus = async () => {
    try {
      const response = await likesAPI.checkLike(postId);
      setLiked(response.data.data.liked);
    } catch (err) {
      console.error('Failed to check like status:', err);
    }
  };

  const handleToggleLike = async () => {
    if (!isAuthenticated) {
      alert('いいねするにはログインが必要です');
      return;
    }

    setLoading(true);
    try {
      const response = await likesAPI.toggle(postId);
      setLiked(response.data.data.liked);
      setLikesCount(prev => response.data.data.liked ? prev + 1 : prev - 1);
    } catch (err) {
      console.error('Failed to toggle like:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleLike}
      disabled={loading}
      className={`like-button ${liked ? 'liked' : ''}`}
    >
      <span className="like-icon">{liked ? '❤️' : '🤍'}</span>
      <span className="like-count">{likesCount}</span>
    </button>
  );
}

export default LikeButton;
