import { useState } from 'react';
import { apiService } from '../services/api';

const RatingModal = ({ isOpen, onClose, order, onSubmitSuccess }) => {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submitted');

    // Validate inputs
    if (!title.trim()) {
      setError('Please enter a review title');
      return;
    }

    if (!comment.trim()) {
      setError('Please enter a review comment');
      return;
    }

    if (!order || !order.id) {
      setError('Invalid order data');
      console.error('Order object:', order);
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      console.log('Submitting rating for order:', order.id);
      console.log('Rating data:', { rating, title, comment });
      console.log('Full order object:', order);

      const response = await apiService.reviews.createOrderReview(order.id, {
        rating,
        title,
        comment
      });
      console.log('Rating submitted successfully:', response);

      onSubmitSuccess();
      onClose();

      // Reset form
      setRating(5);
      setTitle('');
      setComment('');
    } catch (err) {
      console.error('Error submitting rating:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response,
        request: err.request
      });
      setError(err.response?.data?.error || err.message || 'Failed to submit rating. Please check console for details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingLabel = (ratingValue) => {
    const labels = {
      1: 'Poor',
      2: 'Fair',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    };
    return labels[ratingValue] || '';
  };

  if (!isOpen) return null;

  return (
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
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <h3 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#121212',
          marginBottom: '0.5rem'
        }}>
          Rate {order.product.name}
        </h3>
        <p style={{
          fontSize: '0.875rem',
          color: '#666',
          marginBottom: '1.5rem'
        }}>
          Share your experience with this product
        </p>

        {error && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #EF4444',
            borderRadius: '8px',
            padding: '12px 16px',
            marginBottom: '1rem',
            color: '#991B1B'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Star Rating */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Rating *
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  style={{
                    fontSize: '32px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: star <= rating ? '#F59E0B' : '#E5E7EB',
                    padding: 0,
                    transition: 'color 0.2s'
                  }}
                >
                  ★
                </button>
              ))}
            </div>
            <p style={{
              fontSize: '0.75rem',
              color: '#666',
              marginTop: '4px'
            }}>
              {getRatingLabel(rating)}
            </p>
          </div>

          {/* Title */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="title" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Review Title *
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Sum up your experience"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #E6E6E6',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Comment */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="comment" style={{
              display: 'block',
              fontWeight: '500',
              marginBottom: '8px',
              color: '#121212',
              fontSize: '14px'
            }}>
              Your Review *
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              placeholder="Tell us about your experience with this product..."
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #E6E6E6',
                borderRadius: '6px',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            gap: '0.75rem',
            justifyContent: 'flex-end'
          }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'white',
                border: '1px solid #E6E6E6',
                borderRadius: '6px',
                color: '#666',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: isSubmitting ? '#9CA3AF' : '#C4161C',
                border: 'none',
                borderRadius: '6px',
                color: 'white',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) e.currentTarget.style.backgroundColor = '#A01318';
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) e.currentTarget.style.backgroundColor = '#C4161C';
              }}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;
