import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea, #764ba2)'
  },
  card: {
    width: '380px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '40px 30px',
    boxShadow: '0 1px 8px rgba(0,0,0,0.08)',
    textAlign: 'center'
  },
  icon: {
    fontSize: '40px',
    margin: '0 0 10px 0'
  },
  title: {
    margin: '0 0 5px 0',
    color: 'var(--text-primary)',
    fontSize: '24px'
  },
  subtitle: {
    margin: '0 0 30px 0',
    color: 'var(--text-muted)',
    fontSize: '14px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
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
    backgroundColor: 'var(--hr-primary)',
    color: 'white',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px',
    transition: 'opacity 0.2s ease'
  },
  error: {
    backgroundColor: 'var(--danger)',
    color: 'white',
    padding: '8px',
    borderRadius: '20px',
    fontSize: '13px',
    marginTop: '10px'
  },
  link: {
    marginTop: '20px',
    display: 'block',
    fontSize: '14px',
    color: 'var(--hr-primary)',
    textDecoration: 'none'
  }
};

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [focusedInput, setFocusedInput] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      navigate(res.data.role === 'hr' ? '/hr' : '/candidate');
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>🤖</div>
        <h1 style={styles.title}>Talent Acquisition AI</h1>
        <p style={styles.subtitle}>Sign in to your account</p>
        
        <form style={styles.form} onSubmit={handleLogin}>
          <input 
            type="email" 
            placeholder="Email address" 
            style={{...styles.input, borderColor: focusedInput === 'email' ? 'var(--hr-primary)' : 'var(--border-color)'}}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocusedInput('email')}
            onBlur={() => setFocusedInput(null)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            style={{...styles.input, borderColor: focusedInput === 'pass' ? 'var(--hr-primary)' : 'var(--border-color)'}}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setFocusedInput('pass')}
            onBlur={() => setFocusedInput(null)}
            required
          />
          <button 
            type="submit" 
            style={styles.button}
            onMouseOver={(e) => e.target.style.opacity = 0.9}
            onMouseOut={(e) => e.target.style.opacity = 1}
          >
            Sign In
          </button>
        </form>
        
        {error && <div style={styles.error}>{error}</div>}
        
        <Link to="/register" style={styles.link}>No account? Register</Link>
      </div>
    </div>
  );
}
