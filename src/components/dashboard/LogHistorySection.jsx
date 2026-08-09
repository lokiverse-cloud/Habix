import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import {
  Footprints,
  Droplet,
  Utensils,
  Dumbbell,
  Moon,
  Scale,
  Pencil,
  Trash2,
  AlertTriangle,
  History,
} from 'lucide-react';
import {
  fetchTodayLogsApi,
  deleteWaterApi,
  deleteMealApi,
  deleteWorkoutApi,
  deleteSleepApi,
  deleteStepsApi,
  deleteWeightApi,
} from '../../services/api';

export const LogHistorySection = ({ onEditLog, onLogsUpdated, showToast }) => {
  const [logs, setLogs] = useState({ water: [], meals: [], workouts: [], sleep: [], steps: [], weight: [] });
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, type: null, id: null, label: '' });

  const loadTodayLogs = async () => {
    setLoading(true);
    const res = await fetchTodayLogsApi();
    if (res && res.success && res.logs) {
      setLogs(res.logs);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTodayLogs();
  }, []);

  const handleDeleteClick = (type, id, label) => {
    setDeleteConfirm({ isOpen: true, type, id, label });
  };

  const handleConfirmDelete = async () => {
    const { type, id } = deleteConfirm;
    setDeleteConfirm({ isOpen: false, type: null, id: null, label: '' });

    let res = null;
    if (type === 'water') res = await deleteWaterApi(id);
    else if (type === 'meal') res = await deleteMealApi(id);
    else if (type === 'workout') res = await deleteWorkoutApi(id);
    else if (type === 'sleep') res = await deleteSleepApi(id);
    else if (type === 'steps') res = await deleteStepsApi(id);
    else if (type === 'weight') res = await deleteWeightApi(id);

    if (res && (res.success || res.message)) {
      showToast('Deleted successfully', 'success');
      loadTodayLogs();
      if (onLogsUpdated) onLogsUpdated();
    } else {
      showToast('Unable to delete log. Please try again.', 'error');
    }
  };

  const allLogsList = [
    ...(logs.water || []).map((item) => ({ ...item, logType: 'water', icon: Droplet, color: 'text-cyan-400', label: `${item.amount_ml} ml Water` })),
    ...(logs.meals || []).map((item) => ({ ...item, logType: 'meal', icon: Utensils, color: 'text-amber-400', label: `${item.meal_name} (${item.calories} kcal, ${item.protein_g}g pro)` })),
    ...(logs.workouts || []).map((item) => ({ ...item, logType: 'workout', icon: Dumbbell, color: 'text-indigo-400', label: `${item.workout_name} (${item.duration_mins} mins)` })),
    ...(logs.sleep || []).map((item) => ({ ...item, logType: 'sleep', icon: Moon, color: 'text-purple-400', label: `${item.sleep_hours} hrs Sleep (${item.bed_time} - ${item.wake_time})` })),
    ...(logs.steps || []).map((item) => ({ ...item, logType: 'steps', icon: Footprints, color: 'text-emerald-400', label: `${item.step_count.toLocaleString()} Steps` })),
    ...(logs.weight || []).map((item) => ({ ...item, logType: 'weight', icon: Scale, color: 'text-sky-400', label: `${item.weight_kg} kg Weight` })),
  ];

  return (
    <div className="space-y-4">
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-2xl text-white"
            >
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold">Delete this entry?</h3>
              </div>
              <p className="text-xs text-slate-300">
                Are you sure you want to delete <strong>"{deleteConfirm.label}"</strong>? Daily totals and health scores will be recalculated immediately.
              </p>
              <div className="flex items-center space-x-3 pt-2">
                <Button
                  variant="outline"
                  size="md"
                  className="w-1/2 justify-center"
                  onClick={() => setDeleteConfirm({ isOpen: false, type: null, id: null, label: '' })}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="w-1/2 justify-center bg-rose-600 hover:bg-rose-500 font-bold"
                  onClick={handleConfirmDelete}
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <GlassCard variant="card" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
              Today's Activity & Log History
            </h3>
          </div>
          <span className="text-xs font-bold text-zinc-500">
            {allLogsList.length} Entry{allLogsList.length === 1 ? '' : 'ies'} Logged
          </span>
        </div>

        {loading ? (
          <div className="animate-pulse h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
        ) : allLogsList.length === 0 ? (
          <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
            No activity logged yet. Use the Quick Action buttons above to record today's habits.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {allLogsList.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${item.logType}-${item.id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E]"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <div>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white block">{item.label}</span>
                      <span className="text-[10px] text-zinc-500">ID #{item.id}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onEditLog(item.logType, item)}
                      className="px-2 py-1 flex items-center gap-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-emerald-500/20 text-zinc-700 dark:text-zinc-200 hover:text-emerald-400 text-xs font-semibold transition-colors"
                      title="Edit Log Entry"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteClick(item.logType, item.id, item.label)}
                      className="px-2 py-1 flex items-center gap-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-rose-500/20 text-zinc-700 dark:text-zinc-200 hover:text-rose-400 text-xs font-semibold transition-colors"
                      title="Delete Log Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
};
