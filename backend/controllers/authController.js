const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { sendOTPEmail } = require('../utils/email');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @desc    Sign up - Send OTP to email
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    let user = await User.findOne({ email: email.toLowerCase() });

    if (user && user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'User already exists. Please login instead.'
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    if (user && !user.isVerified) {
      user.otp = {
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      };
      await user.save();
    } else {
      
      user = new User({
        email: email.toLowerCase(),
        isVerified: false,
        otp: {
          code: otp,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000)
        }
      });
      await user.save();
    }

    await sendOTPEmail(email, otp, true);

    res.status(200).json({
      success: true,
      message: 'OTP sent to your email. Please verify to continue.',
      email: email
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP. Please try again.',
      error: error.message
    });
  }
};

// @desc    Verify OTP and complete signup
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.verifyOTP(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isFirstLogin: user.isFirstLogin,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP',
      error: error.message
    });
  }
};

// @desc    Login - Send OTP to email
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user || !user.isVerified) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please sign up first.'
      });
    }

    const otp = user.generateOTP();
    await user.save();

    await sendOTPEmail(email, otp, false);

    res.status(200).json({
      success: true,
      message: 'OTP sent to your email',
      email: email
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: error.message
    });
  }
};

// @desc    Verify login OTP
// @route   POST /api/auth/verify-login-otp
// @access  Public
const verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and OTP are required'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.verifyOTP(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isFirstLogin: user.isFirstLogin,
        isVerified: user.isVerified,
        profilePicture: user.profilePicture
      }
    });

  } catch (error) {
    console.error('Login OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP',
      error: error.message
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -otp');

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, profilePicture } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePicture: user.profilePicture
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const otp = user.generateOTP();
    await user.save();

    await sendOTPEmail(email, otp, !user.isVerified);

    res.status(200).json({
      success: true,
      message: 'OTP resent successfully'
    });

  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend OTP',
      error: error.message
    });
  }
};

// @desc    Save recent resume
// @route   POST /api/auth/recent-resume
// @access  Private
const saveRecentResume = async (req, res) => {
  try {
    const { name, text } = req.body;

    if (!name || !text) {
      return res.status(400).json({
        success: false,
        message: 'Name and text are required'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if resume already exists (by name)
    const existingIndex = user.recentResumes.findIndex(r => r.name === name);
    
    if (existingIndex !== -1) {
      // Update existing resume
      user.recentResumes[existingIndex] = {
        name,
        text,
        uploadedAt: new Date()
      };
    } else {
      // Add new resume
      user.recentResumes.unshift({
        name,
        text,
        uploadedAt: new Date()
      });
    }

    // Keep only last 5 resumes
    if (user.recentResumes.length > 5) {
      user.recentResumes = user.recentResumes.slice(0, 5);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Resume saved successfully',
      recentResumes: user.recentResumes
    });

  } catch (error) {
    console.error('Save recent resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save resume',
      error: error.message
    });
  }
};

// @desc    Save recent job description
// @route   POST /api/auth/recent-job
// @access  Private
const saveRecentJobDescription = async (req, res) => {
  try {
    const { title, text } = req.body;

    if (!title || !text) {
      return res.status(400).json({
        success: false,
        message: 'Title and text are required'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if job description already exists (by title)
    const existingIndex = user.recentJobDescriptions.findIndex(j => j.title === title);
    
    if (existingIndex !== -1) {
      // Update existing job description
      user.recentJobDescriptions[existingIndex] = {
        title,
        text,
        addedAt: new Date()
      };
    } else {
      // Add new job description
      user.recentJobDescriptions.unshift({
        title,
        text,
        addedAt: new Date()
      });
    }

    // Keep only last 5 job descriptions
    if (user.recentJobDescriptions.length > 5) {
      user.recentJobDescriptions = user.recentJobDescriptions.slice(0, 5);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Job description saved successfully',
      recentJobDescriptions: user.recentJobDescriptions
    });

  } catch (error) {
    console.error('Save recent job description error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save job description',
      error: error.message
    });
  }
};

// @desc    Get recent items
// @route   GET /api/auth/recent-items
// @access  Private
const getRecentItems = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      recentResumes: user.recentResumes || [],
      recentJobDescriptions: user.recentJobDescriptions || []
    });

  } catch (error) {
    console.error('Get recent items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recent items',
      error: error.message
    });
  }
};

