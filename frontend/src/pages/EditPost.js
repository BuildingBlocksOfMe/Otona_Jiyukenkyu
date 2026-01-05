import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import './CreatePost.css';

function EditPost() {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    category_id: '',
    tags: '',
    images: []
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingPost, setFetchingPost] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
    fetchPost();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data.data.categories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchPost = async () => {
    try {
      const response = await postsAPI.getOne(id);
      const post = response.data.data.post;
      setFormData({
        title: post.title,
        description: post.description,
        content: post.content,
        category_id: post.category_id || '',
        tags: post.tags || '',
        images: []
      });
    } catch (err) {
      setError('投稿の取得に失敗しました');
      console.error('Failed to fetch post:', err);
    } finally {
      setFetchingPost(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      setError('画像は最大5枚までアップロードできます');
      return;
    }
    setFormData({
      ...formData,
      images: files
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await postsAPI.update(id, formData);
      navigate(`/posts/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || '投稿の更新に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingPost) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <div className="create-post">
      <h1>投稿を編集</h1>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="post-form">
        <div className="form-group">
          <label htmlFor="title">タイトル *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            minLength="5"
            maxLength="255"
          />
        </div>

        <div className="form-group">
          <label htmlFor="category_id">カテゴリー</label>
          <select
            id="category_id"
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
          >
            <option value="">選択してください</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="description">概要 *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows="3"
            minLength="10"
            maxLength="500"
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">詳細 *</label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
            rows="10"
            minLength="50"
          />
        </div>

        <div className="form-group">
          <label htmlFor="tags">タグ</label>
          <input
            type="text"
            id="tags"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="カンマ区切りで入力"
          />
        </div>

        <div className="form-group">
          <label htmlFor="images">新しい画像（最大5枚）</label>
          <input
            type="file"
            id="images"
            name="images"
            onChange={handleFileChange}
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
            multiple
          />
          {formData.images.length > 0 && (
            <p className="file-info">{formData.images.length}枚の新しい画像が選択されています</p>
          )}
          <p className="file-info">※画像を選択すると、既存の画像が置き換わります</p>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(`/posts/${id}`)}
            className="btn btn-secondary"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? '更新中...' : '更新する'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditPost;
