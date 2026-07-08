import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, HelpCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

function Interview({ user, sessionId, questions, viewReport }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);
  const chatEndRef = useRef(null);

  // Initialize chat with first question
  useEffect(() => {
    if (questions && questions.length > 0) {
      setChatHistory([
        {
          sender: 'ai',
          text: `Welcome to your mock interview session! I will ask you ${questions.length} technical questions. Here is the first question:`,
          type: 'intro'
        },
        {
          sender: 'ai',
          text: questions[0],
          type: 'question'
        }
      ]);
    }
  }, [questions]);

  // Scroll to bottom when chat updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const startVoiceRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setCurrentAnswer(prev => prev + (prev ? ' ' : '') + transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSendAnswer = async (e) => {
    e.preventDefault();
    if (!currentAnswer.trim() || loading) return;

    const answerText = currentAnswer.trim();
    setCurrentAnswer('');
    setLoading(true);

    // Add user message to chat history immediately
    setChatHistory(prev => [...prev, { sender: 'user', text: answerText }]);

    try {
      // Post answer to backend to get evaluation
      const response = await fetch('http://localhost:8080/api/interviews/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          sessionId,
          question: questions[currentIdx],
          answer: answerText
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit answer');
      }

      // Add feedback response
      setChatHistory(prev => [...prev, {
        sender: 'ai',
        text: `Score: ${data.score}/100\nFeedback: ${data.feedbackText}`,
        type: 'feedback',
        score: data.score
      }]);

      const nextIdx = currentIdx + 1;
      if (nextIdx < questions.length) {
        setCurrentIdx(nextIdx);
        // Add next question after brief delay
        setTimeout(() => {
          setChatHistory(prev => [...prev, {
            sender: 'ai',
            text: questions[nextIdx],
            type: 'question'
          }]);
        }, 800);
      } else {
        // Last question answered
        setTimeout(() => {
          setChatHistory(prev => [...prev, {
            sender: 'ai',
            text: "All questions have been answered. Click the button below to finish the interview and generate your performance report!",
            type: 'finish'
          }]);
        }, 800);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFinishInterview = async () => {
    setCompleting(true);
    try {
      const response = await fetch(`http://localhost:8080/api/interviews/${sessionId}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to complete interview');
      }

      viewReport(sessionId);
    } catch (err) {
      alert(err.message);
      setCompleting(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', height: '80vh', maxWidth: '900px' }}>
      <h2 style={{ marginBottom: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px', fontFamily: 'var(--font-display)' }}>
        AI Mock Interview Session
      </h2>

      {/* Chat Area */}
      <div className="glass-card" style={{
        flex: 1,
        padding: '24px',
        overflowY: 'auto',
        marginBottom: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        background: 'rgba(31, 40, 51, 0.4)'
      }}>
        {chatHistory.map((msg, i) => {
          const isAi = msg.sender === 'ai';
          const isFeedback = msg.type === 'feedback';
          return (
            <div 
              key={i} 
              style={{
                display: 'flex',
                justifyContent: isAi ? 'flex-start' : 'flex-end',
                width: '100%'
              }}
            >
              <div style={{
                maxWidth: '75%',
                padding: '14px 20px',
                borderRadius: '16px',
                borderTopLeftRadius: isAi ? '4px' : '16px',
                borderTopRightRadius: isAi ? '16px' : '4px',
                background: isAi 
                  ? (isFeedback ? 'rgba(31, 40, 51, 0.9)' : 'var(--bg-surface)') 
                  : 'rgba(102, 252, 241, 0.1)',
                border: isAi 
                  ? (isFeedback 
                      ? `1px solid ${msg.score >= 80 ? 'rgba(102, 252, 241, 0.3)' : msg.score >= 60 ? 'rgba(197, 160, 89, 0.3)' : 'rgba(255, 69, 58, 0.3)'}` 
                      : '1px solid var(--border-light)')
                  : '1px solid rgba(102, 252, 241, 0.3)',
                color: isAi ? 'var(--text-primary)' : 'var(--color-primary)'
              }}>
                {isFeedback && (
                  <div style={{ 
                    fontWeight: 'bold', 
                    color: msg.score >= 80 ? 'var(--color-primary)' : msg.score >= 60 ? 'var(--color-accent)' : '#ff453a',
                    marginBottom: '6px',
                    fontSize: '0.95rem'
                  }}>
                    {msg.text.split('\n')[0]}
                  </div>
                )}
                <p style={{ margin: 0, whiteSpace: 'pre-line', fontSize: '0.95rem', lineHeight: 1.5 }}>
                  {isFeedback ? msg.text.substring(msg.text.indexOf('\n') + 1) : msg.text}
                </p>
              </div>
            </div>
          );
        })}
        {loading && (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '10px 16px', borderRadius: '12px', background: 'var(--bg-surface)', width: 'fit-content' }}>
            <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Interviewer is evaluating your response...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input controls */}
      {currentIdx < questions.length ? (
        <form onSubmit={handleSendAnswer} style={{ display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <textarea 
              placeholder="Type your answer in detail here..." 
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              style={{
                width: '100%',
                height: '70px',
                resize: 'none',
                paddingRight: '60px',
                background: 'rgba(11, 12, 16, 0.7)'
              }}
              required
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendAnswer(e);
                }
              }}
            />
            {/* Voice input button */}
            <button 
              type="button"
              onClick={startVoiceRecognition}
              style={{
                position: 'absolute',
                right: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: isListening ? '#ff453a' : 'var(--color-primary)',
                cursor: 'pointer',
                padding: 0
              }}
              title={isListening ? "Listening..." : "Speak Answer"}
              disabled={loading}
            >
              {isListening ? <MicOff size={22} className="animate-pulse" /> : <Mic size={22} />}
            </button>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '70px', height: '70px', borderRadius: '8px', padding: 0 }}
            disabled={loading || !currentAnswer.trim()}
          >
            <Send size={20} />
          </button>
        </form>
      ) : (
        /* Finished layout block */
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button 
            className="btn btn-primary animate-bounce"
            style={{ padding: '16px 40px', fontSize: '1.1rem', gap: '12px' }}
            onClick={handleFinishInterview}
            disabled={completing}
          >
            {completing ? (
              <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }} />
            ) : (
              <>
                <CheckCircle2 size={20} />
                Generate Performance Report
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

export default Interview;
