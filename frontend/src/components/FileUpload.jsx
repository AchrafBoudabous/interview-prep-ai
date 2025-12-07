import React, { useState } from 'react';
import { extractTextFromFile } from '../utils/fileUtils';
import { saveDocument } from '../services/authService';
import CustomAlert from './CustomAlert';

const FileUpload = ({ onFileProcessed, label, accept, type }) => {
  const [file, setFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [alertConfig, setAlertConfig] = useState({ isOpen: false, title: '', message: '', type: 'info' });

  const showAlert = (title, message, alertType = 'info') => {
    setAlertConfig({ isOpen: true, title, message, type: alertType });
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  const handleFile = async (selectedFile) => {
    setError('');
    setFile(selectedFile);
    setProcessing(true);

    try {
      const text = await extractTextFromFile(selectedFile);
      setExtractedText(text);
      onFileProcessed(text, selectedFile.name);
    } catch (err) {
      setError(err.message);
      setFile(null);
      setExtractedText('');
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveDocument = async () => {
    if (!extractedText || !file) {
      showAlert('Error', 'No document to save', 'error');
      return;
    }

    try {
      const docType = type === 'resume' ? 'resume' : 'job_description';
      await saveDocument(docType, file.name, extractedText);
      showAlert('Saved!', `${type === 'resume' ? 'Resume' : 'Job description'} saved successfully`, 'success');
    } catch (error) {
      showAlert('Error', error.message || 'Failed to save document', 'error');
    }
  };

  return (
    <>
      <div className="file-upload-container">
        <label className={`file-upload-label ${dragging ? 'dragging' : ''}`}>
          <div
            className="upload-box"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            {processing ? (
              <div className="processing">
                <div className="spinner-small"></div>
                <p>Processing file...</p>
              </div>
            ) : file ? (
              <div className="file-selected">
                <span className="checkmark">✓</span>
                <span>{file.name}</span>
                {extractedText && (
                  <button
                    type="button"
                    className="save-document-btn"
                    onClick={handleSaveDocument}
                  >
                    💾 Save for Later
                  </button>
                )}
              </div>
            ) : (
              <div className="upload-prompt">
                <span className="upload-icon">📄</span>
                <p>{label}</p>
                <p className="upload-hint">or drag and drop</p>
                <p className="upload-hint">{accept}</p>
              </div>
            )}
          </div>
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </label>
        {error && <p className="error-message">{error}</p>}
      </div>

      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </>
  );
};

export default FileUpload;