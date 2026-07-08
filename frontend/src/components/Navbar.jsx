import React from 'react';
import { LayoutDashboard, Upload, Briefcase, LogOut, User } from 'lucide-react';

function Navbar({ user, page, setPage, handleLogout }) {
  return (
    <nav style={{
      borderBottom: '1px solid var(--border-glass)',
      background: 'rgba(31, 40, 51, 0.4)',
      backdropFilter: 'blur(10px)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container flex-between" style={{ padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setPage('dashboard')}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: '#0b0c10',
            fontSize: '18px',
            fontFamily: 'var(--font-display)'
          }}>R</div>
          <span style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'var(--font-display)', letterSpacing: '-0.5px' }}>
            Resume<span style={{ color: 'var(--color-primary)' }}>AI</span>
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn ${page === 'dashboard' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            onClick={() => setPage('dashboard')}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>
          
          <button 
            className={`btn ${page === 'upload' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            onClick={() => setPage('upload')}
          >
            <Upload size={16} />
            Upload Resume
          </button>

          <button 
            className={`btn ${page === 'interview' ? 'btn-secondary' : 'btn-outline'}`}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
            onClick={() => setPage('dashboard')} /* Direct back to dashboard to start interview selection */
          >
            <Briefcase size={16} />
            Mock Interview
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <User size={16} style={{ color: 'var(--color-primary)' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{user.username}</span>
          </div>

          <button 
            className="btn btn-outline" 
            style={{ padding: '8px 12px', borderColor: 'rgba(255, 69, 58, 0.3)', color: '#ff453a' }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
