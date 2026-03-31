import React, { createContext, useState, useEffect, useContext } from 'react';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app load
    const token = localStorage.getItem('itinera_token');
    const userData = localStorage.getItem('itinera_user');
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error("Failed to parse user data from localStorage");
        localStorage.removeItem('itinera_token');
        localStorage.removeItem('itinera_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (data) => {
    localStorage.setItem('itinera_token', data.token);
    // Ensure data object matches: { token, role, name, id }
    const userDataObj = { role: data.role, name: data.name, id: data.id };
    localStorage.setItem('itinera_user', JSON.stringify(userDataObj));
    setUser(userDataObj);
  };

  const logout = () => {
    localStorage.removeItem('itinera_token');
    localStorage.removeItem('itinera_user');
    setUser(null);
  };

  const isAuthenticated = () => {
    return !!user;
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-brand-light text-brand-navy">ITINERA is loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};
