import React, { useState, useEffect } from 'react';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Dumbbell, Pencil, Target, MapPin, Calendar, Activity, ShieldAlert, Clock, CheckCircle2 } from 'lucide-react';
import { fetchWorkoutAssessmentApi } from '../../services/api';
import { WorkoutAssessmentModal } from './WorkoutAssessmentModal';
import { LifeStageModal, LIFE_STAGE_OPTIONS } from './LifeStageModal';

export const WorkoutPreferenceCard = ({ showToast }) => {
  const [data, setData] = useState(null);
  const [userType, setUserType] = useState('working_professional');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLifeStageModalOpen, setIsLifeStageModalOpen] = useState(false);

  const loadPreferences = async () => {
    setLoading(true);
    const res = await fetchWorkoutAssessmentApi();
    if (res && res.success && res.workoutPreferences) {
      setData(res.workoutPreferences);
      if (res.userType) setUserType(res.userType);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPreferences();
  }, []);

  const handleSaved = (newPreferences) => {
    setData(newPreferences);
  };

  const handleLifeStageSaved = (newType) => {
    setUserType(newType);
    loadPreferences();
  };

  const currentLifeStageOpt = LIFE_STAGE_OPTIONS.find((o) => o.key === userType) || LIFE_STAGE_OPTIONS[2];

  return (
    <div className="w-full">
      <WorkoutAssessmentModal
        isOpen={isModalOpen}
        initialData={data}
        onClose={() => setIsModalOpen(false)}
        onSaved={handleSaved}
        showToast={showToast}
      />

      <LifeStageModal
        isOpen={isLifeStageModalOpen}
        currentType={userType}
        onClose={() => setIsLifeStageModalOpen(false)}
        onSaved={handleLifeStageSaved}
        showToast={showToast}
      />

      <GlassCard variant="card" className="p-6 space-y-5 border border-[#E5E5EA] dark:border-[#2C2C2E]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-full bg-[#34C759]/10 text-[#34C759]">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
                  Workout Preferences & Assessment
                </h3>
                <button
                  type="button"
                  onClick={() => setIsLifeStageModalOpen(true)}
                  className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#34C759]/10 text-[#34C759] border border-[#34C759]/20 hover:bg-[#34C759]/20 transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>{currentLifeStageOpt.emoji}</span>
                  <span>{currentLifeStageOpt.title}</span>
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Personalized training parameters & equipment setup
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsLifeStageModalOpen(true)}
              className="text-xs font-bold"
            >
              {currentLifeStageOpt.emoji} Edit Life Stage
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              icon={Pencil}
              className="text-xs font-bold"
            >
              Edit Routine
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="animate-pulse h-24 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Target className="w-3 h-3 text-emerald-500" /> GOAL
              </span>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
                {data?.fitnessGoal || 'Weight Loss'}
              </p>
            </div>

            <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-cyan-500" /> LOCATION
              </span>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
                {data?.workoutLocation || 'Gym'}
              </p>
            </div>

            <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-purple-500" /> DAYS
              </span>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
                {data?.workoutDaysPerWeek || '5 Days'}
              </p>
            </div>

            <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Activity className="w-3 h-3 text-amber-500" /> LEVEL
              </span>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
                {data?.fitnessLevel || 'Beginner'}
              </p>
            </div>

            <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Dumbbell className="w-3 h-3 text-indigo-500" /> EQUIPMENT
              </span>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
                {data?.availableEquipment || 'Dumbbells + Resistance Bands'}
              </p>
            </div>

            <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
              <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-sky-500" /> DURATION
              </span>
              <p className="text-xs font-extrabold text-zinc-900 dark:text-white truncate">
                {data?.workoutDuration || '45–60 minutes'}
              </p>
            </div>
          </div>
        )}

        {data?.exercisesToAvoid && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-xs text-rose-400">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>
              <strong>Exercises to Avoid:</strong> {data.exercisesToAvoid}
            </span>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
