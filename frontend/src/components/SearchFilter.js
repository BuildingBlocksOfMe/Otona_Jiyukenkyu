import React, { useState } from 'react';
import './SearchFilter.css';

function SearchFilter({ categories, filters, onFilterChange }) {
  const [searchInput, setSearchInput] = useState(filters.search || '');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFilterChange({ search: searchInput });
  };

  const handleCategoryChange = (e) => {
    onFilterChange({ category_id: e.target.value });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    onFilterChange({ search: '', category_id: '' });
  };

  return (
    <div className="search-filter">
      <form onSubmit={handleSearchSubmit} className="search-form">
        <input
          type="text"
          placeholder="キーワードで検索..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="btn btn-search">
          検索
        </button>
      </form>

      <div className="filter-controls">
        <select
          value={filters.category_id || ''}
          onChange={handleCategoryChange}
          className="category-select"
        >
          <option value="">すべてのカテゴリー</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.name} {cat.post_count ? `(${cat.post_count})` : ''}
            </option>
          ))}
        </select>

        {(filters.search || filters.category_id) && (
          <button onClick={handleClearFilters} className="btn btn-clear">
            フィルタークリア
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchFilter;
