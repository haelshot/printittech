import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';

const PasswordResetRequest = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setIsLoading(true);

    try {
      await apiService.auth.passwordResetRequest(email);
      setSuccess(true);
    } catch (err) {
      setError('Failed to send reset email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FAFAFA',
        padding: '20px'
      }}>
        <div style={{
          maxWidth: '450px',
          width: '100%',
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          padding: '40px',
          textAlign: 'center'
        }}>
          <div style={{
            width: '60px',
            height: '60px',
            backgroundColor: '#D1FAE5',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <svg style={{ width: '30px', height: '30px', color: '#059669' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#121212', marginBottom: '12px' }}>
            Check Your Email
          </h2>
          <p style={{ color: '#666', marginBottom: '24px' }}>
            If an account exists with <strong>{email}</strong>, you will receive a password reset link shortly.
          </p>
          <Link
            to="/login"
            style={{
              display: 'inline-block',
              backgroundColor: '#C4161C',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '6px',
              textDecoration: 'none',
              fontWeight: '600'
            }}
          >
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FAFAFA',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '450px',
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '40px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <div style={{
              backgroundColor: '#C4161C',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '6px',
              fontWeight: 'bold',
              fontSize: '20px'
            }}>
              Gi
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '20px', color: '#121212' }}>
              GET-IT <span style={{ color: '#C4161C' }}>PRINT</span>
            </span>
          </Link>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#121212',
            marginTop: '24px',
            marginBottom: '8px'
          }}>
            Reset Password
          </h1>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Enter your email to receive a password reset link
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #FCA5A5',
            borderRadius: '6px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            <p style={{ color: '#991B1B', fontSize: '14px', margin: 0 }}>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <label htmlFor="email" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #E6E6E6',
                borderRadius: '6px',
                fontSize: '14px'
              }}
              onFocus={(e) => e.target.style.borderColor = '#C4161C'}
              onBlur={(e) => e.target.style.borderColor = '#E6E6E6'}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              backgroundColor: isLoading ? '#9CA3AF' : '#C4161C',
              color: 'white',
              padding: '14px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              marginBottom: '16px'
            }}
          >
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>

          <Link
            to="/login"
            style={{
              display: 'block',
              textAlign: 'center',
              color: '#C4161C',
              fontSize: '14px',
              textDecoration: 'none'
            }}
          >
            Back to Login
          </Link>
        </form>
      </div>
    </div>
  );
};

export default PasswordResetRequest;
