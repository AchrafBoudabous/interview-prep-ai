const express = require('express');
const { 
  generateInterviewQuestions, 
  extractSkillsFromJob, 
  validateJobDescription, 
  validateResume,
  generateFollowUpQuestions,
  generateSimilarQuestions,
  evaluateAnswer  // Add this
} = require('../controllers/questionController');

const router = express.Router();

router.post('/generate-questions', generateInterviewQuestions);
router.post('/extract-skills', extractSkillsFromJob);
router.post('/validate-job-description', validateJobDescription);
router.post('/validate-resume', validateResume);
router.post('/generate-followups', generateFollowUpQuestions);
router.post('/generate-similar', generateSimilarQuestions);
router.post('/evaluate-answer', evaluateAnswer);  // Add this

module.exports = router;