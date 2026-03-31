import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 group">
        <Compass className="text-brand-amber w-8 h-8 group-hover:rotate-45 transition-transform duration-300" />
        <span className="text-2xl font-bold tracking-tight text-brand-navy">ITINERA</span>
      </Link>
      
      <div className="flex flex-center gap-6">
        {!user ? (
          <>
            <Link to="/login" className="text-brand-navy font-semibold hover:text-brand-amber transition-colors">Login</Link>
            <Link to="/register" className="bg-brand-navy text-white px-5 py-2 rounded-full font-medium hover:bg-brand-amber transition-colors shadow-md">Get Started</Link>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link 
              to={`/${user.role.toLowerCase()}/dashboard`}
              className="flex items-center gap-2 font-medium hover:text-brand-amber transition"
            >
              <User size={18} />
              <span>{user.name} ({user.role})</span>
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
