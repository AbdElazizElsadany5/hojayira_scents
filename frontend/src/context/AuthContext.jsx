import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hojayira_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const persistUser = (userData) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem('hojayira_user', JSON.stringify(userData));
    } else {
      localStorage.removeItem('hojayira_user');
    }
  };

  useEffect(() => {
    if (user?.token) {
      api
        .get('/auth/profile')
        .then((res) => {
          persistUser({ ...res.data, token: user.token });
        })
        .catch(() => {
          persistUser(null);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      persistUser(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/google', payload);
      persistUser(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', payload);
      persistUser(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    persistUser(data);
    return data;
  };

  const updateAdminCredentials = async (payload) => {
    const { data } = await api.put('/admin/credentials', payload);
    if (data?.user) {
      persistUser(data.user);
    }
    return data;
  };

  const toggleWishlist = async (productId) => {
    if (!user) return { requiresAuth: true };
    const { data } = await api.post(`/auth/wishlist/${productId}`);
    persistUser({ ...user, wishlist: data.wishlist });
    return { wishlist: data.wishlist };
  };

  const isWishlisted = (productId) => {
    if (!user?.wishlist) return false;
    return user.wishlist.some((item) => (item._id || item) === productId);
  };

  const logout = () => {
    persistUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        googleLogin,
        register,
        logout,
        updateProfile,
        updateAdminCredentials,
        toggleWishlist,
        isWishlisted,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
