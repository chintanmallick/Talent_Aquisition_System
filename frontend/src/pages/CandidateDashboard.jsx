import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const styles = {
  container: { display: 'flex', height: '100vh', width: '100vw', background: 'var(--bg-color)', overflow: 'hidden' },
  sidebar: { width: '240px', background: '#0C4A6E', color: 'white', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  logoArea: { padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'relative' },
  badge: { background: 'var(--candidate-primary)', padding: '4px 8px', borderRadius: '12px', fontSize: '12px', marginTop: '10px', display: 'inline-block' },
  navItem: { padding: '15px 20px', cursor: 'pointer', transition: '0.2s ease', borderLeft: '4px solid transparent' },
  activeNav: { background: '#0284C7', borderLeft: '4px solid white' },
  content: { flex: 1, padding: '30px', overflowY: 'auto', position: 'relative' },
  card: { background: 'var(--card-bg)', borderRadius: 'var(--card-radius)', padding: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.08)', marginBottom: '20px' },
  pill: { background: '#E0F2FE', color: 'var(--candidate-primary)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', marginRight: '5px', display: 'inline-block' },
  button: { background: 'var(--candidate-primary)', color: 'white', border: 'none', padding: '10px 15px', borderRadius: 'var(--btn-radius)', cursor: 'pointer', transition: '0.2s', fontWeight: 'bold' },
  ghostBtn: { background: 'transparent', color: 'var(--candidate-primary)', border: '1px solid var(--candidate-primary)', padding: '10px 15px', borderRadius: 'var(--btn-radius)', cursor: 'pointer', fontWeight: 'bold', marginLeft: '10px' },
  input: { width: '100%', padding: '12px', margin: '5px 0 15px', borderRadius: 'var(--input-radius)', border: '1px solid var(--border-color)', outline: 'none' },
  uploadZone: { border: '2px dashed var(--candidate-primary)', padding: '40px', textAlign: 'center', borderRadius: '16px', background: '#F0F9FF', cursor: 'pointer' },
  chatBox: { display: 'flex', flexDirection: 'column', height: '600px', border: '1px solid var(--border-color)', borderRadius: 'var(--card-radius)' },
  chatLog: { flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' },
  chatInputArea: { display: 'flex', padding: '15px', borderTop: '1px solid var(--border-color)', background: 'white' },
  bubbleRight: { alignSelf: 'flex-end', background: 'var(--candidate-primary)', color: 'white', padding: '12px 16px', borderRadius: '16px 16px 0 16px', maxWidth: '70%' },
  bubbleLeft: { alignSelf: 'flex-start', background: '#F3F4F6', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px 16px 16px 0', maxWidth: '70%', whiteSpace: 'pre-wrap' },
  toast: { position: 'fixed', top: '20px', right: '20px', background: '#16A34A', color: 'white', padding: '12px 24px', borderRadius: '8px', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }
};

export default function CandidateDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Browse Jobs');
  const [toast, setToast] = useState('');
  
  const [jobs, setJobs] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [search, setSearch] = useState('');

  // ── Resume state ──
  const [resumeInfo, setResumeInfo] = useState({
    has_resume: false,
    filename: null,
    skills: null
  });
  const [resumeBlobUrl, setResumeBlobUrl] = useState(null);

  // Profile
  const [profile, setProfile] = useState({
    name: '', email: '',
    experience_years: '', skills: ''
  });
  
  // Notifications
  const [readNotifs, setReadNotifs] = useState([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Chat
  const [chatLog, setChatLog] = useState([{
    role: 'assistant',
    message: 'Hello! I am your AI Guide. I can help you understand roles or practice interview questions.'
  }]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // ── Load resume info ──
  const loadResumeInfo = async () => {
    try {
      const res = await api.get('/candidates/my-resume-info');
      setResumeInfo(res.data);
    } catch (e) { }
  };

  // ── Fetch resume as blob and create object URL ──
  // This works with JWT auth because it goes through
  // the axios instance which already has the token header
  const loadResumeBlob = async () => {
    try {
      const res = await api.get('/candidates/my-resume', {
        responseType: 'blob'
      });
      // Revoke previous blob URL to free memory
      if (resumeBlobUrl) URL.revokeObjectURL(resumeBlobUrl);
      const url = URL.createObjectURL(res.data);
      setResumeBlobUrl(url);
    } catch (e) { }
  };

  const loadData = async () => {
    try {
      const [jobsRes, appsRes, basicProfRes, profRes] = await Promise.all([
        api.get('/jobs/'),
        api.get('/candidates/my-applications'),
        api.get('/auth/profile'),
        api.get('/candidates/profile')
      ]);
      setJobs(jobsRes.data);
      setMyApps(appsRes.data);
      setProfile({
        name: basicProfRes.data.name,
        email: basicProfRes.data.email,
        experience_years: profRes.data.experience_years,
        skills: profRes.data.skills
      });
    } catch (e) { }
  };

  useEffect(() => {
    loadData();
    loadResumeInfo();
  }, []);

  // ── When My Resume tab opens, reload info and blob ──
  useEffect(() => {
    if (activeTab === 'My Resume') {
      loadResumeInfo();
      loadResumeBlob();
    }
  }, [activeTab]);

  // ── Cleanup blob URL on unmount ──
  useEffect(() => {
    return () => {
      if (resumeBlobUrl) URL.revokeObjectURL(resumeBlobUrl);
    };
  }, [resumeBlobUrl]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      await api.post('/candidates/upload-resume', fd);
      showToast('✅ Resume uploaded successfully!');
      await loadResumeInfo();
      await loadResumeBlob();
      loadData();
    } catch (err) {
      showToast('❌ Upload failed. Please try again.');
    }
  };

  const handleApply = async (jobId) => {
    try {
      const res = await api.post(`/candidates/apply/${jobId}`);
      showToast(`✅ Applied! Score: ${res.data.score}%`);
      loadData();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Apply failed.';
      showToast(`❌ ${msg}`);
    }
  };
  
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/candidates/profile', {
        experience_years: parseFloat(profile.experience_years) || 0,
        skills: profile.skills
      });
      showToast('✅ Profile updated!');
    } catch (err) { }
  };

  const sendChat = async (msg) => {
    if (!msg.trim()) return;
    setChatInput('');
    setChatLog(prev => [...prev, { role: 'user', message: msg }]);
    setIsTyping(true);
    try {
      const res = await api.post('/chat/candidate', { message: msg });
      setChatLog(prev => [
        ...prev,
        { role: 'assistant', message: res.data.reply }
      ]);
    } catch (e) {
      setChatLog(prev => [
        ...prev,
        { role: 'assistant', message: 'Something went wrong. Please try again.' }
      ]);
    } finally {
      setIsTyping(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({
        behavior: 'smooth'
      }), 100);
    }
  };

  const filteredJobs = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    (j.required_skills || '').toLowerCase().includes(search.toLowerCase())
  );

  const notifs = myApps.filter(a =>
    ['Shortlisted', 'Interview Scheduled'].includes(a.status)
  );
  const unreadCount = notifs.filter(
    n => !readNotifs.includes(n.job_id)
  ).length;

  const statusColor = (status) => {
    if (status === 'Interview Scheduled') return '#854D0E';
    if (status === 'Shortlisted') return '#166534';
    return 'var(--text-muted)';
  };

  const statusBg = (status) => {
    if (status === 'Interview Scheduled') return '#FEF9C3';
    if (status === 'Shortlisted') return '#DCFCE7';
    return '#F3F4F6';
  };

  return (
    <div style={styles.container}>
      {toast && <div style={styles.toast}>{toast}</div>}
      
      {/* ── SIDEBAR ── */}
      <div style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: '32px' }}>🤖</div>
              <div style={{
                fontWeight: 'bold',
                fontSize: '18px',
                marginTop: '5px'
              }}>
                TA System
              </div>
              <div style={styles.badge}>Candidate</div>
            </div>

            {/* Notification bell */}
            <div
              style={{
                position: 'relative',
                cursor: 'pointer',
                fontSize: '24px'
              }}
              onClick={() => {
                setShowNotifMenu(!showNotifMenu);
                setReadNotifs([
                  ...new Set([
                    ...readNotifs,
                    ...notifs.map(n => n.job_id)
                  ])
                ]);
              }}
            >
              🔔
              {unreadCount > 0 && (
                <div style={{
                  position: 'absolute', top: 0, right: 0,
                  background: 'red', width: 12, height: 12,
                  borderRadius: '50%',
                  border: '2px solid #0C4A6E'
                }} />
              )}
            </div>
          </div>
        </div>

        {/* Notification dropdown */}
        {showNotifMenu && (
          <div style={{
            position: 'absolute',
            top: '80px', left: '230px',
            background: 'white', color: 'black',
            width: '300px', borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 50, padding: '15px'
          }}>
            <h4 style={{ margin: '0 0 10px 0' }}>Notifications</h4>
            {notifs.length === 0 && (
              <p style={{
                margin: 0,
                color: 'gray',
                fontSize: '14px'
              }}>
                No new updates.
              </p>
            )}
            {notifs.map((n, i) => (
              <div key={i} style={{
                fontSize: '13px',
                padding: '10px',
                borderBottom: '1px solid #EEE',
                background: readNotifs.includes(n.job_id)
                  ? 'transparent'
                  : '#F0F9FF'
              }}>
                Your application for{' '}
                <strong>{n.job_title}</strong> is {n.status}!
                {n.interview_details && (
                  <div>
                    <br />
                    <em>{n.interview_details}</em>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Nav items */}
        <div style={{ flex: 1, marginTop: '20px' }}>
          {['Browse Jobs', 'My Resume', 'My Applications',
            'Profile', 'Chat with AI'].map(tab => (
            <div
              key={tab}
              style={{
                ...styles.navItem,
                ...(activeTab === tab ? styles.activeNav : {})
              }}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'Browse Jobs'     && '💼 '}
              {tab === 'My Resume'       && '📄 '}
              {tab === 'My Applications' && '📋 '}
              {tab === 'Profile'         && '👤 '}
              {tab === 'Chat with AI'    && '🤖 '}
              {tab}
            </div>
          ))}
        </div>
        
        <div style={{
          padding: '20px',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ marginBottom: '10px', fontSize: '14px' }}>
            {profile.name || localStorage.getItem('name')}
          </div>
          <button
            style={{
              ...styles.button,
              width: '100%',
              background: 'rgba(255,255,255,0.1)'
            }}
            onClick={() => {
              localStorage.clear();
              navigate('/login');
            }}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={styles.content}>

        {/* ── BROWSE JOBS TAB ── */}
        {activeTab === 'Browse Jobs' && (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ marginTop: 0 }}>Browse Jobs</h2>
            <input
              style={styles.input}
              placeholder="Search by title or skills..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {filteredJobs.length === 0 && (
              <div style={{
                ...styles.card,
                textAlign: 'center',
                padding: '40px',
                color: 'var(--text-muted)'
              }}>
                No jobs found matching your search.
              </div>
            )}
            {filteredJobs.map(job => {
              const applied = myApps.find(a => a.job_id === job.id);
              return (
                <div key={job.id} style={styles.card}>
                  <h3 style={{ margin: '0 0 10px 0' }}>
                    {job.title}
                  </h3>
                  <div style={{ marginBottom: '10px' }}>
                    <span style={styles.pill}>
                      📍 {job.location || 'Remote'}
                    </span>
                    <span style={styles.pill}>
                      💼 {job.experience || 'Any'}
                    </span>
                  </div>
                  <p style={{
                    color: 'var(--text-muted)',
                    fontSize: '14px',
                    margin: '0 0 15px 0',
                    lineHeight: '1.5'
                  }}>
                    {job.description?.slice(0, 150)}...
                  </p>
                  <div style={{ marginBottom: '20px' }}>
                    {(job.required_skills || '')
                      .split(',')
                      .slice(0, 5)
                      .map(s => (
                        <span key={s} style={{
                          ...styles.pill,
                          background: '#F3F4F6',
                          color: 'var(--text-muted)'
                        }}>
                          {s.trim()}
                        </span>
                      ))
                    }
                  </div>
                  {applied ? (
                    <button style={{
                      ...styles.button,
                      background: '#16A34A',
                      cursor: 'default'
                    }}>
                      ✅ Applied ({applied.match_score}% Match)
                    </button>
                  ) : (
                    <button
                      style={styles.button}
                      onClick={() => handleApply(job.id)}
                    >
                      Apply Now
                    </button>
                  )}
                  <button
                    style={styles.ghostBtn}
                    onClick={() => {
                      setActiveTab('Chat with AI');
                      sendChat(
                        `Tell me about the ${job.title} role and what skills I need.`
                      );
                    }}
                  >
                    Ask AI about this role
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ── MY RESUME TAB ── */}
        {activeTab === 'My Resume' && (
          <div style={{ maxWidth: '580px' }}>
            <h2 style={{ marginTop: 0 }}>My Resume</h2>

            {/* Upload zone */}
            <div
              style={styles.uploadZone}
              onClick={() => fileInputRef.current.click()}
            >
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>
                📄
              </div>
              <h3 style={{ margin: '0 0 5px 0' }}>
                {resumeInfo.has_resume
                  ? 'Click to replace resume'
                  : 'Upload your PDF Resume'}
              </h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                {resumeInfo.has_resume
                  ? 'Your resume is active — click to update'
                  : 'PDF files only'}
              </p>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".pdf"
                onChange={handleUpload}
              />
            </div>

            {/* Resume info card */}
            {resumeInfo.has_resume && (
              <div style={{
                ...styles.card,
                marginTop: '20px',
                border: '1px solid #BAE6FD'
              }}>

                {/* Filename + View button */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px',
                  paddingBottom: '16px',
                  borderBottom: '1px solid #F3F4F6'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{
                      background: '#EFF6FF',
                      color: '#1D4ED8',
                      padding: '10px',
                      borderRadius: '8px',
                      fontSize: '22px',
                      lineHeight: 1
                    }}>
                      📄
                    </div>
                    <div>
                      <div style={{
                        fontWeight: '600',
                        fontSize: '14px',
                        color: 'var(--text-primary)'
                      }}>
                        {resumeInfo.filename}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#16A34A',
                        marginTop: '2px'
                      }}>
                        ✅ Uploaded successfully
                      </div>
                    </div>
                  </div>

                  {/* View Resume — uses blob URL with auth token */}
                  {resumeBlobUrl ? (
                    <a
                      href={resumeBlobUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        background: '#0EA5E9',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        fontSize: '13px',
                        fontWeight: '600',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      👁️ View Resume
                    </a>
                  ) : (
                    <button
                      style={{
                        ...styles.button,
                        background: '#0EA5E9',
                        fontSize: '13px',
                        padding: '8px 16px'
                      }}
                      onClick={loadResumeBlob}
                    >
                      👁️ Load Resume
                    </button>
                  )}
                </div>

                {/* Detected skills */}
                {resumeInfo.skills &&
                resumeInfo.skills.length > 0 ? (
                  <div>
                    <div style={{
                      fontWeight: '600',
                      fontSize: '14px',
                      marginBottom: '10px',
                      color: 'var(--text-primary)'
                    }}>
                      Skills detected from your resume:
                    </div>
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      {resumeInfo.skills
                        .split(',')
                        .map(s => s.trim())
                        .filter(s => s.length > 0)
                        .map((skill, i) => (
                          <span key={i} style={{
                            background: '#E0F2FE',
                            color: '#0369A1',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '13px',
                            fontWeight: '500'
                          }}>
                            {skill}
                          </span>
                        ))
                      }
                    </div>
                  </div>
                ) : (
                  <div style={{
                    fontSize: '13px',
                    color: 'var(--text-muted)'
                  }}>
                    Apply to a job to see your detected skills here.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── MY APPLICATIONS TAB ── */}
        {activeTab === 'My Applications' && (
          <div style={{ maxWidth: '800px' }}>
            <h2 style={{ marginTop: 0 }}>Application Tracker</h2>
            {myApps.length === 0 && (
              <div style={{
                ...styles.card,
                textAlign: 'center',
                padding: '40px'
              }}>
                <div style={{
                  fontSize: '36px',
                  marginBottom: '12px'
                }}>
                  📋
                </div>
                <p style={{
                  color: 'var(--text-muted)',
                  margin: 0
                }}>
                  You have not applied to any roles yet.
                </p>
              </div>
            )}
            {myApps.map(app => (
              <div
                key={app.application_id || app.job_id}
                style={{
                  ...styles.card,
                  borderLeft: (
                    app.status === 'Shortlisted' ||
                    app.status === 'Interview Scheduled'
                  )
                    ? '6px solid #16A34A'
                    : '6px solid var(--border-color)'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 4px 0' }}>
                      {app.job_title}
                    </h3>
                    {app.job_location && (
                      <div style={{
                        fontSize: '13px',
                        color: 'var(--text-muted)',
                        marginBottom: '4px'
                      }}>
                        📍 {app.job_location}
                      </div>
                    )}
                    <p style={{
                      margin: 0,
                      color: 'var(--text-muted)',
                      fontSize: '13px'
                    }}>
                      Applied on{' '}
                      {new Date(app.applied_at)
                        .toLocaleDateString()}
                    </p>
                    {app.matched_skills && (
                      <div style={{
                        fontSize: '13px',
                        marginTop: '6px',
                        color: '#0369A1'
                      }}>
                        ✅ Matched: {app.matched_skills}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{
                      fontWeight: 'bold',
                      fontSize: '22px',
                      color: app.match_score >= 70
                        ? '#16A34A'
                        : app.match_score >= 50
                        ? '#D97706'
                        : '#DC2626'
                    }}>
                      {app.match_score}%
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                      marginBottom: '6px'
                    }}>
                      Match
                    </div>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      background: statusBg(app.status),
                      color: statusColor(app.status)
                    }}>
                      {app.status}
                    </span>
                  </div>
                </div>

                {/* Interview details */}
                {app.interview_time && (
                  <div style={{
                    marginTop: '15px',
                    padding: '15px',
                    background: '#F0FDF4',
                    borderRadius: '8px',
                    fontSize: '14px',
                    border: '1px solid #BBF7D0'
                  }}>
                    <strong>📅 Interview Scheduled</strong>
                    <div style={{
                      marginTop: '4px',
                      color: '#166534'
                    }}>
                      {app.interview_time}
                    </div>
                    {app.interview_details && (
                      <div style={{
                        marginTop: '4px',
                        fontSize: '13px',
                        color: '#166534'
                      }}>
                        {app.interview_details}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'Profile' && (
          <div style={{ maxWidth: '600px' }}>
            <h2 style={{ marginTop: 0 }}>My Profile</h2>
            <div style={styles.card}>
              <div style={{
                marginBottom: '20px',
                lineHeight: '2'
              }}>
                <strong>Name:</strong> {profile.name}<br />
                <strong>Email:</strong> {profile.email}
              </div>
              <form onSubmit={handleSaveProfile}>
                <label style={{
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  Years of Experience
                </label>
                <input
                  style={styles.input}
                  type="number"
                  step="0.1"
                  value={profile.experience_years}
                  onChange={e => setProfile({
                    ...profile,
                    experience_years: e.target.value
                  })}
                  required
                />
                <label style={{
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  Skills (comma separated)
                </label>
                <textarea
                  style={{ ...styles.input, height: '80px' }}
                  value={profile.skills}
                  onChange={e => setProfile({
                    ...profile,
                    skills: e.target.value
                  })}
                />
                <button style={styles.button} type="submit">
                  Save Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ── CHAT WITH AI TAB ── */}
        {activeTab === 'Chat with AI' && (
          <div style={{
            maxWidth: '800px',
            margin: '0 auto'
          }}>
            <h2 style={{ marginTop: 0 }}>AI Candidate Guide</h2>
            <div style={styles.chatBox}>
              <div style={styles.chatLog}>
                {chatLog.map((log, i) => (
                  <div
                    key={i}
                    style={log.role === 'user'
                      ? styles.bubbleRight
                      : styles.bubbleLeft}
                  >
                    {log.message}
                  </div>
                ))}
                {isTyping && (
                  <div style={{
                    ...styles.bubbleLeft,
                    width: '100px'
                  }}>
                    Thinking...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={styles.chatInputArea}>
                <input
                  style={{
                    flex: 1,
                    padding: '12px',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--input-radius)',
                    outline: 'none'
                  }}
                  placeholder="Ask your AI Guide..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e =>
                    e.key === 'Enter' && sendChat(chatInput)
                  }
                />
                <button
                  style={{
                    ...styles.button,
                    marginLeft: '10px'
                  }}
                  onClick={() => sendChat(chatInput)}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
