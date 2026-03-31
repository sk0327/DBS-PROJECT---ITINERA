import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axiosInstance from '../../api/axiosInstance';
import { Map } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', contact: '', address: '', role: 'Customer'
  });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axiosInstance.post('/auth/register', formData);
      if (response.data.success) {
        login(response.data.data);
        if (formData.role === 'Admin') navigate('/admin/dashboard');
        else if (formData.role === 'Agent') navigate('/agent/dashboard');
        else navigate('/customer/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 py-12 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] font-black text-brand-navy/5 -z-10 pointer-events-none tracking-tighter">JOIN</div>
      
      <div className="glass p-10 rounded-2xl w-full max-w-lg shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-1 bg-gradient-to-l from-brand-amber to-transparent"></div>
        <div className="flex flex-col items-center mb-8">
          <Map className="w-12 h-12 text-brand-amber mb-2" />
          <h2 className="text-2xl font-bold text-center text-brand-navy">Start Your Journey</h2>
          <p className="text-sm font-medium text-slate-500">Create an account with ITINERA</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-semibold mb-4 text-center border border-red-100">{error}</div>}

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-600 mb-1 uppercase tracking-wider">Role</label>
              <select 
                value={formData.role} 
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full bg-brand-light/50 border border-slate-200 p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-brand-amber font-medium"
              >
                <option value="Customer">Customer</option>
                <option value="Agent">Travel Agent</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-600 mb-1 uppercase tracking-wider">Full Name</label>
              <input 
                type="text" required
                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-brand-light/50 border border-slate-200 p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-brand-amber font-medium" 
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1 uppercase tracking-wider">Email Address</label>
            <input 
              type="email" required
              value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full bg-brand-light/50 border border-slate-200 p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-brand-amber font-medium" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1 uppercase tracking-wider">Password</label>
            <input 
              type="password" required minLength={6}
              value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full bg-brand-light/50 border border-slate-200 p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-brand-amber font-medium" 
            />
          </div>
          <div className="flex gap-4">
            <div className="w-1/3">
              <label className="block text-xs font-bold text-slate-600 mb-1 uppercase tracking-wider">Contact #</label>
              <input 
                type="text" required
                value={formData.contact} onChange={(e) => setFormData({...formData, contact: e.target.value})}
                className="w-full bg-brand-light/50 border border-slate-200 p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-brand-amber font-medium" 
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-600 mb-1 uppercase tracking-wider">Address (Optional)</label>
              <input 
                type="text"
                value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full bg-brand-light/50 border border-slate-200 p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-brand-amber font-medium" 
                disabled={formData.role === 'Agent'}
                placeholder={formData.role === 'Agent' ? 'N/A for Agent' : ''}
              />
            </div>
          </div>
          <button type="submit" className="w-full bg-brand-amber text-slate-900 font-bold p-3 rounded-xl mt-4 hover:brightness-110 shadow-lg transition-all scale-100 hover:scale-[1.02]">
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center text-sm font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-navy hover:text-brand-amber border-b border-transparent hover:border-brand-amber transition-colors font-bold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
