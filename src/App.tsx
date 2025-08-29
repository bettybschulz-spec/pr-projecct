import React, { useState, useEffect } from 'react';
import { User, UserRole } from './types/User';
import { Animal } from './types/Animal';
import LoginForm from './components/Auth/LoginForm';
import Dashboard from './components/Dashboard/Dashboard';
import Navigation from './components/Navigation/Navigation';
import ScoreSheetForm from './components/Forms/ScoreSheetForm';
import HealthAssessment from './components/Health/HealthAssessment';
import AnimalManagement from './components/Animals/AnimalManagement';
import UserManagement from './components/Users/UserManagement';
import ReportGeneration from './components/Reports/ReportGeneration';
import ScoreSheetManagement from './components/ScoreSheets/ScoreSheetManagement';
import PermitManagement from './components/Permits/PermitManagement';
import BatchOrderManagement from './components/BatchOrders/BatchOrderManagement';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { SystemLogProvider } from './contexts/SystemLogContext';

type ActiveView = 'dashboard' | 'animals' | 'batchorders' | 'scoresheet' | 'health' | 'users' | 'reports' | 'scoresheets' | 'permits';

function AppContent() {
  const { user, logout } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  if (!user) {
    return <LoginForm />;
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'animals':
        return <AnimalManagement />;
      case 'batchorders':
        return <BatchOrderManagement />;
      case 'scoresheet':
        return <ScoreSheetForm />;
      case 'health':
        return <HealthAssessment />;
      case 'users':
        return user.role === 'Administrator' ? <UserManagement /> : <Dashboard />;
      case 'reports':
        return <ReportGeneration />;
      case 'scoresheets':
        return <ScoreSheetManagement />;
      case 'permits':
        return <PermitManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation 
        user={user}
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={logout}
      />
      <main className="pt-16">
        {renderActiveView()}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SystemLogProvider>
        <DataProvider>
          <AppContent />
        </DataProvider>
      </SystemLogProvider>
    </AuthProvider>
  );
}

export default App;