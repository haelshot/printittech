import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';

const Order = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const product = location.state?.product;

  const [formData, setFormData] = useState({
    number_of_copies: 1,
    size: '',
    length: '',
    width: '',
    other_details: '',
    payment_method: 'bank_transfer'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fileAttachment, setFileAttachment] = useState(null);

  if (!product) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '24px', color: '#121212', marginBottom: '16px' }}>
            No Product Selected
          </h2>
          <button
            onClick={() => navigate('/products')}
            style={{
              padding: '12px 24px',
              backgroundColor: '#C4161C',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileAttachment(file);
    }
  };

  const parseCurrency = (value) => {
    if (!value) {
      return 0;
    }
    return parseFloat(value.replace('₦', '').replace(/,/g, ''));
  };

  const toNumber = (value) => {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const needsDimensions = () =>
    product?.pricing_method === 'per_area' || product?.pricing_method === 'per_area_copy';

  const pricingLabelMap = {
    per_copy: 'Per copy',
    per_area: 'Per area (length x width)',
    per_area_copy: 'Per area + copies',
    flat: 'Flat price'
  };

  const calculateTotal = () => {
    if (!product) {
      return 0;
    }

    const basePrice = parseCurrency(product.base_price);
    const copies = Math.max(parseInt(formData.number_of_copies, 10) || 1, 1);
    const length = toNumber(formData.length);
    const width = toNumber(formData.width);

    switch (product.pricing_method) {
      case 'flat':
        return basePrice;
      case 'per_area':
        if (!length || !width) {
          return 0;
        }
        return basePrice * length * width;
      case 'per_area_copy':
        if (!length || !width) {
          return 0;
        }
        return basePrice * length * width * copies;
      case 'per_copy':
      default:
        return basePrice * copies;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/order', product } });
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      if (needsDimensions()) {
        const length = toNumber(formData.length);
        const width = toNumber(formData.width);
        if (!length || !width) {
          setError('Please enter both length and width to calculate pricing.');
          setIsSubmitting(false);
          return;
        }
      }

      const orderData = {
        product_id: product.id,
        number_of_copies: parseInt(formData.number_of_copies),
        size: formData.size,
        length: needsDimensions() ? toNumber(formData.length) : null,
        width: needsDimensions() ? toNumber(formData.width) : null,
        other_details: formData.other_details,
        payment_method: formData.payment_method,
        total_amount: calculateTotal()
      };

      await apiService.orders.create(orderData);

      // Navigate to orders page after successful creation
      navigate('/orders', {
        state: { message: 'Order placed successfully! We will contact you shortly.' }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalAmount = calculateTotal();
  const totalDisplay = needsDimensions() && (!formData.length || !formData.width)
    ? 'Enter dimensions'
    : `₦${totalAmount.toLocaleString()}`;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: '16px 0',
        marginBottom: 'clamp(20px, 4vw, 40px)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <button
            onClick={() => navigate('/products')}
            style={{
              padding: '8px 16px',
              backgroundColor: 'white',
              border: '1px solid #E6E6E6',
              borderRadius: '6px',
              color: '#666',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>←</span>
            <span>Back to Products</span>
          </button>
          {isAuthenticated && (
            <div style={{ fontSize: '14px', color: '#666' }}>
              Ordering as: <strong>{user?.first_name} {user?.last_name}</strong>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 clamp(12px, 3vw, 20px) clamp(30px, 6vw, 60px)'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
          gap: 'clamp(20px, 4vw, 32px)'
        }}>
          {/* Product Summary */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(20px, 4vw, 32px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            height: 'fit-content'
          }}>
            <h2 style={{
              fontSize: 'clamp(20px, 4vw, 24px)',
              fontWeight: 'bold',
              color: '#121212',
              marginBottom: '20px'
            }}>
              Order Summary
            </h2>

            {(product.image || product.image_url) && (
              <img
                src={product.image || product.image_url}
                alt={product.name}
                style={{
                  width: '100%',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '6px',
                  marginBottom: '16px'
                }}
              />
            )}

            <h3 style={{
              fontSize: 'clamp(18px, 3vw, 20px)',
              fontWeight: 'bold',
              color: '#121212',
              marginBottom: '8px'
            }}>
              {product.name}
            </h3>

            <p style={{
              color: '#666',
              fontSize: '14px',
              marginBottom: '16px',
              lineHeight: '1.6'
            }}>
              {product.description || product.short_description}
            </p>

            <div style={{
              borderTop: '1px solid #E6E6E6',
              paddingTop: '16px',
              marginTop: '16px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px'
              }}>
                <span style={{ color: '#666', fontSize: '14px' }}>Base Price:</span>
                <span style={{ fontWeight: '600', fontSize: '14px' }}>{product.base_price}</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px'
              }}>
                <span style={{ color: '#666', fontSize: '14px' }}>Pricing Method:</span>
                <span style={{ fontWeight: '600', fontSize: '14px' }}>
                  {pricingLabelMap[product.pricing_method] || 'Per copy'}
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '12px'
              }}>
                <span style={{ color: '#666', fontSize: '14px' }}>Number of Copies:</span>
                <span style={{ fontWeight: '600', fontSize: '14px' }}>{formData.number_of_copies}</span>
              </div>
              {needsDimensions() && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '12px'
                }}>
                  <span style={{ color: '#666', fontSize: '14px' }}>Dimensions:</span>
                  <span style={{ fontWeight: '600', fontSize: '14px' }}>
                    {formData.length || '-'} x {formData.width || '-'} {product.dimension_unit || 'units'}
                  </span>
                </div>
              )}
              <div style={{
                borderTop: '1px solid #E6E6E6',
                paddingTop: '12px',
                marginTop: '12px',
                display: 'flex',
                justifyContent: 'space-between'
              }}>
                <span style={{ fontWeight: 'bold', fontSize: '16px' }}>Total:</span>
                <span style={{ fontWeight: 'bold', fontSize: '20px', color: '#C4161C' }}>
                  {totalDisplay}
                </span>
              </div>
            </div>
          </div>

          {/* Order Form */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: 'clamp(20px, 4vw, 32px)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{
              fontSize: 'clamp(20px, 4vw, 24px)',
              fontWeight: 'bold',
              color: '#121212',
              marginBottom: '20px'
            }}>
              Order Details
            </h2>

            {error && (
              <div style={{
                backgroundColor: '#FEE2E2',
                border: '1px solid #FCA5A5',
                borderRadius: '6px',
                padding: '12px',
                marginBottom: '20px'
              }}>
                <p style={{ color: '#991B1B', fontSize: '14px', margin: 0 }}>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Number of Copies */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#121212'
                }}>
                  Number of Copies *
                </label>
                <input
                  type="number"
                  name="number_of_copies"
                  value={formData.number_of_copies}
                  onChange={handleInputChange}
                  min="1"
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              {needsDimensions() && (
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    fontWeight: '500',
                    marginBottom: '8px',
                    fontSize: '14px',
                    color: '#121212'
                  }}>
                    Dimensions ({product.dimension_unit || 'units'}) *
                  </label>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                    gap: '12px'
                  }}>
                    <input
                      type="number"
                      name="length"
                      value={formData.length}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="Length"
                      required
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                    <input
                      type="number"
                      name="width"
                      value={formData.width}
                      onChange={handleInputChange}
                      min="0"
                      step="0.01"
                      placeholder="Width"
                      required
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                    Enter the printed size so we can calculate pricing correctly.
                  </p>
                </div>
              )}

              {/* Size */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#121212'
                }}>
                  Size (if applicable)
                </label>
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleInputChange}
                  placeholder="e.g., A4, A3, Custom size..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              {/* Other Details */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#121212'
                }}>
                  Other Details
                </label>
                <textarea
                  name="other_details"
                  value={formData.other_details}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Color preferences, paper type, finishing options, etc..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* File Attachment */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#121212'
                }}>
                  Upload Design/File (optional)
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png,.ai,.psd"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                  Accepted formats: PDF, JPG, PNG, AI, PSD (Max 10MB)
                </p>
              </div>

              {/* Payment Method */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{
                  display: 'block',
                  fontWeight: '500',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#121212'
                }}>
                  Payment Method *
                </label>
                <select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash_on_delivery">Cash on Delivery</option>
                  <option value="pay_on_pickup">Pay on Pickup</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  width: '100%',
                  padding: '14px',
                  backgroundColor: isSubmitting ? '#999' : '#C4161C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer'
                }}
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>

              {!isAuthenticated && (
                <p style={{
                  marginTop: '16px',
                  fontSize: '14px',
                  color: '#666',
                  textAlign: 'center'
                }}>
                  You'll be redirected to login to complete your order
                </p>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Order;
