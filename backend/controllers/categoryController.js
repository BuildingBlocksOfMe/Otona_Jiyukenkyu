const CategoryModel = require('../models/categoryModel');

class CategoryController {
  // Get all categories
  static async getAll(req, res) {
    try {
      const withCount = req.query.withCount === 'true';
      
      const categories = withCount 
        ? await CategoryModel.getAllWithCount()
        : await CategoryModel.getAll();

      res.json({
        success: true,
        data: { categories }
      });
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get single category
  static async getOne(req, res) {
    try {
      const categoryId = req.params.id;
      const category = await CategoryModel.findById(categoryId);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'カテゴリーが見つかりません'
        });
      }

      res.json({
        success: true,
        data: { category }
      });
    } catch (error) {
      console.error('Get category error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

module.exports = CategoryController;