// @desc    Add question to favorites
// @route   POST /api/auth/favorites
// @access  Private
const addToFavorites = async (req, res) => {
  try {
    const { question, answer, difficulty, type, skills } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Question and answer are required'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if question already exists in favorites (by question text)
    const exists = user.favorites.some(fav => fav.question === question);

    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Question already in favorites'
      });
    }

    // Generate unique questionId
    const questionId = `fav-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Add to favorites
    user.favorites.unshift({
      questionId,
      question,
      answer,
      difficulty: difficulty || 'medium',
      type: type || 'technical',
      skills: skills || [],
      addedAt: new Date()
    });

    // Keep only last 50 favorites
    if (user.favorites.length > 50) {
      user.favorites = user.favorites.slice(0, 50);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Added to favorites',
      favorites: user.favorites
    });

  } catch (error) {
    console.error('Add to favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add to favorites',
      error: error.message
    });
  }
};

// @desc    Remove question from favorites
// @route   DELETE /api/auth/favorites/:questionId
// @access  Private
const removeFromFavorites = async (req, res) => {
  try {
    const { questionId } = req.params;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Remove from favorites
    user.favorites = user.favorites.filter(fav => fav.questionId !== questionId);

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Removed from favorites',
      favorites: user.favorites
    });

  } catch (error) {
    console.error('Remove from favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from favorites',
      error: error.message
    });
  }
};

// @desc    Get all favorites
// @route   GET /api/auth/favorites
// @access  Private
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      favorites: user.favorites || []
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get favorites',
      error: error.message
    });
  }
};

// @desc    Update user stats
// @route   PUT /api/auth/stats
// @access  Private
const updateStats = async (req, res) => {
  try {
    const { questionsGenerated } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Initialize stats if not present
    if (!user.stats) {
      user.stats = {
        totalQuestionsGenerated: 0,
        totalSessions: 0,
        lastGenerated: null
      };
    }

    // Update stats
    user.stats.totalQuestionsGenerated = (user.stats.totalQuestionsGenerated || 0) + (questionsGenerated || 0);
    user.stats.totalSessions = (user.stats.totalSessions || 0) + 1;
    user.stats.lastGenerated = new Date();

    // Mark stats as modified (important for nested objects)
    user.markModified('stats');

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Stats updated successfully',
      stats: user.stats
    });

  } catch (error) {
    console.error('Update stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update stats',
      error: error.message
    });
  }
};

// @desc    Save a document (resume or job description)
// @route   POST /api/auth/saved-documents
// @access  Private
const saveDocument = async (req, res) => {
  try {
    const { type, name, text, tags } = req.body;
    const userId = req.user._id;

    if (!type || !name || !text) {
      return res.status(400).json({
        success: false,
        message: 'Type, name, and text are required'
      });
    }

    if (!['resume', 'job_description'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be either "resume" or "job_description"'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate unique document ID
    const documentId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Check if document with same name already exists
    const existingDoc = user.savedDocuments.find(
      doc => doc.type === type && doc.name.toLowerCase() === name.toLowerCase()
    );

    if (existingDoc) {
      return res.status(400).json({
        success: false,
        message: `A ${type.replace('_', ' ')} with this name already exists`
      });
    }

    // Add document (limit to 20 saved documents)
    if (user.savedDocuments.length >= 20) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 20 saved documents allowed. Please delete some before adding new ones.'
      });
    }

    user.savedDocuments.unshift({
      documentId,
      type,
      name,
      text,
      tags: tags || [],
      savedAt: new Date()
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Document saved successfully',
      document: user.savedDocuments[0]
    });
  } catch (error) {
    console.error('Save document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save document'
    });
  }
};

// @desc    Get all saved documents
// @route   GET /api/auth/saved-documents
// @access  Private
const getSavedDocuments = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type } = req.query; // Optional filter by type

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let documents = user.savedDocuments || [];

    // Filter by type if specified
    if (type && ['resume', 'job_description'].includes(type)) {
      documents = documents.filter(doc => doc.type === type);
    }

    res.status(200).json({
      success: true,
      documents: documents.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt))
    });
  } catch (error) {
    console.error('Get saved documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve saved documents'
    });
  }
};

// @desc    Delete a saved document
// @route   DELETE /api/auth/saved-documents/:documentId
// @access  Private
const deleteSavedDocument = async (req, res) => {
  try {
    const userId = req.user._id;
    const { documentId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const initialLength = user.savedDocuments.length;
    user.savedDocuments = user.savedDocuments.filter(
      doc => doc.documentId !== documentId
    );

    if (user.savedDocuments.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    console.error('Delete saved document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete document'
    });
  }
};

// @desc    Update a saved document
// @route   PUT /api/auth/saved-documents/:documentId
// @access  Private
const updateSavedDocument = async (req, res) => {
  try {
    const userId = req.user._id;
    const { documentId } = req.params;
    const { name, text, tags } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const document = user.savedDocuments.find(doc => doc.documentId === documentId);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Update fields
    if (name) document.name = name;
    if (text) document.text = text;
    if (tags) document.tags = tags;

    user.markModified('savedDocuments');
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      document
    });
  } catch (error) {
    console.error('Update saved document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update document'
    });
  }
};

module.exports = {
  signup,
  verifyOTP,
  login,
  verifyLoginOTP,
  resendOTP,
  getProfile,
  updateProfile,
  saveRecentResume,
  saveRecentJobDescription,
  getRecentItems,
  addToFavorites,
  removeFromFavorites,
  getFavorites,
  updateStats,
  saveDocument,
  getSavedDocuments,
  deleteSavedDocument,
  updateSavedDocument
};