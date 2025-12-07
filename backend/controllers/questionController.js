const { groqClient } = require('../config/groqConfig');

const generateInterviewQuestions = async (req, res) => {
  try {
    const { 
      resumeText, 
      jobDescription, 
      difficulty = 'mixed',
      interviewType = 'mixed',
      questionCount = 8,
      language = 'English'
    } = req.body;

    // Validate input
    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: 'Both resume text and job description are required'
      });
    }

    // Step 1: Extract skills from job description first
    let extractedSkills = [];
    try {
      const skillExtractionPrompt = `Analyze the following job description and extract the key skills, technologies, and competencies required.

JOB DESCRIPTION:
${jobDescription}

Extract and categorize skills into:
1. Technical Skills (programming languages, frameworks, tools, technologies)
2. Soft Skills (communication, leadership, teamwork, etc.)
3. Domain Knowledge (industry-specific knowledge, methodologies, practices)

For each skill, also estimate its importance based on how often it's mentioned or emphasized in the job description (high, medium, low).

Return ONLY a valid JSON object with this exact structure (no markdown, no additional text):
{
  "skills": [
    {
      "name": "Skill name",
      "category": "technical|soft|domain",
      "importance": "high|medium|low",
      "mentions": 1
    }
  ]
}

Limit to the top 15-20 most important skills.`;

      const skillResponse = await groqClient.post('', {
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that extracts and analyzes skills from job descriptions in VALID JSON format. Ensure all strings are properly formatted without control characters.'
          },
          {
            role: 'user',
            content: skillExtractionPrompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });

      const skillContent = skillResponse.data.choices[0].message.content;
      
      // Clean the content
      let cleanedSkillContent = skillContent.replace(/```json\n?|\n?```/g, '').trim();
      cleanedSkillContent = cleanedSkillContent.replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ');
      
      // Try to find JSON object in the content
      const jsonMatch = cleanedSkillContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanedSkillContent = jsonMatch[0];
      }
      
      const skillsData = JSON.parse(cleanedSkillContent);
      extractedSkills = skillsData.skills || [];
    } catch (skillError) {
      console.error('Skill extraction error:', skillError);
      // Continue without skills if extraction fails
    }

    // Step 2: Build difficulty instruction - STRICT enforcement
    let difficultyInstruction = '';
    let difficultyEnforcement = '';
    
    if (difficulty === 'easy') {
      difficultyInstruction = 'Generate ONLY entry-level and foundational questions that assess basic understanding and fundamental concepts.';
      difficultyEnforcement = 'CRITICAL: ALL questions must be marked as "easy" difficulty. No medium or hard questions allowed.';
    } else if (difficulty === 'medium') {
      difficultyInstruction = 'Generate ONLY mid-level questions that require practical experience and problem-solving skills.';
      difficultyEnforcement = 'CRITICAL: ALL questions must be marked as "medium" difficulty. No easy or hard questions allowed.';
    } else if (difficulty === 'hard') {
      difficultyInstruction = 'Generate ONLY advanced questions that require deep expertise, complex problem-solving, and strategic thinking.';
      difficultyEnforcement = 'CRITICAL: ALL questions must be marked as "hard" difficulty. No easy or medium questions allowed.';
    } else {
      difficultyInstruction = 'Include a balanced mix of easy, medium, and hard questions to assess various skill levels.';
      difficultyEnforcement = 'Distribute difficulty levels evenly across all questions.';
    }

    // Step 3: Build interview type instruction with skill priorities - STRICT enforcement
    const highPrioritySkills = extractedSkills.filter(s => s.importance === 'high');
    const mediumPrioritySkills = extractedSkills.filter(s => s.importance === 'medium');
    
    let typeInstruction = '';
    let typeEnforcement = '';
    let skillFocusInstruction = '';

    if (extractedSkills.length > 0) {
      const highSkillsList = highPrioritySkills.length > 0 
        ? highPrioritySkills.map(s => `- ${s.name} (${s.category})`).join('\n')
        : 'None identified';
      
      const mediumSkillsList = mediumPrioritySkills.length > 0
        ? mediumPrioritySkills.map(s => `- ${s.name} (${s.category})`).join('\n')
        : 'None identified';

      skillFocusInstruction = `

PRIORITY SKILLS TO FOCUS ON:
HIGH PRIORITY (Must cover in at least 60% of questions):
${highSkillsList}

MEDIUM PRIORITY (Cover in at least 30% of questions):
${mediumSkillsList}

IMPORTANT: Generate questions that directly assess these skills. Each question should focus on 2-4 of these skills.`;
    }

    if (interviewType === 'technical') {
      typeInstruction = `Generate ONLY TECHNICAL interview questions that assess:
- Programming skills and coding ability
- System design and architecture
- Problem-solving with technical tools
- Domain-specific technical knowledge
- Technical best practices and methodologies
- Algorithms and data structures
- Debugging and troubleshooting

Prioritize questions about the HIGH PRIORITY technical skills listed above.`;
      typeEnforcement = 'CRITICAL: ALL questions must be marked as "technical" type. No behavioral or leadership questions allowed.';
    } else if (interviewType === 'behavioral') {
      typeInstruction = `Generate ONLY BEHAVIORAL interview questions that:
- Use STAR method (Situation, Task, Action, Result)
- Assess past experiences and soft skills
- Evaluate conflict resolution and teamwork
- Test communication and leadership abilities
- Explore decision-making processes
- Assess cultural fit and values
- Examine work ethics and motivation

Connect these behavioral questions to the HIGH PRIORITY skills listed above where possible.`;
      typeEnforcement = 'CRITICAL: ALL questions must be marked as "behavioral" type. No technical or leadership questions allowed.';
    } else if (interviewType === 'leadership') {
      typeInstruction = `Generate ONLY LEADERSHIP and MANAGEMENT questions that assess:
- Team leadership and people management
- Strategic thinking and decision-making
- Stakeholder management and communication
- Conflict resolution and mentoring
- Vision setting and execution
- Change management
- Performance management and feedback

Frame these around the HIGH PRIORITY skills and competencies listed above.`;
      typeEnforcement = 'CRITICAL: ALL questions must be marked as "leadership" type. No technical or behavioral questions allowed.';
    } else {
      typeInstruction = `Include a balanced mix of technical, behavioral, and leadership questions.
Ensure that HIGH PRIORITY skills get the most coverage across all question types.`;
      typeEnforcement = 'Distribute question types evenly across technical, behavioral, and leadership.';
    }

    // Step 4: Build language instruction
    const languageInstruction = language !== 'English' 
      ? `Generate all questions and answers in ${language}.` 
      : '';

    // Step 5: Create the comprehensive prompt
    const prompt = `You are an expert interview coach. Based on the following resume and job description, generate ${questionCount} highly relevant interview questions with detailed model answers.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}
${skillFocusInstruction}

DIFFICULTY REQUIREMENT:
${difficultyInstruction}
${difficultyEnforcement}

INTERVIEW TYPE REQUIREMENT:
${typeInstruction}
${typeEnforcement}

LANGUAGE REQUIREMENT:
${languageInstruction}

CRITICAL REQUIREMENTS:
1. STRICTLY follow the difficulty level specified - do NOT mix difficulties unless explicitly told to
2. STRICTLY follow the interview type specified - do NOT mix types unless explicitly told to
3. Generate questions that DIRECTLY test the HIGH PRIORITY skills listed above
4. At least 60% of questions must focus on high-priority skills
5. Each question should assess 2-4 specific skills from the priority list
6. Questions should be specific and detailed, not generic
7. For technical questions, include practical scenarios using the technologies mentioned
8. For behavioral questions, relate them to the key competencies needed for this role
9. Ensure the candidate's resume experience aligns with the question topics

For each question, you MUST assign:
- A difficulty level: ${difficulty !== 'mixed' ? difficulty : 'easy, medium, or hard'}
- A type: ${interviewType !== 'mixed' ? interviewType : 'technical, behavioral, or leadership'}
- The specific skills it assesses (use exact skill names from the priority list)

Return ONLY a valid JSON object with this exact structure (no markdown, no additional text):
{
  "questions": [
    {
      "question": "Detailed, specific question here",
      "answer": "Comprehensive model answer with specific examples",
      "difficulty": "${difficulty !== 'mixed' ? difficulty : 'easy'}",
      "type": "${interviewType !== 'mixed' ? interviewType : 'technical'}",
      "skills": ["skill1", "skill2"]
    }
  ]
}

IMPORTANT: Keep answers concise (2-3 paragraphs max). Do not include line breaks within the answer text. Use spaces instead of newlines.`;

    // Step 6: Call Groq API for question generation
    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that generates interview questions and answers in VALID JSON format. You STRICTLY follow the difficulty and type requirements specified. CRITICAL: Ensure all strings are properly escaped. Never include unescaped quotes, newlines, or control characters in your JSON output. Keep answers as single-line text without line breaks. The output must be parseable by JSON.parse().'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 6000
    });

    // Extract the generated content
    const generatedContent = response.data.choices[0].message.content;
    
    // Parse the JSON response with robust error handling
    let questions;
    try {
      // Step 1: Remove markdown code blocks
      let cleanedContent = generatedContent.replace(/```json\n?|\n?```/g, '').trim();
      
      // Step 2: Remove control characters
      cleanedContent = cleanedContent.replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\u007F-\u009F]/g, ' ');
      
      // Step 3: Try to extract JSON object
      const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanedContent = jsonMatch[0];
      }
      
      // Step 4: Parse JSON
      const data = JSON.parse(cleanedContent);
      questions = data.questions || [];
      
      // Step 5: Validate
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('Invalid question format returned');
      }
      
      // Step 6: Clean up and enforce consistency
      questions = questions.map(q => ({
        question: (q.question || '').trim(),
        answer: (q.answer || '').trim(),
        difficulty: difficulty !== 'mixed' ? difficulty : (q.difficulty || 'medium'),
        type: interviewType !== 'mixed' ? interviewType : (q.type || 'technical'),
        skills: Array.isArray(q.skills) ? q.skills : []
      }));
      
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Raw content (first 1000 chars):', generatedContent.substring(0, 1000));
      
      return res.status(500).json({
        success: false,
        message: 'Failed to parse AI response. The AI returned malformed data. Please try again.',
        error: parseError.message
      });
    }

    // Return the questions with metadata
    res.status(200).json({
      success: true,
      questions: questions,
      metadata: {
        difficulty,
        interviewType,
        questionCount,
        language,
        generatedAt: new Date().toISOString(),
        extractedSkillsCount: extractedSkills.length,
        highPrioritySkillsCount: highPrioritySkills.length
      }
    });

  } catch (error) {
    console.error('Error generating questions:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate questions',
      error: error.response?.data || error.message
    });
  }
};

