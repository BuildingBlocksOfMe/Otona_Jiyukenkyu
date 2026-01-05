const db = require('../config/database');

class CategoryModel {
  // Get all categories
  static async getAll() {
    const [rows] = await db.query(
      'SELECT * FROM categories ORDER BY name ASC'
    );
    return rows;
  }

  // Get category by ID
  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  // Get category with post count
  static async getAllWithCount() {
    const [rows] = await db.query(
      `SELECT c.*, COUNT(p.id) as post_count
       FROM categories c
       LEFT JOIN posts p ON c.id = p.category_id
       GROUP BY c.id
       ORDER BY c.name ASC`
    );
    return rows;
  }
}

module.exports = CategoryModel;
