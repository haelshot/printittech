import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import ServicesSection from '../components/ServicesSection';
import AboutSection from '../components/AboutSection';
import ContactSection from '../components/ContactSection';

const Landing = () => {
  const location = useLocation();

  useEffect(() => {
    // Handle scroll to hash on page load or hash change
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [location]);

  return (
    <div>
      <Hero />
      <ServicesSection />
      <AboutSection />
      <ContactSection />
    </div>
  );
};

export default Landing;
