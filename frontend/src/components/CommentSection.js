import React, { useState, useEffect } from 'react';
import { commentsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './CommentSection.css';

function CommentSection({ postId }) {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const response = await commentsAPI.getByPostId(postId);
      setComments(response.data.data.comments);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setError('');
    setSubmitting(true);

    try {
      const response = await commentsAPI.create({
        post_id: postId,
        content: newComment
      });
      setComments(response.data.data.comments);
      setNewComment('');
    } catch (err) {
      setError('コメントの投稿に失敗しました');
      console.error('Failed to create comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('このコメントを削除しますか？')) return;

    try {
      await commentsAPI.delete(commentId);
      setComments(comments.filter(c => c.id !== commentId));
    } catch (err) {
      alert('削除に失敗しました');
      console.error('Failed to delete comment:', err);
    }
  };

  return (
    <div className="comment-section">
      <h3>コメント ({comments.length})</h3>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="comment-form">
          {error && <div className="error-message">{error}</div>}
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="コメントを入力..."
            rows="3"
            maxLength="1000"
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !newComment.trim()}
          >
            {submitting ? '投稿中...' : 'コメントする'}
          </button>
        </form>
      ) : (
        <p className="comment-login-message">
          コメントするにはログインが必要です
        </p>
      )}

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : comments.length === 0 ? (
        <p className="no-comments">まだコメントがありません</p>
      ) : (
        <div className="comments-list">
          {comments.map(comment => (
            <div key={comment.id} className="comment">
              <div className="comment-header">
                <div className="comment-author">
                  {comment.avatar && (
                    <img src={comment.avatar} alt={comment.username} />
                  )}
                  <span className="comment-username">{comment.username}</span>
                  <span className="comment-date">
                    {new Date(comment.created_at).toLocaleDateString('ja-JP')}
                  </span>
                </div>
                {user && user.id === comment.user_id && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="comment-delete"
                  >
                    削除
                  </button>
                )}
              </div>
              <p className="comment-content">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CommentSection;
