import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import {
  X,
  User,
  Mail,
  Ruler,
  Scale,
  Calendar,
  Activity,
  MapPin,
  Target,
  Flame,
  Utensils,
  Camera,
  AlertCircle,
} from 'lucide-react';
import { updateUserProfileApi } from '../../services/api';

export const EditProfileModal = ({ isOpen, currentProfile, onClose, onSaved, showToast }) => {
  if (!isOpen) return null;

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    profilePhoto: '',
    height: '170',
    weight: '75',
    age: '25',
    gender: 'Male',
    fitnessLevel: 'Beginner',
    trainingEnvironment: 'Full Gym',
    primaryGoal: 'Fat Loss',
    activityLevel: 'Moderately Active',
    dietaryPreference: 'Non-Vegetarian',
  });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const formatFitnessLevelInit = (level) => {
    if (!level || typeof level !== 'string' || !isNaN(Number(level))) return 'Beginner';
    const l = level.toLowerCase();
    if (l.includes('adv')) return 'Advanced';
    if (l.includes('inter') || l.includes('mod')) return 'Intermediate';
    return 'Beginner';
  };

  useEffect(() => {
    if (currentProfile) {
      setForm({
        fullName: currentProfile.fullName || '',
        email: currentProfile.email || '',
        profilePhoto: currentProfile.profilePhoto || '',
        height: String(currentProfile.height || 170),
        weight: String(currentProfile.weight || 75),
        age: String(currentProfile.age || 25),
        gender: currentProfile.gender || 'Male',
        fitnessLevel: formatFitnessLevelInit(currentProfile.fitnessLevel),
        trainingEnvironment: currentProfile.trainingEnvironment || 'Full Gym',
        primaryGoal: currentProfile.primaryGoal || 'Fat Loss',
        activityLevel: currentProfile.activityLevel || 'Moderately Active',
        dietaryPreference: currentProfile.dietaryPreference || 'Non-Vegetarian',
      });
      setErrorMsg('');
    }
  }, [currentProfile, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Frontend Validations
    if (!form.fullName.trim()) {
      setErrorMsg('Full Name is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const h = parseInt(form.height);
    if (isNaN(h) || h < 50 || h > 250) {
      setErrorMsg('Height must be a valid number between 50 cm and 250 cm.');
      return;
    }

    const w = parseInt(form.weight);
    if (isNaN(w) || w < 20 || w > 300) {
      setErrorMsg('Weight must be a valid number between 20 kg and 300 kg.');
      return;
    }

    const a = parseInt(form.age);
    if (isNaN(a) || a < 10 || a > 120) {
      setErrorMsg('Age must be a valid number between 10 and 120 years.');
      return;
    }

    setSaving(true);
    const res = await updateUserProfileApi({
      ...form,
      height: h,
      weight: w,
      age: a,
    });
    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast('Profile updated successfully', 'success');
      if (onSaved) onSaved(res.profile);
      onClose();
    } else {
      setErrorMsg(res?.message || 'Failed to update profile. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-2xl bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] p-6 sm:p-8 shadow-2xl relative text-zinc-900 dark:text-white max-h-[90vh] overflow-y-auto space-y-6"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
            <div className="p-3 rounded-full bg-[#34C759]/10 text-[#34C759]">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Edit Personal Profile
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Update your body metrics, fitness level & dietary preferences
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* SECTION 1: PERSONAL INFORMATION */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Personal Information
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Full Name</label>
                  <Input
                    placeholder="e.g. Loki"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Email Address</label>
                  <Input
                    type="email"
                    placeholder="loki@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-zinc-400" />
                  Profile Photo URL (Optional)
                </label>
                <Input
                  placeholder="https://example.com/avatar.jpg"
                  value={form.profilePhoto}
                  onChange={(e) => setForm({ ...form, profilePhoto: e.target.value })}
                />
              </div>
            </div>

            {/* SECTION 2: BODY INFORMATION */}
            <div className="space-y-3 pt-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
              <h4 className="text-xs font-black uppercase tracking-wider text-cyan-500 flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5" />
                Body Information
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Height (cm)</label>
                  <Input
                    type="number"
                    placeholder="170"
                    value={form.height}
                    onChange={(e) => setForm({ ...form, height: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Current Weight (kg)</label>
                  <Input
                    type="number"
                    placeholder="75"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Age (years)</label>
                  <Input
                    type="number"
                    placeholder="25"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-xl text-xs font-bold text-zinc-900 dark:text-white focus:outline-none focus:border-[#34C759]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 3: FITNESS INFORMATION */}
            <div className="space-y-3 pt-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
              <h4 className="text-xs font-black uppercase tracking-wider text-purple-500 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Fitness & Training Information
              </h4>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Fitness Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Beginner', 'Intermediate', 'Advanced'].map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setForm({ ...form, fitnessLevel: opt })}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                        form.fitnessLevel === opt
                          ? 'border-purple-500 bg-purple-500/10 text-purple-500 shadow-sm'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Training Environment</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Home — No Equipment', 'Home — Dumbbells', 'Full Gym', 'Gym Machines'].map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setForm({ ...form, trainingEnvironment: opt })}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                        form.trainingEnvironment === opt
                          ? 'border-cyan-500 bg-cyan-500/10 text-cyan-500 shadow-sm'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Primary Goal</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Fat Loss', 'Muscle Gain', 'Strength', 'General Fitness'].map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setForm({ ...form, primaryGoal: opt })}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                        form.primaryGoal === opt
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500 shadow-sm'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Daily Activity Level</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active'].map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setForm({ ...form, activityLevel: opt })}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                        form.activityLevel === opt
                          ? 'border-amber-500 bg-amber-500/10 text-amber-500 shadow-sm'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* SECTION 4: DIETARY PREFERENCE */}
            <div className="space-y-3 pt-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5" />
                Dietary Preference
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['No Preference', 'Vegetarian', 'Non-Vegetarian', 'Vegan'].map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setForm({ ...form, dietaryPreference: opt })}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer ${
                      form.dietaryPreference === opt
                        ? 'border-amber-500 bg-amber-500/10 text-amber-500 shadow-sm'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onClose}
                disabled={saving}
                className="text-xs font-bold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={saving}
                className="text-xs font-bold shadow-md shadow-[#34C759]/25 cursor-pointer"
              >
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