const extractSkillsFromJob = async (req, res) => {
  try {
    const { jobDescription } = req.body;

    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: 'Job description is required'
      });
    }

    // Create the prompt for skill extraction
    const prompt = `Analyze the following job description and extract the key skills, technologies, and competencies required.

JOB DESCRIPTION:
${jobDescription}

Extract and categorize skills into:
1. Technical Skills (programming languages, frameworks, tools, technologies)
2. Soft Skills (communication, leadership, teamwork, etc.)
3. Domain Knowledge (industry-specific knowledge, methodologies, practices)

For each skill, also estimate its importance based on how often it's mentioned or emphasized in the job description (high, medium, low).

Return ONLY a valid JSON object with this exact structure (no markdown, no additional text):
{
  "skills": [
    {
      "name": "Skill name",
      "category": "technical|soft|domain",
      "importance": "high|medium|low",
      "mentions": 1
    }
  ]
}

Limit to the top 15-20 most important skills.`;

    // Call Groq API
    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that extracts and analyzes skills from job descriptions in VALID JSON format. Ensure all strings are properly formatted without control characters.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000
    });

    // Extract the generated content
    const generatedContent = response.data.choices[0].message.content;
    
    // Parse the JSON response
    let skillsData;
    try {
      let cleanedContent = generatedContent.replace(/```json\n?|\n?```/g, '').trim();
      cleanedContent = cleanedContent.replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ');
      
      const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        cleanedContent = jsonMatch[0];
      }
      
      skillsData = JSON.parse(cleanedContent);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Failed to parse AI response',
        error: parseError.message
      });
    }

    res.status(200).json({
      success: true,
      skills: skillsData.skills || []
    });

  } catch (error) {
    console.error('Error extracting skills:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to extract skills',
      error: error.response?.data || error.message
    });
  }
};

