import React from 'react';
import { Link } from 'react-router-dom';
import './PostCard.css';

function PostCard({ post }) {
  const firstImage = post.images && post.images.length > 0 ? post.images[0] : null;

  return (
    <Link to={`/posts/${post.id}`} className="post-card">
      {firstImage && (
        <div className="post-card-image">
          <img src={`http://localhost:5000${firstImage}`} alt={post.title} />
        </div>
      )}
      <div className="post-card-content">
        {post.category_name && (
          <span className="post-card-category">{post.category_name}</span>
        )}
        <h3 className="post-card-title">{post.title}</h3>
        <p className="post-card-description">{post.description}</p>
        <div className="post-card-footer">
          <div className="post-card-author">
            <span>{post.username}</span>
          </div>
          <div className="post-card-stats">
            <span>❤️ {post.likes_count}</span>
            <span>💬 {post.comments_count}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default PostCard;
