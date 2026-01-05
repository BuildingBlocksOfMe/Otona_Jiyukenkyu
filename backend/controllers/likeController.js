const LikeModel = require('../models/likeModel');

class LikeController {
  // Toggle like
  static async toggle(req, res) {
    try {
      const postId = parseInt(req.params.postId);
      const userId = req.user.id;

      // Check if already liked
      const alreadyLiked = await LikeModel.exists(postId, userId);

      if (alreadyLiked) {
        // Unlike
        await LikeModel.delete(postId, userId);
        res.json({
          success: true,
          message: 'いいねを取り消しました',
          data: { liked: false }
        });
      } else {
        // Like
        await LikeModel.create({ post_id: postId, user_id: userId });
        res.json({
          success: true,
          message: 'いいねしました',
          data: { liked: true }
        });
      }
    } catch (error) {
      console.error('Toggle like error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Check if user liked post
  static async checkLike(req, res) {
    try {
      const postId = parseInt(req.params.postId);
      const userId = req.user.id;

      const liked = await LikeModel.exists(postId, userId);

      res.json({
        success: true,
        data: { liked }
      });
    } catch (error) {
      console.error('Check like error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get likes for a post
  static async getByPostId(req, res) {
    try {
      const postId = req.params.postId;
      const likes = await LikeModel.findByPostId(postId);

      res.json({
        success: true,
        data: { likes, count: likes.length }
      });
    } catch (error) {
      console.error('Get likes error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

module.exports = LikeController;