const validateJobDescription = async (req, res) => {
  try {
    const { jobDescription } = req.body;

    if (!jobDescription || jobDescription.trim().length < 50) {
      return res.status(200).json({
        success: true,
        isValid: false,
        message: 'Job description is too short. Please provide at least 50 characters.',
        detectedType: 'incomplete'
      });
    }

    // Use AI to validate if this is actually a job description
    const validationPrompt = `Analyze the following text and determine if it is a valid job description or job posting.

TEXT TO ANALYZE:
${jobDescription}

A valid job description should contain:
- Job title or role name
- Responsibilities or duties
- Required skills or qualifications
- Or at least a description of what the job entails

Determine if this text is:
1. A valid job description/posting
2. Something else (greeting, random text, resume, etc.)

Return ONLY a valid JSON object:
{
  "isValid": true,
  "confidence": "high",
  "reason": "Brief explanation",
  "detectedType": "job_description"
}

Possible detectedType values: job_description, greeting, random_text, resume, question, other`;

    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that validates job descriptions. Return only valid JSON.'
        },
        {
          role: 'user',
          content: validationPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    const validationContent = response.data.choices[0].message.content;
    let cleanedContent = validationContent.replace(/```json\n?|\n?```/g, '').trim();
    cleanedContent = cleanedContent.replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ');
    
    const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanedContent = jsonMatch[0];
    }
    
    const validation = JSON.parse(cleanedContent);

    if (!validation.isValid) {
      return res.status(200).json({
        success: true,
        isValid: false,
        message: `This doesn't appear to be a job description. ${validation.reason}`,
        detectedType: validation.detectedType
      });
    }

    res.status(200).json({
      success: true,
      isValid: true,
      confidence: validation.confidence,
      message: 'Valid job description detected'
    });

  } catch (error) {
    console.error('Error validating job description:', error);
    // If validation fails, allow it through (don't block users)
    res.status(200).json({
      success: true,
      isValid: true,
      message: 'Validation skipped due to error'
    });
  }
};

