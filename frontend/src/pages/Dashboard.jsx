import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    inProgress: 0,
    completed: 0
  });

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    phone_number: ''
  });
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Change password state
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone_number: user.phone_number || ''
      });
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await apiService.orders.list();
      const ordersData = response.data;
      setOrders(ordersData);

      // Calculate stats
      const total = ordersData.length;
      const inProgress = ordersData.filter(order =>
        ['pending', 'confirmed', 'in_progress'].includes(order.status)
      ).length;
      const completed = ordersData.filter(order =>
        order.status === 'completed'
      ).length;

      setStats({ total, inProgress, completed });
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditProfile = () => {
    setIsEditingProfile(true);
    setProfileError('');
    setProfileSuccess('');
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setProfileData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone_number: user.phone_number || ''
    });
    setProfileError('');
  };

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async () => {
    setProfileError('');
    setProfileSuccess('');

    try {
      // Update user profile via API
      const response = await apiService.auth.updateProfile(profileData);
      const updatedUser = response.data;

      setProfileSuccess('Profile updated successfully!');
      setIsEditingProfile(false);
      setTimeout(() => setProfileSuccess(''), 3000);

      // Update user context with fresh data from server
      updateUser(updatedUser);
    } catch (err) {
      setProfileError(err.response?.data?.error || 'Failed to update profile');
    }
  };

  const handleChangePassword = () => {
    setIsChangingPassword(true);
    setPasswordError('');
    setPasswordSuccess('');
    setPasswordData({
      current_password: '',
      new_password: '',
      confirm_password: ''
    });
  };

  const handleCancelPasswordChange = () => {
    setIsChangingPassword(false);
    setPasswordData({
      current_password: '',
      new_password: '',
      confirm_password: ''
    });
    setPasswordError('');
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleSavePassword = async () => {
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordData.new_password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    try {
      await apiService.auth.changePassword(
        passwordData.current_password,
        passwordData.new_password
      );

      setPasswordSuccess('Password changed successfully!');
      setIsChangingPassword(false);
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      setTimeout(() => setPasswordSuccess(''), 3000);
    } catch (err) {
      setPasswordError(err.response?.data?.error || 'Failed to change password');
    }
  };

  const recentOrders = orders.slice(0, 3);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Main Content */}
      <main style={{
        flex: '1',
        maxWidth: '1200px',
        width: '100%',
        margin: '0 auto',
        padding: '40px 20px',
        backgroundColor: '#FAFAFA'
      }}>
        {/* Welcome Section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#121212',
            marginBottom: '8px'
          }}>
            Welcome back, {user?.first_name}!
          </h1>
          <p style={{ color: '#666', fontSize: '16px' }}>
            Manage your orders and profile from your dashboard
          </p>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '32px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Total Orders
            </div>
            <div style={{
              fontSize: '36px',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {stats.total}
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666',
              marginTop: '8px'
            }}>
              {stats.total === 0 ? 'No orders yet' : 'All time'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              In Progress
            </div>
            <div style={{
              fontSize: '36px',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {stats.inProgress}
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666',
              marginTop: '8px'
            }}>
              {stats.inProgress === 0 ? 'No active orders' : 'Active orders'}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#666',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Completed
            </div>
            <div style={{
              fontSize: '36px',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              {stats.completed}
            </div>
            <div style={{
              fontSize: '12px',
              color: '#666',
              marginTop: '8px'
            }}>
              {stats.completed === 0 ? 'No completed orders' : 'Successfully delivered'}
            </div>
          </div>
        </div>

        {/* Recent Orders Section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              Recent Orders
            </h2>
            {orders.length > 0 && (
              <button
                onClick={() => navigate('/orders')}
                style={{
                  color: '#C4161C',
                  fontSize: '14px',
                  fontWeight: '600',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                View All →
              </button>
            )}
          </div>

          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              Loading...
            </div>
          ) : recentOrders.length > 0 ? (
            <div style={{ display: 'grid', gap: '16px' }}>
              {recentOrders.map(order => (
                <div
                  key={order.id}
                  style={{
                    border: '1px solid #E6E6E6',
                    borderRadius: '8px',
                    padding: '16px',
                    cursor: 'pointer'
                  }}
                  onClick={() => navigate('/orders')}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ fontWeight: '600', color: '#121212' }}>
                      Order #{order.id}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      backgroundColor: order.status === 'completed' ? '#D1FAE5' : '#FEF3C7',
                      color: order.status === 'completed' ? '#065F46' : '#92400E'
                    }}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1).replace('_', ' ')}
                    </div>
                  </div>
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    {order.product.name}
                  </div>
                  <div style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
                    {order.total_amount}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#666'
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
              <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                No orders yet
              </p>
              <p style={{ fontSize: '14px', color: '#999' }}>
                Your orders will appear here once you place an order
              </p>
              <button
                onClick={() => navigate('/products')}
                style={{
                  marginTop: '24px',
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
                Browse Products & Order
              </button>
            </div>
          )}
        </div>

        {/* Profile Section */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '32px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#121212'
            }}>
              Profile Information
            </h2>
            {!isEditingProfile && !isChangingPassword && (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handleEditProfile}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    color: '#121212',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Edit Profile
                </button>
                <button
                  onClick={handleChangePassword}
                  style={{
                    backgroundColor: '#C4161C',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Change Password
                </button>
              </div>
            )}
          </div>

          {/* Success Messages */}
          {profileSuccess && (
            <div style={{
              backgroundColor: '#D1FAE5',
              border: '1px solid #10B981',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px',
              color: '#065F46'
            }}>
              {profileSuccess}
            </div>
          )}

          {passwordSuccess && (
            <div style={{
              backgroundColor: '#D1FAE5',
              border: '1px solid #10B981',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '16px',
              color: '#065F46'
            }}>
              {passwordSuccess}
            </div>
          )}

          {/* Edit Profile Form */}
          {isEditingProfile ? (
            <div>
              {profileError && (
                <div style={{
                  backgroundColor: '#FEE2E2',
                  border: '1px solid #EF4444',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  marginBottom: '16px',
                  color: '#991B1B'
                }}>
                  {profileError}
                </div>
              )}

              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#121212',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    First Name
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={profileData.first_name}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#121212',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={profileData.last_name}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#121212',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={profileData.phone_number}
                    onChange={handleProfileChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  onClick={handleSaveProfile}
                  style={{
                    backgroundColor: '#C4161C',
                    border: 'none',
                    padding: '10px 24px',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Save Changes
                </button>
                <button
                  onClick={handleCancelEdit}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    padding: '10px 24px',
                    borderRadius: '6px',
                    color: '#121212',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : isChangingPassword ? (
            <div>
              {passwordError && (
                <div style={{
                  backgroundColor: '#FEE2E2',
                  border: '1px solid #EF4444',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  marginBottom: '16px',
                  color: '#991B1B'
                }}>
                  {passwordError}
                </div>
              )}

              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#121212',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Current Password
                  </label>
                  <input
                    type="password"
                    name="current_password"
                    value={passwordData.current_password}
                    onChange={handlePasswordChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#121212',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    New Password
                  </label>
                  <input
                    type="password"
                    name="new_password"
                    value={passwordData.new_password}
                    onChange={handlePasswordChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#121212',
                    marginBottom: '8px',
                    display: 'block'
                  }}>
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    name="confirm_password"
                    value={passwordData.confirm_password}
                    onChange={handlePasswordChange}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  onClick={handleSavePassword}
                  style={{
                    backgroundColor: '#C4161C',
                    border: 'none',
                    padding: '10px 24px',
                    borderRadius: '6px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Change Password
                </button>
                <button
                  onClick={handleCancelPasswordChange}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    padding: '10px 24px',
                    borderRadius: '6px',
                    color: '#121212',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <div style={{
                  fontSize: '12px',
                  color: '#666',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Name
                </div>
                <div style={{ fontSize: '16px', color: '#121212' }}>
                  {user?.first_name} {user?.last_name}
                </div>
              </div>

              <div>
                <div style={{
                  fontSize: '12px',
                  color: '#666',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Email
                </div>
                <div style={{ fontSize: '16px', color: '#121212' }}>
                  {user?.email}
                </div>
              </div>

              <div>
                <div style={{
                  fontSize: '12px',
                  color: '#666',
                  marginBottom: '4px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Phone
                </div>
                <div style={{ fontSize: '16px', color: '#121212' }}>
                  {user?.phone_number || 'Not provided'}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
