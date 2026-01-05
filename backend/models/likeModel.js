const db = require('../config/database');

class LikeModel {
  // Add like
  static async create(likeData) {
    const { post_id, user_id } = likeData;
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Insert like (will fail if already exists due to unique constraint)
      const [result] = await connection.query(
        'INSERT INTO likes (post_id, user_id) VALUES (?, ?)',
        [post_id, user_id]
      );

      // Increment likes count
      await connection.query(
        'UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?',
        [post_id]
      );

      await connection.commit();
      return result.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Remove like
  static async delete(postId, userId) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Delete like
      const [result] = await connection.query(
        'DELETE FROM likes WHERE post_id = ? AND user_id = ?',
        [postId, userId]
      );

      if (result.affectedRows > 0) {
        // Decrement likes count
        await connection.query(
          'UPDATE posts SET likes_count = likes_count - 1 WHERE id = ?',
          [postId]
        );
      }

      await connection.commit();
      return result.affectedRows > 0;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Check if user liked post
  static async exists(postId, userId) {
    const [rows] = await db.query(
      'SELECT COUNT(*) as count FROM likes WHERE post_id = ? AND user_id = ?',
      [postId, userId]
    );
    return rows[0].count > 0;
  }

  // Get likes for a post
  static async findByPostId(postId) {
    const [rows] = await db.query(
      `SELECT l.*, u.username, u.avatar
       FROM likes l
       LEFT JOIN users u ON l.user_id = u.id
       WHERE l.post_id = ?
       ORDER BY l.created_at DESC`,
      [postId]
    );
    return rows;
  }
}

module.exports = LikeModel;
