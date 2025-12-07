import React, { useState, useEffect } from 'react';
import { getRecentItems } from '../services/authService';

const RecentlyUsed = ({ onSelectResume, onSelectJobDescription }) => {
  const [recentResumes, setRecentResumes] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resumes'); // 'resumes' or 'jobs'

  useEffect(() => {
    loadRecentItems();
  }, []);

  const loadRecentItems = async () => {
    try {
      const data = await getRecentItems();
      setRecentResumes(data.recentResumes || []);
      setRecentJobs(data.recentJobDescriptions || []);
    } catch (error) {
      console.error('Failed to load recent items:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="recently-used">
        <h3>📋 Recently Used</h3>
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  if (recentResumes.length === 0 && recentJobs.length === 0) {
    return null; // Don't show if no recent items
  }

  return (
    <div className="recently-used">
      <h3>📋 Recently Used</h3>
      
      <div className="recent-tabs">
        <button
          className={`recent-tab ${activeTab === 'resumes' ? 'active' : ''}`}
          onClick={() => setActiveTab('resumes')}
        >
          Résumés ({recentResumes.length})
        </button>
        <button
          className={`recent-tab ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          Job Descriptions ({recentJobs.length})
        </button>
      </div>

      <div className="recent-content">
        {activeTab === 'resumes' && (
          <div className="recent-list">
            {recentResumes.length === 0 ? (
              <p className="no-items">No recent résumés</p>
            ) : (
              recentResumes.map((resume, index) => (
                <div key={index} className="recent-item" onClick={() => onSelectResume(resume.text, resume.name)}>
                  <div className="recent-item-info">
                    <span className="recent-item-name">📄 {resume.name}</span>
                    <span className="recent-item-date">{formatDate(resume.uploadedAt)}</span>
                  </div>
                  <button className="recent-item-btn">Use</button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="recent-list">
            {recentJobs.length === 0 ? (
              <p className="no-items">No recent job descriptions</p>
            ) : (
              recentJobs.map((job, index) => (
                <div key={index} className="recent-item" onClick={() => onSelectJobDescription(job.text, job.title)}>
                  <div className="recent-item-info">
                    <span className="recent-item-name">💼 {job.title}</span>
                    <span className="recent-item-date">{formatDate(job.addedAt)}</span>
                  </div>
                  <button className="recent-item-btn">Use</button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentlyUsed;