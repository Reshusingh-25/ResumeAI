import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, HelpCircle, AlertTriangle, ArrowLeft } from 'lucide-react';

function ResumeUpload({ user, setPage }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [error, setError] = useState('');

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setError('');
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    setError('');
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (file) => {
    if (!file) return;
    const extension = file.name.split('.').pop().toLowerCase();
    if (extension !== 'pdf' && extension !== 'docx') {
      setError('Only PDF and DOCX files are supported!');
      return;
    }
    setFile(file);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    
    // Simulate multi-stage loading message updates
    const stages = [
      'Extracting text structure from file...',
      'Running NLP Named Entity Recognition (NER)...',
      'Matching profile against ATS role criteria...',
      'Checking syntactic and grammar structures...',
      'Finalizing analysis results...'
    ];
    
    let stageIndex = 0;
    setLoadingStage(stages[0]);
    const stageInterval = setInterval(() => {
      stageIndex++;
      if (stageIndex < stages.length) {
        setLoadingStage(stages[stageIndex]);
      }
    }, 1500);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8080/api/resumes/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload and analyze resume');
      }

      clearInterval(stageInterval);
      setResumeData(data);
    } catch (err) {
      clearInterval(stageInterval);
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // Convert comma separated string to array safely
  const getArrayFromString = (str) => {
    if (!str) return [];
    return str.split(',').map(s => s.trim()).filter(s => s.length > 0);
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '15px' }}>
        <button 
          className="btn btn-outline" 
          style={{ padding: '8px 12px' }}
          onClick={() => {
            if (resumeData) {
              setResumeData(null);
              setFile(null);
            } else {
              setPage('dashboard');
            }
          }}
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <div>
          <h1 style={{ margin: 0, fontSize: '2.2rem' }}>Resume ATS Analyzer</h1>
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(255, 69, 58, 0.1)',
          border: '1px solid rgba(255, 69, 58, 0.3)',
          borderRadius: '8px',
          padding: '12px',
          color: '#ff453a',
          marginBottom: '24px'
        }}>
          {error}
        </div>
      )}

      {!resumeData ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Upload Drop Zone */}
          <div 
            className="glass-card"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            style={{
              width: '100%',
              maxWidth: '700px',
              padding: '60px 40px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderStyle: 'dashed',
              borderWidth: '2px',
              borderColor: file ? 'var(--color-primary)' : 'var(--border-glass)',
              cursor: 'pointer',
              textAlign: 'center',
              background: 'rgba(31, 40, 51, 0.3)'
            }}
          >
            <input 
              type="file" 
              id="resume-file" 
              style={{ display: 'none' }} 
              onChange={handleFileChange}
              accept=".pdf,.docx"
            />
            <label htmlFor="resume-file" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{
                background: 'rgba(102, 252, 241, 0.1)',
                padding: '20px',
                borderRadius: '50%',
                color: file ? 'var(--color-primary)' : 'var(--text-secondary)',
                marginBottom: '20px'
              }}>
                <Upload size={40} />
              </div>
              <h3 style={{ margin: '0 0 10px 0', fontFamily: 'var(--font-display)' }}>
                {file ? file.name : 'Drag & Drop Your Resume here'}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>
                {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Supports PDF and DOCX files up to 10MB'}
              </p>
            </label>
          </div>

          {file && !uploading && (
            <button 
              className="btn btn-primary" 
              style={{ marginTop: '30px', padding: '14px 40px', fontSize: '1.1rem' }}
              onClick={handleUpload}
            >
              Analyze Resume
            </button>
          )}

          {uploading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '40px', gap: '15px' }}>
              <div className="spinner"></div>
              <p style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-display)', fontWeight: 500 }}>
                {loadingStage}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Report Breakdown view */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Header Contact Block */}
          <div className="glass-card" style={{ padding: '32px' }}>
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <h2 style={{ margin: '0 0 8px 0', color: 'var(--color-primary)' }}>{resumeData.parsedName || 'Candidate Profile'}</h2>
                <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '0.95rem', flexWrap: 'wrap' }}>
                  <span>Email: {resumeData.parsedEmail || 'Not found'}</span>
                  <span>Phone: {resumeData.parsedPhone || 'Not found'}</span>
                  <span>File: {resumeData.fileName}</span>
                </div>
              </div>
              
              {/* ATS Circle score */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  position: 'relative',
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: `conic-gradient(var(--color-primary) ${resumeData.atsScore * 3.6}deg, rgba(255,255,255,0.05) 0deg)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <div style={{
                    width: '84px',
                    height: '84px',
                    borderRadius: '50%',
                    background: 'var(--bg-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{resumeData.atsScore}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>ATS Score</span>
                  </div>
                </div>
                
                <div>
                  <div style={{
                    color: resumeData.atsScore >= 80 ? 'var(--color-primary)' : resumeData.atsScore >= 60 ? 'var(--color-accent)' : '#ff453a',
                    fontWeight: 'bold',
                    fontSize: '1.2rem',
                    marginBottom: '4px'
                  }}>
                    {resumeData.atsScore >= 80 ? 'Excellent Match!' : resumeData.atsScore >= 60 ? 'Moderate Match' : 'Weak Match'}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Optimized for tech job pipelines</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid-2">
            {/* Missing Keywords & Parsed Skills */}
            <div className="glass-card" style={{ padding: '32px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', color: '#ff453a' }}>
                <AlertTriangle size={20} />
                Missing Keywords (Critical)
              </h3>
              {getArrayFromString(resumeData.missingKeywords).length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '20px 0' }}>
                  {getArrayFromString(resumeData.missingKeywords).map((keyword, i) => (
                    <span key={i} style={{ background: 'rgba(255, 69, 58, 0.1)', border: '1px solid rgba(255, 69, 58, 0.3)', borderRadius: '20px', padding: '6px 14px', fontSize: '0.85rem', color: '#ff453a', fontWeight: 500 }}>
                      {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', margin: '20px 0' }}>No critical missing keywords! Your resume matches the key criteria.</p>
              )}

              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', color: 'var(--color-primary)', marginTop: '40px' }}>
                <CheckCircle size={20} />
                Skills Extracted
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '20px 0' }}>
                {getArrayFromString(resumeData.parsedSkills).map((skill, i) => (
                  <span key={i} style={{ background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.25)', borderRadius: '20px', padding: '6px 14px', fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Improvement Recommendations */}
            <div className="glass-card" style={{ padding: '32px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
                <HelpCircle size={20} style={{ color: 'var(--color-secondary)' }} />
                Improvement Suggestions
              </h3>
              
              <div style={{ marginTop: '20px' }}>
                {resumeData.improvementSuggestions ? (
                  resumeData.improvementSuggestions.split('\n').map((line, i) => (
                    <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '16px', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>•</span>
                      <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{line.replace(/^[•\-\*]\s*/, '')}</p>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>No suggestions available.</p>
                )}
              </div>

              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', marginTop: '40px' }}>
                <FileText size={20} style={{ color: 'var(--color-accent)' }} />
                Grammar & Structure Check
              </h3>
              <p style={{ marginTop: '20px', background: 'rgba(255, 255, 255, 0.02)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)', fontSize: '0.95rem' }}>
                {resumeData.grammarAnalysis}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeUpload;
