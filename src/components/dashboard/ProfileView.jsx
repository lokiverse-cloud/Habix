import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  User,
  Mail,
  Ruler,
  Scale,
  Calendar,
  Activity,
  MapPin,
  Target,
  Utensils,
  Edit3,
  Sparkles,
} from 'lucide-react';
import { fetchUserProfileApi } from '../../services/api';
import { EditProfileModal } from './EditProfileModal';
import { LearningDashboardCard } from './LearningDashboardCard';
import { useAuth } from '../../contexts/AuthContext';

export const ProfileView = ({ showToast, setIsGoalModalOpen, onNavigateAssessment }) => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const getDisplayFitnessLevel = (level) => {
    if (!level || typeof level !== 'string' || !isNaN(Number(level))) {
      return 'Beginner';
    }
    const l = level.toLowerCase();
    if (l.includes('adv')) return 'Advanced';
    if (l.includes('inter') || l.includes('mod')) return 'Intermediate';
    return 'Beginner';
  };

  const loadProfile = async () => {
    setLoading(true);
    const res = await fetchUserProfileApi();
    if (res && res.success) {
      setProfile(res.profile);
      if (updateUser && res.profile) {
        updateUser(res.profile);
      }
    } else {
      // Fallback
      setProfile({
        fullName: user?.fullName || user?.full_name || 'User',
        email: user?.email || 'user@example.com',
        profilePhoto: '',
        height: 170,
        weight: 75,
        age: 25,
        gender: 'Male',
        fitnessLevel: 'Beginner',
        trainingEnvironment: 'Full Gym',
        primaryGoal: 'Fat Loss',
        activityLevel: 'Moderately Active',
        dietaryPreference: 'Non-Vegetarian',
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSavedProfile = (updated) => {
    setProfile(updated);
    if (updateUser && updated) {
      updateUser(updated);
    }
  };

  if (loading) {
    return (
      <div className="w-full space-y-4 p-4">
        <div className="animate-pulse h-12 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
        <div className="animate-pulse h-64 bg-zinc-200 dark:bg-zinc-800 rounded-3xl" />
      </div>
    );
  }

  const avatarUrl =
    profile?.profilePhoto ||
    `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(profile?.fullName || user?.fullName || 'User')}`;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <EditProfileModal
        isOpen={isEditModalOpen}
        currentProfile={profile}
        onClose={() => setIsEditModalOpen(false)}
        onSaved={handleSavedProfile}
        showToast={showToast}
      />

      {/* Main Profile Header Card */}
      <GlassCard variant="card" className="p-6 sm:p-8 border border-[#E5E5EA] dark:border-[#2C2C2E] relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            {/* Profile Avatar */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-2 border-[#34C759] shadow-lg bg-[#F5F5F7] dark:bg-[#161617] flex items-center justify-center">
              {profile?.profilePhoto ? (
                <img
                  src={profile.profilePhoto}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = avatarUrl;
                  }}
                />
              ) : (
                <img src={avatarUrl} alt={profile?.fullName} className="w-full h-full object-cover p-2" />
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Badge variant="primary" icon={Sparkles} className="px-2.5 py-0.5 text-[11px] font-bold">
                  Verified Habix Profile
                </Badge>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                  {profile?.primaryGoal || 'Fat Loss'}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                {profile?.fullName || user?.fullName || 'User'}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 flex items-center justify-center sm:justify-start gap-1.5 font-medium">
                <Mail className="w-3.5 h-3.5" />
                {profile?.email || user?.email}
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsEditModalOpen(true)}
            icon={Edit3}
            className="text-xs font-bold shadow-lg shadow-[#34C759]/25 cursor-pointer self-center sm:self-auto"
          >
            Edit Profile
          </Button>
        </div>
      </GlassCard>

      {/* 14-Day Personal Learning & Preference Dashboard */}
      <LearningDashboardCard showToast={showToast} />

      {/* Body & Health Metrics Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md p-4 rounded-[20px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1 shadow-sm">
          <div className="flex items-center gap-1.5 text-cyan-500">
            <Ruler className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Height</span>
          </div>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{profile?.height || 170} cm</p>
        </div>

        <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md p-4 rounded-[20px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1 shadow-sm">
          <div className="flex items-center gap-1.5 text-emerald-500">
            <Scale className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Current Weight</span>
          </div>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{profile?.weight || 75} kg</p>
        </div>

        <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md p-4 rounded-[20px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1 shadow-sm">
          <div className="flex items-center gap-1.5 text-purple-500">
            <Calendar className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Age</span>
          </div>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{profile?.age || 25} yrs ({profile?.gender || 'Male'})</p>
        </div>

        <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md p-4 rounded-[20px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1 shadow-sm">
          <div className="flex items-center gap-1.5 text-amber-500">
            <Activity className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Fitness Level</span>
          </div>
          <p className="text-lg font-black text-zinc-900 dark:text-white">{getDisplayFitnessLevel(profile?.fitnessLevel)}</p>
        </div>
      </div>

      {/* Detailed Information Card */}
      <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-5">
        <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
          Personal Profile Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E]">
            <span className="text-zinc-500 dark:text-zinc-400 font-bold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-500" />
              Training Environment
            </span>
            <span className="font-black text-zinc-900 dark:text-white">{profile?.trainingEnvironment || 'Full Gym'}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E]">
            <span className="text-zinc-500 dark:text-zinc-400 font-bold flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-500" />
              Primary Goal
            </span>
            <span className="font-black text-emerald-600 dark:text-emerald-400">{profile?.primaryGoal || 'Fat Loss'}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E]">
            <span className="text-zinc-500 dark:text-zinc-400 font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" />
              Daily Activity Level
            </span>
            <span className="font-black text-zinc-900 dark:text-white">{profile?.activityLevel || 'Moderately Active'}</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E]">
            <span className="text-zinc-500 dark:text-zinc-400 font-bold flex items-center gap-2">
              <Utensils className="w-4 h-4 text-amber-500" />
              Dietary Preference
            </span>
            <span className="font-black text-zinc-900 dark:text-white">{profile?.dietaryPreference || 'Non-Vegetarian'}</span>
          </div>
        </div>
      </GlassCard>

      {/* Account Actions & Settings */}
      <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4">
        <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
          App Preferences & Tools
        </h3>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {setIsGoalModalOpen && (
              <Button variant="outline" size="sm" onClick={() => setIsGoalModalOpen(true)} icon={Target} className="text-xs font-bold cursor-pointer">
                Edit Calorie & Water Goals
              </Button>
            )}
            {onNavigateAssessment && (
              <Button variant="outline" size="sm" onClick={onNavigateAssessment} icon={Calendar} className="text-xs font-bold cursor-pointer">
                Full Health Assessment
              </Button>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
