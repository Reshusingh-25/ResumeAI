import React, { useState, useEffect } from 'react';
import { LayoutDashboard, AlertCircle, TrendingUp, CheckCircle, HelpCircle } from 'lucide-react';

function Report({ user, sessionId, setPage }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReport();
  }, [sessionId]);

  const fetchReport = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/interviews/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch interview report');
      }
      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '15px' }}>
        <div className="spinner"></div>
        <p style={{ color: 'var(--color-primary)' }}>Generating performance scorecard...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-glass)', paddingBottom: '16px' }}>
        <div>
          <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', color: 'var(--color-primary)', fontWeight: 'bold' }}>Performance Report</span>
          <h1 style={{ margin: '4px 0 0 0', fontSize: '2.2rem' }}>{report?.jobRole} Interview Result</h1>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setPage('dashboard')}
          style={{ padding: '10px 20px', fontSize: '0.95rem' }}
        >
          <LayoutDashboard size={16} />
          Go to Dashboard
        </button>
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

      {report && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Overall Performance Card */}
          <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
            <div className="glass-card" style={{
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(31, 40, 51, 0.9), rgba(102, 252, 241, 0.05))',
              borderWidth: '1.5px'
            }}>
              <div style={{
                position: 'relative',
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: `conic-gradient(var(--color-primary) ${report.overallScore * 3.6}deg, rgba(255,255,255,0.05) 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px'
              }}>
                <div style={{
                  width: '102px',
                  height: '102px',
                  borderRadius: '50%',
                  background: 'var(--bg-surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '2.2rem', fontWeight: 'bold' }}>{report.overallScore}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Overall Score</span>
                </div>
              </div>
              
              <div style={{
                color: report.overallScore >= 80 ? 'var(--color-primary)' : report.overallScore >= 60 ? 'var(--color-accent)' : '#ff453a',
                fontWeight: 'bold',
                fontSize: '1.25rem',
                fontFamily: 'var(--font-display)'
              }}>
                {report.overallScore >= 80 ? 'Elite Ready' : report.overallScore >= 60 ? 'Needs Polish' : 'Needs Study'}
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px' }}>Tested on {new Date(report.interviewDate).toLocaleDateString()}</span>
            </div>

            <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', margin: '0 0 16px 0' }}>
                <TrendingUp size={20} />
                AI Comprehensive Assessment
              </h3>
              <p style={{ margin: 0, fontSize: '1rem', whiteSpace: 'pre-line', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                {report.overallFeedback}
              </p>
            </div>
          </div>

          {/* Question Breakdown List */}
          <div>
            <h2 style={{ marginBottom: '20px', fontFamily: 'var(--font-display)' }}>Detailed Answers Breakdown</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {report.feedbacks?.map((fb, idx) => (
                <div key={fb.id} className="glass-card" style={{ padding: '24px', borderLeftWidth: '4px', borderLeftColor: fb.score >= 80 ? 'var(--color-primary)' : fb.score >= 60 ? 'var(--color-accent)' : '#ff453a' }}>
                  <div className="flex-between" style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                    <h4 style={{ margin: 0, color: 'var(--text-primary)', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '1rem' }}>
                      <HelpCircle size={18} style={{ color: 'var(--color-secondary)' }} />
                      Question {idx + 1}
                    </h4>
                    <span style={{
                      fontWeight: 'bold',
                      color: fb.score >= 80 ? 'var(--color-primary)' : fb.score >= 60 ? 'var(--color-accent)' : '#ff453a',
                      background: 'rgba(255,255,255,0.02)',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '0.9rem',
                      border: '1px solid var(--border-light)'
                    }}>
                      Score: {fb.score}/100
                    </span>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Question:</div>
                    <p style={{ margin: 0, fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{fb.questionText}</p>
                  </div>

                  <div style={{ marginBottom: '20px', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.01)' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Your Answer:</div>
                    <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                      "{fb.userAnswer || 'No answer provided.'}"
                    </p>
                  </div>

                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Evaluation Feedback:</div>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5, display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <CheckCircle size={16} style={{ color: 'var(--color-primary)', marginTop: '3px', flexShrink: 0 }} />
                      {fb.feedbackText}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default Report;
