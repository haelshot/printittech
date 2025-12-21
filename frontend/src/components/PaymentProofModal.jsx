import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

const PaymentProofModal = ({ isOpen, onClose, order }) => {
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    if (isOpen && order) {
      fetchPaymentProofImages();
    }
  }, [isOpen, order]);

  const fetchPaymentProofImages = async () => {
    try {
      setIsLoading(true);
      setError('');

      // Fetch images for this order's payment proof
      const response = await apiService.images.list('payment', order.id);
      setImages(response.data);

      // Select the first image by default
      if (response.data.length > 0) {
        setSelectedImage(response.data[0]);
      }
    } catch (err) {
      console.error('Error fetching payment proof:', err);
      setError('Failed to load payment proof');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          maxWidth: '900px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'auto',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          backgroundColor: 'white',
          zIndex: 10
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#121212' }}>
              Payment Proof - Order #{order?.id}
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#6B7280' }}>
              Customer: {order?.customer?.first_name} {order?.customer?.last_name}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '28px',
              cursor: 'pointer',
              color: '#6B7280',
              padding: '0',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#F3F4F6'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px' }}>
          {isLoading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                border: '4px solid #E6E6E6',
                borderTopColor: '#C4161C',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
                margin: '0 auto 16px'
              }} />
              <p style={{ color: '#6B7280' }}>Loading payment proof...</p>
            </div>
          )}

          {error && (
            <div style={{
              padding: '16px',
              backgroundColor: '#FEE2E2',
              color: '#991B1B',
              borderRadius: '8px',
              marginBottom: '16px'
            }}>
              {error}
            </div>
          )}

          {!isLoading && !error && images.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6B7280'
            }}>
              <svg
                style={{ width: '64px', height: '64px', margin: '0 auto 16px', opacity: 0.5 }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <p style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
                No payment proof uploaded
              </p>
              <p style={{ fontSize: '14px' }}>
                The customer hasn't uploaded proof of payment yet.
              </p>
            </div>
          )}

          {!isLoading && !error && images.length > 0 && selectedImage && (
            <div>
              {/* Order Details */}
              <div style={{
                backgroundColor: '#F9FAFB',
                padding: '16px',
                borderRadius: '8px',
                marginBottom: '24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px'
              }}>
                <div>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>Product</p>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#121212', margin: 0 }}>
                    {order?.product?.name}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>Amount</p>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#121212', margin: 0 }}>
                    {order?.total_amount}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>Payment Method</p>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#121212', margin: 0 }}>
                    {order?.payment_method?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>Uploaded</p>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#121212', margin: 0 }}>
                    {new Date(selectedImage.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Image Viewer */}
              <div style={{
                border: '2px solid #E5E7EB',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: '#F9FAFB',
                minHeight: '400px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <img
                  src={selectedImage.public_url}
                  alt="Payment Proof"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '600px',
                    objectFit: 'contain',
                    display: 'block'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<p style="color: #991B1B;">Failed to load image</p>';
                  }}
                />
              </div>

              {/* Multiple Images Thumbnails */}
              {images.length > 1 && (
                <div style={{
                  marginTop: '16px',
                  display: 'flex',
                  gap: '12px',
                  overflowX: 'auto',
                  padding: '8px 0'
                }}>
                  {images.map((img) => (
                    <div
                      key={img.id}
                      onClick={() => setSelectedImage(img)}
                      style={{
                        minWidth: '80px',
                        height: '80px',
                        border: selectedImage.id === img.id ? '3px solid #C4161C' : '2px solid #E5E7EB',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        backgroundColor: '#F9FAFB'
                      }}
                    >
                      <img
                        src={img.public_url}
                        alt="Thumbnail"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Image Info */}
              <div style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#F9FAFB',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#6B7280',
                display: 'flex',
                justifyContent: 'space-between'
              }}>
                <span>File: {selectedImage.file_name}</span>
                <span>Size: {(selectedImage.size_bytes / 1024).toFixed(2)} KB</span>
                <span>Format: {selectedImage.mime_type}</span>
              </div>

              {/* Actions */}
              <div style={{
                marginTop: '24px',
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end'
              }}>
                <a
                  href={selectedImage.public_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#3B82F6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    textDecoration: 'none',
                    display: 'inline-block'
                  }}
                >
                  Open in New Tab
                </a>
                <button
                  onClick={onClose}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#6B7280',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default PaymentProofModal;
