const db = require('../config/database');

class PostModel {
  // Create new post
  static async create(postData) {
    const { user_id, category_id, title, description, content, images, tags } = postData;
    const [result] = await db.query(
      'INSERT INTO posts (user_id, category_id, title, description, content, images, tags) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user_id, category_id, title, description, content, images, tags]
    );
    return result.insertId;
  }

  // Get all posts with pagination
  static async getAll(limit = 20, offset = 0, categoryId = null, searchTerm = null) {
    let query = `
      SELECT p.*, u.username, u.avatar, c.name as category_name
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (categoryId) {
      query += ' AND p.category_id = ?';
      params.push(categoryId);
    }

    if (searchTerm) {
      query += ' AND (p.title LIKE ? OR p.description LIKE ? OR p.tags LIKE ?)';
      const searchPattern = `%${searchTerm}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await db.query(query, params);
    return rows;
  }

  // Get post by ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT p.*, u.username, u.avatar, u.bio, c.name as category_name
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Get posts by user ID
  static async findByUserId(userId, limit = 20, offset = 0) {
    const [rows] = await db.query(
      `SELECT p.*, u.username, u.avatar, c.name as category_name
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, limit, offset]
    );
    return rows;
  }

  // Update post
  static async update(id, updateData) {
    const fields = [];
    const values = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) return false;

    values.push(id);
    const [result] = await db.query(
      `UPDATE posts SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  // Delete post
  static async delete(id) {
    const [result] = await db.query('DELETE FROM posts WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // Increment views count
  static async incrementViews(id) {
    await db.query('UPDATE posts SET views_count = views_count + 1 WHERE id = ?', [id]);
  }

  // Get total count
  static async getCount(categoryId = null, searchTerm = null) {
    let query = 'SELECT COUNT(*) as total FROM posts WHERE 1=1';
    const params = [];

    if (categoryId) {
      query += ' AND category_id = ?';
      params.push(categoryId);
    }

    if (searchTerm) {
      query += ' AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)';
      const searchPattern = `%${searchTerm}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    const [rows] = await db.query(query, params);
    return rows[0].total;
  }
}

module.exports = PostModel;
