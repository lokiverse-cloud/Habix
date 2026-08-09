import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../common/Button';
import {
  fetchAiMealPlanApi,
  fetchAiWorkoutPlanApi,
  fetchAiRecommendationsApi,
  sendChatMessageApi,
  fetchChatHistoryApi,
  clearChatHistoryApi,
} from '../../services/api';
import { HabixMemoryCard } from './HabixMemoryCard';
import {
  Bot,
  Sparkles,
  Utensils,
  Dumbbell,
  RefreshCw,
  Send,
  CheckCircle2,
  Zap,
  Droplet,
  Moon,
  Footprints,
  Trash2,
  Brain,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const AICoachView = ({ currentHealthData }) => {
  const { user } = useAuth();
  const userName = user?.fullName ? user.fullName.split(' ')[0] : 'Alex';
  const [showMemorySection, setShowMemorySection] = useState(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'ai',
      message: `Hello ${userName}! I am your Habix AI Health Coach. I have analyzed your metabolic data for today (Water: ${currentHealthData?.habits?.water?.pct || 80}%, Protein: ${currentHealthData?.habits?.protein?.current || 125}g, Workout: ${currentHealthData?.habits?.workout?.current || 45} mins). What would you like assistance with?`,
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Meal Plan State
  const [mealPlan, setMealPlan] = useState(null);
  const [isMealLoading, setIsMealLoading] = useState(false);

  // Workout Plan State
  const [workoutPlan, setWorkoutPlan] = useState(null);
  const [isWorkoutLoading, setIsWorkoutLoading] = useState(false);

  // Recommendations State
  const [recommendations, setRecommendations] = useState([]);

  // Load initial AI plans & chat history
  useEffect(() => {
    loadMealPlan();
    loadWorkoutPlan();
    loadRecommendations();
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    const res = await fetchChatHistoryApi();
    if (res && res.success && res.history && res.history.length > 0) {
      setChatMessages(res.history);
    }
  };

  const handleClearChat = async () => {
    if (!window.confirm('Clear all conversation history?')) return;
    const res = await clearChatHistoryApi();
    if (res && res.success) {
      setChatMessages([
        {
          sender: 'ai',
          message: `Conversation history cleared. I'm ready for your fresh questions! 😊`,
        },
      ]);
    }
  };

  const loadMealPlan = async (isRefresh = false) => {
    setIsMealLoading(true);
    const data = await fetchAiMealPlanApi(isRefresh);
    if (data) setMealPlan(data);
    setIsMealLoading(false);
  };

  const loadWorkoutPlan = async (isRefresh = false) => {
    setIsWorkoutLoading(true);
    const data = await fetchAiWorkoutPlanApi(isRefresh);
    if (data) setWorkoutPlan(data);
    setIsWorkoutLoading(false);
  };

  const loadRecommendations = async () => {
    const data = await fetchAiRecommendationsApi();
    if (data) setRecommendations(data);
  };

  const handleSendMessage = async (textToSend) => {
    const message = textToSend || inputMsg;
    if (!message || !message.trim()) return;

    setChatMessages((prev) => [...prev, { sender: 'user', message }]);
    setInputMsg('');
    setIsChatLoading(true);

    const res = await sendChatMessageApi(message);

    if (res && res.reply) {
      setChatMessages((prev) => [...prev, { sender: 'ai', message: res.reply }]);
    } else if (res && res.error) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          message: `Coach error: ${res.error}`,
        },
      ]);
    } else {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          message: `Coach error: No response was received from the server.`,
        },
      ]);
    }
    setIsChatLoading(false);
  };

  const quickQuestions = [
    'Can I eat 2 eggs?',
    'Can I eat biryani today?',
    "I don't feel like working out.",
    'I completed my workout!',
    'I only walked 3,000 steps today.',
    'I hate oats',
    'What should I eat today?',
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-[#1D1D1F] via-[#2C2C2E] to-[#1C3B25] text-white p-6 sm:p-8 rounded-[16px] shadow-xl relative overflow-hidden border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#34C759]/20 backdrop-blur-md border border-[#34C759]/30 text-[#34C759] text-xs font-bold uppercase tracking-wider">
            <Bot className="w-3.5 h-3.5" />
            <span>AI Health & Lifestyle Assistant</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Personalized Metabolic Intelligence
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Habix AI dynamically generates meal plans, strength workouts, and real-time habit recommendations calibrated to your daily baseline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="md" onClick={() => setShowMemorySection(!showMemorySection)} icon={Brain} className="font-bold border-white/20 text-white">
            {showMemorySection ? 'Hide Memory' : 'My Habix Memory'}
          </Button>
          <Button variant="primary" size="md" onClick={() => { loadMealPlan(true); loadWorkoutPlan(true); }} isLoading={isMealLoading || isWorkoutLoading} icon={RefreshCw} className="font-bold">
            Refresh AI Plans
          </Button>
        </div>
      </div>

      {/* Optional Habix Memory Section */}
      {showMemorySection && (
        <div className="pt-2">
          <HabixMemoryCard />
        </div>
      )}

      {/* 4. Smart Habit Recommendations Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#34C759]" />
            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Smart Habit Recommendations
            </h3>
          </div>
          <span className="text-xs font-bold text-[#34C759]">Live Calibration</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(recommendations.length > 0
            ? recommendations
            : [
                { id: 1, text: '💧 Drink 500ml water now to hit your 3.0L daily goal.', category: 'Hydration' },
                { id: 2, text: '🚶 Walk 2,000 more steps before evening for 10k target.', category: 'Activity' },
                { id: 3, text: '🥩 Consume 30g protein in your next meal.', category: 'Nutrition' },
                { id: 4, text: '🌙 Sleep before 11:00 PM tonight for 88% REM recovery.', category: 'Recovery' },
                { id: 5, text: '🧘 Stretch for 10 minutes post-workout.', category: 'Mobility' },
              ]
          ).map((item) => (
            <div
              key={item.id}
              className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] space-y-2 shadow-sm flex flex-col justify-between"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#34C759]/10 text-[#34C759] self-start">
                {item.category}
              </span>
              <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Daily Personalized Meal Plan */}
      <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 rounded-[16px] space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-amber-500/10 text-amber-500">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Daily Personalized Meal Plan
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Target: {mealPlan?.total_calories || 2150} kcal | {mealPlan?.total_protein || 155}g Protein
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={() => loadMealPlan(true)} isLoading={isMealLoading} icon={RefreshCw}>
            Refresh Meal Plan
          </Button>
        </div>

        {mealPlan && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: '🍳 Breakfast', item: mealPlan.breakfast },
              { title: '🥗 Lunch', item: mealPlan.lunch },
              { title: '🫐 Afternoon Snack', item: mealPlan.snack },
              { title: '🐟 Dinner', item: mealPlan.dinner },
            ].map((meal, idx) => (
              <div
                key={idx}
                className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-zinc-900 dark:text-white">{meal.title}</span>
                  <span className="text-[11px] font-bold text-[#34C759]">
                    {meal.item.calories} kcal • {meal.item.protein}g Protein
                  </span>
                </div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{meal.item.name}</p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">{meal.item.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. AI Workout Generator */}
      <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 rounded-[16px] space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500">
              <Dumbbell className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
                AI Workout Generator
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {workoutPlan?.workout_name || 'Hypertrophy & Core Metabolic Circuit'} • Est. Burn: {workoutPlan?.estimated_burn || 380} kcal
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={() => loadWorkoutPlan(true)} isLoading={isWorkoutLoading} icon={RefreshCw}>
            Generate New Workout
          </Button>
        </div>

        {workoutPlan && (
          <div className="space-y-3">
            {workoutPlan.exercises.map((ex, idx) => (
              <div
                key={idx}
                className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{ex.name}</h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Target Muscle: {ex.target}</p>
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold">
                  <div className="bg-white dark:bg-zinc-800 px-3 py-1.5 rounded-full border border-[#E5E5EA] dark:border-zinc-700 text-zinc-900 dark:text-white">
                    {ex.sets} Sets × {ex.reps}
                  </div>
                  <div className="text-[#34C759] font-bold">Rest: {ex.rest}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 9. AI Chat Assistant Workspace */}
      <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 rounded-[16px] space-y-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-full bg-[#34C759]/15 text-[#34C759]">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Interactive AI Health Chatbot
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Ask questions using live database health context</p>
          </div>
        </div>

        {/* Suggested Quick Question Chips */}
        <div className="flex flex-wrap gap-2">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-700 dark:text-zinc-300 hover:border-[#34C759]/50 hover:text-[#34C759] transition-all cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat History Box */}
        <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] max-h-80 overflow-y-auto space-y-3">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xl p-3.5 rounded-[16px] text-xs leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-[#34C759] text-white rounded-br-none shadow-sm font-medium'
                    : 'bg-white dark:bg-[#18181B] text-zinc-900 dark:text-white border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-bl-none shadow-sm font-normal'
                }`}
              >
                {msg.message}
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="text-xs text-zinc-400 italic">Habix AI is generating response...</div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            placeholder="Type your health or nutrition question..."
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            className="flex-1 bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-white text-xs rounded-[16px] px-4 py-3.5 focus:outline-none focus:border-[#34C759]"
          />
          <Button type="submit" variant="primary" size="md" isLoading={isChatLoading} icon={Send} className="font-bold shadow-md shadow-[#34C759]/25">
            Send
          </Button>
        </form>
      </div>
    </div>
  );
};
