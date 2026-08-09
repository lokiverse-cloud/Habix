import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';
import { fetchAssessmentApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeScreen, setActiveScreen] = useState('splash');

  useEffect(() => {
    const initAuth = async () => {
      const storedUser = tokenStorage.getUser();
      const token = tokenStorage.getToken();
      if (storedUser && token) {
        setUser(storedUser);
        if (storedUser.assessmentCompleted) {
          setActiveScreen('dashboard');
        } else {
          const dbAssessment = await fetchAssessmentApi();
          if (dbAssessment && dbAssessment.assessment) {
            storedUser.assessmentCompleted = true;
            tokenStorage.setUser(storedUser);
            setActiveScreen('dashboard');
          }
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      setUser(res.user);

      // Check assessment status from MySQL response or API
      if (res.user && res.user.assessmentCompleted) {
        setActiveScreen('dashboard');
      } else {
        const dbAssessment = await fetchAssessmentApi();
        if (dbAssessment && dbAssessment.assessment) {
          res.user.assessmentCompleted = true;
          tokenStorage.setUser(res.user);
          setActiveScreen('dashboard');
        } else {
          setActiveScreen('goal-selection');
        }
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await authService.register(userData);
      setUser(res.user);
      // New user must complete onboarding goal selection
      setActiveScreen('goal-selection');
      return res;
    } finally {
      setLoading(false);
    }
  };

  const completeAssessment = (updatedUserData) => {
    const newUser = {
      ...user,
      ...updatedUserData,
      assessmentCompleted: true,
    };
    setUser(newUser);
    tokenStorage.setUser(newUser);
    // Move to health-profile first, then user continues to dashboard
  };

  const updateUser = (updatedData) => {
    setUser((prevUser) => {
      const newUser = {
        ...prevUser,
        ...updatedData,
        fullName: updatedData?.fullName || updatedData?.full_name || prevUser?.fullName,
        email: updatedData?.email || prevUser?.email,
      };
      tokenStorage.setUser(newUser);
      return newUser;
    });
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setActiveScreen('login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        updateUser,
        loading,
        activeScreen,
        setActiveScreen,
        login,
        register,
        completeAssessment,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
