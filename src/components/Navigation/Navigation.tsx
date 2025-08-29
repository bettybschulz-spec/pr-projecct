import React from 'react';
import { Shield, Home, Users, FileText, Clipboard, Heart, Settings, LogOut, BarChart3, FileCheck, Award, Globe, Package, Activity } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { User, UserRole } from '../../types/User';

interface NavigationProps {
  user: User;
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

export default function Navigation({ user, activeView, onViewChange, onLogout }: NavigationProps) {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'de' : 'en';
    i18n.changeLanguage(newLang);
  };

  const navItems = [
    { id: 'dashboard', label: t('navigation.dashboard'), icon: Home, roles: ['Administrator', 'Animal Experimenter', 'TIPF/Animal Caretaker', 'Manager', 'Student', 'Study Director'] },
    { id: 'animals', label: t('navigation.animalManagement'), icon: Users, roles: ['Administrator', 'Animal Experimenter', 'TIPF/Animal Caretaker', 'Manager', 'Study Director'] },
    { id: 'batchorders', label: t('navigation.batchOrders'), icon: Package, roles: ['Administrator', 'Animal Experimenter', 'TIPF/Animal Caretaker', 'Manager', 'Study Director'] },
    { id: 'scoresheet', label: t('navigation.scoreSheet'), icon: FileText, roles: ['Administrator', 'Animal Experimenter', 'TIPF/Animal Caretaker', 'Manager'] },
    { id: 'health', label: t('navigation.healthAssessment'), icon: Heart, roles: ['Administrator', 'Animal Experimenter', 'TIPF/Animal Caretaker', 'Manager', 'Student', 'Study Director'] },
    { id: 'scoresheets', label: t('navigation.scoreSheetManagement'), icon: FileCheck, roles: ['Administrator', 'Animal Experimenter', 'Manager'] },
    { id: 'permits', label: t('navigation.permitManagement'), icon: Award, roles: ['Administrator', 'Manager', 'Animal Experimenter', 'Study Director'] },
    { id: 'systemlog', label: t('navigation.systemLog'), icon: Activity, roles: ['Administrator', 'Study Director', 'Manager'] },
    { id: 'users', label: t('navigation.userManagement'), icon: Settings, roles: ['Administrator', 'Manager'] },
    { id: 'reports', label: t('navigation.reports'), icon: BarChart3, roles: ['Administrator', 'Animal Experimenter', 'Manager', 'Study Director'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(user.role as UserRole)
  );

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <Shield className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">ETES</span>
            </div>
            
            <div className="flex space-x-1">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                      activeView === item.id
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon className="w-4 h-4" />
                      <span className="hidden lg:block">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors duration-200"
              title={i18n.language === 'en' ? 'Switch to German' : 'Auf Englisch wechseln'}
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">{i18n.language.toUpperCase()}</span>
            </button>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
              <p className="text-xs text-gray-500">{user.role} • {user.initials}</p>
            </div>
            <button
              onClick={onLogout}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors duration-200"
              title={t('navigation.logout')}
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}