import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import AdminNavbar from '../components/AdminNavbar';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalCustomers: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const parseAmount = (amountStr) => {
    if (!amountStr) return 0;
    // Remove currency symbol (₦), commas, and any other non-numeric characters except decimal point
    const cleanedAmount = amountStr.toString().replace(/[₦,\s]/g, '');
    const amount = parseFloat(cleanedAmount);
    return isNaN(amount) ? 0 : amount;
  };

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.orders.admin.list();
      const orders = response.data;

      // Calculate total revenue (from paid orders)
      const totalRevenue = orders
        .filter(order => order.payment_status === 'paid')
        .reduce((sum, order) => {
          return sum + parseAmount(order.total_amount);
        }, 0);

      // Get total orders
      const totalOrders = orders.length;

      // Get pending orders (pending, confirmed, in_progress)
      const pendingOrders = orders.filter(order =>
        ['pending', 'confirmed', 'in_progress'].includes(order.status)
      ).length;

      // Get unique customers count
      const uniqueCustomers = new Set(orders.map(order => order.customer?.id).filter(Boolean)).size;

      // Get recent 5 orders
      const recent = orders.slice(0, 5);

      setStats({
        totalRevenue,
        totalOrders,
        pendingOrders,
        totalCustomers: uniqueCustomers
      });
      setRecentOrders(recent);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#F59E0B',
      confirmed: '#3B82F6',
      in_progress: '#8B5CF6',
      delivered: '#059669',
      completed: '#10B981',
      disputed: '#EF4444',
      cancelled: '#6B7280'
    };
    return colors[status] || '#666';
  };

  const getStatusLabel = (status) => {
    return status.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      <AdminNavbar />

      {/* Main Content */}
      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: 'clamp(20px, 5vw, 40px) clamp(12px, 3vw, 20px)'
      }}>
        {/* Welcome Section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: 'clamp(20px, 4vw, 32px)',
          marginBottom: 'clamp(20px, 4vw, 32px)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 auto', minWidth: '200px' }}>
              <h1 style={{
                fontSize: 'clamp(24px, 5vw, 32px)',
                fontWeight: 'bold',
                color: '#121212',
                marginBottom: '8px'
              }}>
                Admin Dashboard
              </h1>
              <p style={{ color: '#666', fontSize: 'clamp(14px, 2.5vw, 16px)' }}>
                Welcome back, {user?.first_name}! Manage your printing business here.
              </p>
            </div>
            <div style={{
              backgroundColor: '#FEF3C7',
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #FDE68A',
              whiteSpace: 'nowrap'
            }}>
              <span style={{ color: '#92400E', fontSize: 'clamp(12px, 2.5vw, 14px)', fontWeight: '600' }}>
                Admin Account
              </span>
            </div>
          </div>
        </div>

        {/* Sales Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
          gap: 'clamp(16px, 3vw, 20px)',
          marginBottom: 'clamp(20px, 4vw, 32px)'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(16px, 3vw, 24px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #C4161C'
          }}>
            <div style={{
              fontSize: 'clamp(12px, 2.5vw, 14px)',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Total Revenue
            </div>
            <div style={{
              fontSize: 'clamp(28px, 6vw, 36px)',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {isLoading ? '...' : formatCurrency(stats.totalRevenue)}
            </div>
            <div style={{
              fontSize: 'clamp(11px, 2vw, 12px)',
              color: '#666',
              marginTop: '8px'
            }}>
              From paid orders
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(16px, 3vw, 24px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #059669'
          }}>
            <div style={{
              fontSize: 'clamp(12px, 2.5vw, 14px)',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Total Orders
            </div>
            <div style={{
              fontSize: 'clamp(28px, 6vw, 36px)',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {isLoading ? '...' : stats.totalOrders}
            </div>
            <div style={{
              fontSize: 'clamp(11px, 2vw, 12px)',
              color: '#666',
              marginTop: '8px'
            }}>
              {stats.totalOrders === 0 ? 'No orders yet' : 'All time orders'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(16px, 3vw, 24px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #F59E0B'
          }}>
            <div style={{
              fontSize: 'clamp(12px, 2.5vw, 14px)',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Pending Orders
            </div>
            <div style={{
              fontSize: 'clamp(28px, 6vw, 36px)',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {isLoading ? '...' : stats.pendingOrders}
            </div>
            <div style={{
              fontSize: 'clamp(11px, 2vw, 12px)',
              color: '#666',
              marginTop: '8px'
            }}>
              {stats.pendingOrders === 0 ? 'No pending orders' : 'Need attention'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(16px, 3vw, 24px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderTop: '4px solid #3B82F6'
          }}>
            <div style={{
              fontSize: 'clamp(12px, 2.5vw, 14px)',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Total Customers
            </div>
            <div style={{
              fontSize: 'clamp(28px, 6vw, 36px)',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {isLoading ? '...' : stats.totalCustomers}
            </div>
            <div style={{
              fontSize: 'clamp(11px, 2vw, 12px)',
              color: '#666',
              marginTop: '8px'
            }}>
              {stats.totalCustomers === 0 ? 'No customers yet' : 'Unique customers'}
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Activity */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
          gap: 'clamp(16px, 3vw, 24px)',
          marginBottom: 'clamp(20px, 4vw, 32px)'
        }}>
          {/* Quick Actions */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(20px, 4vw, 32px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{
              fontSize: 'clamp(18px, 3vw, 20px)',
              fontWeight: 'bold',
              color: '#121212',
              marginBottom: 'clamp(16px, 3vw, 20px)'
            }}>
              Quick Actions
            </h2>

            <div style={{ display: 'grid', gap: '12px' }}>
              <Link
                to="/admin/products"
                style={{
                  padding: 'clamp(12px, 2.5vw, 16px)',
                  backgroundColor: '#FAFAFA',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 'clamp(13px, 2.5vw, 14px)',
                  fontWeight: '500',
                  color: '#121212',
                  textDecoration: 'none',
                  display: 'block'
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = '#C4161C';
                  e.target.style.backgroundColor = 'white';
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = '#E6E6E6';
                  e.target.style.backgroundColor = '#FAFAFA';
                }}
              >
                📦 Manage Products
              </Link>

              <Link
                to="/admin/orders"
                style={{
                  padding: 'clamp(12px, 2.5vw, 16px)',
                  backgroundColor: '#FAFAFA',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 'clamp(13px, 2.5vw, 14px)',
                  fontWeight: '500',
                  color: '#121212',
                  textDecoration: 'none',
                  display: 'block'
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = '#C4161C';
                  e.target.style.backgroundColor = 'white';
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = '#E6E6E6';
                  e.target.style.backgroundColor = '#FAFAFA';
                }}
              >
                📋 View All Orders
              </Link>

              <Link
                to="/admin/customers"
                style={{
                  padding: 'clamp(12px, 2.5vw, 16px)',
                  backgroundColor: '#FAFAFA',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 'clamp(13px, 2.5vw, 14px)',
                  fontWeight: '500',
                  color: '#121212',
                  textDecoration: 'none',
                  display: 'block'
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = '#C4161C';
                  e.target.style.backgroundColor = 'white';
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = '#E6E6E6';
                  e.target.style.backgroundColor = '#FAFAFA';
                }}
              >
                👥 View Customers
              </Link>

              <Link
                to="/admin/reviews"
                style={{
                  padding: 'clamp(12px, 2.5vw, 16px)',
                  backgroundColor: '#FAFAFA',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: 'clamp(13px, 2.5vw, 14px)',
                  fontWeight: '500',
                  color: '#121212',
                  textDecoration: 'none',
                  display: 'block'
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = '#C4161C';
                  e.target.style.backgroundColor = 'white';
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = '#E6E6E6';
                  e.target.style.backgroundColor = '#FAFAFA';
                }}
              >
                ⭐ View Reviews
              </Link>
            </div>
          </div>

          {/* Recent Activity */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(20px, 4vw, 32px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{
              fontSize: 'clamp(18px, 3vw, 20px)',
              fontWeight: 'bold',
              color: '#121212',
              marginBottom: 'clamp(16px, 3vw, 20px)'
            }}>
              Recent Orders
            </h2>

            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                Loading...
              </div>
            ) : recentOrders.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: 'clamp(30px, 5vw, 40px) clamp(15px, 3vw, 20px)',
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p style={{ fontSize: '14px' }}>No orders yet</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {recentOrders.map(order => (
                  <div
                    key={order.id}
                    style={{
                      padding: '12px',
                      backgroundColor: '#FAFAFA',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                    onClick={() => navigate('/admin/orders')}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#C4161C';
                      e.currentTarget.style.backgroundColor = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#E6E6E6';
                      e.currentTarget.style.backgroundColor = '#FAFAFA';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#121212' }}>
                        Order #{order.id}
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '600',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          backgroundColor: `${getStatusColor(order.status)}20`,
                          color: getStatusColor(order.status),
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {order.customer.first_name} {order.customer.last_name} • {formatCurrency(parseAmount(order.total_amount))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Note */}
        <div style={{
          backgroundColor: '#FEF3C7',
          border: '1px solid #FDE68A',
          borderRadius: '8px',
          padding: 'clamp(16px, 3vw, 20px)',
          display: 'flex',
          gap: 'clamp(8px, 2vw, 12px)',
          flexWrap: 'wrap'
        }}>
          <svg style={{ width: 'clamp(20px, 4vw, 24px)', height: 'clamp(20px, 4vw, 24px)', color: '#92400E', flexShrink: 0 }} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div style={{ flex: '1 1 auto', minWidth: '200px' }}>
            <p style={{ color: '#92400E', fontSize: 'clamp(13px, 2.5vw, 14px)', fontWeight: '600', marginBottom: '4px' }}>
              Admin Access Notice
            </p>
            <p style={{ color: '#92400E', fontSize: 'clamp(13px, 2.5vw, 14px)' }}>
              You're logged in with admin privileges. Please change the default password in your profile settings for security.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
