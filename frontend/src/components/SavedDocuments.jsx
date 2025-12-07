import React, { useState, useEffect, useCallback } from 'react';
import { getSavedDocuments, deleteSavedDocument } from '../services/authService';
import CustomAlert from './CustomAlert';
import CustomConfirm from './CustomConfirm';

const SavedDocuments = ({ onSelectDocument, onClose }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resume');
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const [confirmConfig, setConfirmConfig] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  const showAlert = useCallback((title, message, type = 'info') => {
    setAlertConfig({ isOpen: true, title, message, type });
  }, []);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getSavedDocuments();
      setDocuments(response.documents || []);
    } catch (error) {
      console.error('Failed to load saved documents:', error);
      showAlert('Error', 'Failed to load saved documents', 'error');
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const showConfirm = (title, message, onConfirm) => {
    setConfirmConfig({ isOpen: true, title, message, onConfirm });
  };

  const handleDelete = async (documentId, name) => {
    showConfirm(
      'Delete Document',
      `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      async () => {
        try {
          await deleteSavedDocument(documentId);
          await loadDocuments();
          showAlert('Deleted', 'Document deleted successfully', 'success');
        } catch (error) {
          showAlert('Error', 'Failed to delete document', 'error');
        }
      }
    );
  };

  const handleUseDocument = (doc) => {
    onSelectDocument(doc);
    onClose();
  };

  const filteredDocuments = documents.filter(doc => doc.type === activeTab);

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  return (
    <>
      <div className="saved-documents-panel">
        <div className="saved-documents-header">
          <h2>📁 Saved Documents</h2>
          <button className="close-saved-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="saved-tabs">
          <button
            className={`saved-tab ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveTab('resume')}
          >
            📄 Resumes ({documents.filter(d => d.type === 'resume').length})
          </button>
          <button
            className={`saved-tab ${activeTab === 'job_description' ? 'active' : ''}`}
            onClick={() => setActiveTab('job_description')}
          >
            💼 Job Descriptions ({documents.filter(d => d.type === 'job_description').length})
          </button>
        </div>

        <div className="saved-content">
          {loading ? (
            <div className="loading-saved">
              <div className="spinner-small"></div>
              <p>Loading documents...</p>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="no-saved-documents">
              <p>No saved {activeTab === 'resume' ? 'resumes' : 'job descriptions'} yet</p>
              <p className="hint">Upload and save documents to access them anytime</p>
            </div>
          ) : (
            <div className="saved-list">
              {filteredDocuments.map((doc) => (
                <div key={doc.documentId} className="saved-document-item">
                  <div className="saved-doc-info">
                    <div className="saved-doc-icon">
                      {doc.type === 'resume' ? '📄' : '💼'}
                    </div>
                    <div className="saved-doc-details">
                      <h4>{doc.name}</h4>
                      <p className="saved-doc-date">Saved {formatDate(doc.savedAt)}</p>
                      {doc.tags && doc.tags.length > 0 && (
                        <div className="saved-doc-tags">
                          {doc.tags.map((tag, idx) => (
                            <span key={idx} className="saved-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="saved-doc-actions">
                    <button
                      className="use-doc-btn"
                      onClick={() => handleUseDocument(doc)}
                      title="Use this document"
                    >
                      ✓ Use
                    </button>
                    <button
                      className="delete-doc-btn"
                      onClick={() => handleDelete(doc.documentId, doc.name)}
                      title="Delete document"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />

      <CustomConfirm
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
      />
    </>
  );
};

export default SavedDocuments;