const express = require('express');
const LikeController = require('../controllers/likeController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Routes
router.post('/:postId', authMiddleware, LikeController.toggle);
router.get('/:postId/check', authMiddleware, LikeController.checkLike);
router.get('/:postId', LikeController.getByPostId);

module.exports = router;
