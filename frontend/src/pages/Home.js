import React, { useState, useEffect } from 'react';
import { postsAPI, categoriesAPI } from '../services/api';
import PostCard from '../components/PostCard';
import SearchFilter from '../components/SearchFilter';
import './Home.css';

function Home() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    page: 1
  });
  const [pagination, setPagination] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getAll(true);
      setCategories(response.data.data.categories);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await postsAPI.getAll(filters);
      setPosts(response.data.data.posts);
      setPagination(response.data.data.pagination);
    } catch (err) {
      setError('投稿の取得に失敗しました');
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters({
      ...filters,
      ...newFilters,
      page: 1
    });
  };

  const handlePageChange = (newPage) => {
    setFilters({
      ...filters,
      page: newPage
    });
    window.scrollTo(0, 0);
  };

  return (
    <div className="home">
      <div className="home-header">
        <h1>大人の自由研究を共有しよう</h1>
        <p>あなたの創造的なプロジェクトを投稿して、他の人と共有しましょう</p>
      </div>

      <SearchFilter
        categories={categories}
        filters={filters}
        onFilterChange={handleFilterChange}
      />

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : posts.length === 0 ? (
        <div className="no-posts">
          <p>投稿が見つかりませんでした</p>
        </div>
      ) : (
        <>
          <div className="posts-grid">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="btn btn-pagination"
              >
                前へ
              </button>
              <span className="pagination-info">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="btn btn-pagination"
              >
                次へ
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Home;
