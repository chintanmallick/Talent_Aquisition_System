import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const styles = {
  container: { display: 'flex', height: '100vh', width: '100vw', background: 'var(--bg-color)', overflow: 'hidden' },
  sidebar: { width: '240px', background: '#1E1B4B', color: 'white', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  logoArea: { padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  badge: { background: 'var(--hr-primary)', padding: '4px 8px', borderRadius: '12px', fontSize: '12px', marginTop: '10px', display: 'inline-block' },
  navItem: { padding: '15px 20px', cursor: 'pointer', transition: '0.2s ease', borderLeft: '4px solid transparent' },
  activeNav: { background: '#4338CA', borderLeft: '4px solid white' },
  content: { flex: 1, padding: '30px', overflowY: 'auto' },
  card: { background: 'var(--card-bg)', borderRadius: 'var(--card-radius)', padding: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.08)', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '30px' },
  statNum: { fontSize: '32px', fontWeight: 'bold', color: 'var(--hr-primary)' },
  pill: { background: '#E0E7FF', color: 'var(--hr-primary)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', marginRight: '5px', display: 'inline-block' },
  button: { background: 'var(--hr-primary)', color: 'white', border: 'none', padding: '10px 15px', borderRadius: 'var(--btn-radius)', cursor: 'pointer', transition: '0.2s', fontWeight: 'bold' },
  input: { width: '100%', padding: '10px', margin: '5px 0 15px', borderRadius: 'var(--input-radius)', border: '1px solid var(--border-color)', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '10px', margin: '5px 0 15px', borderRadius: 'var(--input-radius)', border: '1px solid var(--border-color)', outline: 'none', boxSizing: 'border-box', resize: 'vertical', minHeight: '100px', fontFamily: 'inherit', fontSize: '14px' },
  select: { padding: '10px', borderRadius: 'var(--input-radius)', border: '1px solid var(--border-color)', outline: 'none' },
  label: { fontWeight: '600', fontSize: '14px', color: 'var(--text-primary)', display: 'block', marginBottom: '2px' },
  helperText: { fontSize: '12px', color: 'var(--text-muted)', marginBottom: '5px', display: 'block' },
  chatBox: { display: 'flex', flexDirection: 'column', height: '600px', border: '1px solid var(--border-color)', borderRadius: 'var(--card-radius)' },
  chatLog: { flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' },
  chatInputArea: { display: 'flex', padding: '15px', borderTop: '1px solid var(--border-color)', background: 'white', gap: '10px' },
  bubbleRight: { alignSelf: 'flex-end', background: 'var(--hr-primary)', color: 'white', padding: '12px 16px', borderRadius: '16px 16px 0 16px', maxWidth: '70%' },
  bubbleLeft: { alignSelf: 'flex-start', background: '#F3F4F6', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px 16px 16px 0', maxWidth: '70%', whiteSpace: 'pre-wrap' },
  toast: { position: 'fixed', top: '20px', right: '20px', background: '#16A34A', color: 'white', padding: '12px 24px', borderRadius: '8px', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' },
  suggestionPills: { display: 'flex', gap: '8px', flexWrap: 'wrap', padding: '10px 15px', borderTop: '1px solid var(--border-color)' },
  suggestionBtn: { background: '#EEF2FF', color: 'var(--hr-primary)', border: 'none', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px' }
};

export default function HRDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Pipeline');
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [toast, setToast] = useState('');
  const [postingJob, setPostingJob] = useState(false);

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ new_password: '' });
  const [jobForm, setJobForm] = useState({
    title: '', description: '',
    required_skills: '', experience: '', location: ''
  });

  const [filterName, setFilterName] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortScore, setSortScore] = useState('High to Low');

  // ── Slot picker modal state ──
  const [slotModal, setSlotModal] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [chatLog, setChatLog] = useState([{
    role: 'assistant',
    message: 'Hello HR Manager! I am your TA Assistant powered by Groq + Llama 3. Ask me about your pipeline, top candidates, or interview scheduling.'
  }]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const loadJobs = async () => {
    try {
      const res = await api.get('/jobs/');
      setJobs(res.data);
    } catch (e) { }
  };

  const loadProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setProfile(res.data);
    } catch (e) { }
  };

  const loadAnalytics = async () => {
    try {
      const res = await api.get('/analytics/');
      setAnalyticsData(res.data);
    } catch (e) { }
  };

  const reloadApplicants = async () => {
    if (!selectedJob) return;
    try {
      const res = await api.get(`/jobs/${selectedJob.id}/applicants`);
      setApplicants(res.data);
    } catch (e) { }
  };

  useEffect(() => {
    if (activeTab === 'Pipeline') loadJobs();
    if (activeTab === 'Analytics') loadAnalytics();
    if (activeTab === 'Profile') loadProfile();
  }, [activeTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!jobForm.title || !jobForm.description) {
      showToast('Title and Description are required');
      return;
    }
    setPostingJob(true);
    try {
      await api.post('/jobs/', jobForm);
      showToast('✅ Job posted successfully!');
      setJobForm({
        title: '', description: '',
        required_skills: '', experience: '', location: ''
      });
      setTimeout(() => setActiveTab('Pipeline'), 1000);
    } catch (e) {
      showToast('Failed to post job. Please try again.');
    } finally {
      setPostingJob(false);
    }
  };

  const viewApplicants = async (job) => {
    setSelectedJob(job);
    setActiveTab('Applicants');
    try {
      const res = await api.get(`/jobs/${job.id}/applicants`);
      setApplicants(res.data);
    } catch (e) { }
  };

  // ── STEP 1: Shortlist only ──
  const handleShortlist = async (appId) => {
    try {
      await api.post(`/candidates/shortlist/${appId}`);
      showToast('✅ Candidate shortlisted! Now schedule the interview.');
      await reloadApplicants();
    } catch (e) {
      const msg = e.response?.data?.detail || 'Failed to shortlist.';
      showToast(`❌ ${msg}`);
    }
  };

  // ── STEP 2a: Open slot picker modal ──
  const openSlotPicker = async (appId, candidateName) => {
    setSlotModal({ appId, candidateName });
    setSelectedSlot('');
    setLoadingSlots(true);
    try {
      const res = await api.get('/candidates/available-slots');
      setAvailableSlots(res.data.slots);
    } catch (e) {
      showToast('❌ Failed to load slots. Try again.');
      setSlotModal(null);
    } finally {
      setLoadingSlots(false);
    }
  };

  // ── STEP 2b: Confirm the selected slot ──
  const confirmSchedule = async () => {
    if (!selectedSlot) {
      showToast('❌ Please select a time slot first.');
      return;
    }
    try {
      const res = await api.post(
        `/candidates/schedule-interview/${slotModal.appId}`,
        { chosen_slot: selectedSlot }
      );
      showToast(`✅ ${res.data.confirmation}`);
      setSlotModal(null);
      setSelectedSlot('');
      await reloadApplicants();
    } catch (e) {
      const msg = e.response?.data?.detail ||
        'Slot just taken. Please pick another.';
      showToast(`❌ ${msg}`);
      // Reload slots in case one was just taken
      try {
        const res = await api.get('/candidates/available-slots');
        setAvailableSlots(res.data.slots);
      } catch (err) { }
      setSelectedSlot('');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile/password', passwordForm);
      showToast('✅ Password updated!');
      setPasswordForm({ new_password: '' });
    } catch (e) { }
  };

  const sendChat = async (msg) => {
    const text = msg || chatInput;
    if (!text.trim()) return;
    setChatInput('');
    setChatLog(prev => [...prev, { role: 'user', message: text }]);
    setIsTyping(true);
    try {
      const res = await api.post('/chat/hr', { message: text });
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
    }
  };

  const scoreColor = (s) =>
    s >= 70 ? '#16A34A' : s >= 50 ? '#D97706' : '#DC2626';

  let displayedApps = applicants.filter(a =>
    a.name.toLowerCase().includes(filterName.toLowerCase())
  );
  if (filterStatus !== 'All') {
    displayedApps = displayedApps.filter(
      a => a.status === filterStatus
    );
  }
  displayedApps.sort((a, b) =>
    sortScore === 'High to Low'
      ? b.match_score - a.match_score
      : a.match_score - b.match_score
  );

  const suggestions = [
    'Give me a pipeline summary',
    'Who are the top candidates?',
    'How many interviews scheduled?',
    'Who is shortlisted?'
  ];

  return (
    <div style={styles.container}>
      {toast && <div style={styles.toast}>{toast}</div>}

      {/* ── SLOT PICKER MODAL ── */}
      {slotModal && (
        <div
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 999
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSlotModal(null);
            }
          }}
        >
          <div style={{
            background: '#fff', borderRadius: 16,
            padding: 32, width: 540,
            maxHeight: '82vh', overflowY: 'auto',
            boxShadow: '0 24px 64px rgba(0,0,0,0.3)'
          }}>

            {/* Modal header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'flex-start', marginBottom: 20
            }}>
              <div>
                <h2 style={{
                  margin: 0, fontSize: 20,
                  color: '#1E1B4B', fontWeight: 700
                }}>
                  Schedule Interview
                </h2>
                <p style={{
                  margin: '6px 0 0', fontSize: 13,
                  color: '#6B7280'
                }}>
                  Candidate:{' '}
                  <strong style={{ color: '#111827' }}>
                    {slotModal.candidateName}
                  </strong>
                </p>
              </div>
              <button
                onClick={() => setSlotModal(null)}
                style={{
                  background: '#F3F4F6', border: 'none',
                  width: 32, height: 32, borderRadius: '50%',
                  fontSize: 18, cursor: 'pointer',
                  color: '#6B7280', display: 'flex',
                  alignItems: 'center', justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>

            {/* Info banner */}
            <div style={{
              background: '#EEF2FF', borderRadius: 8,
              padding: '10px 14px', marginBottom: 20,
              fontSize: 13, color: '#4F46E5',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <span>🔒</span>
              <span>
                All slots are conflict-free — no two candidates
                share the same interview time.
              </span>
            </div>

            {/* Loading state */}
            {loadingSlots && (
              <div style={{
                textAlign: 'center', padding: '40px 0',
                color: '#6B7280', fontSize: 14
              }}>
                Loading available slots...
              </div>
            )}

            {/* Slot grid */}
            {!loadingSlots && availableSlots.length > 0 && (
              <>
                <p style={{
                  fontSize: 13, color: '#6B7280',
                  marginBottom: 12, marginTop: 0
                }}>
                  Select a time slot:
                </p>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10, marginBottom: 20
                }}>
                  {availableSlots.map((slot, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedSlot(slot)}
                      style={{
                        padding: '12px 10px',
                        borderRadius: 8,
                        border: selectedSlot === slot
                          ? '2px solid #4F46E5'
                          : '1.5px solid #E5E7EB',
                        background: selectedSlot === slot
                          ? '#EEF2FF' : '#FAFAFA',
                        color: selectedSlot === slot
                          ? '#4F46E5' : '#374151',
                        fontSize: 12,
                        fontWeight: selectedSlot === slot
                          ? 700 : 400,
                        cursor: 'pointer',
                        textAlign: 'center',
                        lineHeight: 1.5,
                        transition: '0.15s ease',
                        fontFamily: 'inherit'
                      }}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* No slots available */}
            {!loadingSlots && availableSlots.length === 0 && (
              <div style={{
                textAlign: 'center', padding: '30px 0',
                color: '#DC2626', fontSize: 14
              }}>
                No available slots in the next 14 days.
                Please try again later.
              </div>
            )}

            {/* Selected slot confirmation box */}
            {selectedSlot && (
              <div style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: 8,
                padding: '12px 16px',
                marginBottom: 16,
                fontSize: 13,
                color: '#166534'
              }}>
                <strong>Selected slot:</strong>{' '}
                {selectedSlot}
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={confirmSchedule}
                disabled={!selectedSlot}
                style={{
                  flex: 1, padding: '13px 0',
                  background: selectedSlot
                    ? '#16A34A' : '#D1D5DB',
                  color: '#fff', border: 'none',
                  borderRadius: 10, fontWeight: 700,
                  fontSize: 14, fontFamily: 'inherit',
                  cursor: selectedSlot
                    ? 'pointer' : 'not-allowed',
                  transition: '0.2s'
                }}
              >
                ✅ Confirm Interview
              </button>
              <button
                onClick={() => {
                  setSlotModal(null);
                  setSelectedSlot('');
                }}
                style={{
                  flex: 1, padding: '13px 0',
                  background: '#F3F4F6',
                  color: '#374151', border: 'none',
                  borderRadius: 10, fontWeight: 600,
                  fontSize: 14, fontFamily: 'inherit',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <div style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={{ fontSize: '32px' }}>🤖</div>
          <div style={{
            fontWeight: 'bold', fontSize: '18px', marginTop: '5px'
          }}>
            TA Assistant
          </div>
          <div style={styles.badge}>HR Manager</div>
          <div style={{
            fontSize: '13px',
            color: 'rgba(255,255,255,0.6)', marginTop: '6px'
          }}>
            {localStorage.getItem('name') || 'HR User'}
          </div>
        </div>
        <div style={{ flex: 1, marginTop: '20px' }}>
          {['Pipeline', 'Post Job', 'Applicants',
            'AI Assistant', 'Analytics', 'Profile'].map(tab => (
              <div
                key={tab}
                style={{
                  ...styles.navItem,
                  ...(activeTab === tab ? styles.activeNav : {})
                }}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'Pipeline' && '📊 '}
                {tab === 'Post Job' && '➕ '}
                {tab === 'Applicants' && '👥 '}
                {tab === 'AI Assistant' && '🤖 '}
                {tab === 'Analytics' && '📈 '}
                {tab === 'Profile' && '👤 '}
                {tab}
              </div>
            ))}
        </div>
        <div style={{
          padding: '20px',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          <button
            style={{
              ...styles.button, width: '100%',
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

        {/* ── PIPELINE TAB ── */}
        {activeTab === 'Pipeline' && (
          <div>
            <h2 style={{ marginTop: 0 }}>Recruitment Pipeline</h2>
            {jobs.length === 0 ? (
              <div style={{
                ...styles.card,
                textAlign: 'center', padding: '60px'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>
                  📋
                </div>
                <div style={{
                  color: 'var(--text-muted)', marginBottom: '16px'
                }}>
                  No jobs posted yet.
                </div>
                <button
                  style={styles.button}
                  onClick={() => setActiveTab('Post Job')}
                >
                  Post Your First Job
                </button>
              </div>
            ) : (
              <div style={styles.grid}>
                {jobs.map(job => (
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
                    <div style={{
                      fontSize: '13px',
                      color: 'var(--text-muted)',
                      marginBottom: '15px'
                    }}>
                      {job.required_skills}
                    </div>
                    <button
                      style={styles.button}
                      onClick={() => viewApplicants(job)}
                    >
                      View Applicants
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── POST JOB TAB ── */}
        {activeTab === 'Post Job' && (
          <div style={{ maxWidth: '580px' }}>
            <h2 style={{ marginTop: 0 }}>Post a New Job</h2>
            <div style={styles.card}>
              <form onSubmit={handlePostJob}>
                <label style={styles.label}>Job Title *</label>
                <input
                  style={styles.input}
                  placeholder="e.g. Python Backend Developer"
                  value={jobForm.title}
                  onChange={e => setJobForm({
                    ...jobForm, title: e.target.value
                  })}
                  required
                />

                <label style={styles.label}>Job Description *</label>
                <textarea
                  style={styles.textarea}
                  placeholder="Describe the role, responsibilities..."
                  value={jobForm.description}
                  onChange={e => setJobForm({
                    ...jobForm, description: e.target.value
                  })}
                  required
                />

                <label style={styles.label}>Required Skills</label>
                <span style={styles.helperText}>
                  Comma-separated, e.g. python, flask, postgresql
                </span>
                <input
                  style={styles.input}
                  placeholder="python, flask, django, postgresql"
                  value={jobForm.required_skills}
                  onChange={e => setJobForm({
                    ...jobForm, required_skills: e.target.value
                  })}
                />

                <label style={styles.label}>Experience Required</label>
                <input
                  style={styles.input}
                  placeholder="e.g. 2-4 years"
                  value={jobForm.experience}
                  onChange={e => setJobForm({
                    ...jobForm, experience: e.target.value
                  })}
                />

                <label style={styles.label}>Location</label>
                <input
                  style={styles.input}
                  placeholder="e.g. Kolkata / Remote"
                  value={jobForm.location}
                  onChange={e => setJobForm({
                    ...jobForm, location: e.target.value
                  })}
                />

                <div style={{
                  display: 'flex', gap: '12px', marginTop: '8px'
                }}>
                  <button
                    type="submit"
                    style={{
                      ...styles.button,
                      opacity: postingJob ? 0.7 : 1,
                      minWidth: '140px'
                    }}
                    disabled={postingJob}
                  >
                    {postingJob ? 'Posting...' : 'Post Job'}
                  </button>
                  <button
                    type="button"
                    style={{
                      ...styles.button,
                      background: 'var(--border-color)',
                      color: 'var(--text-primary)'
                    }}
                    onClick={() => setJobForm({
                      title: '', description: '',
                      required_skills: '', experience: '', location: ''
                    })}
                  >
                    Clear
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── APPLICANTS TAB ── */}
        {activeTab === 'Applicants' && (
          <div>
            <div style={{
              display: 'flex', alignItems: 'center',
              gap: '15px', marginBottom: '20px'
            }}>
              <button
                style={{
                  ...styles.button,
                  background: 'var(--border-color)',
                  color: 'var(--text-primary)'
                }}
                onClick={() => setActiveTab('Pipeline')}
              >
                ← Back
              </button>
              <h2 style={{ margin: 0 }}>
                Applicants{selectedJob
                  ? ` — ${selectedJob.title}` : ''}
              </h2>
            </div>

            {/* No job selected */}
            {!selectedJob ? (
              <div style={{
                ...styles.card,
                textAlign: 'center', padding: '60px'
              }}>
                <div style={{
                  fontSize: '40px', marginBottom: '12px'
                }}>
                  👥
                </div>
                <div style={{
                  color: 'var(--text-muted)', marginBottom: '16px'
                }}>
                  Please go to Pipeline and click
                  "View Applicants" on a job.
                </div>
                <button
                  style={styles.button}
                  onClick={() => setActiveTab('Pipeline')}
                >
                  Go to Pipeline
                </button>
              </div>
            ) : (
              <>
                {/* Filter bar */}
                <div style={{
                  ...styles.card,
                  display: 'flex', gap: '15px', flexWrap: 'wrap'
                }}>
                  <input
                    style={{
                      ...styles.input, margin: 0,
                      flex: 2, minWidth: '160px'
                    }}
                    placeholder="Search by name..."
                    value={filterName}
                    onChange={e => setFilterName(e.target.value)}
                  />
                  <select
                    style={{ ...styles.select, flex: 1 }}
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Applied">Applied</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview Scheduled">
                      Interview Scheduled
                    </option>
                  </select>
                  <select
                    style={{ ...styles.select, flex: 1 }}
                    value={sortScore}
                    onChange={e => setSortScore(e.target.value)}
                  >
                    <option value="High to Low">
                      Score: High to Low
                    </option>
                    <option value="Low to High">
                      Score: Low to High
                    </option>
                  </select>
                </div>

                {/* Applicants list */}
                {displayedApps.length === 0 ? (
                  <div style={{
                    ...styles.card,
                    textAlign: 'center', padding: '40px',
                    color: 'var(--text-muted)'
                  }}>
                    No applicants found for this job yet.
                  </div>
                ) : (
                  displayedApps.map(app => (
                    <div
                      key={app.application_id}
                      style={{
                        ...styles.card,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      {/* Left — candidate info */}
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 4px 0' }}>
                          {app.name}
                        </h3>
                        <div style={{
                          color: 'var(--text-muted)',
                          fontSize: '14px', marginBottom: '8px'
                        }}>
                          {app.email}
                        </div>
                        <div style={{
                          fontSize: '13px', marginBottom: '8px'
                        }}>
                          ✅ Matched: {app.matched_skills || '—'}
                        </div>

                        {/* Status badge */}
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          borderRadius: '20px',
                          fontSize: '12px', fontWeight: '600',
                          background:
                            app.status === 'Interview Scheduled'
                              ? '#FEF9C3'
                              : app.status === 'Shortlisted'
                                ? '#DCFCE7' : '#DBEAFE',
                          color:
                            app.status === 'Interview Scheduled'
                              ? '#854D0E'
                              : app.status === 'Shortlisted'
                                ? '#166534' : '#1E40AF'
                        }}>
                          {app.status}
                        </span>

                        {/* Interview time */}
                        {app.interview_time && (
                          <div style={{
                            fontSize: '13px', color: '#166534',
                            marginTop: '8px', fontWeight: '500'
                          }}>
                            📅 {app.interview_time}
                          </div>
                        )}
                      </div>

                      {/* Right — score + action buttons */}
                      <div style={{
                        textAlign: 'right',
                        marginLeft: '20px', minWidth: '130px'
                      }}>
                        <div style={{
                          fontSize: '36px', fontWeight: 'bold',
                          color: scoreColor(app.match_score)
                        }}>
                          {app.match_score}%
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: 'var(--text-muted)',
                          marginBottom: '10px'
                        }}>
                          Match Score
                        </div>

                        {/* STEP 1 — Applied → Shortlist */}
                        {app.status === 'Applied' && (
                          <button
                            style={{
                              ...styles.button,
                              background: '#4F46E5',
                              width: '100%'
                            }}
                            onClick={() => handleShortlist(
                              app.application_id
                            )}
                          >
                            Shortlist
                          </button>
                        )}

                        {/* STEP 2 — Shortlisted → Schedule */}
                        {app.status === 'Shortlisted' && (
                          <button
                            style={{
                              ...styles.button,
                              background: '#16A34A',
                              width: '100%'
                            }}
                            onClick={() => openSlotPicker(
                              app.application_id,
                              app.name
                            )}
                          >
                            Schedule Interview
                          </button>
                        )}

                        {/* DONE — Interview Scheduled */}
                        {app.status === 'Interview Scheduled' && (
                          <div style={{
                            background: '#DCFCE7',
                            color: '#166534',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            fontSize: '12px', fontWeight: '600',
                            textAlign: 'center'
                          }}>
                            ✅ Confirmed
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        )}

        {/* ── AI ASSISTANT TAB ── */}
        {activeTab === 'AI Assistant' && (
          <div>
            <h2 style={{ marginTop: 0 }}>AI Recruitment Assistant</h2>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '14px', marginBottom: '16px'
            }}>
              Powered by Groq + Llama 3.3 — Ask anything about
              your recruitment pipeline.
            </p>
            <div style={styles.chatBox}>
              <div style={styles.chatLog}>
                {chatLog.map((msg, i) => (
                  <div
                    key={i}
                    style={msg.role === 'user'
                      ? styles.bubbleRight
                      : styles.bubbleLeft}
                  >
                    {msg.message}
                  </div>
                ))}
                {isTyping && (
                  <div style={styles.bubbleLeft}>
                    Thinking...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={styles.suggestionPills}>
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    style={styles.suggestionBtn}
                    onClick={() => sendChat(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div style={styles.chatInputArea}>
                <input
                  style={{ ...styles.input, margin: 0, flex: 1 }}
                  placeholder="Ask about candidates, pipeline..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e =>
                    e.key === 'Enter' && sendChat()
                  }
                />
                <button
                  style={{ ...styles.button, whiteSpace: 'nowrap' }}
                  onClick={() => sendChat()}
                  disabled={isTyping}
                >
                  {isTyping ? '...' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'Analytics' && analyticsData && (
          <div>
            <h2 style={{ marginTop: 0 }}>Recruitment Analytics</h2>
            <div style={styles.statsRow}>
              <div style={styles.card}>
                <div style={{
                  color: 'var(--text-muted)', fontSize: '13px'
                }}>
                  Total Applications
                </div>
                <div style={styles.statNum}>
                  {analyticsData.total_applications}
                </div>
              </div>
              <div style={styles.card}>
                <div style={{
                  color: 'var(--text-muted)', fontSize: '13px'
                }}>
                  Avg Match Score
                </div>
                <div style={styles.statNum}>
                  {analyticsData.average_match_score}%
                </div>
              </div>
              <div style={styles.card}>
                <div style={{
                  color: 'var(--text-muted)', fontSize: '13px'
                }}>
                  Interviews
                </div>
                <div style={styles.statNum}>
                  {analyticsData.total_interviews}
                </div>
              </div>
            </div>
            <div style={styles.card}>
              <h3 style={{ marginTop: 0 }}>Per Job Performance</h3>
              {analyticsData.job_stats.map((job, idx) => (
                <div key={idx} style={{ marginBottom: '16px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '6px'
                  }}>
                    <span style={{ fontWeight: '600' }}>
                      {job.title}
                    </span>
                    <span style={{
                      color: 'var(--text-muted)', fontSize: '13px'
                    }}>
                      {job.applicant_count} applicants
                    </span>
                  </div>
                  <div style={{
                    background: '#E5E7EB',
                    borderRadius: '4px', height: '8px'
                  }}>
                    <div style={{
                      background: 'var(--hr-primary)',
                      width: `${Math.min(
                        (job.applicant_count / 10) * 100, 100
                      )}%`,
                      height: '8px', borderRadius: '4px'
                    }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={styles.card}>
              <h3 style={{ marginTop: 0 }}>Most Demanded Skills</h3>
              <div>
                {analyticsData.top_skills.map((s, i) => (
                  <span key={i} style={styles.pill}>
                    {s.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Analytics loading */}
        {activeTab === 'Analytics' && !analyticsData && (
          <div style={{
            ...styles.card, textAlign: 'center',
            padding: '60px', color: 'var(--text-muted)'
          }}>
            Loading analytics...
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'Profile' && (
          <div style={{ maxWidth: '500px' }}>
            <h2 style={{ marginTop: 0 }}>Profile Management</h2>
            <div style={styles.card}>
              <div style={{ marginBottom: '20px', lineHeight: '2' }}>
                <strong>Name:</strong>{' '}
                {profile.name || localStorage.getItem('name')}
                <br />
                <strong>Email:</strong> {profile.email}
              </div>
              <h3 style={{ marginTop: 0 }}>Change Password</h3>
              <form onSubmit={handlePasswordChange}>
                <label style={styles.label}>New Password</label>
                <input
                  style={styles.input}
                  type="password"
                  placeholder="Enter new password"
                  value={passwordForm.new_password}
                  onChange={e => setPasswordForm({
                    new_password: e.target.value
                  })}
                  required
                />
                <button style={styles.button} type="submit">
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}