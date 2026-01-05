import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import LikeButton from '../components/LikeButton';
import './PostDetail.css';

function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await postsAPI.getOne(id);
      setPost(response.data.data.post);
    } catch (err) {
      setError('投稿の取得に失敗しました');
      console.error('Failed to fetch post:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('この投稿を削除してもよろしいですか？')) {
      try {
        await postsAPI.delete(id);
        navigate('/');
      } catch (err) {
        alert('削除に失敗しました');
        console.error('Failed to delete post:', err);
      }
    }
  };

  if (loading) {
    return <div className="loading">読み込み中...</div>;
  }

  if (error || !post) {
    return (
      <div className="error-container">
        <p className="error-message">{error || '投稿が見つかりません'}</p>
        <Link to="/" className="btn btn-primary">ホームに戻る</Link>
      </div>
    );
  }

  const isOwner = user && user.id === post.user_id;

  return (
    <div className="post-detail">
      <div className="post-detail-header">
        <h1>{post.title}</h1>
        {post.category_name && (
          <span className="post-category">{post.category_name}</span>
        )}
      </div>

      <div className="post-meta">
        <div className="post-author">
          {post.avatar && <img src={post.avatar} alt={post.username} />}
          <div>
            <Link to={`/profile/${post.user_id}`} className="author-name">
              {post.username}
            </Link>
            <span className="post-date">
              {new Date(post.created_at).toLocaleDateString('ja-JP')}
            </span>
          </div>
        </div>

        <div className="post-actions">
          <LikeButton postId={post.id} initialLikes={post.likes_count} />
          <span className="post-stat">👁️ {post.views_count} 閲覧</span>
          {isOwner && (
            <>
              <Link to={`/edit/${post.id}`} className="btn btn-small">
                編集
              </Link>
              <button onClick={handleDelete} className="btn btn-small btn-danger">
                削除
              </button>
            </>
          )}
        </div>
      </div>

      {post.images && post.images.length > 0 && (
        <div className="post-images">
          {post.images.map((image, index) => (
            <img
              key={index}
              src={`http://localhost:5000${image}`}
              alt={`投稿画像 ${index + 1}`}
            />
          ))}
        </div>
      )}

      <div className="post-description">
        <h3>概要</h3>
        <p>{post.description}</p>
      </div>

      <div className="post-content">
        <h3>詳細</h3>
        <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>') }} />
      </div>

      {post.tags && (
        <div className="post-tags">
          {post.tags.split(',').map((tag, index) => (
            <span key={index} className="tag">#{tag.trim()}</span>
          ))}
        </div>
      )}

      <CommentSection postId={post.id} />
    </div>
  );
}

export default PostDetail;
