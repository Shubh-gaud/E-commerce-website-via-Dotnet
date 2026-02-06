import HeroSection from '../components/HeroSection';
import Footer from '../components/Footer';

const Home = () => (
  <div className="flex flex-col min-h-screen">
    {/* Hero Section */}
    <section id="hero" className="min-h-screen">
      <HeroSection />
    </section>

    <Footer />
  </div>
);

export default Home; 