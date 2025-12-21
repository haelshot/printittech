import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import AdminNavbar from '../components/AdminNavbar';
import PaymentProofModal from '../components/PaymentProofModal';

const AdminOrders = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [resolvingDispute, setResolvingDispute] = useState(null);
  const [disputeResolution, setDisputeResolution] = useState('');
  const [viewingPaymentProof, setViewingPaymentProof] = useState(null);
  const [isResolvingDispute, setIsResolvingDispute] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.user_type !== 'admin') {
      navigate('/admin');
      return;
    }

    fetchOrders();
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    applyFilters();
  }, [orders, selectedStatus, selectedPaymentStatus, searchTerm]);

  const fetchOrders = async () => {
    try {
      const response = await apiService.orders.admin.list();
      setOrders(response.data);
    } catch (err) {
      setError('Failed to load orders');
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...orders];

    if (selectedStatus) {
      filtered = filtered.filter(order => order.status === selectedStatus);
    }

    if (selectedPaymentStatus) {
      filtered = filtered.filter(order => order.payment_status === selectedPaymentStatus);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order.id.toString().includes(term) ||
        order.customer.email.toLowerCase().includes(term) ||
        order.customer.first_name.toLowerCase().includes(term) ||
        order.customer.last_name.toLowerCase().includes(term)
      );
    }

    setFilteredOrders(filtered);
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await apiService.orders.admin.update(orderId, { status: newStatus });
      setSuccessMessage('Order status updated successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
      fetchOrders();
    } catch (err) {
      setError('Failed to update order status');
      console.error('Error updating status:', err);
    }
  };

  const handleConfirmPayment = async (orderId) => {
    try {
      await apiService.orders.admin.update(orderId, { payment_status: 'paid' });
      setSuccessMessage('Payment confirmed successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
      fetchOrders();
    } catch (err) {
      setError('Failed to confirm payment');
      console.error('Error confirming payment:', err);
    }
  };

  const handleResolveDispute = async (orderId) => {
    if (!disputeResolution.trim()) {
      setError('Please provide a resolution');
      return;
    }

    setIsResolvingDispute(true);
    try {
      await apiService.orders.admin.resolveDispute(orderId, disputeResolution);
      setSuccessMessage('Dispute resolved successfully!');
      setTimeout(() => setSuccessMessage(''), 5000);
      setResolvingDispute(null);
      setDisputeResolution('');
      fetchOrders();
    } catch (err) {
      setError('Failed to resolve dispute');
      console.error('Error resolving dispute:', err);
    } finally {
      setIsResolvingDispute(false);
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
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      <AdminNavbar />

      {/* Main Content */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '2rem'
      }}>
        {/* Success Message */}
        {successMessage && (
          <div style={{
            backgroundColor: '#D1FAE5',
            border: '1px solid #10B981',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '24px'
          }}>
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

        {/* Filters */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#121212',
                marginBottom: '0.5rem'
              }}>
                Search
              </label>
              <input
                type="text"
                placeholder="Order ID, customer email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '0.875rem'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#121212',
                marginBottom: '0.5rem'
              }}>
                Order Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '0.875rem'
                }}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="in_progress">In Progress</option>
                <option value="delivered">Delivered</option>
                <option value="disputed">Disputed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#121212',
                marginBottom: '0.5rem'
              }}>
                Payment Status
              </label>
              <select
                value={selectedPaymentStatus}
                onChange={(e) => setSelectedPaymentStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '0.875rem'
                }}
              >
                <option value="">All Payment Statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#666' }}>
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        </div>

        {/* Orders Table */}
        {filteredOrders.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '60px 20px',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '18px', color: '#666' }}>No orders found</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  padding: '1.5rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                {/* Order Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'start',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div>
                    <h3 style={{
                      fontSize: '1.25rem',
                      fontWeight: '600',
                      color: '#121212',
                      marginBottom: '4px'
                    }}>
                      Order #{order.id}
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: '#666' }}>
                      Customer: {order.customer.first_name} {order.customer.last_name} ({order.customer.email})
                    </p>
                    <p style={{ fontSize: '0.875rem', color: '#666' }}>
                      {new Date(order.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{
                      backgroundColor: `${getStatusColor(order.status)}20`,
                      color: getStatusColor(order.status),
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {formatStatus(order.status)}
                    </span>
                    <span style={{
                      backgroundColor: `${getPaymentStatusColor(order.payment_status)}20`,
                      color: getPaymentStatusColor(order.payment_status),
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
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
                    <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Product
                    </p>
                    <p style={{ fontSize: '0.95rem', fontWeight: '600', color: '#121212' }}>
                      {order.product.name}
                    </p>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Quantity
                    </p>
                    <p style={{ fontSize: '0.95rem', fontWeight: '600', color: '#121212' }}>
                      {order.number_of_copies} copies
                    </p>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Total Amount
                    </p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#C4161C' }}>
                      {order.total_amount}
                    </p>
                  </div>
                </div>

                {/* Dispute Info */}
                {order.status === 'disputed' && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    backgroundColor: '#FEE2E2',
                    borderRadius: '6px',
                    border: '1px solid #EF4444'
                  }}>
                    <p style={{ fontSize: '0.75rem', color: '#991B1B', marginBottom: '4px', fontWeight: '600', textTransform: 'uppercase' }}>
                      Dispute Reason
                    </p>
                    <p style={{ fontSize: '0.875rem', color: '#7F1D1D', lineHeight: '1.5' }}>
                      {order.dispute_reason}
                    </p>
                  </div>
                )}

                {/* Admin Actions */}
                <div style={{
                  marginTop: '1rem',
                  display: 'flex',
                  gap: '0.75rem',
                  flexWrap: 'wrap'
                }}>
                  {/* View Payment Proof Button */}
                  {order.payment_proof && (
                    <button
                      onClick={() => setViewingPaymentProof(order)}
                      style={{
                        backgroundColor: '#8B5CF6',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#7C3AED'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#8B5CF6'}
                    >
                      View Payment Proof
                    </button>
                  )}

                  {/* Confirm Payment Button */}
                  {order.payment_status === 'pending' && (
                    <button
                      onClick={() => handleConfirmPayment(order.id)}
                      style={{
                        backgroundColor: '#10B981',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#10B981'}
                    >
                      Confirm Payment
                    </button>
                  )}

                  {/* Status Dropdown */}
                  <select
                    value={order.status}
                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="in_progress">In Progress</option>
                    <option value="delivered">Delivered</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  {/* Resolve Dispute Button */}
                  {order.status === 'disputed' && !order.dispute_resolved && (
                    <button
                      onClick={() => setResolvingDispute(order.id)}
                      style={{
                        backgroundColor: '#3B82F6',
                        color: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '500'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3B82F6'}
                    >
                      Resolve Dispute
                    </button>
                  )}
                </div>

                {/* Resolve Dispute Modal */}
                {resolvingDispute === order.id && (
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
                        Resolve Dispute for Order #{order.id}
                      </h3>
                      <div style={{
                        marginBottom: '1rem',
                        padding: '1rem',
                        backgroundColor: '#FEF3C7',
                        borderRadius: '6px'
                      }}>
                        <p style={{ fontSize: '0.75rem', color: '#92400E', marginBottom: '4px', fontWeight: '600' }}>
                          Customer's Issue:
                        </p>
                        <p style={{ fontSize: '0.875rem', color: '#78350F' }}>
                          {order.dispute_reason}
                        </p>
                      </div>
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#666',
                        marginBottom: '1rem'
                      }}>
                        Provide a resolution to the customer's dispute. This will mark the order as completed.
                      </p>
                      <textarea
                        value={disputeResolution}
                        onChange={(e) => setDisputeResolution(e.target.value)}
                        placeholder="e.g., We've reviewed the order and will provide a replacement/refund..."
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
                            setResolvingDispute(null);
                            setDisputeResolution('');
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
                          onClick={() => handleResolveDispute(order.id)}
                          disabled={isResolvingDispute}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: isResolvingDispute ? '#9CA3AF' : '#10B981',
                            border: 'none',
                            borderRadius: '6px',
                            color: 'white',
                            cursor: isResolvingDispute ? 'not-allowed' : 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}
                          onMouseEnter={(e) => !isResolvingDispute && (e.currentTarget.style.backgroundColor = '#059669')}
                          onMouseLeave={(e) => !isResolvingDispute && (e.currentTarget.style.backgroundColor = '#10B981')}
                        >
                          {isResolvingDispute && (
                            <div style={{
                              width: '16px',
                              height: '16px',
                              border: '2px solid white',
                              borderTopColor: 'transparent',
                              borderRadius: '50%',
                              animation: 'spin 1s linear infinite'
                            }} />
                          )}
                          {isResolvingDispute ? 'Resolving...' : 'Resolve & Complete Order'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Proof Modal */}
      {viewingPaymentProof && (
        <PaymentProofModal
          isOpen={!!viewingPaymentProof}
          onClose={() => setViewingPaymentProof(null)}
          order={viewingPaymentProof}
        />
      )}
    </div>
  );
};

export default AdminOrders;
