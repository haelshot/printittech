import { useState } from 'react';
import { apiService } from '../services/api';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const response = await apiService.contact.submit(formData);
      setSuccessMessage(response.data.message);
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: '',
      });

      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Failed to send message. Please try again.');
      // Clear error message after 5 seconds
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <section id="contact" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4" style={{ color: '#121212' }}>Get In Touch</h2>
          <p className="text-lg" style={{ color: '#9CA3AF' }}>
            We're here to help with all your printing needs
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <div className="space-y-6">
              {/* Phone */}
              <div className="flex items-start">
                <div className="mr-4" style={{ color: '#C4161C' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>Phone</h3>
                  <a
                    href="tel:+2349071066141"
                    className="transition-colors"
                    style={{ color: '#C4161C' }}
                    onMouseEnter={(e) => e.target.style.color = '#A81217'}
                    onMouseLeave={(e) => e.target.style.color = '#C4161C'}
                  >
                    +234 907 106 6141
                  </a>
                </div>
              </div>

              {/* WhatsApp */}
              <div className="flex items-start">
                <div className="mr-4" style={{ color: '#C4161C' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>WhatsApp</h3>
                  <a
                    href="https://wa.me/2348188164188"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors"
                    style={{ color: '#C4161C' }}
                    onMouseEnter={(e) => e.target.style.color = '#A81217'}
                    onMouseLeave={(e) => e.target.style.color = '#C4161C'}
                  >
                    +234 818 816 4188
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start">
                <div className="mr-4" style={{ color: '#C4161C' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>Email</h3>
                  <a
                    href="mailto:print@get-ittech.com"
                    className="transition-colors"
                    style={{ color: '#C4161C' }}
                    onMouseEnter={(e) => e.target.style.color = '#A81217'}
                    onMouseLeave={(e) => e.target.style.color = '#C4161C'}
                  >
                    print@get-ittech.com
                  </a>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start">
                <div className="mr-4" style={{ color: '#C4161C' }}>
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>Address</h3>
                  <p style={{ color: '#9CA3AF' }}>
                    15, Akeju Street, Shomolu, Lagos
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-lg p-8 border" style={{ backgroundColor: '#FAFAFA', borderColor: '#E6E6E6' }}>
            {/* Success Message */}
            {successMessage && (
              <div style={{
                backgroundColor: '#D1FAE5',
                border: '1px solid #10B981',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '24px',
                color: '#065F46'
              }}>
                {successMessage}
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div style={{
                backgroundColor: '#FEE2E2',
                border: '1px solid #EF4444',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '24px',
                color: '#991B1B'
              }}>
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium mb-2"
                  style={{ color: '#121212' }}
                >
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                  style={{ borderColor: '#E6E6E6', outlineColor: '#C4161C' }}
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium mb-2"
                  style={{ color: '#121212' }}
                >
                  Your Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                  style={{ borderColor: '#E6E6E6', outlineColor: '#C4161C' }}
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium mb-2"
                  style={{ color: '#121212' }}
                >
                  Your Phone
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                  style={{ borderColor: '#E6E6E6', outlineColor: '#C4161C' }}
                  placeholder="+234 xxx xxx xxxx"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium mb-2"
                  style={{ color: '#121212' }}
                >
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent resize-none"
                  style={{ borderColor: '#E6E6E6', outlineColor: '#C4161C' }}
                  placeholder="Tell us about your printing needs..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-primary text-lg"
                style={{
                  opacity: isSubmitting ? 0.7 : 1,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer'
                }}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
