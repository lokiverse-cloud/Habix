import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { fetchProgressApi, fetchAiReportApi } from '../../services/api';
import {
  TrendingUp,
  Download,
  Printer,
  Calendar,
  Zap,
  Activity,
  Droplet,
  Utensils,
  Dumbbell,
  Moon,
  Footprints,
  Scale,
  Flame,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

import { LogHistorySection } from './LogHistorySection';

export const AnalyticsView = ({ onEditLog, onLogsUpdated, showToast }) => {
  const [range, setRange] = useState('weekly');
  const [progressData, setProgressData] = useState(null);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const prog = await fetchProgressApi(range);
    if (prog) setProgressData(prog);

    const rep = await fetchAiReportApi();
    if (rep) setReports(rep);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [range]);

  const handleLogsUpdatedLocal = () => {
    loadData();
    if (onLogsUpdated) onLogsUpdated();
  };

  // CSV Export Handler
  const handleExportCSV = () => {
    if (!progressData) return;
    const headers = 'Metric,Value,Unit\n';
    const rows = [
      `Current Weight,${progressData.weight?.current || ''},kg`,
      `Net Weight Change,${progressData.weight?.totalChange || ''},kg`,
      `Today Steps,${progressData.steps?.todaySteps || 0},steps`,
      `7-Day Avg Steps,${progressData.steps?.avg7Days || 0},steps`,
      `Today Calories,${progressData.nutrition?.consumedCalories || 0},kcal`,
      `Calorie Target,${progressData.nutrition?.calorieTarget || 0},kcal`,
      `Today Protein,${progressData.nutrition?.consumedProtein || 0},g`,
      `Protein Target,${progressData.nutrition?.proteinTarget || 0},g`,
      `Workouts Completed,${progressData.workout?.completed || 0},workouts`,
      `Water Consumed,${progressData.water?.consumedMl || 0},ml`,
      `Last Night Sleep,${progressData.sleep?.lastNight || 0},hrs`,
    ].join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Habix_Health_Progress_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Printable Report Handler
  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    const p = progressData || {};
    printWindow.document.write(`
      <html>
        <head>
          <title>Habix Health Progress Executive Report</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 40px; color: #1D1D1F; }
            h1 { color: #34C759; }
            .card { border: 1px solid #E5E5EA; padding: 16px; border-radius: 12px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border: 1px solid #E5E5EA; padding: 10px; text-align: left; }
            th { background: #F5F5F7; }
          </style>
        </head>
        <body>
          <h1>Habix Health & Vitality Executive Report</h1>
          <p>Generated on ${new Date().toLocaleDateString()} | User Real Data</p>
          <div class="card">
            <h2>7-Day Performance Summary</h2>
            <p>Weight Change: ${p.weeklySummary?.weightChange || 0} kg | Workout Completion: ${p.weeklySummary?.workoutCompletionPct || 0}%</p>
          </div>
          <table>
            <thead>
              <tr><th>Metric</th><th>Target</th><th>Today / 7-Day Average</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr><td>Body Weight</td><td>${p.weight?.target || 0} kg</td><td>${p.weight?.current || 0} kg</td><td>${p.weight?.totalChange <= 0 ? 'Decreased' : 'Maintained'}</td></tr>
              <tr><td>Daily Steps</td><td>${p.steps?.goal || 10000} steps</td><td>${p.steps?.todaySteps || 0} steps</td><td>${p.steps?.completionPct || 0}% Completed</td></tr>
              <tr><td>Calories Consumed</td><td>${p.nutrition?.calorieTarget || 1800} kcal</td><td>${p.nutrition?.consumedCalories || 0} kcal</td><td>${p.nutrition?.calorieStatus || 'On Track'}</td></tr>
              <tr><td>Protein Consumed</td><td>${p.nutrition?.proteinTarget || 120} g</td><td>${p.nutrition?.consumedProtein || 0} g</td><td>${p.nutrition?.consumedProtein >= (p.nutrition?.proteinTarget || 120) ? 'Target Met' : 'In Progress'}</td></tr>
              <tr><td>Workouts Completed</td><td>${p.workout?.planned || 5} planned</td><td>${p.workout?.completed || 0} completed</td><td>${p.workout?.completionPct || 0}% Completed</td></tr>
              <tr><td>Water Intake</td><td>${p.water?.goalMl || 3000} ml</td><td>${p.water?.consumedMl || 0} ml</td><td>${p.water?.completionPct || 0}% Completed</td></tr>
              <tr><td>Sleep Duration</td><td>${p.sleep?.goal || 8} hrs</td><td>${p.sleep?.lastNight || 0} hrs</td><td>${p.sleep?.lastNight >= (p.sleep?.goal || 8) ? 'Optimal' : 'Needs Recovery'}</td></tr>
            </tbody>
          </table>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const w = progressData?.weight || {};
  const s = progressData?.steps || {};
  const wk = progressData?.workout || {};
  const n = progressData?.nutrition || {};
  const wt = progressData?.water || {};
  const sl = progressData?.sleep || {};
  const sum = progressData?.weeklySummary || {};

  return (
    <div className="space-y-8 pb-12">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Progress & Smart Analytics
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Real health improvements calculated from your authenticated database logs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleExportCSV} icon={Download}>
            CSV Export
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handlePrintReport}
            icon={Printer}
            className="font-bold shadow-md shadow-[#34C759]/25"
          >
            Print PDF Report
          </Button>
        </div>
      </div>

      {/* 1. 7-Day Executive Weekly Summary Card */}
      <GlassCard variant="card" className="p-6 sm:p-8 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#34C759] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>7-Day Real Performance Summary</span>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#34C759]/10 text-[#34C759] border border-[#34C759]/20">
            Workout Completion: {sum.workoutCompletionPct || 0}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block">WEIGHT CHANGE</span>
            <span className="text-sm font-extrabold text-emerald-500">{sum.weightChange || 0} kg</span>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block">AVG STEPS</span>
            <span className="text-sm font-extrabold text-zinc-900 dark:text-white">{(sum.avgSteps || 0).toLocaleString()}</span>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block">AVG CALORIES</span>
            <span className="text-sm font-extrabold text-rose-500">{sum.avgCalories || 0} kcal</span>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block">AVG PROTEIN</span>
            <span className="text-sm font-extrabold text-sky-500">{sum.avgProtein || 0} g</span>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block">AVG WATER</span>
            <span className="text-sm font-extrabold text-cyan-500">{((sum.avgWater || 0) / 1000).toFixed(1)} L</span>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] text-center space-y-1">
            <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase block">AVG SLEEP</span>
            <span className="text-sm font-extrabold text-indigo-500">{sum.avgSleep || 0} hrs</span>
          </div>
        </div>
      </GlassCard>

      {/* 2. Weight Progress Card & Real Trend Chart */}
      <GlassCard variant="card" className="p-6 space-y-6 border border-[#E5E5EA] dark:border-[#2C2C2E]">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-full bg-emerald-500/10 text-emerald-500">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Weight Progress & History Trend
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Tracked against starting & target weight goals
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400">CURRENT WEIGHT</span>
            <p className="text-base font-extrabold text-zinc-900 dark:text-white">{w.current || 70} kg</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400">PREVIOUS WEIGHT</span>
            <p className="text-base font-extrabold text-zinc-900 dark:text-white">{w.previous || w.current || 70} kg</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400">NET CHANGE</span>
            <p className="text-base font-extrabold text-emerald-500">{w.totalChange || 0} kg</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400">STARTING WEIGHT</span>
            <p className="text-base font-extrabold text-zinc-900 dark:text-white">{w.starting || 70} kg</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400">GOAL WEIGHT</span>
            <p className="text-base font-extrabold text-zinc-900 dark:text-white">{w.target || 68} kg</p>
          </div>
        </div>

        {/* Real Weight Chart / Empty State */}
        {w.logs && w.logs.length >= 2 ? (
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block">Logged Weight History Trend</span>
            <div className="h-32 flex items-end justify-between gap-3 pt-4 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
              {w.logs.map((item, idx) => {
                const minW = Math.min(...w.logs.map((l) => l.weight_kg)) - 2;
                const maxW = Math.max(...w.logs.map((l) => l.weight_kg)) + 2;
                const pct = Math.min(100, Math.max(15, ((item.weight_kg - minW) / (maxW - minW)) * 100));

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-bold text-emerald-500">{item.weight_kg}kg</span>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-full rounded-t-md flex items-end p-0.5 overflow-hidden">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${pct}%` }}
                        transition={{ duration: 0.4 }}
                        className="w-full bg-emerald-500 rounded-t-sm"
                      />
                    </div>
                    <span className="text-[10px] text-zinc-400 font-semibold">{item.log_date?.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-4 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-dashed border-[#E5E5EA] dark:border-[#2C2C2E] text-center text-xs text-zinc-500 dark:text-zinc-400">
            Keep logging your weight to see your progress trend chart.
          </div>
        )}
      </GlassCard>

      {/* 3. Activity (Steps) & Workout Progress Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Steps Progress */}
        <GlassCard variant="card" className="p-6 space-y-4 border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-full bg-pink-500/10 text-pink-500">
                <Footprints className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-zinc-900 dark:text-white">Activity Progress</h4>
            </div>
            <span className="text-xs font-bold text-pink-500">{s.completionPct || 0}% Completed</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase block">TODAY'S STEPS</span>
              <p className="text-xl font-extrabold text-zinc-900 dark:text-white">
                {(s.todaySteps || 0).toLocaleString()} <span className="text-xs font-normal text-zinc-400">/ {(s.goal || 10000).toLocaleString()}</span>
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-zinc-400 uppercase block">7-DAY AVG STEPS</span>
              <p className="text-sm font-extrabold text-pink-500">{(s.avg7Days || 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${s.completionPct || 0}%` }}
              transition={{ duration: 0.5 }}
              className="bg-pink-500 h-full rounded-full"
            />
          </div>
        </GlassCard>

        {/* Phase 2 Workout Progress */}
        <GlassCard variant="card" className="p-6 space-y-4 border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-full bg-purple-500/10 text-purple-500">
                <Dumbbell className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-zinc-900 dark:text-white">Workout Progress</h4>
            </div>
            <span className="text-xs font-bold text-purple-500">{wk.completionPct || 0}% Completion</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase block">WEEKLY WORKOUTS</span>
              <p className="text-xl font-extrabold text-zinc-900 dark:text-white">
                {wk.completed || 0} / {wk.planned || 5} <span className="text-xs font-normal text-zinc-400">completed</span>
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-zinc-400 uppercase block">PHASE 2 ROUTINE</span>
              <p className="text-xs font-bold text-purple-500">{wk.planned || 5} Days Split</p>
            </div>
          </div>

          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${wk.completionPct || 0}%` }}
              transition={{ duration: 0.5 }}
              className="bg-purple-500 h-full rounded-full"
            />
          </div>
        </GlassCard>
      </div>

      {/* 4. Phase 3 Nutrition Progress Grid */}
      <GlassCard variant="card" className="p-6 space-y-4 border border-[#E5E5EA] dark:border-[#2C2C2E]">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full bg-rose-500/10 text-rose-500">
              <Utensils className="w-5 h-5" />
            </div>
            <h4 className="text-base font-extrabold text-zinc-900 dark:text-white">Nutrition Progress (Phase 3)</h4>
          </div>
          <span className="text-xs font-bold text-rose-500">{n.calorieStatus || 'On Track'}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase block">CALORIES CONSUMED</span>
            <p className="text-base font-extrabold text-rose-500">
              {n.consumedCalories || 0} / {n.calorieTarget || 1800} kcal
            </p>
            <p className="text-[10px] text-zinc-400">Remaining: {n.remainingCalories || 0} kcal</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase block">PROTEIN CONSUMED</span>
            <p className="text-base font-extrabold text-sky-500">
              {n.consumedProtein || 0} / {n.proteinTarget || 120} g
            </p>
            <p className="text-[10px] text-zinc-400">Remaining: {n.remainingProtein || 0} g</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase block">CARBOHYDRATES</span>
            <p className="text-base font-extrabold text-zinc-900 dark:text-white">{n.consumedCarbs || 0} g</p>
            <p className="text-[10px] text-zinc-400">Daily Intake</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-bold text-zinc-400 uppercase block">HEALTHY FATS</span>
            <p className="text-base font-extrabold text-zinc-900 dark:text-white">{n.consumedFat || 0} g</p>
            <p className="text-[10px] text-zinc-400">Daily Intake</p>
          </div>
        </div>
      </GlassCard>

      {/* 5. Hydration & Sleep Progress Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Water */}
        <GlassCard variant="card" className="p-6 space-y-4 border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-full bg-cyan-500/10 text-cyan-500">
                <Droplet className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-zinc-900 dark:text-white">Water Progress</h4>
            </div>
            <span className="text-xs font-bold text-cyan-500">{wt.completionPct || 0}% Goal</span>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-xl font-extrabold text-zinc-900 dark:text-white">
              {((wt.consumedMl || 0) / 1000).toFixed(1)} L <span className="text-xs font-normal text-zinc-400">/ {((wt.goalMl || 3000) / 1000).toFixed(1)} L</span>
            </p>
            <span className="text-xs font-bold text-cyan-500">7-Day Avg: {((wt.avg7DaysMl || 0) / 1000).toFixed(1)} L</span>
          </div>

          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${wt.completionPct || 0}%` }}
              transition={{ duration: 0.5 }}
              className="bg-cyan-500 h-full rounded-full"
            />
          </div>
        </GlassCard>

        {/* Sleep */}
        <GlassCard variant="card" className="p-6 space-y-4 border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-full bg-indigo-500/10 text-indigo-500">
                <Moon className="w-5 h-5" />
              </div>
              <h4 className="text-base font-extrabold text-zinc-900 dark:text-white">Sleep Progress</h4>
            </div>
            <span className="text-xs font-bold text-indigo-500">Goal: {sl.goal || 8.0} hrs</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase block">LAST NIGHT</span>
              <p className="text-xl font-extrabold text-zinc-900 dark:text-white">{sl.lastNight || 0} hrs</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-zinc-400 uppercase block">7-DAY AVG</span>
              <p className="text-sm font-extrabold text-indigo-500">{sl.avg7Days || 0} hrs</p>
            </div>
          </div>

          <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.round(((sl.lastNight || 0) / (sl.goal || 8)) * 100))}%` }}
              transition={{ duration: 0.5 }}
              className="bg-indigo-500 h-full rounded-full"
            />
          </div>
        </GlassCard>
      </div>

      {/* 6. Today's Activity & Log History Section with Live Update */}
      <LogHistorySection
        onEditLog={onEditLog}
        onLogsUpdated={handleLogsUpdatedLocal}
        showToast={showToast}
      />
    </div>
  );
};
