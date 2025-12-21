import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Register = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    phone_number: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user types
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.email || !formData.password || !formData.first_name || !formData.last_name || !formData.phone_number) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);

    try {
      const { confirmPassword, ...registrationData } = formData;
      const result = await register(registrationData);

      if (result.success) {
        // Auto-login after registration, redirect to dashboard
        navigate('/dashboard');
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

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
        maxWidth: '500px',
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        padding: '40px'
      }}>
        {/* Logo */}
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
            Create Account
          </h1>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Join us to get your printing done fast
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #FCA5A5',
            borderRadius: '6px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            <p style={{ color: '#991B1B', fontSize: '14px', margin: 0 }}>
              {error}
            </p>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label htmlFor="first_name" style={{
                display: 'block',
                fontWeight: '500',
                marginBottom: '8px',
                color: '#121212',
                fontSize: '14px'
              }}>
                First Name *
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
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

            <div>
              <label htmlFor="last_name" style={{
                display: 'block',
                fontWeight: '500',
                marginBottom: '8px',
                color: '#121212',
                fontSize: '14px'
              }}>
                Last Name *
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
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
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="email" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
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

          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="phone_number" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Phone Number *
            </label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              required
              placeholder="+234 XXX XXX XXXX"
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

          <div style={{ marginBottom: '16px' }}>
            <label htmlFor="password" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Password *
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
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
            <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              Must be at least 8 characters
            </p>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label htmlFor="confirmPassword" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Confirm Password *
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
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
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!isLoading) e.target.style.backgroundColor = '#A01318';
            }}
            onMouseLeave={(e) => {
              if (!isLoading) e.target.style.backgroundColor = '#C4161C';
            }}
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <p style={{
          textAlign: 'center',
          marginTop: '24px',
          color: '#666',
          fontSize: '14px'
        }}>
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: '#C4161C',
              fontWeight: '600',
              textDecoration: 'none'
            }}
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
