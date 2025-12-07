import React, { useMemo } from 'react';

const SkillsVisualization = ({ questions, extractedSkills }) => {
  // Calculate how many questions cover each skill
  const skillCoverage = useMemo(() => {
    const coverage = {};
    
    if (!extractedSkills || extractedSkills.length === 0) {
      return coverage;
    }
    
    extractedSkills.forEach((skill) => {
      const skillLower = skill.name.toLowerCase();
      let count = 0;
      
      questions.forEach(q => {
        const questionText = (q.question + ' ' + q.answer).toLowerCase();
        if (questionText.includes(skillLower)) {
          count++;
        }
        // Also check if skill is explicitly listed in question skills
        if (q.skills && q.skills.some(s => 
          s.toLowerCase().includes(skillLower) || 
          skillLower.includes(s.toLowerCase())
        )) {
          count++;
        }
      });
      
      coverage[skill.name] = count;
    });
    
    return coverage;
  }, [extractedSkills, questions]);

  const totalQuestions = questions.length;

  const getImportanceColor = (importance) => {
    switch(importance) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#667eea';
    }
  };

  const getCoverageColor = (covered, total) => {
    if (total === 0) return '#999';
    const percentage = (covered / total) * 100;
    if (percentage >= 50) return '#28a745';
    if (percentage >= 25) return '#ffc107';
    return '#dc3545';
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'technical': return '💻';
      case 'soft': return '🧠';
      case 'domain': return '📚';
      default: return '📋';
    }
  };

  // Group skills by category
  const groupedSkills = useMemo(() => {
    const groups = {
      technical: [],
      soft: [],
      domain: []
    };

    if (!extractedSkills) return groups;

    extractedSkills.forEach(skill => {
      if (groups[skill.category]) {
        groups[skill.category].push(skill);
      }
    });

    return groups;
  }, [extractedSkills]);

  if (!extractedSkills || extractedSkills.length === 0) {
    return null; // Don't show the component at all if no skills
  }

  return (
    <div className="skills-visualization">
      <h3 className="skills-title">📊 Key Skills from Job Description</h3>
      <p className="skills-subtitle">
        AI-extracted skills and their coverage in generated questions
      </p>
      
      {Object.entries(groupedSkills).map(([category, skills]) => {
        if (skills.length === 0) return null;
        
        return (
          <div key={category} className="skills-category">
            <h4 className="category-title">
              {getCategoryIcon(category)} {category.charAt(0).toUpperCase() + category.slice(1)} Skills
            </h4>
            
            <div className="skills-list">
              {skills.map((skill) => {
                const coveredCount = skillCoverage[skill.name] || 0;
                const coveragePercentage = totalQuestions > 0 
                  ? ((coveredCount / totalQuestions) * 100).toFixed(0) 
                  : 0;
                
                return (
                  <div key={skill.name} className="skill-item">
                    <div className="skill-header">
                      <div className="skill-name-section">
                        <span className="skill-name">{skill.name}</span>
                        <span 
                          className="skill-importance-badge"
                          style={{ backgroundColor: getImportanceColor(skill.importance) }}
                        >
                          {skill.importance} priority
                        </span>
                      </div>
                      <div className="skill-stats">
                        <span className="skill-mentions">
                          {skill.mentions} {skill.mentions === 1 ? 'mention' : 'mentions'}
                        </span>
                        <span 
                          className="skill-coverage"
                          style={{ color: getCoverageColor(coveredCount, totalQuestions) }}
                        >
                          {coveredCount}/{totalQuestions} questions ({coveragePercentage}%)
                        </span>
                      </div>
                    </div>
                    <div className="skill-bars">
                      {/* Coverage bar */}
                      <div className="skill-bar-container coverage-bar">
                        <div 
                          className="skill-bar"
                          style={{
                            width: `${coveragePercentage}%`,
                            backgroundColor: getCoverageColor(coveredCount, totalQuestions)
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      
      <div className="skills-summary">
        <p>
          <strong>{extractedSkills.length}</strong> key skills identified by AI
        </p>
        <p>
          High priority skills: <strong>
            {extractedSkills.filter(s => s.importance === 'high').length}
          </strong>
        </p>
        <p>
          Average coverage: <strong>
            {totalQuestions > 0 
              ? ((Object.values(skillCoverage).reduce((a, b) => a + b, 0) / extractedSkills.length / totalQuestions) * 100).toFixed(0)
              : 0}%
          </strong>
        </p>
      </div>
    </div>
  );
};

export default SkillsVisualization;