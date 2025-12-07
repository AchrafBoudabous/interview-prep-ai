const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  firstName: {
    type: String,
    default: ''
  },
  lastName: {
    type: String,
    default: ''
  },
  profilePicture: {
    type: String,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    code: String,
    expiresAt: Date
  },
  sessions: [{
    questions: Array,
    metadata: Object,
    resumeText: String,
    jobDescription: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  favorites: [{
    questionId: {
      type: String,
      required: true
    },
    question: {
      type: String,
      required: true
    },
    answer: {
      type: String,
      required: true
    },
    difficulty: {
      type: String,
      default: 'medium'
    },
    type: {
      type: String,
      default: 'technical'
    },
    skills: {
      type: [String],
      default: []
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  recentResumes: [{
    name: String,
    text: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  recentJobDescriptions: [{
    title: String,
    text: String,
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
   savedDocuments: [{
    documentId: {
      type: String,
      required: true,
      unique: true
    },
    type: {
      type: String,
      enum: ['resume', 'job_description'],
      required: true
    },
    name: {
      type: String,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    tags: [String], // Optional: for categorization
    savedAt: {
      type: Date,
      default: Date.now
    }
  }],
  stats: {
    totalQuestionsGenerated: {
      type: Number,
      default: 0
    },
    totalSessions: {
      type: Number,
      default: 0
    },
    lastGenerated: Date
  }
}, {
  timestamps: true
});

// Generate OTP
userSchema.methods.generateOTP = function() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
  };
  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function(candidateOTP) {
  if (!this.otp || !this.otp.code) return false;
  if (new Date() > this.otp.expiresAt) return false;
  return this.otp.code === candidateOTP;
};

module.exports = mongoose.model('User', userSchema);