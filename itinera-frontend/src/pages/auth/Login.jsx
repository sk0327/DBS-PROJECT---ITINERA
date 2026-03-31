import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';
import { Compass } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Customer');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axiosInstance.post('/auth/login', { email, password, role });
      if (response.data.success) {
        login(response.data.data);
        if (role === 'Admin') navigate('/admin/dashboard');
        else if (role === 'Agent') navigate('/agent/dashboard');
        else navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] font-black text-brand-navy/5 -z-10 pointer-events-none tracking-tighter">ITINERA</div>
      
      <div className="glass p-10 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-amber to-brand-navy"></div>
        <div className="flex flex-col items-center mb-8">
          <Compass className="w-12 h-12 text-brand-navy mb-2" />
          <h2 className="text-2xl font-bold text-center">Welcome Back</h2>
          <p className="text-sm font-medium opacity-70">Sign in to manage your journey</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-semibold mb-4 text-center border border-red-100">{error}</div>}

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Role</label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-brand-light/50 border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-brand-amber outline-none transition font-medium text-brand-navy"
            >
              <option value="Customer">Customer</option>
              <option value="Agent">Travel Agent</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-brand-light/50 border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-brand-amber outline-none transition font-medium" 
              placeholder="hello@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-brand-light/50 border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-brand-amber outline-none transition font-medium" 
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="w-full bg-brand-navy text-white font-bold p-3 rounded-xl mt-2 hover:bg-slate-800 transition-colors shadow-lg">
            Sign In
          </button>
        </form>

        <div className="mt-6 text-center text-sm font-medium">
          New to ITINERA?{' '}
          <Link to="/register" className="text-brand-amber hover:text-orange-600 border-b border-transparent hover:border-orange-600 transition-colors">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
