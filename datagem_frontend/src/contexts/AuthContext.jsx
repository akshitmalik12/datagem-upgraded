import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      // Legacy token cleanup to guarantee zero tokens in localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('datagem_custom_keys');

      try {
        // Authenticate via secure HttpOnly cookie
        const userData = await authAPI.getMe();
        if (userData && userData.email) {
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authAPI.login(email, password);
      // Keep token strictly in memory & secure HttpOnly cookie (never in localStorage)
      setAuthToken(data.access_token);
      setIsAuthenticated(true);
      
      const userData = await authAPI.getMe();
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed';
      
      if (error.response) {
        errorMessage = error.response.data?.detail || error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'Cannot connect to server. Please verify backend connectivity.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const signup = async (email, password, fullName) => {
    try {
      const result = await authAPI.signup(email, password, fullName);
      // Attempt immediate login following provisioning
      const loginRes = await login(email, password);
      return { 
        success: loginRes.success, 
        error: loginRes.error, 
        user: result 
      };
    } catch (error) {
      console.error('Signup error:', error);
      let errorMessage = 'Signup failed';
      
      if (error.response) {
        errorMessage = error.response.data?.detail || error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage = 'Cannot connect to server. Please verify backend connectivity.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (e) {}
    localStorage.removeItem('token');
    localStorage.removeItem('datagem_last_active');
    localStorage.removeItem('datagem_sessions');
    localStorage.removeItem('datagem_chat_sessions');
    localStorage.removeItem('datagem_current_project_id');
    localStorage.removeItem('datagem_current_dataset_id');
    localStorage.removeItem('datagem_custom_keys');

    // Clear in-memory cross-page chat cache
    try {
      if (typeof window !== 'undefined' && window.__DATAGEM_CLEAR_CHAT_CACHE__) {
        window.__DATAGEM_CLEAR_CHAT_CACHE__();
      }
    } catch (e) {}
    setAuthToken(null);
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

