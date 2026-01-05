import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { postsAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import './Profile.css';

function Profile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isOwnProfile = currentUser && currentUser.id === parseInt(userId);

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    setLoading(true);
    setError('');

    try {
      const postsResponse = await postsAPI.getUserPosts(userId);
      setPosts(postsResponse.data.data.posts);

      // Get user info from first post or current user
      if (isOwnProfile) {
        setUser(currentUser);
      } else if (postsResponse.data.data.posts.length > 0) {
        const firstPost = postsResponse.data.data.posts[0];
        setUser({
          id: firstPost.user_id,
          username: firstPost.username,
          avatar: firstPost.avatar
        });
      }
    } catch (err) {
      setError('ユーザー情報の取得に失敗しました');
      console.error('Failed to fetch user data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">読み込み中...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="profile">
      <div className="profile-header">
        {user?.avatar && (
          <img src={user.avatar} alt={user.username} className="profile-avatar" />
        )}
        <div className="profile-info">
          <h1>{user?.username || 'ユーザー'}</h1>
          {user?.bio && <p className="profile-bio">{user.bio}</p>}
          <p className="profile-stats">投稿数: {posts.length}</p>
        </div>
      </div>

      <div className="profile-posts">
        <h2>投稿一覧</h2>
        {posts.length === 0 ? (
          <p className="no-posts">まだ投稿がありません</p>
        ) : (
          <div className="posts-grid">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
