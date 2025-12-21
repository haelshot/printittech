import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import AdminNavbar from '../components/AdminNavbar';

const AdminOfflineOrders = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerMode, setCustomerMode] = useState('existing');

  const [formData, setFormData] = useState({
    customer_id: '',
    customer_first_name: '',
    customer_last_name: '',
    customer_email: '',
    customer_phone_number: '',
    product_id: '',
    number_of_copies: 1,
    size: '',
    length: '',
    width: '',
    other_details: '',
    payment_method: 'bank_transfer',
    payment_status: 'paid',
    status: 'completed'
  });

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    fetchLookupData();
  }, [isAdmin, navigate]);

  const fetchLookupData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [productsResponse, customersResponse] = await Promise.all([
        apiService.products.listAll(),
        apiService.auth.admin.listCustomers()
      ]);
      setProducts(productsResponse.data);
      setCustomers(customersResponse.data);
    } catch (err) {
      setError('Failed to load products or customers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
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

  const selectedProduct = useMemo(() => {
    const id = parseInt(formData.product_id, 10);
    if (!id) {
      return null;
    }
    return products.find((product) => product.id === id) || null;
  }, [formData.product_id, products]);

  const needsDimensions = useMemo(() => {
    return selectedProduct?.pricing_method === 'per_area' || selectedProduct?.pricing_method === 'per_area_copy';
  }, [selectedProduct]);

  const pricingLabelMap = {
    per_copy: 'Per copy',
    per_area: 'Per area (length x width)',
    per_area_copy: 'Per area + copies',
    flat: 'Flat price'
  };

  const totalAmount = useMemo(() => {
    if (!selectedProduct) {
      return 0;
    }
    const basePrice = parseCurrency(selectedProduct.base_price);
    const copies = Math.max(parseInt(formData.number_of_copies, 10) || 1, 1);
    const length = toNumber(formData.length);
    const width = toNumber(formData.width);

    switch (selectedProduct.pricing_method) {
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
  }, [formData.length, formData.number_of_copies, formData.width, selectedProduct]);

  const totalDisplay = needsDimensions && (!formData.length || !formData.width)
    ? 'Enter dimensions'
    : `₦${totalAmount.toLocaleString()}`;

  const filteredCustomers = customers.filter((customer) => {
    if (!customerSearch) {
      return true;
    }
    const term = customerSearch.toLowerCase();
    return (
      customer.email.toLowerCase().includes(term) ||
      customer.first_name.toLowerCase().includes(term) ||
      customer.last_name.toLowerCase().includes(term) ||
      (customer.phone_number || '').toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setFormData({
      customer_id: '',
      customer_first_name: '',
      customer_last_name: '',
      customer_email: '',
      customer_phone_number: '',
      product_id: '',
      number_of_copies: 1,
      size: '',
      length: '',
      width: '',
      other_details: '',
      payment_method: 'bank_transfer',
      payment_status: 'paid',
      status: 'completed'
    });
    setCustomerMode('existing');
    setCustomerSearch('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.product_id) {
      setError('Please select a product');
      return;
    }

    if (customerMode === 'existing' && !formData.customer_id) {
      setError('Please select a customer');
      return;
    }

    if (customerMode === 'new') {
      if (!formData.customer_first_name || !formData.customer_last_name || !formData.customer_email) {
        setError('Please provide customer name and email');
        return;
      }
    }

    if (needsDimensions) {
      const length = toNumber(formData.length);
      const width = toNumber(formData.width);
      if (!length || !width) {
        setError('Please enter both length and width');
        return;
      }
    }

    const payload = {
      product_id: parseInt(formData.product_id, 10),
      number_of_copies: parseInt(formData.number_of_copies, 10),
      size: formData.size,
      length: needsDimensions ? toNumber(formData.length) : null,
      width: needsDimensions ? toNumber(formData.width) : null,
      other_details: formData.other_details,
      payment_method: formData.payment_method,
      payment_status: formData.payment_status,
      status: formData.status
    };

    if (customerMode === 'existing') {
      payload.customer_id = parseInt(formData.customer_id, 10);
    } else {
      payload.customer_first_name = formData.customer_first_name;
      payload.customer_last_name = formData.customer_last_name;
      payload.customer_email = formData.customer_email;
      payload.customer_phone_number = formData.customer_phone_number;
    }

    try {
      const response = await apiService.orders.admin.createOffline(payload);
      const createdOrder = response.data;
      if (customerMode === 'new' && createdOrder?.customer?.id) {
        setCustomers((prev) => {
          if (prev.some((customer) => customer.id === createdOrder.customer.id)) {
            return prev;
          }
          return [
            ...prev,
            {
              id: createdOrder.customer.id,
              email: createdOrder.customer.email,
              first_name: createdOrder.customer.first_name,
              last_name: createdOrder.customer.last_name,
              phone_number: formData.customer_phone_number
            }
          ];
        });
      }
      setSuccessMessage('Offline order recorded successfully.');
      resetForm();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record offline order');
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              border: '4px solid #E6E6E6',
              borderTopColor: '#C4161C',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 16px'
            }}
          />
          <p style={{ color: '#666' }}>Loading data...</p>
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

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 20px 60px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#121212', marginBottom: '6px' }}>
            Record Offline Order
          </h1>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Log walk-in or phone orders and keep your sales records complete.
          </p>
        </div>

        {successMessage && (
          <div style={{
            backgroundColor: '#D1FAE5',
            border: '1px solid #10B981',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            <p style={{ color: '#065F46', margin: 0 }}>{successMessage}</p>
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #EF4444',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            <p style={{ color: '#991B1B', margin: 0 }}>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{
          backgroundColor: 'white',
          borderRadius: '10px',
          padding: '28px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'grid', gap: '24px' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#121212', marginBottom: '12px' }}>
                Customer
              </h2>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {['existing', 'new'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setCustomerMode(mode)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '999px',
                      border: `1px solid ${customerMode === mode ? '#C4161C' : '#E6E6E6'}`,
                      backgroundColor: customerMode === mode ? '#FCE8E8' : 'white',
                      color: '#121212',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer'
                    }}
                  >
                    {mode === 'existing' ? 'Existing customer' : 'New customer'}
                  </button>
                ))}
              </div>

              {customerMode === 'existing' ? (
                <div style={{ display: 'grid', gap: '12px' }}>
                  <input
                    type="text"
                    placeholder="Search customers by name, email, or phone..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                  <select
                    name="customer_id"
                    value={formData.customer_id}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">Select customer</option>
                    {filteredCustomers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.first_name} {customer.last_name} - {customer.email}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px'
                }}>
                  <input
                    type="text"
                    name="customer_first_name"
                    value={formData.customer_first_name}
                    onChange={handleChange}
                    placeholder="First name"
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
                    type="text"
                    name="customer_last_name"
                    value={formData.customer_last_name}
                    onChange={handleChange}
                    placeholder="Last name"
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
                    type="email"
                    name="customer_email"
                    value={formData.customer_email}
                    onChange={handleChange}
                    placeholder="Email address"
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
                    type="text"
                    name="customer_phone_number"
                    value={formData.customer_phone_number}
                    onChange={handleChange}
                    placeholder="Phone number"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#121212', marginBottom: '12px' }}>
                Product & Pricing
              </h2>
              <div style={{ display: 'grid', gap: '12px' }}>
                <select
                  name="product_id"
                  value={formData.product_id}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="">Select product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.base_price})
                    </option>
                  ))}
                </select>

                {selectedProduct && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#F9FAFB',
                    borderRadius: '6px',
                    padding: '12px',
                    border: '1px solid #E6E6E6'
                  }}>
                    <div>
                      <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Pricing method</p>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#121212' }}>
                        {pricingLabelMap[selectedProduct.pricing_method] || 'Per copy'}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Base price</p>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: '600', color: '#121212' }}>
                        {selectedProduct.base_price}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#121212', marginBottom: '12px' }}>
                Order Details
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '12px'
              }}>
                <input
                  type="number"
                  name="number_of_copies"
                  value={formData.number_of_copies}
                  onChange={handleChange}
                  min="1"
                  required
                  placeholder="Number of copies"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
                <input
                  type="text"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  placeholder="Size (optional)"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
                {needsDimensions && (
                  <>
                    <input
                      type="number"
                      name="length"
                      value={formData.length}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder={`Length (${selectedProduct?.dimension_unit || 'units'})`}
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
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      placeholder={`Width (${selectedProduct?.dimension_unit || 'units'})`}
                      required
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </>
                )}
              </div>
              <textarea
                name="other_details"
                value={formData.other_details}
                onChange={handleChange}
                rows={3}
                placeholder="Notes (paper type, finishing, delivery info, etc.)"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  fontSize: '14px',
                  marginTop: '12px',
                  resize: 'vertical'
                }}
              />
            </div>

            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#121212', marginBottom: '12px' }}>
                Payment & Status
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '12px'
              }}>
                <select
                  name="payment_method"
                  value={formData.payment_method}
                  onChange={handleChange}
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
                <select
                  name="payment_status"
                  value={formData.payment_status}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="delivered">Delivered</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px',
              borderRadius: '8px',
              backgroundColor: '#F9FAFB',
              border: '1px solid #E6E6E6'
            }}>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Calculated total</p>
                <p style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#C4161C' }}>
                  {totalDisplay}
                </p>
              </div>
              <button
                type="submit"
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#C4161C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Save Offline Order
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AdminOfflineOrders;
