import React, { useState, useEffect } from 'react';
import { GlassCard } from '../common/GlassCard';
import { Brain, Trash2, RefreshCw, ChefHat, Utensils, Home, Dumbbell, Clock, DollarSign, Sparkles } from 'lucide-react';
import { fetchUserMemoriesApi, deleteUserMemoryApi, clearUserMemoriesApi } from '../../services/api';

export const HabixMemoryCard = ({ showToast }) => {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMemories = async () => {
    setLoading(true);
    const res = await fetchUserMemoriesApi();
    if (res && res.success) {
      setMemories(res.memories || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMemories();
  }, []);

  const handleDelete = async (id) => {
    const res = await deleteUserMemoryApi(id);
    if (res && res.success) {
      setMemories((prev) => prev.filter((m) => m.id !== id));
      if (showToast) showToast('Memory item forgotten successfully', 'success');
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Are you sure you want to clear all learned memories? Habix will restart learning your preferences.')) return;
    const res = await clearUserMemoriesApi();
    if (res && res.success) {
      setMemories([]);
      if (showToast) showToast('All personal memories cleared', 'info');
    }
  };

  if (loading) return null;

  return (
    <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-5 relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
              My Habix Memory
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                {memories.length} Learned
              </span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Personalized preferences & constraints learned from your daily conversations.
            </p>
          </div>
        </div>

        {memories.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All Memory
          </button>
        )}
      </div>

      {/* Memories Grid */}
      {memories.length === 0 ? (
        <div className="p-4 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
          <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No active learned memories yet</p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            As you chat with Habix AI Coach, useful long-term preferences will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="p-3.5 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {mem.category.replace('_', ' ')}
                </span>
                <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                  {mem.memory_value}
                </p>
                <span className="text-[10px] text-zinc-400">
                  Confidence: {mem.confidence || 'medium'} • {mem.evidence_count || 1} evidence
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(mem.id)}
                title="Forget this item"
                className="p-2 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
};
