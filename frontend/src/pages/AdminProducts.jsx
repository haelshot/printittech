import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/api';
import AdminNavbar from '../components/AdminNavbar';

const AdminProducts = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter states
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    minPrice: '',
    maxPrice: '',
    searchTerm: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    short_description: '',
    base_price: '',
    pricing_method: 'per_copy',
    dimension_unit: 'cm',
    status: 'active',
    is_featured: false,
  });

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const pricingOptions = [
    {
      value: 'per_copy',
      label: 'Per copy (base price x copies)',
      help: 'Use when pricing is based on quantity only.'
    },
    {
      value: 'per_area',
      label: 'Per area (base price x length x width)',
      help: 'Use when pricing depends on the printed size.'
    },
    {
      value: 'per_area_copy',
      label: 'Per area + copies (base price x length x width x copies)',
      help: 'Use when both size and quantity affect price.'
    },
    {
      value: 'flat',
      label: 'Flat price (base price only)',
      help: 'Use when price does not change with size or quantity.'
    }
  ];

  const pricingNeedsDimensions = (method) => method === 'per_area' || method === 'per_area_copy';
  const selectedPricingOption = pricingOptions.find((option) => option.value === formData.pricing_method);

  const clearImagePreview = (preview) => {
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    clearImagePreview(imagePreview);

    if (!file) {
      setImageFile(null);
      setImagePreview('');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  const fetchProducts = async () => {
    try {
      const response = await apiService.products.listAll();
      setProducts(response.data);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Filter by category
    if (filters.category) {
      filtered = filtered.filter(p => p.category === filters.category);
    }

    // Filter by status
    if (filters.status) {
      filtered = filtered.filter(p => p.status === filters.status);
    }

    // Filter by price range
    if (filters.minPrice) {
      const minPrice = parseFloat(filters.minPrice);
      filtered = filtered.filter(p => {
        const price = parseFloat(p.base_price.replace('₦', '').replace(/,/g, ''));
        return price >= minPrice;
      });
    }

    if (filters.maxPrice) {
      const maxPrice = parseFloat(filters.maxPrice);
      filtered = filtered.filter(p => {
        const price = parseFloat(p.base_price.replace('₦', '').replace(/,/g, ''));
        return price <= maxPrice;
      });
    }

    // Filter by search term (name or description)
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.short_description.toLowerCase().includes(searchLower)
      );
    }

    setFilteredProducts(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      status: '',
      minPrice: '',
      maxPrice: '',
      searchTerm: ''
    });
  };

  const fetchCategories = async () => {
    try {
      const response = await apiService.products.categories();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const resetForm = () => {
    clearImagePreview(imagePreview);
    setFormData({
      name: '',
      category: '',
      description: '',
      short_description: '',
      base_price: '',
      pricing_method: 'per_copy',
      dimension_unit: 'cm',
      status: 'active',
      is_featured: false,
    });
    setFormError('');
    setImageFile(null);
    setImagePreview('');
  };

  const openCreateModal = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const openEditModal = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      description: product.description,
      short_description: product.short_description,
      base_price: product.base_price.replace('₦', '').replace(/,/g, ''),
      pricing_method: product.pricing_method || 'per_copy',
      dimension_unit: product.dimension_unit || 'cm',
      status: product.status,
      is_featured: product.is_featured,
    });
    clearImagePreview(imagePreview);
    setImageFile(null);
    setImagePreview(product.image || product.image_url || '');
    setShowEditModal(true);
  };

  const openDeleteModal = (product) => {
    setSelectedProduct(product);
    setShowDeleteModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const response = await apiService.products.create(formData);
      const createdProductId = response.data?.id;

      if (imageFile && createdProductId) {
        try {
          await apiService.images.upload(imageFile, 'product', createdProductId);
        } catch (uploadError) {
          setError('Product created, but image upload failed. You can upload it from Edit.');
        }
      }
      setShowCreateModal(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create product');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      await apiService.products.update(selectedProduct.id, formData);
      if (imageFile) {
        try {
          await apiService.images.upload(imageFile, 'product', selectedProduct.id);
        } catch (uploadError) {
          setError('Product updated, but image upload failed. You can try again.');
        }
      }
      setShowEditModal(false);
      resetForm();
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to update product');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    setFormLoading(true);

    try {
      await apiService.products.delete(selectedProduct.id);
      setShowDeleteModal(false);
      setSelectedProduct(null);
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to delete product');
    } finally {
      setFormLoading(false);
    }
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
        {/* Breadcrumb */}
        <div style={{ marginBottom: '24px' }}>
          <Link
            to="/admin"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#666',
              textDecoration: 'none',
              fontSize: '14px',
              padding: '8px 12px',
              borderRadius: '6px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F5F5F5';
              e.currentTarget.style.color = '#C4161C';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#666';
            }}
          >
            <span>←</span>
            <span>Back to Dashboard</span>
          </Link>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '16px',
          marginBottom: '32px',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: '1 1 auto', minWidth: '200px' }}>
            <h1 style={{
              fontSize: 'clamp(24px, 5vw, 32px)',
              fontWeight: 'bold',
              color: '#121212',
              marginBottom: '8px'
            }}>
              Product Management
            </h1>
            <p style={{ color: '#666', fontSize: 'clamp(14px, 2.5vw, 16px)' }}>
              Manage your printing products and services
            </p>
          </div>

          <button
            onClick={openCreateModal}
            style={{
              backgroundColor: '#C4161C',
              color: 'white',
              padding: 'clamp(10px, 2vw, 12px) clamp(16px, 3vw, 24px)',
              borderRadius: '6px',
              border: 'none',
              fontSize: 'clamp(14px, 2.5vw, 16px)',
              fontWeight: '600',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            + Add Product
          </button>
        </div>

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

        {/* Filters */}
        {products.length > 0 && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            marginBottom: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: showFilters ? '20px' : '0',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#121212' }}>
                  Filters
                </h3>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#FAFAFA',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: '#666',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>{showFilters ? '▲' : '▼'}</span>
                  <span style={{ display: window.innerWidth < 640 ? 'none' : 'inline' }}>
                    {showFilters ? 'Hide' : 'Show'}
                  </span>
                </button>
              </div>
              {showFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: '#666'
                  }}
                >
                  Clear All
                </button>
              )}
            </div>

            {showFilters && (
              <>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px'
                }}>
                  {/* Search */}
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px' }}>
                      Search
                    </label>
                    <input
                      type="text"
                      name="searchTerm"
                      value={filters.searchTerm}
                      onChange={handleFilterChange}
                      placeholder="Product name..."
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  {/* Category Filter */}
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px' }}>
                      Category
                    </label>
                    <select
                      name="category"
                      value={filters.category}
                      onChange={handleFilterChange}
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter */}
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px' }}>
                      Status
                    </label>
                    <select
                      name="status"
                      value={filters.status}
                      onChange={handleFilterChange}
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    >
                      <option value="">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="out_of_stock">Out of Stock</option>
                    </select>
                  </div>

                  {/* Min Price */}
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px' }}>
                      Min Price (₦)
                    </label>
                    <input
                      type="number"
                      name="minPrice"
                      value={filters.minPrice}
                      onChange={handleFilterChange}
                      placeholder="0"
                      min="0"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>

                  {/* Max Price */}
                  <div>
                    <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px' }}>
                      Max Price (₦)
                    </label>
                    <input
                      type="number"
                      name="maxPrice"
                      value={filters.maxPrice}
                      onChange={handleFilterChange}
                      placeholder="999999"
                      min="0"
                      style={{
                        width: '100%',
                        padding: '10px',
                        border: '1px solid #E6E6E6',
                        borderRadius: '6px',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>

                {/* Results count */}
                <div style={{
                  marginTop: '16px',
                  padding: '12px',
                  backgroundColor: '#FAFAFA',
                  borderRadius: '6px',
                  fontSize: '14px',
                  color: '#666'
                }}>
                  Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> products
                </div>
              </>
            )}
          </div>
        )}

        {/* Products Grid */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <p style={{ color: '#666' }}>Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '60px 20px',
            textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <p style={{ color: '#666', marginBottom: '20px' }}>No products yet</p>
            <button
              onClick={openCreateModal}
              style={{
                backgroundColor: '#C4161C',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Create Your First Product
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '60px 20px',
            textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <p style={{ color: '#666', marginBottom: '12px' }}>No products match your filters</p>
            <button
              onClick={clearFilters}
              style={{
                backgroundColor: 'white',
                color: '#C4161C',
                padding: '10px 20px',
                borderRadius: '6px',
                border: '1px solid #C4161C',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '14px'
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
            gap: '20px'
          }}>
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                {(product.image || product.image_url) && (
                  <img
                    src={product.image || product.image_url}
                    alt={product.name}
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover'
                    }}
                  />
                )}
                <div style={{ padding: '20px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '8px'
                  }}>
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#121212'
                    }}>
                      {product.name}
                    </h3>
                    {product.is_featured && (
                      <span style={{
                        backgroundColor: '#FEF3C7',
                        color: '#92400E',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}>
                        Featured
                      </span>
                    )}
                  </div>
                  <p style={{
                    color: '#666',
                    fontSize: '14px',
                    marginBottom: '12px'
                  }}>
                    {product.short_description}
                  </p>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <span style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#C4161C'
                    }}>
                      {product.base_price}
                    </span>
                    <span style={{
                      fontSize: '12px',
                      color: product.status === 'active' ? '#059669' : '#666',
                      textTransform: 'capitalize'
                    }}>
                      {product.status}
                    </span>
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '8px'
                  }}>
                    <button
                      onClick={() => openEditModal(product)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#FAFAFA',
                        border: '1px solid #E6E6E6',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => openDeleteModal(product)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#FEE2E2',
                        border: '1px solid #FCA5A5',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        color: '#991B1B',
                        fontSize: '14px'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '32px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              marginBottom: '24px'
            }}>
              {showCreateModal ? 'Create Product' : 'Edit Product'}
            </h2>

            {formError && (
              <div style={{
                backgroundColor: '#FEE2E2',
                border: '1px solid #FCA5A5',
                borderRadius: '6px',
                padding: '12px',
                marginBottom: '20px'
              }}>
                <p style={{ color: '#991B1B', fontSize: '14px', margin: 0 }}>{formError}</p>
              </div>
            )}

            <form onSubmit={showCreateModal ? handleCreate : handleUpdate}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Short Description *
                </label>
                <input
                  type="text"
                  name="short_description"
                  value={formData.short_description}
                  onChange={handleFormChange}
                  required
                  maxLength={300}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  required
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Base Price (₦) *
                </label>
                <input
                  type="number"
                  name="base_price"
                  value={formData.base_price}
                  onChange={handleFormChange}
                  required
                  step="0.01"
                  min="0"
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                  This is the unit price used by the pricing method below.
                </p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Pricing Method *
                </label>
                <select
                  name="pricing_method"
                  value={formData.pricing_method}
                  onChange={handleFormChange}
                  required
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                >
                  {pricingOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {selectedPricingOption && (
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                    {selectedPricingOption.help}
                  </p>
                )}
              </div>

              {pricingNeedsDimensions(formData.pricing_method) && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                    Dimension Unit
                  </label>
                  <input
                    type="text"
                    name="dimension_unit"
                    value={formData.dimension_unit}
                    onChange={handleFormChange}
                    placeholder="cm, in, ft"
                    style={{
                      width: '100%',
                      padding: '10px',
                      border: '1px solid #E6E6E6',
                      borderRadius: '6px'
                    }}
                  />
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                    This unit will be shown to customers when entering length and width.
                  </p>
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Product Image
                </label>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    style={{
                      width: '100%',
                      maxHeight: '200px',
                      objectFit: 'cover',
                      borderRadius: '6px',
                      marginBottom: '10px',
                      border: '1px solid #E6E6E6'
                    }}
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '6px' }}>
                  Upload a product image. The latest upload is shown to customers.
                </p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px'
                  }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="is_featured"
                    checked={formData.is_featured}
                    onChange={handleFormChange}
                    style={{ marginRight: '8px' }}
                  />
                  <span>Mark as featured</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    resetForm();
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: formLoading ? '#9CA3AF' : '#C4161C',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: formLoading ? 'not-allowed' : 'pointer',
                    fontWeight: '600'
                  }}
                >
                  {formLoading ? 'Saving...' : (showCreateModal ? 'Create' : 'Update')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedProduct && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '32px',
            maxWidth: '400px',
            width: '100%',
            margin: '20px'
          }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              Delete Product
            </h2>
            <p style={{ color: '#666', marginBottom: '24px' }}>
              Are you sure you want to delete "<strong>{selectedProduct.name}</strong>"? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedProduct(null);
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: 'white',
                  border: '1px solid #E6E6E6',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={formLoading}
                style={{
                  flex: 1,
                  padding: '12px',
                  backgroundColor: formLoading ? '#9CA3AF' : '#DC2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: formLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '600'
                }}
              >
                {formLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
