import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Try to refresh token
      const refreshToken = localStorage.getItem('refresh_token');

      if (refreshToken) {
        try {
          const response = await api.post('/auth/refresh', {
            refresh_token: refreshToken
          });

          const { access_token } = response.data;
          localStorage.setItem('access_token', access_token);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear tokens and redirect to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// API service functions
export const apiService = {
  // Health check
  healthCheck: () => api.get('/health'),

  // Auth endpoints
  auth: {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    logout: () => api.post('/auth/logout'),
    refresh: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken }),
    me: () => api.get('/auth/me'),
    passwordResetRequest: (email) => api.post('/auth/password-reset-request', { email }),
    passwordResetConfirm: (token, newPassword) => api.post('/auth/password-reset-confirm', { token, new_password: newPassword }),
    changePassword: (currentPassword, newPassword) => api.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword }),
    updateProfile: (profileData) => api.patch('/auth/profile', profileData),
    admin: {
      listCustomers: () => api.get('/auth/admin/customers'),
    }
  },

  // Services endpoints
  services: {
    list: () => api.get('/services'),
    get: (id) => api.get(`/services/${id}`),
  },

  // Orders endpoints
  orders: {
    create: (orderData) => api.post('/orders', orderData),
    list: () => api.get('/orders'),
    get: (id) => api.get(`/orders/${id}`),
    update: (id, data) => api.patch(`/orders/${id}`, data),
    uploadPaymentProof: (id, formData) => api.post(`/orders/${id}/payment-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    dispute: (id, reason) => api.post(`/orders/${id}/dispute`, null, {
      params: { reason }
    }),
    // Admin endpoints
    admin: {
      createOffline: (orderData) => api.post('/admin/orders/offline', orderData),
      update: (id, data) => api.patch(`/admin/orders/${id}`, data),
      resolveDispute: (id, resolution) => api.post(`/admin/orders/${id}/resolve-dispute`, null, {
        params: { resolution }
      }),
      list: () => api.get('/admin/orders'),
    }
  },

  // Reviews endpoints
  reviews: {
    create: (reviewData) => api.post('/reviews', reviewData),
    list: () => api.get('/reviews'),
    createOrderReview: (orderId, reviewData) => api.post(`/reviews/order/${orderId}`, reviewData),
    getProductReviews: (productId) => api.get(`/products/${productId}/reviews`),
    checkOrderReviewStatus: (orderId) => api.get(`/orders/${orderId}/review-status`),
    admin: {
      list: () => api.get('/admin/reviews'),
    }
  },

  // Print Most endpoints
  printMost: {
    getSuggestions: (query) => api.get('/print-most/suggestions', { params: { q: query } }),
    submit: (responseText) => api.post('/print-most', { response_text: responseText }),
    getMyResponse: () => api.get('/print-most/my-response'),
    admin: {
      getStats: () => api.get('/admin/print-most/stats'),
    }
  },

  // Polls endpoints
  polls: {
    list: () => api.get('/polls'),
    vote: (pollId, optionId) => api.post(`/polls/${pollId}/vote`, { option_id: optionId }),
  },

  // Products endpoints
  products: {
    list: (filters) => {
      const params = new URLSearchParams(filters).toString();
      return api.get(`/products${params ? `?${params}` : ''}`);
    },
    listAll: (filters) => {
      // Admin endpoint - shows all products including inactive
      const params = new URLSearchParams(filters).toString();
      return api.get(`/admin/products${params ? `?${params}` : ''}`);
    },
    get: (id) => api.get(`/products/${id}`),
    getBySlug: (slug) => api.get(`/products/slug/${slug}`),
    create: (productData) => api.post('/admin/products', productData),
    update: (id, productData) => api.put(`/admin/products/${id}`, productData),
    delete: (id) => api.delete(`/admin/products/${id}`),
    categories: () => api.get('/categories'),
  },

  // Contact endpoints
  contact: {
    submit: (contactData) => api.post('/contact', contactData),
  },

  // Notifications endpoints (admin only)
  notifications: {
    list: () => api.get('/admin/notifications'),
    getUnreadCount: () => api.get('/admin/notifications/unread-count'),
    markAsRead: (notificationId) => api.patch(`/admin/notifications/${notificationId}/read`),
    delete: (notificationId) => api.delete(`/admin/notifications/${notificationId}`),
    bulkDelete: (notificationIds) => api.post('/admin/notifications/bulk-delete', { notification_ids: notificationIds }),
    markAllAsRead: () => api.post('/admin/notifications/mark-all-read'),
  },

  // Images endpoints (upload, view, delete)
  images: {
    /**
     * Upload an image with automatic optimization
     * @param {File} file - Image file to upload
     * @param {string} ownerType - Type: 'product', 'payment', 'order'
     * @param {number} ownerId - ID of the related entity
     * @returns {Promise} Response with image metadata and public URL
     */
    upload: (file, ownerType, ownerId) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('owner_type', ownerType);
      formData.append('owner_id', ownerId);

      return api.post('/images/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    },

    /**
     * List all images for a specific owner
     * @param {string} ownerType - Type: 'product', 'payment', 'order'
     * @param {number} ownerId - ID of the related entity
     * @returns {Promise} List of images with public URLs
     */
    list: (ownerType, ownerId) => api.get(`/images/${ownerType}/${ownerId}`),

    /**
     * Delete an image
     * @param {string} imageId - UUID of the image to delete
     * @returns {Promise} Success message
     */
    delete: (imageId) => api.delete(`/images/${imageId}`),
  },
};
