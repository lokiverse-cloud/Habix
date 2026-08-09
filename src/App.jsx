import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthLayout } from './layouts/AuthLayout';
import { SplashScreen } from './pages/SplashScreen';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { GoalSelectionPage } from './pages/GoalSelectionPage';
import { FoodBudgetSelectionPage } from './pages/FoodBudgetSelectionPage';
import { HealthAssessment } from './components/assessment/HealthAssessment';
import { HealthProfile } from './components/assessment/HealthProfile';
import { Dashboard } from './components/dashboard/Dashboard';
import { ProgressView } from './components/progress/ProgressView';

const ScreenRenderer = () => {
  const { activeScreen, setActiveScreen, completeAssessment, isAuthenticated } = useAuth();
  const [assessmentData, setAssessmentData] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState('weight_loss');
  const [selectedBudget, setSelectedBudget] = useState('moderate');

  // Protected Route Check: Unauthenticated users attempting to access protected screens go to login
  const protectedScreens = ['goal-selection', 'budget-selection', 'assessment', 'health-profile', 'dashboard', 'coach', 'progress', 'profile'];
  if (!isAuthenticated && protectedScreens.includes(activeScreen)) {
    return (
      <AuthLayout currentScreen="login" onNavigate={setActiveScreen}>
        <LoginPage onNavigate={setActiveScreen} />
      </AuthLayout>
    );
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'splash':
        return (
          <SplashScreen
            onGetStarted={() => setActiveScreen('register')}
            onLogin={() => setActiveScreen('login')}
          />
        );
      case 'login':
        return (
          <LoginPage
            onNavigate={(screen) => setActiveScreen(screen)}
          />
        );
      case 'register':
        return (
          <RegisterPage
            onNavigate={(screen) => setActiveScreen(screen)}
          />
        );
      case 'goal-selection':
        return (
          <GoalSelectionPage
            onContinue={(goal) => {
              setSelectedGoal(goal);
              setActiveScreen('budget-selection');
            }}
          />
        );
      case 'budget-selection':
        return (
          <FoodBudgetSelectionPage
            onContinue={(budget) => {
              setSelectedBudget(budget);
              setActiveScreen('assessment');
            }}
            onBack={() => setActiveScreen('goal-selection')}
          />
        );
      case 'ai-intro':
        return (
          <AIIntroPage
            onStartAssessment={() => setActiveScreen('goal-selection')}
          />
        );
      case 'assessment':
        return (
          <HealthAssessment
            initialGoal={selectedGoal}
            initialBudget={selectedBudget}
            onComplete={(data) => {
              setAssessmentData(data);
              completeAssessment(data);
              setActiveScreen('health-profile');
            }}
            onCancel={() => setActiveScreen('budget-selection')}
          />
        );
      case 'health-profile':
        return (
          <HealthProfile
            assessmentData={assessmentData}
            onRetake={() => setActiveScreen('assessment')}
            onDashboard={() => setActiveScreen('dashboard')}
          />
        );
      case 'dashboard':
        return (
          <Dashboard
            onNavigateAssessment={() => setActiveScreen('assessment')}
            onNavigateProgress={() => setActiveScreen('progress')}
          />
        );
      case 'progress':
        return (
          <ProgressView />
        );
      default:
        return (
          <SplashScreen
            onGetStarted={() => setActiveScreen('register')}
            onLogin={() => setActiveScreen('login')}
          />
        );
    }
  };

  return (
    <AuthLayout currentScreen={activeScreen} onNavigate={setActiveScreen}>
      {renderScreen()}
    </AuthLayout>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ScreenRenderer />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
