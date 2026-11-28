import SmoothScroll from '@/components/SmoothScroll';
import Loader from '@/components/Loader';
import Cursor from '@/components/Cursor';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Marquee from '@/components/Marquee';
import About from '@/components/About';
import Gallery from '@/components/Gallery';
import Booking from '@/components/Booking';
import Social from '@/components/Social';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Loader />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Gallery />
        <Booking />
        <Social />
      </main>
      <Footer />
    </>
  );
}
