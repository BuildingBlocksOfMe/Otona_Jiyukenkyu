import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsAPI, categoriesAPI } from '../services/api';
import './CreatePost.css';

function CreatePost() {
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
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data.data.categories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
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
      const response = await postsAPI.create(formData);
      navigate(`/posts/${response.data.data.post.id}`);
    } catch (err) {
      setError(err.response?.data?.message || '投稿の作成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post">
      <h1>新しい研究を投稿</h1>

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
            placeholder="魅力的なタイトルをつけましょう"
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
            placeholder="プロジェクトの概要を簡潔に説明してください（10〜500文字）"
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
            placeholder="プロジェクトの詳細、手順、結果などを詳しく説明してください（50文字以上）"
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
            placeholder="カンマ区切りで入力（例：Arduino, LED, 電子工作）"
          />
        </div>

        <div className="form-group">
          <label htmlFor="images">画像（最大5枚）</label>
          <input
            type="file"
            id="images"
            name="images"
            onChange={handleFileChange}
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
            multiple
          />
          {formData.images.length > 0 && (
            <p className="file-info">{formData.images.length}枚の画像が選択されています</p>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-secondary"
          >
            キャンセル
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? '投稿中...' : '投稿する'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreatePost;
