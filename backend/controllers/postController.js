const { validationResult } = require('express-validator');
const PostModel = require('../models/postModel');
const fs = require('fs').promises;
const path = require('path');

class PostController {
  // Create new post
  static async create(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: '入力エラー',
          errors: errors.array()
        });
      }

      const { title, description, content, category_id, tags } = req.body;
      
      // Handle uploaded images
      let images = null;
      if (req.files && req.files.length > 0) {
        const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
        images = JSON.stringify(imageUrls);
      }

      const postId = await PostModel.create({
        user_id: req.user.id,
        title,
        description,
        content,
        category_id: category_id || null,
        tags: tags || null,
        images
      });

      const post = await PostModel.findById(postId);

      res.status(201).json({
        success: true,
        message: '投稿を作成しました',
        data: { post }
      });
    } catch (error) {
      console.error('Create post error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get all posts
  static async getAll(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const offset = (page - 1) * limit;
      const categoryId = req.query.category_id || null;
      const searchTerm = req.query.search || null;

      const posts = await PostModel.getAll(limit, offset, categoryId, searchTerm);
      const total = await PostModel.getCount(categoryId, searchTerm);

      // Parse images JSON for each post
      posts.forEach(post => {
        if (post.images) {
          try {
            post.images = JSON.parse(post.images);
          } catch (e) {
            post.images = [];
          }
        } else {
          post.images = [];
        }
      });

      res.json({
        success: true,
        data: {
          posts,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Get all posts error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get single post
  static async getOne(req, res) {
    try {
      const postId = req.params.id;
      const post = await PostModel.findById(postId);

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '投稿が見つかりません'
        });
      }

      // Increment views
      await PostModel.incrementViews(postId);
      post.views_count += 1;

      // Parse images JSON
      if (post.images) {
        try {
          post.images = JSON.parse(post.images);
        } catch (e) {
          post.images = [];
        }
      } else {
        post.images = [];
      }

      res.json({
        success: true,
        data: { post }
      });
    } catch (error) {
      console.error('Get post error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get user posts
  static async getUserPosts(req, res) {
    try {
      const userId = req.params.userId;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const offset = (page - 1) * limit;

      const posts = await PostModel.findByUserId(userId, limit, offset);

      // Parse images JSON for each post
      posts.forEach(post => {
        if (post.images) {
          try {
            post.images = JSON.parse(post.images);
          } catch (e) {
            post.images = [];
          }
        } else {
          post.images = [];
        }
      });

      res.json({
        success: true,
        data: { posts }
      });
    } catch (error) {
      console.error('Get user posts error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Update post
  static async update(req, res) {
    try {
      const postId = req.params.id;
      const post = await PostModel.findById(postId);

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '投稿が見つかりません'
        });
      }

      // Check ownership
      if (post.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'この投稿を編集する権限がありません'
        });
      }

      const { title, description, content, category_id, tags } = req.body;
      const updateData = {};

      if (title) updateData.title = title;
      if (description) updateData.description = description;
      if (content) updateData.content = content;
      if (category_id !== undefined) updateData.category_id = category_id || null;
      if (tags !== undefined) updateData.tags = tags || null;

      // Handle new uploaded images
      if (req.files && req.files.length > 0) {
        const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
        updateData.images = JSON.stringify(imageUrls);
      }

      const updated = await PostModel.update(postId, updateData);

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: '更新に失敗しました'
        });
      }

      const updatedPost = await PostModel.findById(postId);
      
      // Parse images
      if (updatedPost.images) {
        try {
          updatedPost.images = JSON.parse(updatedPost.images);
        } catch (e) {
          updatedPost.images = [];
        }
      }

      res.json({
        success: true,
        message: '投稿を更新しました',
        data: { post: updatedPost }
      });
    } catch (error) {
      console.error('Update post error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Delete post
  static async delete(req, res) {
    try {
      const postId = req.params.id;
      const post = await PostModel.findById(postId);

      if (!post) {
        return res.status(404).json({
          success: false,
          message: '投稿が見つかりません'
        });
      }

      // Check ownership
      if (post.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'この投稿を削除する権限がありません'
        });
      }

      // Delete associated images
      if (post.images) {
        try {
          const images = JSON.parse(post.images);
          for (const imageUrl of images) {
            const imagePath = path.join(__dirname, '..', imageUrl);
            try {
              await fs.unlink(imagePath);
            } catch (err) {
              console.error('Error deleting image:', err);
            }
          }
        } catch (e) {
          console.error('Error parsing images:', e);
        }
      }

      const deleted = await PostModel.delete(postId);

      if (!deleted) {
        return res.status(400).json({
          success: false,
          message: '削除に失敗しました'
        });
      }

      res.json({
        success: true,
        message: '投稿を削除しました'
      });
    } catch (error) {
      console.error('Delete post error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

module.exports = PostController;
