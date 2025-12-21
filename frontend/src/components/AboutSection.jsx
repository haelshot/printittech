const AboutSection = () => {
  return (
    <section className="py-20 px-4" style={{ backgroundColor: '#FAFAFA' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div>
            <h2 className="text-4xl font-bold mb-6" style={{ color: '#121212' }}>
              About <span style={{ color: '#C4161C' }}>GET-IT PRINT</span>
            </h2>
            <p className="text-lg mb-6 leading-relaxed" style={{ color: '#9CA3AF' }}>
              We are a leading printing press company dedicated to delivering exceptional
              printing solutions. With years of experience and state-of-the-art equipment,
              we ensure every project meets the highest standards of quality.
            </p>
            <p className="text-lg mb-8 leading-relaxed" style={{ color: '#9CA3AF' }}>
              Our commitment to excellence and customer satisfaction has made us the
              preferred choice for businesses and individuals seeking professional printing
              services.
            </p>

            {/* Features List */}
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="mr-3" style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>Premium Quality</h3>
                  <p style={{ color: '#9CA3AF' }}>
                    State-of-the-art equipment and expert craftmanship
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="mr-3" style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>Fast Turnaround</h3>
                  <p style={{ color: '#9CA3AF' }}>
                    Quick delivery without compromising on quality
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="mr-3" style={{ color: '#C4161C' }}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ color: '#121212' }}>Competitive Pricing</h3>
                  <p style={{ color: '#9CA3AF' }}>
                    Best value for money with transparent pricing
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Image/Stats Side */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-lg p-6 shadow-md text-center">
              <div className="text-4xl font-bold mb-2" style={{ color: '#C4161C' }}>10+</div>
              <div style={{ color: '#9CA3AF' }}>Years Experience</div>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-md text-center">
              <div className="text-4xl font-bold mb-2" style={{ color: '#C4161C' }}>5000+</div>
              <div style={{ color: '#9CA3AF' }}>Happy Clients</div>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-md text-center">
              <div className="text-4xl font-bold mb-2" style={{ color: '#C4161C' }}>50k+</div>
              <div style={{ color: '#9CA3AF' }}>Orders Completed</div>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-md text-center">
              <div className="text-4xl font-bold mb-2" style={{ color: '#C4161C' }}>24/7</div>
              <div style={{ color: '#9CA3AF' }}>Support Available</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
