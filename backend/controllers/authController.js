const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const UserModel = require('../models/userModel');

class AuthController {
  // Register new user
  static async register(req, res) {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: '入力エラー',
          errors: errors.array()
        });
      }

      const { username, email, password } = req.body;

      // Check if email already exists
      if (await UserModel.emailExists(email)) {
        return res.status(400).json({
          success: false,
          message: 'このメールアドレスは既に登録されています'
        });
      }

      // Check if username already exists
      if (await UserModel.usernameExists(username)) {
        return res.status(400).json({
          success: false,
          message: 'このユーザー名は既に使用されています'
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      // Create user
      const userId = await UserModel.create({
        username,
        email,
        password_hash
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: userId, username, email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'ユーザー登録が完了しました',
        data: {
          token,
          user: {
            id: userId,
            username,
            email
          }
        }
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Login user
  static async login(req, res) {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: '入力エラー',
          errors: errors.array()
        });
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'メールアドレスまたはパスワードが正しくありません'
        });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'メールアドレスまたはパスワードが正しくありません'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, username: user.username, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({
        success: true,
        message: 'ログインしました',
        data: {
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio
          }
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Get current user
  static async getMe(req, res) {
    try {
      const user = await UserModel.findById(req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ユーザーが見つかりません'
        });
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      console.error('GetMe error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // Update user profile
  static async updateProfile(req, res) {
    try {
      const { username, bio, avatar } = req.body;
      const updateData = {};

      if (username) {
        // Check if new username already exists
        const existingUser = await UserModel.findByUsername(username);
        if (existingUser && existingUser.id !== req.user.id) {
          return res.status(400).json({
            success: false,
            message: 'このユーザー名は既に使用されています'
          });
        }
        updateData.username = username;
      }

      if (bio !== undefined) updateData.bio = bio;
      if (avatar !== undefined) updateData.avatar = avatar;

      const updated = await UserModel.update(req.user.id, updateData);

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: '更新に失敗しました'
        });
      }

      const user = await UserModel.findById(req.user.id);

      res.json({
        success: true,
        message: 'プロフィールを更新しました',
        data: { user }
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

module.exports = AuthController;
