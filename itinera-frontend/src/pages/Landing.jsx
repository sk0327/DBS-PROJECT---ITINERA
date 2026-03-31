import { Link } from 'react-router-dom';
import { Compass, Map, Calendar, ShieldCheck, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="flex flex-col min-h-[85vh]">
      {/* Hero Section */}
      <section className="relative flex-grow flex items-center justify-center bg-gradient-to-br from-brand-navy via-slate-800 to-black text-white px-6">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
        <div className="relative z-10 max-w-4xl text-center flex flex-col items-center gap-6">
          <Compass className="w-20 h-20 text-brand-amber mb-4 animate-pulse" />
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">ITINERA</h1>
          <p className="text-xl md:text-2xl font-light italic mb-6">"Your Journey, Perfectly Planned"</p>
          <div className="flex gap-4">
            <Link to="/register" className="glass bg-brand-amber/90 text-slate-900 border-none px-8 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:scale-105 transition-transform flex items-center gap-2">
              Start Exploring <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="glass bg-white/10 text-white px-8 py-3 rounded-full font-bold hover:bg-white/20 transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-brand-light">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-10">
          <div className="glass p-8 rounded-2xl flex flex-col items-center text-center transition-transform hover:-translate-y-2">
            <Map className="w-12 h-12 text-brand-navy mb-4" />
            <h3 className="text-xl font-bold mb-2">Exotic Destinations</h3>
            <p className="text-sm font-medium opacity-80">Discover curated packages tailored to the most breathtaking locations around the globe.</p>
          </div>
          <div className="glass p-8 rounded-2xl flex flex-col items-center text-center transition-transform hover:-translate-y-2">
            <Calendar className="w-12 h-12 text-brand-navy mb-4" />
            <h3 className="text-xl font-bold mb-2">Detailed Itineraries</h3>
            <p className="text-sm font-medium opacity-80">Your days are mapped out perfectly, optimizing activities, transports, and accommodations.</p>
          </div>
          <div className="glass p-8 rounded-2xl flex flex-col items-center text-center transition-transform hover:-translate-y-2">
            <ShieldCheck className="w-12 h-12 text-brand-navy mb-4" />
            <h3 className="text-xl font-bold mb-2">Secure Bookings</h3>
            <p className="text-sm font-medium opacity-80">Manage payments and confirmations safely with our protected portal.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
