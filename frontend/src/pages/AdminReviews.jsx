import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import AdminNavbar from '../components/AdminNavbar';

const AdminReviews = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [printMostStats, setPrintMostStats] = useState([]);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    fetchReviews();
    fetchPrintMostStats();
  }, [isAdmin, navigate]);

  const fetchReviews = async () => {
    try {
      const response = await apiService.reviews.admin.list();
      setReviews(response.data);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPrintMostStats = async () => {
    try {
      const response = await apiService.printMost.admin.getStats();
      setPrintMostStats(response.data);
    } catch (err) {
      console.error('Error fetching print most stats:', err);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <span key={i} style={{ color: i < rating ? '#F59E0B' : '#E5E7EB', fontSize: '18px' }}>
        ★
      </span>
    ));
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      <AdminNavbar />

      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#121212',
          marginBottom: '8px'
        }}>
          Customer Reviews
        </h1>
        <p style={{ color: '#666', fontSize: '16px', marginBottom: '32px' }}>
          View and manage customer feedback
        </p>

        {/* Print Most Statistics */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          marginBottom: '32px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#121212',
            marginBottom: '20px'
          }}>
            What Customers Print Most
          </h2>

          {printMostStats.length === 0 ? (
            <p style={{ color: '#666', fontSize: '14px' }}>No data yet</p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {printMostStats.map((stat) => (
                <div
                  key={stat.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    backgroundColor: '#F9FAFB',
                    borderRadius: '6px',
                    border: '1px solid #E5E7EB'
                  }}
                >
                  <span style={{ fontSize: '14px', color: '#121212', fontWeight: '500' }}>
                    {stat.response_text}
                  </span>
                  <span style={{
                    fontSize: '14px',
                    color: '#666',
                    backgroundColor: '#E5E7EB',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontWeight: '600'
                  }}>
                    {stat.count} {stat.count === 1 ? 'customer' : 'customers'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reviews List */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#121212',
            marginBottom: '20px'
          }}>
            All Reviews ({reviews.length})
          </h2>

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              Loading reviews...
            </div>
          ) : reviews.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#666'
            }}>
              <svg
                style={{
                  width: '48px',
                  height: '48px',
                  margin: '0 auto 12px',
                  color: '#E6E6E6'
                }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
              <p style={{ fontSize: '14px' }}>No reviews yet</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {reviews.map((review) => (
                <div
                  key={review.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#F9FAFB',
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <div style={{ marginBottom: '4px' }}>
                        {renderStars(review.rating)}
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#121212', marginBottom: '4px' }}>
                        {review.title}
                      </h3>
                      <p style={{ fontSize: '13px', color: '#666' }}>
                        by {review.customer.first_name} {review.customer.last_name} ({review.customer.email})
                      </p>
                    </div>
                    <span style={{ fontSize: '12px', color: '#666', whiteSpace: 'nowrap' }}>
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                  <p style={{ fontSize: '14px', color: '#374151', lineHeight: '1.6' }}>
                    {review.comment}
                  </p>
                  {review.order_id && (
                    <div style={{ marginTop: '12px', fontSize: '12px', color: '#666' }}>
                      Order #{review.order_id}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminReviews;
