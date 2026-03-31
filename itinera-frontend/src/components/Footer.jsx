const Footer = () => {
  return (
    <footer className="bg-brand-navy text-brand-light/80 py-8 px-6 mt-12 text-center">
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
        <div className="text-2xl font-bold tracking-widest text-brand-light">ITINERA</div>
        <p className="italic font-light">"Your Journey, Perfectly Planned"</p>
        <div className="w-16 h-0.5 bg-brand-amber mt-2 mb-4 rounded"></div>
        <p className="text-sm">
          &copy; 2025 ITINERA. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
