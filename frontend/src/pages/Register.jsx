import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #11998e, #38ef7d)'
  },
  card: {
    width: '380px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '40px 30px',
    boxShadow: '0 1px 8px rgba(0,0,0,0.08)',
    textAlign: 'center',
    position: 'relative'
  },
  icon: { fontSize: '40px', margin: '0 0 10px 0' },
  title: { margin: '0 0 5px 0', color: 'var(--text-primary)', fontSize: '24px' },
  subtitle: { margin: '0 0 30px 0', color: 'var(--text-muted)', fontSize: '14px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: {
    padding: '12px 15px',
    borderRadius: 'var(--input-radius)',
    border: '1px solid var(--border-color)',
    outline: 'none',
    fontSize: '14px',
    transition: 'border-color 0.2s ease',
    backgroundColor: 'white'
  },
  button: {
    padding: '12px',
    borderRadius: 'var(--btn-radius)',
    border: 'none',
    backgroundColor: 'var(--success)',
    color: 'white',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'opacity 0.2s ease'
  },
  error: { backgroundColor: 'var(--danger)', color: 'white', padding: '8px', borderRadius: '20px', fontSize: '13px', marginTop: '10px' },
  toast: {
    position: 'absolute',
    top: '-50px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'var(--success)',
    color: 'white',
    padding: '10px 20px',
    borderRadius: '20px',
    fontWeight: 'bold',
    fontSize: '14px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  link: { marginTop: '20px', display: 'block', fontSize: '14px', color: 'var(--text-muted)', textDecoration: 'none' }
};

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/register', formData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    }
  };

  const getBorderColor = (id) => focusedInput === id ? 'var(--hr-primary)' : 'var(--border-color)';

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {success && <div style={styles.toast}>Account Created!</div>}
        <div style={styles.icon}>🤖</div>
        <h1 style={styles.title}>Join TA System</h1>
        <p style={styles.subtitle}>Create your AI-powered account</p>
        
        <form style={styles.form} onSubmit={handleSubmit}>
          <input 
            type="text" 
            placeholder="Full Name" 
            style={{...styles.input, borderColor: getBorderColor('name')}}
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            onFocus={() => setFocusedInput('name')}
            onBlur={() => setFocusedInput(null)}
            required
          />
          <input 
            type="email" 
            placeholder="Email address" 
            style={{...styles.input, borderColor: getBorderColor('email')}}
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            onFocus={() => setFocusedInput('email')}
            onBlur={() => setFocusedInput(null)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            style={{...styles.input, borderColor: getBorderColor('pass')}}
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            onFocus={() => setFocusedInput('pass')}
            onBlur={() => setFocusedInput(null)}
            required
          />
          <select 
            style={{...styles.input, borderColor: getBorderColor('role')}}
            value={formData.role}
            onChange={(e) => setFormData({...formData, role: e.target.value})}
            onFocus={() => setFocusedInput('role')}
            onBlur={() => setFocusedInput(null)}
          >
            <option value="candidate">Candidate</option>
            <option value="hr">HR Manager</option>
          </select>
          
          <button 
            type="submit" 
            style={styles.button}
            onMouseOver={(e) => e.target.style.opacity = 0.9}
            onMouseOut={(e) => e.target.style.opacity = 1}
          >
            Create Account
          </button>
        </form>
        
        {error && <div style={styles.error}>{error}</div>}
        
        <Link to="/login" style={styles.link}>Already have an account? Sign In</Link>
      </div>
    </div>
  );
}
