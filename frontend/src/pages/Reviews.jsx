import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Reviews = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [reviewData, setReviewData] = useState({
    rating: 5,
    title: '',
    comment: ''
  });

  const [printMostData, setPrintMostData] = useState('');
  const [printMostSuggestions, setPrintMostSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [printMostSuccess, setPrintMostSuccess] = useState('');
  const [printMostError, setPrintMostError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyPrintMost();
    }
  }, [isAuthenticated]);

  const fetchMyPrintMost = async () => {
    try {
      const response = await apiService.printMost.getMyResponse();
      setPrintMostData(response.data.response_text);
    } catch (err) {
      // User hasn't submitted yet, that's okay
    }
  };

  const handleReviewChange = (e) => {
    setReviewData({
      ...reviewData,
      [e.target.name]: e.target.value
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      await apiService.reviews.create(reviewData);
      setSuccessMessage('Thank you for your review! We appreciate your feedback.');
      setReviewData({
        rating: 5,
        title: '',
        comment: ''
      });
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintMostChange = async (e) => {
    const value = e.target.value;
    setPrintMostData(value);

    if (value.trim().length > 0) {
      try {
        const response = await apiService.printMost.getSuggestions(value);
        setPrintMostSuggestions(response.data);
        setShowSuggestions(true);
      } catch (err) {
        console.error('Failed to fetch suggestions:', err);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setPrintMostData(suggestion);
    setShowSuggestions(false);
  };

  const handlePrintMostSubmit = async (e) => {
    e.preventDefault();
    setPrintMostError('');
    setPrintMostSuccess('');

    if (!printMostData.trim()) {
      setPrintMostError('Please enter what you print most');
      return;
    }

    try {
      await apiService.printMost.submit(printMostData);
      setPrintMostSuccess('Response saved successfully!');
      setShowSuggestions(false);
      setTimeout(() => setPrintMostSuccess(''), 3000);
    } catch (err) {
      setPrintMostError(err.response?.data?.error || 'Failed to save response');
    }
  };

  if (authLoading) {
    return null;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, maxWidth: '900px', width: '100%', margin: '0 auto', padding: '40px 20px' }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#121212',
          marginBottom: '12px'
        }}>
          Your Feedback
        </h1>
        <p style={{ color: '#666', fontSize: '16px', marginBottom: '40px' }}>
          We value your opinion. Share your experience with us!
        </p>

        {/* What do you print most section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          marginBottom: '32px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#121212',
            marginBottom: '16px'
          }}>
            What do you print the most?
          </h2>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '20px' }}>
            Help us understand your needs better by sharing what you print most often.
          </p>

          {printMostSuccess && (
            <div style={{
              backgroundColor: '#D1FAE5',
              border: '1px solid #10B981',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px',
              color: '#065F46'
            }}>
              {printMostSuccess}
            </div>
          )}

          {printMostError && (
            <div style={{
              backgroundColor: '#FEE2E2',
              border: '1px solid #EF4444',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px',
              color: '#991B1B'
            }}>
              {printMostError}
            </div>
          )}

          <form onSubmit={handlePrintMostSubmit}>
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <input
                type="text"
                value={printMostData}
                onChange={handlePrintMostChange}
                onFocus={() => printMostData.trim() && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="e.g., Business cards, Flyers, Posters..."
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              {showSuggestions && printMostSuggestions.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  backgroundColor: 'white',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  marginTop: '4px',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  zIndex: 10
                }}>
                  {printMostSuggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion.response_text)}
                      style={{
                        padding: '12px',
                        cursor: 'pointer',
                        borderBottom: index < printMostSuggestions.length - 1 ? '1px solid #F3F4F6' : 'none'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#F9FAFB'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                    >
                      <div style={{ fontSize: '14px', color: '#121212' }}>{suggestion.response_text}</div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                        {suggestion.count} {suggestion.count === 1 ? 'person' : 'people'} print this
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              style={{
                backgroundColor: '#C4161C',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#A01318'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#C4161C'}
            >
              Save Response
            </button>
          </form>
        </div>

        {/* Review submission section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#121212',
            marginBottom: '16px'
          }}>
            Write a Review
          </h2>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '24px' }}>
            Share your experience with our printing services.
          </p>

          {successMessage && (
            <div style={{
              backgroundColor: '#D1FAE5',
              border: '1px solid #10B981',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px',
              color: '#065F46'
            }}>
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div style={{
              backgroundColor: '#FEE2E2',
              border: '1px solid #EF4444',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px',
              color: '#991B1B'
            }}>
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleReviewSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontWeight: '500',
                marginBottom: '8px',
                color: '#121212',
                fontSize: '14px'
              }}>
                Rating *
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewData({ ...reviewData, rating: star })}
                    style={{
                      fontSize: '32px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: star <= reviewData.rating ? '#F59E0B' : '#E5E7EB',
                      padding: 0
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label htmlFor="title" style={{
                display: 'block',
                fontWeight: '500',
                marginBottom: '8px',
                color: '#121212',
                fontSize: '14px'
              }}>
                Review Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={reviewData.title}
                onChange={handleReviewChange}
                required
                placeholder="Sum up your experience"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label htmlFor="comment" style={{
                display: 'block',
                fontWeight: '500',
                marginBottom: '8px',
                color: '#121212',
                fontSize: '14px'
              }}>
                Your Review *
              </label>
              <textarea
                id="comment"
                name="comment"
                value={reviewData.comment}
                onChange={handleReviewChange}
                required
                placeholder="Tell us about your experience with our service..."
                rows={6}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '14px',
                  resize: 'vertical'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                backgroundColor: isSubmitting ? '#9CA3AF' : '#C4161C',
                color: 'white',
                padding: '14px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '16px',
                fontWeight: '600',
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) e.target.style.backgroundColor = '#A01318';
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) e.target.style.backgroundColor = '#C4161C';
              }}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Reviews;
