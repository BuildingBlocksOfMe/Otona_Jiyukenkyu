const { validationResult } = require('express-validator');
const CommentModel = require('../models/commentModel');

class CommentController {
  // Create comment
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

      const { post_id, content } = req.body;

      const commentId = await CommentModel.create({
        post_id,
        user_id: req.user.id,
        content
      });

      const comments = await CommentModel.findByPostId(post_id);

      res.status(201).json({
        success: true,
        message: 'コメントを投稿しました',
        data: { commentId, comments }
      });
    } catch (error) {
      console.error('Create comment error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get comments by post ID
  static async getByPostId(req, res) {
    try {
      const postId = req.params.postId;
      const comments = await CommentModel.findByPostId(postId);

      res.json({
        success: true,
        data: { comments }
      });
    } catch (error) {
      console.error('Get comments error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Delete comment
  static async delete(req, res) {
    try {
      const commentId = req.params.id;
      const comment = await CommentModel.findById(commentId);

      if (!comment) {
        return res.status(404).json({
          success: false,
          message: 'コメントが見つかりません'
        });
      }

      // Check ownership
      if (comment.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'このコメントを削除する権限がありません'
        });
      }

      const deleted = await CommentModel.delete(commentId, comment.post_id);

      if (!deleted) {
        return res.status(400).json({
          success: false,
          message: '削除に失敗しました'
        });
      }

      res.json({
        success: true,
        message: 'コメントを削除しました'
      });
    } catch (error) {
      console.error('Delete comment error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

module.exports = CommentController;
