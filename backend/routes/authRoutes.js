const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Import all auth controller functions
const authController = require('../controllers/authController');

// Auth Routes (no protection needed)
router.post('/signup', authController.signup);
router.post('/verify-otp', authController.verifyOTP);
router.post('/login', authController.login);
router.post('/verify-login-otp', authController.verifyLoginOTP);
router.post('/resend-otp', authController.resendOTP);

// Protected Routes
router.get('/me', protect, authController.getProfile);
router.put('/profile', protect, authController.updateProfile);

// Recent Items Routes
router.post('/recent-resume', protect, authController.saveRecentResume);
router.post('/recent-job', protect, authController.saveRecentJobDescription);
router.get('/recent-items', protect, authController.getRecentItems);

// Favorites Routes
router.post('/favorites', protect, authController.addToFavorites);
router.delete('/favorites/:questionId', protect, authController.removeFromFavorites);
router.get('/favorites', protect, authController.getFavorites);

// Stats Route
router.put('/stats', protect, authController.updateStats);

// Saved Documents Routes
router.post('/saved-documents', protect, authController.saveDocument);
router.get('/saved-documents', protect, authController.getSavedDocuments);
router.delete('/saved-documents/:documentId', protect, authController.deleteSavedDocument);
router.put('/saved-documents/:documentId', protect, authController.updateSavedDocument);

module.exports = router;