const validateResume = async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText || resumeText.trim().length < 100) {
      return res.status(200).json({
        success: true,
        isValid: false,
        message: 'Resume text is too short. Please provide at least 100 characters.',
        detectedType: 'incomplete'
      });
    }

    // Use AI to validate if this is actually a resume/CV
    const validationPrompt = `Analyze the following text and determine if it is a valid resume/CV.

TEXT TO ANALYZE:
${resumeText.substring(0, 2000)} 

A valid resume should contain at least 2-3 of these elements:
- Personal information (name, contact details)
- Work experience or employment history
- Education background
- Skills section
- Professional summary or objective

Determine if this text is:
1. A valid resume/CV
2. Something else (job description, greeting, random text, etc.)

Return ONLY a valid JSON object:
{
  "isValid": true,
  "confidence": "high",
  "reason": "Brief explanation",
  "detectedType": "resume",
  "foundElements": ["work_experience", "education", "skills"]
}

Possible detectedType values: resume, job_description, cover_letter, random_text, greeting, other
Possible foundElements: personal_info, work_experience, education, skills, summary, certifications, projects`;

    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that validates resumes/CVs. Return only valid JSON.'
        },
        {
          role: 'user',
          content: validationPrompt
        }
      ],
      temperature: 0.3,
      max_tokens: 500
    });

    const validationContent = response.data.choices[0].message.content;
    let cleanedContent = validationContent.replace(/```json\n?|\n?```/g, '').trim();
    cleanedContent = cleanedContent.replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ');
    
    const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanedContent = jsonMatch[0];
    }
    
    const validation = JSON.parse(cleanedContent);

    if (!validation.isValid) {
      return res.status(200).json({
        success: true,
        isValid: false,
        message: `This doesn't appear to be a resume/CV. ${validation.reason}`,
        detectedType: validation.detectedType
      });
    }

    res.status(200).json({
      success: true,
      isValid: true,
      confidence: validation.confidence,
      foundElements: validation.foundElements || [],
      message: 'Valid resume/CV detected'
    });

  } catch (error) {
    console.error('Error validating resume:', error);
    // If validation fails, allow it through (don't block users)
    res.status(200).json({
      success: true,
      isValid: true,
      message: 'Validation skipped due to error'
    });
  }
};

// @desc    Generate follow-up questions
// @route   POST /api/generate-followups
// @access  Public
const generateFollowUpQuestions = async (req, res) => {
  try {
    const { question, answer, context } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Question and answer are required'
      });
    }

    const prompt = `You are an expert interviewer. Based on the following interview question and answer, generate 3 relevant follow-up questions that an interviewer might ask to dig deeper.

Original Question: ${question}

Candidate's Answer: ${answer}

${context ? `Additional Context: ${context}` : ''}

Generate exactly 3 follow-up questions that:
1. Probe deeper into the candidate's experience
2. Ask for specific examples or metrics
3. Challenge assumptions or explore edge cases
4. Are natural conversation flow from the original answer

Return ONLY a JSON array of 3 follow-up questions in this exact format:
[
  {
    "question": "Follow-up question 1",
    "purpose": "Brief explanation of why this follow-up is asked"
  },
  {
    "question": "Follow-up question 2", 
    "purpose": "Brief explanation of why this follow-up is asked"
  },
  {
    "question": "Follow-up question 3",
    "purpose": "Brief explanation of why this follow-up is asked"
  }
]`;

    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer who asks insightful follow-up questions. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    let followUpQuestions;
    try {
      const responseText = response.data.choices[0]?.message?.content || '[]';
      const cleanedResponse = responseText.replace(/```json\n?|\n?```/g, '').trim();
      followUpQuestions = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('Failed to parse follow-up questions:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Failed to generate follow-up questions'
      });
    }

    res.json({
      success: true,
      followUpQuestions,
      metadata: {
        originalQuestion: question,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Generate follow-up questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate follow-up questions',
      error: error.message
    });
  }
};

