import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, selectedCategory, searchTerm]);

  const fetchProducts = async () => {
    try {
      const response = await apiService.products.list();
      setProducts(response.data);
    } catch (err) {
      console.error('Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await apiService.products.categories();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.short_description.toLowerCase().includes(searchLower)
      );
    }

    setFilteredProducts(filtered);
  };

  const handleOrderNow = (product) => {
    // Navigate to order page with product info
    navigate('/order', { state: { product } });
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAFAFA' }}>
      {/* Hero Section */}
      <div style={{
        backgroundColor: '#C4161C',
        padding: 'clamp(40px, 8vw, 80px) clamp(20px, 4vw, 40px)',
        color: 'white'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h1 style={{
            fontSize: 'clamp(32px, 6vw, 48px)',
            fontWeight: 'bold',
            marginBottom: '16px'
          }}>
            Our Products & Services
          </h1>
          <p style={{ fontSize: 'clamp(16px, 3vw, 20px)', maxWidth: '600px' }}>
            Browse our wide range of professional printing services
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: 'clamp(30px, 6vw, 60px) clamp(12px, 3vw, 20px)'
      }}>
        {/* Search and Filter */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: 'clamp(20px, 4vw, 32px)',
          marginBottom: 'clamp(24px, 4vw, 40px)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
            gap: '16px'
          }}>
            {/* Search */}
            <div>
              <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px', fontSize: '14px' }}>
                Search Products
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name..."
                style={{
                  width: '100%',
                  padding: '12px',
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
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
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
            Showing <strong>{filteredProducts.length}</strong> product{filteredProducts.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <p style={{ color: '#666' }}>Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '60px 20px',
            textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <p style={{ color: '#666', marginBottom: '12px' }}>
              {searchTerm || selectedCategory ? 'No products match your search' : 'No products available'}
            </p>
            {(searchTerm || selectedCategory) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#C4161C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
            gap: 'clamp(16px, 3vw, 24px)'
          }}>
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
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
                <div style={{ padding: 'clamp(16px, 3vw, 24px)' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '8px'
                  }}>
                    <h3 style={{
                      fontSize: 'clamp(16px, 3vw, 18px)',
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
                        fontSize: '12px',
                        whiteSpace: 'nowrap'
                      }}>
                        Popular
                      </span>
                    )}
                  </div>
                  <p style={{
                    color: '#666',
                    fontSize: 'clamp(13px, 2.5vw, 14px)',
                    marginBottom: '12px',
                    lineHeight: '1.5'
                  }}>
                    {product.short_description}
                  </p>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '16px'
                  }}>
                    <div>
                      <div style={{
                        fontSize: 'clamp(11px, 2vw, 12px)',
                        color: '#666',
                        marginBottom: '4px'
                      }}>
                        Starting from
                      </div>
                      <div style={{
                        fontSize: 'clamp(20px, 4vw, 24px)',
                        fontWeight: 'bold',
                        color: '#C4161C'
                      }}>
                        {product.base_price}
                      </div>
                    </div>
                    <button
                      onClick={() => handleOrderNow(product)}
                      style={{
                        padding: 'clamp(10px, 2vw, 12px) clamp(16px, 3vw, 20px)',
                        backgroundColor: '#C4161C',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: 'clamp(13px, 2.5vw, 14px)',
                        fontWeight: '600',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#A01217'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#C4161C'}
                    >
                      Order Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Products;
