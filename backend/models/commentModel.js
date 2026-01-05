const db = require('../config/database');

class CommentModel {
  // Create new comment
  static async create(commentData) {
    const { post_id, user_id, content } = commentData;
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Insert comment
      const [result] = await connection.query(
        'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
        [post_id, user_id, content]
      );

      // Increment comments count
      await connection.query(
        'UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?',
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

  // Get comments by post ID
  static async findByPostId(postId) {
    const [rows] = await db.query(
      `SELECT c.*, u.username, u.avatar
       FROM comments c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ?
       ORDER BY c.created_at ASC`,
      [postId]
    );
    return rows;
  }

  // Delete comment
  static async delete(id, postId) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      // Delete comment
      const [result] = await connection.query(
        'DELETE FROM comments WHERE id = ?',
        [id]
      );

      if (result.affectedRows > 0) {
        // Decrement comments count
        await connection.query(
          'UPDATE posts SET comments_count = comments_count - 1 WHERE id = ?',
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

  // Find comment by ID
  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM comments WHERE id = ?',
      [id]
    );
    return rows[0];
  }
}

module.exports = CommentModel;
