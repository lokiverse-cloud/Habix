import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../components/common/GlassCard';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';
import { User, Mail, Lock, Ruler, Weight, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  validateEmail,
  validatePassword,
  validateFullName,
  validateAge,
  validateHeight,
  validateWeight,
} from '../utils/validators';

export const RegisterPage = ({ onNavigate }) => {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    gender: 'Male',
    height: '',
    heightUnit: 'cm',
    weight: '',
    weightUnit: 'kg',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({ ...prev, [name]: val }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};

    const nameErr = validateFullName(formData.fullName);
    if (nameErr) newErrors.fullName = nameErr;

    const ageErr = validateAge(formData.age);
    if (ageErr) newErrors.age = ageErr;

    const heightErr = validateHeight(formData.height);
    if (heightErr) newErrors.height = heightErr;

    const weightErr = validateWeight(formData.weight);
    if (weightErr) newErrors.weight = weightErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) newErrors.email = emailErr;

    const passErr = validatePassword(formData.password);
    if (passErr) newErrors.password = passErr;

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the Terms of Service & Privacy Policy';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setApiError('');

    try {
      await register({
        fullName: formData.fullName,
        age: Number(formData.age),
        gender: formData.gender,
        height: `${formData.height}${formData.heightUnit}`,
        weight: `${formData.weight}${formData.weightUnit}`,
        email: formData.email,
        password: formData.password,
      });
      // After signup, AuthContext automatically navigates to 'ai-intro'
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <GlassCard variant="card" className="shadow-xl border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 sm:p-8">
        {/* Header */}
        <div className="text-center space-y-1.5 mb-6">
          <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Create Your Account
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 font-normal">
            Start building sustainable habits beyond the scale
          </p>
        </div>


        {/* Global Error Banner */}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <Input
            label="Full Name"
            name="fullName"
            placeholder="Alex Morgan"
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
            icon={User}
            required
          />

          {/* Grid for Age & Gender */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Age"
              type="number"
              name="age"
              placeholder="28"
              value={formData.age}
              onChange={handleChange}
              error={errors.age}
              icon={Calendar}
              required
            />

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-semibold text-[#1D1D1F] dark:text-white tracking-wide">
                Gender <span className="text-[#34C759]">*</span>
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-[#1D1D1F] dark:text-white text-sm rounded-[16px] px-4 py-3.5 focus:outline-none focus:bg-white dark:focus:bg-[#1E1E20] focus:border-[#34C759] focus:ring-4 focus:ring-[#34C759]/15 transition-all hover:border-[#D1D1D6] dark:hover:border-[#3A3A3C]"
              >
                <option value="Male" className="dark:bg-[#1E1E20]">Male</option>
                <option value="Female" className="dark:bg-[#1E1E20]">Female</option>
                <option value="Non-Binary" className="dark:bg-[#1E1E20]">Non-Binary</option>
                <option value="Prefer not to say" className="dark:bg-[#1E1E20]">Prefer not to say</option>
              </select>
            </div>
          </div>

          {/* Grid for Height & Weight */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
              <Input
                label="Height (cm)"
                type="number"
                name="height"
                placeholder="175"
                value={formData.height}
                onChange={handleChange}
                error={errors.height}
                icon={Ruler}
                required
              />
            </div>

            <div className="relative">
              <Input
                label="Weight (kg)"
                type="number"
                name="weight"
                placeholder="70"
                value={formData.weight}
                onChange={handleChange}
                error={errors.weight}
                icon={Weight}
                required
              />
            </div>
          </div>

          {/* Email */}
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="alex@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            icon={Mail}
            required
          />

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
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
              <PasswordStrengthMeter password={formData.password} />
            </div>

            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              icon={Lock}
              required
            />
          </div>

          {/* Terms Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-[#6E6E73] dark:text-[#A1A1AA] font-medium">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                className="mt-0.5 w-4 h-4 rounded-[4px] border-[#D1D1D6] dark:border-[#2C2C2E] dark:bg-[#161617] text-[#34C759] focus:ring-[#34C759] focus:ring-offset-0 transition-colors"
              />
              <span>
                I agree to the{' '}
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Habix Terms & Privacy Policy: We prioritize your privacy and data security.');
                  }}
                  className="text-[#34C759] font-bold hover:underline"
                >
                  Terms of Service
                </a>{' '}
                & Privacy Policy.
              </span>
            </label>
            {errors.agreeTerms && (
              <p className="text-xs font-semibold text-[#FF3B30] mt-1">{errors.agreeTerms}</p>
            )}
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
            className="mt-4 text-sm shadow-md shadow-[#34C759]/25"
          >
            Create Account
          </Button>
        </form>

        {/* Footer Link */}
        <div className="mt-6 pt-4 border-t border-[#E5E5EA] dark:border-[#2C2C2E] text-center text-xs text-[#6E6E73] dark:text-[#A1A1AA]">
          Already have an account?{' '}
          <button
            onClick={() => onNavigate('login')}
            className="font-bold text-[#34C759] hover:text-[#30B955] hover:underline cursor-pointer ml-1"
          >
            Sign In
          </button>
        </div>
      </GlassCard>
    </div>
  );
};