// @desc    Generate similar questions
// @route   POST /api/generate-similar
// @access  Public
const generateSimilarQuestions = async (req, res) => {
  try {
    const { question, skills, difficulty, type } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Question is required'
      });
    }

    const prompt = `You are an expert interviewer. Based on the following interview question, generate 3 similar questions that test the same concepts but are worded differently.

Original Question: ${question}
Skills: ${skills ? skills.join(', ') : 'Not specified'}
Difficulty: ${difficulty || 'medium'}
Type: ${type || 'technical'}

Generate exactly 3 similar questions that:
1. Test the same core concepts
2. Are at the same difficulty level
3. Require similar knowledge/experience
4. Are worded differently from the original

Return ONLY a JSON array of 3 questions in this exact format:
[
  {
    "question": "Similar question 1",
    "similarity": "Brief explanation of how this is similar"
  },
  {
    "question": "Similar question 2",
    "similarity": "Brief explanation of how this is similar"
  },
  {
    "question": "Similar question 3",
    "similarity": "Brief explanation of how this is similar"
  }
]`;

    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer who creates similar interview questions. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 1000
    });

    let similarQuestions;
    try {
      const responseText = response.data.choices[0]?.message?.content || '[]';
      const cleanedResponse = responseText.replace(/```json\n?|\n?```/g, '').trim();
      similarQuestions = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('Failed to parse similar questions:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Failed to generate similar questions'
      });
    }

    res.json({
      success: true,
      similarQuestions,
      metadata: {
        originalQuestion: question,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Generate similar questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate similar questions',
      error: error.message
    });
  }
};

// @desc    Evaluate user answer
// @route   POST /api/evaluate-answer
// @access  Public
const evaluateAnswer = async (req, res) => {
  try {
    const { question, userAnswer, modelAnswer } = req.body;

    if (!question || !userAnswer) {
      return res.status(400).json({
        success: false,
        message: 'Question and user answer are required'
      });
    }

    const prompt = `You are an expert interviewer evaluating a candidate's answer. 

Interview Question: ${question}

${modelAnswer ? `Model Answer: ${modelAnswer}\n\n` : ''}Candidate's Answer: ${userAnswer}

Evaluate the candidate's answer and provide:
1. An overall score out of 10
2. Strengths of the answer (2-3 points)
3. Areas for improvement (2-3 points)
4. Specific suggestions to improve the answer

Return ONLY a JSON object in this exact format:
{
  "score": 8,
  "scoreLabel": "Excellent/Good/Fair/Needs Improvement",
  "strengths": [
    "Strength point 1",
    "Strength point 2"
  ],
  "improvements": [
    "Improvement point 1",
    "Improvement point 2"
  ],
  "suggestions": "Detailed suggestions for improving the answer",
  "overallFeedback": "Brief summary of the evaluation"
}`;

    const response = await groqClient.post('', {
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are an expert interviewer who provides constructive feedback. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.5,
      max_tokens: 1500
    });

    let evaluation;
    try {
      const responseText = response.data.choices[0]?.message?.content || '{}';
      const cleanedResponse = responseText.replace(/```json\n?|\n?```/g, '').trim();
      evaluation = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('Failed to parse evaluation:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Failed to evaluate answer'
      });
    }

    res.json({
      success: true,
      evaluation,
      metadata: {
        question,
        evaluatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Evaluate answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to evaluate answer',
      error: error.message
    });
  }
};

module.exports = {
  generateInterviewQuestions,
  extractSkillsFromJob,
  validateJobDescription,
  validateResume,
  generateFollowUpQuestions,
  generateSimilarQuestions,
  evaluateAnswer
};