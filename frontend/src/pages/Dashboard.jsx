import React, { useState, useEffect } from 'react';
import { Upload, Play, FileText, CheckCircle2, AlertCircle, Award } from 'lucide-react';

function Dashboard({ user, setPage, startInterview, viewReport }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState('Java Developer');
  const [startingInterview, setStartingInterview] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartInterview = async () => {
    setStartingInterview(true);
    setError('');
    try {
      const response = await fetch('http://localhost:8080/api/interviews/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ jobRole: selectedRole })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start interview');
      }

      startInterview(data.questions, data.sessionId);
    } catch (err) {
      setError(err.message);
      setStartingInterview(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '15px' }}>
        <div className="spinner"></div>
        <p style={{ color: 'var(--color-primary)' }}>Loading dashboard analytics...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ marginBottom: '8px', fontSize: '2.5rem' }}>Welcome Back, {user.username}!</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Track your preparation level, resume optimization, and mock interview performance.</p>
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

      {/* Metrics Row */}
      <div className="grid-3" style={{ marginBottom: '32px' }}>
        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            background: 'rgba(102, 252, 241, 0.1)',
            padding: '12px',
            borderRadius: '12px',
            color: 'var(--color-primary)'
          }}>
            <FileText size={32} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Latest ATS Score</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
              {stats?.latestResumeScore ? `${stats.latestResumeScore}/100` : 'N/A'}
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            background: 'rgba(69, 243, 255, 0.1)',
            padding: '12px',
            borderRadius: '12px',
            color: 'var(--color-secondary)'
          }}>
            <Award size={32} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Interviews Practiced</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats?.totalInterviews || 0}</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            background: 'rgba(197, 160, 89, 0.1)',
            padding: '12px',
            borderRadius: '12px',
            color: 'var(--color-accent)'
          }}>
            <CheckCircle2 size={32} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Avg Interview Score</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--color-accent)' }}>
              {stats?.averageInterviewScore ? `${stats.averageInterviewScore}/100` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '32px' }}>
        {/* Mock Interview Launch Card */}
        <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Play size={22} style={{ color: 'var(--color-primary)' }} />
              AI Mock Interview
            </h2>
            <p>Select a job role, and our AI will generate personalized technical questions based on your resume and target role. Conduct the interview in a chat context and get visual scores.</p>
            
            <div style={{ margin: '24px 0' }}>
              <label>Select Target Job Role</label>
              <select 
                value={selectedRole} 
                onChange={(e) => setSelectedRole(e.target.value)}
                style={{ cursor: 'pointer' }}
              >
                <option value="Java Developer">Java Developer</option>
                <option value="AI/ML Engineer">AI/ML Engineer</option>
                <option value="Web Developer">Web Developer</option>
              </select>
            </div>
          </div>
          
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '14px' }}
            onClick={handleStartInterview}
            disabled={startingInterview}
          >
            {startingInterview ? (
              <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
            ) : 'Start Mock Interview'}
          </button>
        </div>

        {/* Recommended Skills & Resume CTA Card */}
        <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Upload size={22} style={{ color: 'var(--color-primary)' }} />
              Resume Optimizer
            </h2>
            
            {stats?.totalResumes === 0 ? (
              <p>You haven't uploaded a resume yet. Upload your resume (PDF/DOCX) to parse key details, calculate your ATS score, detect missing keywords, and get custom recommendations.</p>
            ) : (
              <div>
                <p style={{ marginBottom: '16px' }}>Based on your parsed resume, here are the most recommended skills you should consider adding to boost your ATS score:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
                  {stats?.recommendedSkills?.map((skill, i) => (
                    <span 
                      key={i} 
                      style={{
                        background: 'rgba(102, 252, 241, 0.08)',
                        border: '1px solid rgba(102, 252, 241, 0.25)',
                        borderRadius: '20px',
                        padding: '6px 14px',
                        fontSize: '0.85rem',
                        color: 'var(--color-primary)',
                        fontWeight: 500
                      }}
                    >
                      + {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <button 
            className="btn btn-secondary" 
            style={{ width: '100%', padding: '14px' }}
            onClick={() => setPage('upload')}
          >
            <Upload size={16} />
            {stats?.totalResumes === 0 ? 'Upload Resume' : 'Analyze Another Resume'}
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-card" style={{ padding: '32px' }}>
        <h2 style={{ marginBottom: '20px' }}>Recent Mock Interviews</h2>
        {stats?.recentInterviews && stats.recentInterviews.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Date</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Job Role</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Overall Score</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentInterviews.map((session) => (
                  <tr key={session.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.02)', hover: { background: 'rgba(255,255,255,0.01)' } }}>
                    <td style={{ padding: '16px' }}>{new Date(session.interviewDate).toLocaleDateString()}</td>
                    <td style={{ padding: '16px', fontWeight: 500 }}>{session.jobRole}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        color: session.overallScore >= 80 ? 'var(--color-primary)' : session.overallScore >= 60 ? 'var(--color-accent)' : '#ff453a',
                        fontWeight: 'bold'
                      }}>
                        {session.overallScore}/100
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                        onClick={() => viewReport(session.id)}
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
            <AlertCircle size={32} style={{ marginBottom: '10px' }} />
            <p>No interview history found. Start a mock interview above to see your scores here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
