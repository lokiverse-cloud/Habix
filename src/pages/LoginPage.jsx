import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../components/common/GlassCard';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons';
import { Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword } from '../utils/validators';

export const LoginPage = ({ onNavigate }) => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailErr = validateEmail(formData.email);
    const passErr = validatePassword(formData.password);

    if (emailErr || passErr) {
      setErrors({ email: emailErr, password: passErr });
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      await login({
        email: formData.email,
        password: formData.password,
      });
      setSuccessMessage('Login successful! Redirecting to health assessment...');
    } catch (err) {
      setApiError(err.message || 'Invalid email or password credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialAuth = (provider) => {
    setLoading(true);
    setTimeout(() => {
      login({ email: `user.${provider}@example.com`, password: 'SocialAuthPassword123!' });
    }, 800);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <GlassCard variant="card" className="shadow-xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
        {/* Card Header */}
        <div className="text-center space-y-2 mb-6">
          <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Welcome Back
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 font-normal">
            Sign in to continue your habit journey with Habix AI
          </p>
        </div>


        {/* Global Feedback Banners */}
        {apiError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3.5 rounded-[16px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#FF3B30] text-xs font-semibold flex items-center gap-2"
          >
            <div className="w-2 h-2 rounded-full bg-[#FF3B30] animate-pulse" />
            <span>{apiError}</span>
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3.5 rounded-[16px] bg-[#34C759]/10 border border-[#34C759]/20 text-[#28A745] dark:text-[#34C759] text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#34C759]" />
            <span>{successMessage}</span>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            icon={Mail}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            icon={Lock}
            required
          />

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 text-[#6E6E73] dark:text-[#A1A1AA] cursor-pointer select-none font-medium">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="w-4 h-4 rounded-[4px] border-[#D1D1D6] dark:border-[#2C2C2E] dark:bg-[#161617] text-[#34C759] focus:ring-[#34C759] focus:ring-offset-0 transition-colors"
              />
              <span>Remember Me</span>
            </label>

            <a
              href="#forgot-password"
              onClick={(e) => {
                e.preventDefault();
                alert('Password reset link sent to your registered email address.');
              }}
              className="text-[#34C759] font-semibold hover:text-[#30B955] hover:underline transition-colors"
            >
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={loading}
            icon={ArrowRight}
            iconPosition="right"
            className="mt-2 text-sm shadow-md shadow-[#34C759]/25"
          >
            Log In
          </Button>
        </form>

        {/* Social Logins */}
        <div className="mt-6">
          <SocialAuthButtons
            onGoogleAuth={() => handleSocialAuth('google')}
            onAppleAuth={() => handleSocialAuth('apple')}
          />
        </div>

        {/* Register Prompt Footer */}
        <div className="mt-6 pt-4 border-t border-[#E5E5EA] dark:border-[#2C2C2E] text-center text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
          Don't have an account?{' '}
          <button
            onClick={() => onNavigate('register')}
            className="font-bold text-[#34C759] hover:text-[#30B955] hover:underline cursor-pointer ml-1"
          >
            Create an Account
          </button>
        </div>
      </GlassCard>
    </div>
  );
};


