import { Link } from 'react-router-dom';
import { useState } from 'react';

const Hero = () => {
  const [hoveredImage, setHoveredImage] = useState(null);

  return (
    <section className="py-20 px-4" style={{ background: 'linear-gradient(to bottom right, #FAFAFA, #FFFFFF)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            {/* Main Heading */}
            <h1 className="text-5xl md:text-6xl font-bold mb-2" style={{ color: '#121212' }}>
              GET-IT <span style={{ color: '#C4161C' }}>PRINT</span>
            </h1>

            {/* Tagline - Split into 2 lines for more authority */}
            <p className="text-2xl md:text-3xl font-light mb-6" style={{ color: '#121212', lineHeight: '1.3' }}>
              Professional Printing<br />
              Made Fast & Stress-Free
            </p>

            {/* Description - Shorter version on mobile */}
            <p className="text-lg mb-8 max-w-2xl mx-auto lg:mx-0" style={{ color: '#9CA3AF' }}>
              <span className="lg:hidden">
                Upload your design, get instant pricing, approve proofs, and receive high-quality prints.
              </span>
              <span className="hidden lg:inline">
                Upload your design, get instant pricing, approve proofs, and receive high-quality
                prints — from business cards to large-format banners.
              </span>
            </p>

            {/* CTA Section with visual grounding */}
            <div
              className="rounded-xl p-6 mb-6"
              style={{
                backgroundColor: '#FAFAFA',
                border: '1px solid rgba(196, 22, 28, 0.08)'
              }}
            >
              {/* CTA Buttons - Full width primary on mobile, more spacing */}
              <div className="flex flex-col gap-4 justify-center lg:justify-start items-stretch lg:items-center mb-4 lg:flex-row">
                <a
                  href="#contact"
                  className="btn-primary text-lg text-center"
                  style={{
                    padding: '1rem 2rem',
                    minHeight: '52px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  Get Instant Quote
                </a>
                <Link
                  to="/services"
                  className="btn-outline text-lg text-center lg:opacity-90"
                  style={{
                    padding: '1rem 2rem',
                    minHeight: '52px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  Browse Services
                </Link>
              </div>

              {/* Trust Text - Simplified on mobile */}
              <p className="text-sm text-center lg:text-left" style={{ color: '#9CA3AF' }}>
                <span className="lg:hidden">No signup required • Fast turnaround</span>
                <span className="hidden lg:inline">No signup required • Fast turnaround • Secure payments</span>
              </p>
            </div>

            {/* Trust Row - Compact Version */}
            <div className="mt-10 grid grid-cols-2 gap-4 max-w-xl mx-auto lg:mx-0">
              <div className="flex items-center gap-3">
                <div style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-medium" style={{ color: '#121212' }}>Premium Quality</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-sm font-medium" style={{ color: '#121212' }}>Fast Turnaround</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium" style={{ color: '#121212' }}>Transparent Pricing</span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="text-sm font-medium" style={{ color: '#121212' }}>Proof Approval</span>
              </div>
            </div>
          </div>

          {/* Right Side - Product Images Collage - Desktop only */}
          <div className="hidden lg:block">
            <div className="relative">
              {/* Bridge Label */}
              <div className="mb-4 flex items-center gap-3">
                <div
                  style={{
                    width: '4px',
                    height: '20px',
                    backgroundColor: '#C4161C',
                    borderRadius: '2px'
                  }}
                ></div>
                <p
                  className="text-sm font-semibold tracking-wider uppercase"
                  style={{ color: '#C4161C' }}
                >
                  What We Print
                </p>
              </div>

              {/* Product Imagery Grid - Overlapping layout with hierarchy */}
              <div className="relative" style={{ minHeight: '500px', width: '100%' }}>
                {/* Hero Image: Business Cards - Largest, top-left, z-index highest */}
                <div
                  className="absolute rounded-xl overflow-hidden transition-all duration-300"
                  onMouseEnter={() => setHoveredImage('business-cards')}
                  onMouseLeave={() => setHoveredImage(null)}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    boxShadow: hoveredImage === 'business-cards'
                      ? '0 20px 50px -5px rgba(196, 22, 28, 0.25), 0 15px 25px -6px rgba(0, 0, 0, 0.2)'
                      : '0 12px 30px -5px rgba(196, 22, 28, 0.15), 0 10px 15px -6px rgba(0, 0, 0, 0.12)',
                    width: '60%',
                    height: '280px',
                    top: '0',
                    left: '0',
                    zIndex: hoveredImage === 'business-cards' ? 100 : 4,
                    transform: hoveredImage && hoveredImage !== 'business-cards' ? 'scale(0.95)' : 'scale(1)',
                    opacity: hoveredImage && hoveredImage !== 'business-cards' ? 0.7 : 1,
                    cursor: 'pointer'
                  }}
                >
                  <img
                    src="/images/product-business-cards.jpg"
                    alt="Business Cards Printing"
                    className="w-full h-full object-cover"
                    style={{
                      filter: 'saturate(0.95)'
                    }}
                  />
                </div>

                {/* Secondary: Banner - Medium, top-right, overlapping hero slightly */}
                <div
                  className="absolute rounded-xl overflow-hidden transition-all duration-300"
                  onMouseEnter={() => setHoveredImage('banner')}
                  onMouseLeave={() => setHoveredImage(null)}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    boxShadow: hoveredImage === 'banner'
                      ? '0 20px 50px -5px rgba(196, 22, 28, 0.25), 0 15px 25px -6px rgba(0, 0, 0, 0.2)'
                      : '0 8px 20px -3px rgba(0, 0, 0, 0.1), 0 4px 8px -2px rgba(0, 0, 0, 0.08)',
                    width: '52%',
                    height: '190px',
                    top: '40px',
                    right: '0',
                    zIndex: hoveredImage === 'banner' ? 100 : 3,
                    transform: hoveredImage === 'banner' ? 'scale(1.47)' : hoveredImage ? 'scale(0.95)' : 'scale(1)',
                    opacity: hoveredImage && hoveredImage !== 'banner' ? 0.7 : 1,
                    cursor: 'pointer'
                  }}
                >
                  <img
                    src="/images/product-banner.jpg"
                    alt="Banner Printing"
                    className="w-full h-full object-cover"
                    style={{
                      filter: 'saturate(0.95)'
                    }}
                  />
                </div>

                {/* Supporting: Flyers - Medium, bottom-left, overlapping hero */}
                <div
                  className="absolute rounded-xl overflow-hidden transition-all duration-300"
                  onMouseEnter={() => setHoveredImage('flyers')}
                  onMouseLeave={() => setHoveredImage(null)}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    boxShadow: hoveredImage === 'flyers'
                      ? '0 20px 50px -5px rgba(196, 22, 28, 0.25), 0 15px 25px -6px rgba(0, 0, 0, 0.2)'
                      : '0 8px 20px -3px rgba(0, 0, 0, 0.1), 0 4px 8px -2px rgba(0, 0, 0, 0.08)',
                    width: '50%',
                    height: '170px',
                    bottom: '40px',
                    left: '5%',
                    zIndex: hoveredImage === 'flyers' ? 100 : 2,
                    transform: hoveredImage === 'flyers' ? 'scale(1.65)' : hoveredImage ? 'scale(0.95)' : 'scale(1)',
                    opacity: hoveredImage && hoveredImage !== 'flyers' ? 0.7 : 1,
                    cursor: 'pointer'
                  }}
                >
                  <img
                    src="/images/product-flyers.jpg"
                    alt="Flyers & Brochures Printing"
                    className="w-full h-full object-cover"
                    style={{
                      filter: 'saturate(0.95)'
                    }}
                  />
                </div>

                {/* Accent: Stickers - Smallest, bottom-right */}
                <div
                  className="absolute rounded-xl overflow-hidden transition-all duration-300"
                  onMouseEnter={() => setHoveredImage('stickers')}
                  onMouseLeave={() => setHoveredImage(null)}
                  style={{
                    backgroundColor: 'white',
                    border: '1px solid #E6E6E6',
                    boxShadow: hoveredImage === 'stickers'
                      ? '0 20px 50px -5px rgba(196, 22, 28, 0.25), 0 15px 25px -6px rgba(0, 0, 0, 0.2)'
                      : '0 6px 15px -3px rgba(0, 0, 0, 0.08), 0 2px 6px -2px rgba(0, 0, 0, 0.05)',
                    width: '45%',
                    height: '150px',
                    bottom: '0',
                    right: '5%',
                    zIndex: hoveredImage === 'stickers' ? 100 : 1,
                    transform: hoveredImage === 'stickers' ? 'scale(1.87)' : hoveredImage ? 'scale(0.95)' : 'scale(1)',
                    opacity: hoveredImage && hoveredImage !== 'stickers' ? 0.7 : 1,
                    cursor: 'pointer'
                  }}
                >
                  <img
                    src="/images/product-stickers.jpg"
                    alt="Stickers & Custom Prints"
                    className="w-full h-full object-cover"
                    style={{
                      filter: 'saturate(0.95)'
                    }}
                  />
                </div>
              </div>

              {/* Decorative accent shape - behind everything */}
              <div
                className="absolute -z-10 rounded-2xl"
                style={{
                  backgroundColor: '#C4161C',
                  opacity: 0.04,
                  width: '100%',
                  height: '100%',
                  top: '30px',
                  right: '-20px'
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Mobile Product Images - Shown only on mobile, 2 images */}
        <div className="lg:hidden mt-12">
          {/* Bridge Label - Mobile */}
          <div className="mb-4 flex items-center justify-center gap-3">
            <div
              style={{
                width: '4px',
                height: '20px',
                backgroundColor: '#C4161C',
                borderRadius: '2px'
              }}
            ></div>
            <p
              className="text-sm font-semibold tracking-wider uppercase"
              style={{ color: '#C4161C' }}
            >
              What We Print
            </p>
          </div>

          {/* 2-image grid for mobile */}
          <div className="grid grid-cols-2 gap-4">
            {/* Business Cards */}
            <div
              className="rounded-xl overflow-hidden relative"
              style={{
                backgroundColor: 'white',
                border: '1px solid #E6E6E6',
                boxShadow: '0 4px 15px -3px rgba(0, 0, 0, 0.1), 0 2px 6px -2px rgba(0, 0, 0, 0.05)'
              }}
            >
              <img
                src="/images/product-business-cards.jpg"
                alt="Business Cards Printing"
                className="w-full h-52 object-cover"
                loading="eager"
              />
              {/* Label overlay */}
              <div
                className="absolute bottom-0 left-0 right-0 px-3 py-2"
                style={{
                  background: 'linear-gradient(to top, rgba(18, 18, 18, 0.8), transparent)',
                  color: 'white'
                }}
              >
                <p className="text-xs font-semibold">Business Cards</p>
              </div>
            </div>

            {/* Banner */}
            <div
              className="rounded-xl overflow-hidden relative"
              style={{
                backgroundColor: 'white',
                border: '1px solid #E6E6E6',
                boxShadow: '0 4px 15px -3px rgba(0, 0, 0, 0.1), 0 2px 6px -2px rgba(0, 0, 0, 0.05)'
              }}
            >
              <img
                src="/images/product-banner.jpg"
                alt="Banner Printing"
                className="w-full h-52 object-cover"
                loading="eager"
              />
              {/* Label overlay */}
              <div
                className="absolute bottom-0 left-0 right-0 px-3 py-2"
                style={{
                  background: 'linear-gradient(to top, rgba(18, 18, 18, 0.8), transparent)',
                  color: 'white'
                }}
              >
                <p className="text-xs font-semibold">Banners</p>
              </div>
            </div>
          </div>

          {/* Bottom context text */}
          <p className="text-center text-xs mt-4" style={{ color: '#9CA3AF' }}>
            ...and much more
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
