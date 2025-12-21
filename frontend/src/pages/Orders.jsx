import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import RatingModal from '../components/RatingModal';

const Orders = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [uploadingProof, setUploadingProof] = useState(null);
  const [disputingOrder, setDisputingOrder] = useState(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [ratingOrder, setRatingOrder] = useState(null);
  const [reviewedOrders, setReviewedOrders] = useState(new Set());
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);

  useEffect(() => {
    // Check for success message from order creation
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
    }

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchOrders();
  }, [isAuthenticated, navigate, location]);

  const fetchOrders = async () => {
    try {
      const response = await apiService.orders.list();
      setOrders(response.data);
      await checkReviewStatus(response.data);
    } catch (err) {
      setError('Failed to load orders');
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const checkReviewStatus = async (orders) => {
    const reviewedSet = new Set();

    // Check review status for delivered/completed orders
    const checkPromises = orders
      .filter(order => order.status === 'delivered' || order.status === 'completed')
      .map(async (order) => {
        try {
          const response = await apiService.reviews.checkOrderReviewStatus(order.id);
          if (response.data.has_review) {
            reviewedSet.add(order.id);
          }
        } catch (err) {
          console.error(`Failed to check review status for order ${order.id}:`, err);
        }
      });

    await Promise.all(checkPromises);
    setReviewedOrders(reviewedSet);
  };

  const handleRatingSuccess = () => {
    setSuccessMessage('Thank you for your rating!');
    setTimeout(() => setSuccessMessage(''), 5000);

    // Add order to reviewed set
    if (ratingOrder) {
      setReviewedOrders(prev => new Set([...prev, ratingOrder.id]));
    }

    setRatingOrder(null);
  };

  const handlePaymentProofUpload = async (orderId, file) => {
    if (!file) return;

    setUploadingProof(orderId);
    try {
      // Use new image upload API
      await apiService.images.upload(file, 'payment', orderId);
      setSuccessMessage('Payment proof uploaded successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);

      // Refresh orders
      fetchOrders();
    } catch (err) {
      setError('Failed to upload payment proof');
      console.error('Error uploading payment proof:', err);
    } finally {
      setUploadingProof(null);
    }
  };

  const handleDispute = async (orderId) => {
    if (!disputeReason.trim()) {
      setError('Please provide a reason for the dispute');
      return;
    }

    setIsSubmittingDispute(true);
    try {
      await apiService.orders.dispute(orderId, disputeReason);
      setSuccessMessage('Dispute submitted successfully. Admin will review it.');
      setTimeout(() => setSuccessMessage(''), 5000);
      setDisputingOrder(null);
      setDisputeReason('');

      // Refresh orders
      fetchOrders();
    } catch (err) {
      setError('Failed to submit dispute');
      console.error('Error submitting dispute:', err);
    } finally {
      setIsSubmittingDispute(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#F59E0B',
      confirmed: '#3B82F6',
      in_progress: '#8B5CF6',
      delivered: '#10B981',
      disputed: '#EF4444',
      completed: '#059669',
      cancelled: '#6B7280'
    };
    return colors[status] || '#6B7280';
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      pending: '#F59E0B',
      paid: '#10B981',
      failed: '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const formatStatus = (status) => {
    return status.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (isLoading) {
    return (
      <div style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FAFAFA'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid #E6E6E6',
            borderTopColor: '#C4161C',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }} />
          <p style={{ color: '#666' }}>Loading orders...</p>
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '80vh',
      backgroundColor: '#FAFAFA',
      padding: 'clamp(2rem, 5vw, 4rem) clamp(1rem, 5vw, 2rem)'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
            fontWeight: 'bold',
            color: '#121212',
            marginBottom: '0.5rem'
          }}>
            My Orders
          </h1>
          <p style={{ color: '#666', fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}>
            Track and manage your printing orders
          </p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div style={{
            backgroundColor: '#D1FAE5',
            border: '1px solid #10B981',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <svg
              style={{ width: '24px', height: '24px', color: '#10B981', flexShrink: 0 }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p style={{ color: '#065F46', margin: 0 }}>{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #EF4444',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <p style={{ color: '#991B1B', margin: 0 }}>{error}</p>
          </div>
        )}

        {/* Orders List */}
        {orders.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '60px 20px',
            textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <svg
              style={{
                width: '64px',
                height: '64px',
                margin: '0 auto 16px',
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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p style={{ fontSize: '18px', color: '#121212', marginBottom: '8px' }}>
              No orders yet
            </p>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '24px' }}>
              Start browsing our products to place your first order
            </p>
            <button
              onClick={() => navigate('/products')}
              style={{
                backgroundColor: '#C4161C',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#A01318'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#C4161C'}
            >
              Browse Products
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gap: 'clamp(1rem, 3vw, 1.5rem)'
          }}>
            {orders.map((order) => (
              <div
                key={order.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  padding: 'clamp(1.25rem, 3vw, 1.5rem)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  transition: 'box-shadow 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'}
              >
                {/* Order Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div>
                    <h3 style={{
                      fontSize: 'clamp(1.1rem, 2.5vw, 1.25rem)',
                      fontWeight: '600',
                      color: '#121212',
                      marginBottom: '4px'
                    }}>
                      Order #{order.id}
                    </h3>
                    <p style={{
                      fontSize: 'clamp(0.8rem, 2vw, 0.875rem)',
                      color: '#666'
                    }}>
                      {new Date(order.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{
                      backgroundColor: `${getStatusColor(order.status)}20`,
                      color: getStatusColor(order.status),
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      whiteSpace: 'nowrap'
                    }}>
                      {formatStatus(order.status)}
                    </span>
                    <span style={{
                      backgroundColor: `${getPaymentStatusColor(order.payment_status)}20`,
                      color: getPaymentStatusColor(order.payment_status),
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      whiteSpace: 'nowrap'
                    }}>
                      {formatStatus(order.payment_status)}
                    </span>
                  </div>
                </div>

                {/* Order Details */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  padding: '1rem 0',
                  borderTop: '1px solid #E6E6E6',
                  borderBottom: '1px solid #E6E6E6'
                }}>
                  <div>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#666',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Product
                    </p>
                    <p style={{
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      color: '#121212'
                    }}>
                      {order.product.name}
                    </p>
                    <p style={{
                      fontSize: '0.875rem',
                      color: '#666'
                    }}>
                      {order.product.category}
                    </p>
                  </div>

                  <div>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#666',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Quantity
                    </p>
                    <p style={{
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      color: '#121212'
                    }}>
                      {order.number_of_copies} {order.number_of_copies === 1 ? 'copy' : 'copies'}
                    </p>
                    {order.size && (
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#666'
                      }}>
                        Size: {order.size}
                      </p>
                    )}
                  </div>

                  <div>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#666',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Payment Method
                    </p>
                    <p style={{
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      color: '#121212'
                    }}>
                      {formatStatus(order.payment_method)}
                    </p>
                  </div>

                  <div>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#666',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Total Amount
                    </p>
                    <p style={{
                      fontSize: '1.25rem',
                      fontWeight: 'bold',
                      color: '#C4161C'
                    }}>
                      {order.total_amount}
                    </p>
                  </div>
                </div>

                {/* Additional Details */}
                {order.other_details && (
                  <div style={{ marginTop: '1rem' }}>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#666',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Additional Details
                    </p>
                    <p style={{
                      fontSize: '0.875rem',
                      color: '#121212',
                      lineHeight: '1.5'
                    }}>
                      {order.other_details}
                    </p>
                  </div>
                )}

                {/* Dispute Info */}
                {order.status === 'disputed' && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: '#FEF3C7',
                    borderRadius: '6px',
                    border: '1px solid #F59E0B'
                  }}>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#92400E',
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      fontWeight: '600'
                    }}>
                      Dispute Reason
                    </p>
                    <p style={{
                      fontSize: '0.875rem',
                      color: '#78350F',
                      lineHeight: '1.5'
                    }}>
                      {order.dispute_reason}
                    </p>
                    {order.dispute_resolved && order.dispute_resolution && (
                      <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #FCD34D' }}>
                        <p style={{
                          fontSize: '0.75rem',
                          color: '#065F46',
                          marginBottom: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          fontWeight: '600'
                        }}>
                          Admin Resolution
                        </p>
                        <p style={{
                          fontSize: '0.875rem',
                          color: '#047857',
                          lineHeight: '1.5'
                        }}>
                          {order.dispute_resolution}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{
                  marginTop: '1rem',
                  display: 'flex',
                  gap: '0.75rem',
                  flexWrap: 'wrap'
                }}>
                  {/* Upload Payment Proof Button */}
                  {order.payment_status === 'pending' && (
                    <div>
                      <input
                        type="file"
                        id={`payment-proof-${order.id}`}
                        accept="image/*"
                        onChange={(e) => handlePaymentProofUpload(order.id, e.target.files[0])}
                        style={{ display: 'none' }}
                      />
                      <label
                        htmlFor={`payment-proof-${order.id}`}
                        style={{
                          display: 'inline-block',
                          backgroundColor: uploadingProof === order.id ? '#9CA3AF' : '#0EA5E9',
                          color: 'white',
                          padding: '0.5rem 1rem',
                          borderRadius: '6px',
                          cursor: uploadingProof === order.id ? 'not-allowed' : 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          transition: 'background-color 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (uploadingProof !== order.id) {
                            e.currentTarget.style.backgroundColor = '#0284C7';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (uploadingProof !== order.id) {
                            e.currentTarget.style.backgroundColor = '#0EA5E9';
                          }
                        }}
                      >
                        {uploadingProof === order.id ? 'Uploading...' : 'Upload Payment Proof'}
                      </label>
                    </div>
                  )}

                  {/* Dispute Button */}
                  {(order.status === 'delivered' || order.status === 'completed') && (
                    <button
                      onClick={() => setDisputingOrder(order.id)}
                      style={{
                        backgroundColor: '#EF4444',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#EF4444'}
                    >
                      Report Issue
                    </button>
                  )}

                  {/* Rate Product Button */}
                  {(order.status === 'delivered' || order.status === 'completed') && (
                    <>
                      {reviewedOrders.has(order.id) ? (
                        <span style={{
                          backgroundColor: '#D1FAE5',
                          color: '#065F46',
                          padding: '0.5rem 1rem',
                          borderRadius: '6px',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          <svg
                            style={{ width: '16px', height: '16px' }}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Rated
                        </span>
                      ) : (
                        <button
                          onClick={() => setRatingOrder(order)}
                          style={{
                            backgroundColor: '#10B981',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#10B981'}
                        >
                          Rate Product
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Dispute Modal */}
                {disputingOrder === order.id && (
                  <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                  }}>
                    <div style={{
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      padding: '2rem',
                      maxWidth: '500px',
                      width: '100%'
                    }}>
                      <h3 style={{
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: '#121212',
                        marginBottom: '1rem'
                      }}>
                        Report Issue with Order #{order.id}
                      </h3>
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#666',
                        marginBottom: '1rem'
                      }}>
                        Please describe the issue with your order. Our admin will review and resolve it.
                      </p>
                      <textarea
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        placeholder="e.g., Product not delivered as promised, wrong specifications..."
                        rows="4"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #E6E6E6',
                          borderRadius: '6px',
                          fontSize: '0.875rem',
                          fontFamily: 'inherit',
                          resize: 'vertical',
                          marginBottom: '1rem'
                        }}
                      />
                      <div style={{
                        display: 'flex',
                        gap: '0.75rem',
                        justifyContent: 'flex-end'
                      }}>
                        <button
                          onClick={() => {
                            setDisputingOrder(null);
                            setDisputeReason('');
                          }}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: 'white',
                            border: '1px solid #E6E6E6',
                            borderRadius: '6px',
                            color: '#666',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '500'
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleDispute(order.id)}
                          disabled={isSubmittingDispute}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: isSubmittingDispute ? '#9CA3AF' : '#EF4444',
                            border: 'none',
                            borderRadius: '6px',
                            color: 'white',
                            cursor: isSubmittingDispute ? 'not-allowed' : 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}
                          onMouseEnter={(e) => !isSubmittingDispute && (e.currentTarget.style.backgroundColor = '#DC2626')}
                          onMouseLeave={(e) => !isSubmittingDispute && (e.currentTarget.style.backgroundColor = '#EF4444')}
                        >
                          {isSubmittingDispute && (
                            <div style={{
                              width: '16px',
                              height: '16px',
                              border: '2px solid white',
                              borderTopColor: 'transparent',
                              borderRadius: '50%',
                              animation: 'spin 1s linear infinite'
                            }} />
                          )}
                          {isSubmittingDispute ? 'Submitting...' : 'Submit Dispute'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Rating Modal */}
        {ratingOrder && (
          <RatingModal
            isOpen={!!ratingOrder}
            onClose={() => setRatingOrder(null)}
            order={ratingOrder}
            onSubmitSuccess={handleRatingSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default Orders;
