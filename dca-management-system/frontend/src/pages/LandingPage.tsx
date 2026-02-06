import SmoothScroll from '../components/landing/SmoothScroll';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import Features from '../components/landing/Features';
import Stats from '../components/landing/Stats';
import Footer from '../components/landing/Footer';
import Waves from '../components/Waves/Waves';

export default function LandingPage() {
    return (
        <>
            <div className="fixed inset-0 z-0 pointer-events-none" style={{ background: 'linear-gradient(135deg, #CBDDE9 0%, #2872A1 100%)' }}>
                <Waves
                    lineColor="rgba(255, 255, 255, 0.4)"
                    backgroundColor="transparent"
                    waveSpeedX={0.02}
                    waveSpeedY={0.01}
                    waveAmpX={50}
                    waveAmpY={25}
                    friction={0.9}
                    tension={0.01}
                    maxCursorMove={130}
                    xGap={18}
                    yGap={35}
                />
            </div>
            <SmoothScroll>
                <div className="min-h-screen selection:bg-indigo-500/30 selection:text-indigo-900 relative z-10">
                    <Navbar />
                    <main>
                        <Hero />
                        <Stats />
                        <Features />
                    </main>
                    <Footer />
                </div>
            </SmoothScroll>
        </>
    );
}
