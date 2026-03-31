import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout & Shared
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Landing from './pages/Landing';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

const AdminDashboard = () => <div className="p-8">Admin Dashboard</div>;
const CustomerDashboard = () => <div className="p-8">Customer Dashboard</div>;
const AgentDashboard = () => <div className="p-8">Agent Dashboard</div>;

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />; // Or to a 'Not Authorized' page
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-brand-light text-slate-800">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            {/* Further Admin Pages: /admin/packages, /admin/bookings, /admin/reports */}

            {/* Customer Routes */}
            <Route path="/customer/dashboard" element={
              <ProtectedRoute allowedRoles={['Customer']}>
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            {/* Further Customer Pages: /customer/packages, /customer/bookings */}

            {/* Agent Routes */}
            <Route path="/agent/dashboard" element={
              <ProtectedRoute allowedRoles={['Agent']}>
                <AgentDashboard />
              </ProtectedRoute>
            } />
            {/* Further Agent Pages: /agent/itinerary, /agent/bookings */}

          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
