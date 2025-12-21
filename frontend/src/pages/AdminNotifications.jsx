import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import AdminNavbar from '../components/AdminNavbar';

const AdminNotifications = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedReadStatus, setSelectedReadStatus] = useState('');
  const [selectedNotifications, setSelectedNotifications] = useState(new Set());
  const [actionLoading, setActionLoading] = useState(null); // Track which action is loading

  useEffect(() => {
    if (!isAuthenticated || user?.user_type !== 'admin') {
      navigate('/admin');
      return;
    }

    fetchNotifications();
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    applyFilters();
  }, [notifications, selectedType, selectedReadStatus]);

  const fetchNotifications = async () => {
    try {
      const response = await apiService.notifications.list();
      setNotifications(response.data);
    } catch (err) {
      setError('Failed to load notifications');
      console.error('Error fetching notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...notifications];

    if (selectedType) {
      filtered = filtered.filter(notif => notif.notification_type === selectedType);
    }

    if (selectedReadStatus === 'read') {
      filtered = filtered.filter(notif => notif.is_read);
    } else if (selectedReadStatus === 'unread') {
      filtered = filtered.filter(notif => !notif.is_read);
    }

    setFilteredNotifications(filtered);
  };

  const handleMarkAsRead = async (notificationId) => {
    setActionLoading(`read-${notificationId}`);
    try {
      await apiService.notifications.markAsRead(notificationId);
      setSuccessMessage('Notification marked as read');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchNotifications();
    } catch (err) {
      setError('Failed to mark notification as read');
      console.error('Error marking as read:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (notificationId) => {
    if (!window.confirm('Are you sure you want to delete this notification?')) {
      return;
    }

    setActionLoading(`delete-${notificationId}`);
    try {
      await apiService.notifications.delete(notificationId);
      setSuccessMessage('Notification deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchNotifications();
    } catch (err) {
      setError('Failed to delete notification');
      console.error('Error deleting notification:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSelectNotification = (notificationId) => {
    const newSelected = new Set(selectedNotifications);
    if (newSelected.has(notificationId)) {
      newSelected.delete(notificationId);
    } else {
      newSelected.add(notificationId);
    }
    setSelectedNotifications(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedNotifications.size === filteredNotifications.length) {
      setSelectedNotifications(new Set());
    } else {
      setSelectedNotifications(new Set(filteredNotifications.map(n => n.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedNotifications.size === 0) {
      setError('Please select notifications to delete');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedNotifications.size} notification(s)?`)) {
      return;
    }

    setActionLoading('bulk-delete');
    try {
      await apiService.notifications.bulkDelete(Array.from(selectedNotifications));
      setSuccessMessage(`${selectedNotifications.size} notification(s) deleted successfully`);
      setTimeout(() => setSuccessMessage(''), 3000);
      setSelectedNotifications(new Set());
      fetchNotifications();
    } catch (err) {
      setError('Failed to delete notifications');
      console.error('Error deleting notifications:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    setActionLoading('mark-all-read');
    try {
      await apiService.notifications.markAllAsRead();
      setSuccessMessage('All notifications marked as read');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchNotifications();
    } catch (err) {
      setError('Failed to mark all as read');
      console.error('Error marking all as read:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getNotificationTypeLabel = (type) => {
    const labels = {
      'new_order': 'New Order',
      'payment_proof': 'Payment Proof',
      'dispute': 'Dispute',
      'review': 'Review',
      'contact': 'Contact',
      'other': 'Other'
    };
    return labels[type] || type;
  };

  const getNotificationTypeColor = (type) => {
    const colors = {
      'new_order': '#10B981',
      'payment_proof': '#3B82F6',
      'dispute': '#EF4444',
      'review': '#F59E0B',
      'contact': '#8B5CF6',
      'other': '#6B7280'
    };
    return colors[type] || '#6B7280';
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#F5F5F5' }}>
        <AdminNavbar />
        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
          <p>Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F5F5' }}>
      <AdminNavbar />

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px 20px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px'
        }}>
          <h1 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#121212',
            margin: 0
          }}>
            Admin Notifications
          </h1>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleMarkAllAsRead}
              disabled={actionLoading === 'mark-all-read'}
              style={{
                padding: '10px 20px',
                backgroundColor: actionLoading === 'mark-all-read' ? '#9CA3AF' : '#3B82F6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: actionLoading === 'mark-all-read' ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {actionLoading === 'mark-all-read' && (
                <div style={{
                  width: '14px',
                  height: '14px',
                  border: '2px solid white',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
              )}
              {actionLoading === 'mark-all-read' ? 'Marking...' : 'Mark All as Read'}
            </button>
            {selectedNotifications.size > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={actionLoading === 'bulk-delete'}
                style={{
                  padding: '10px 20px',
                  backgroundColor: actionLoading === 'bulk-delete' ? '#9CA3AF' : '#EF4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: actionLoading === 'bulk-delete' ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {actionLoading === 'bulk-delete' && (
                  <div style={{
                    width: '14px',
                    height: '14px',
                    border: '2px solid white',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                )}
                {actionLoading === 'bulk-delete' ? 'Deleting...' : `Delete Selected (${selectedNotifications.size})`}
              </button>
            )}
          </div>
        </div>

        {error && (
          <div style={{
            padding: '15px',
            backgroundColor: '#FEE2E2',
            color: '#991B1B',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {successMessage && (
          <div style={{
            padding: '15px',
            backgroundColor: '#D1FAE5',
            color: '#065F46',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            {successMessage}
          </div>
        )}

        {/* Filters */}
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          marginBottom: '20px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#6B7280' }}>
                Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '14px',
                  minWidth: '150px'
                }}
              >
                <option value="">All Types</option>
                <option value="new_order">New Order</option>
                <option value="payment_proof">Payment Proof</option>
                <option value="dispute">Dispute</option>
                <option value="review">Review</option>
                <option value="contact">Contact</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#6B7280' }}>
                Status
              </label>
              <select
                value={selectedReadStatus}
                onChange={(e) => setSelectedReadStatus(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '14px',
                  minWidth: '150px'
                }}
              >
                <option value="">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
            </div>

            <div style={{ marginLeft: 'auto' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#6B7280' }}>
                &nbsp;
              </label>
              <button
                onClick={() => {
                  setSelectedType('');
                  setSelectedReadStatus('');
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#F3F4F6',
                  color: '#374151',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          overflow: 'hidden'
        }}>
          {filteredNotifications.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#6B7280' }}>
              No notifications found
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '40px 100px 1fr 150px 150px',
                gap: '15px',
                padding: '15px 20px',
                backgroundColor: '#F9FAFB',
                borderBottom: '1px solid #E5E7EB',
                fontWeight: '600',
                fontSize: '14px',
                color: '#374151'
              }}>
                <div>
                  <input
                    type="checkbox"
                    checked={selectedNotifications.size === filteredNotifications.length && filteredNotifications.length > 0}
                    onChange={handleSelectAll}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
                <div>Type</div>
                <div>Message</div>
                <div>Date</div>
                <div>Actions</div>
              </div>

              {/* Notification Rows */}
              {filteredNotifications.map(notification => (
                <div
                  key={notification.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 100px 1fr 150px 150px',
                    gap: '15px',
                    padding: '15px 20px',
                    borderBottom: '1px solid #E5E7EB',
                    backgroundColor: notification.is_read ? 'white' : '#F0F9FF',
                    alignItems: 'start'
                  }}
                >
                  <div>
                    <input
                      type="checkbox"
                      checked={selectedNotifications.has(notification.id)}
                      onChange={() => handleSelectNotification(notification.id)}
                      style={{ cursor: 'pointer', marginTop: '2px' }}
                    />
                  </div>

                  <div>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 8px',
                      backgroundColor: getNotificationTypeColor(notification.notification_type) + '20',
                      color: getNotificationTypeColor(notification.notification_type),
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>
                      {getNotificationTypeLabel(notification.notification_type)}
                    </span>
                  </div>

                  <div>
                    <div style={{ fontWeight: notification.is_read ? 'normal' : '600', marginBottom: '5px' }}>
                      {notification.title}
                    </div>
                    <div style={{
                      fontSize: '14px',
                      color: '#6B7280',
                      whiteSpace: 'pre-wrap',
                      lineHeight: '1.5'
                    }}>
                      {notification.message}
                    </div>
                  </div>

                  <div style={{ fontSize: '14px', color: '#6B7280' }}>
                    {formatDate(notification.created_at)}
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {!notification.is_read && (
                      <button
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={actionLoading === `read-${notification.id}`}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: actionLoading === `read-${notification.id}` ? '#9CA3AF' : '#3B82F6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: actionLoading === `read-${notification.id}` ? 'not-allowed' : 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        {actionLoading === `read-${notification.id}` && (
                          <div style={{
                            width: '12px',
                            height: '12px',
                            border: '2px solid white',
                            borderTopColor: 'transparent',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite'
                          }} />
                        )}
                        {actionLoading === `read-${notification.id}` ? 'Marking...' : 'Mark Read'}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(notification.id)}
                      disabled={actionLoading === `delete-${notification.id}`}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: actionLoading === `delete-${notification.id}` ? '#9CA3AF' : '#EF4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: actionLoading === `delete-${notification.id}` ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      {actionLoading === `delete-${notification.id}` && (
                        <div style={{
                          width: '12px',
                          height: '12px',
                          border: '2px solid white',
                          borderTopColor: 'transparent',
                          borderRadius: '50%',
                          animation: 'spin 1s linear infinite'
                        }} />
                      )}
                      {actionLoading === `delete-${notification.id}` ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Stats */}
        <div style={{ marginTop: '20px', fontSize: '14px', color: '#6B7280', textAlign: 'center' }}>
          Total: {notifications.length} |
          Unread: {notifications.filter(n => !n.is_read).length} |
          Showing: {filteredNotifications.length}
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;
