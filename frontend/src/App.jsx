import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ResumeUpload from './pages/ResumeUpload';
import Interview from './pages/Interview';
import Report from './pages/Report';

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard'); // dashboard, upload, interview, report, login
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [reportSessionId, setReportSessionId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    if (token && username) {
      setUser({ token, username });
      setPage('dashboard');
    } else {
      setPage('login');
    }
    setLoading(false);
  }, []);

  const handleLogin = (token, username) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    setUser({ token, username });
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
    setPage('login');
  };

  const startMockInterview = (questions, sessionId) => {
    setActiveQuestions(questions);
    setActiveSessionId(sessionId);
    setPage('interview');
  };

  const viewReport = (sessionId) => {
    setReportSessionId(sessionId);
    setPage('report');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '20px' }}>
        <div className="spinner"></div>
        <p style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}>Loading ResumeAI...</p>
      </div>
    );
  }

  return (
    <>
      {user && <Navbar user={user} page={page} setPage={setPage} handleLogout={handleLogout} />}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {page === 'login' && <Login onLogin={handleLogin} />}
        {page === 'dashboard' && (
          <Dashboard 
            user={user} 
            setPage={setPage} 
            startInterview={startMockInterview} 
            viewReport={viewReport} 
          />
        )}
        {page === 'upload' && (
          <ResumeUpload 
            user={user} 
            setPage={setPage} 
          />
        )}
        {page === 'interview' && (
          <Interview 
            user={user} 
            sessionId={activeSessionId} 
            questions={activeQuestions} 
            viewReport={viewReport} 
          />
        )}
        {page === 'report' && (
          <Report 
            user={user} 
            sessionId={reportSessionId} 
            setPage={setPage} 
          />
        )}
      </main>
    </>
  );
}

export default App;
