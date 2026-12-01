import React, { useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { NavigationPath } from './types/navigation';
import { useAuth } from './contexts/AuthContext';
import { RoleGuard } from './components/auth/RoleGuard';

// Core Chemistry & Platform Pages
import { DashboardPage } from './pages/DashboardPage';
import { PeriodicTable } from './components/chemistry/periodic-table/PeriodicTable';
import { MolecularExplorerPage } from './pages/MolecularExplorerPage';
import { ReactionBalancer } from './components/chemistry/reactions/ReactionBalancer';
import { VirtualLabPage } from './pages/VirtualLabPage';
import { AiTutorChat } from './components/chemistry/ai-tutor/AiTutorChat';
import { CourseView } from './components/learning/CourseView';
import { QuizView } from './components/assessments/QuizView';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';
import { SavedItemsPage } from './pages/SavedItemsPage';
import { AssignmentsPage } from './pages/AssignmentsPage';
import { ChemicalMixerPage } from './pages/ChemicalMixerPage';
import { ReactionDatabasePage } from './pages/ReactionDatabasePage';
import { FunctionalGroupsPage } from './pages/FunctionalGroupsPage';
import { CarbonStructuresPage } from './pages/CarbonStructuresPage';
import { IsomersPage } from './pages/IsomersPage';
import { StructureEditorCanvas } from './components/chemistry/structure-editor/StructureEditorCanvas';
import { HelpDocsPage } from './pages/HelpDocsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { InstitutionDashboardPage } from './pages/InstitutionDashboardPage';
import { StudentProgressPage } from './pages/StudentProgressPage';
import { StudyPlannerPage } from './pages/StudyPlannerPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { GlobalSearchPage } from './pages/GlobalSearchPage';

import { ChemicalElement } from './types/chemistry';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<NavigationPath>('dashboard');
  const { profile } = useAuth();
  const [activeElementMeta, setActiveElementMeta] = useState<ChemicalElement | undefined>();
  const [activeMoleculeIdMeta, setActiveMoleculeIdMeta] = useState<string | undefined>();

  const handleNavigate = (path: NavigationPath, meta?: any) => {
    setCurrentPath(path);
    if (meta?.element) {
      setActiveElementMeta(meta.element);
    }
    if (meta?.moleculeId) {
      setActiveMoleculeIdMeta(meta.moleculeId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearch = () => {
    const evt = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true });
    window.dispatchEvent(evt);
  };

  const renderCurrentView = () => {
    switch (currentPath) {
      case 'dashboard':
        return (
          <DashboardPage
            user={profile}
            onNavigate={handleNavigate}
            onOpenSearch={handleOpenSearch}
          />
        );

      case 'periodic-table':
        return (
          <PeriodicTable
            initialSelectedElement={activeElementMeta}
            onAskAi={() => setCurrentPath('ai-tutor')}
          />
        );

      case 'molecular-explorer':
      case 'explore':
        return (
          <MolecularExplorerPage
            initialMoleculeId={activeMoleculeIdMeta}
            onAskAi={() => setCurrentPath('ai-tutor')}
          />
        );

      case 'reaction-engine':
        return <ReactionBalancer />;

      case 'chemical-mixer':
        return <ChemicalMixerPage />;

      case 'reaction-database':
        return <ReactionDatabasePage />;

      case 'functional-groups':
        return <FunctionalGroupsPage />;

      case 'carbon-structures':
        return <CarbonStructuresPage />;

      case 'isomers':
        return <IsomersPage />;

      case 'structure-editor':
        return <StructureEditorCanvas onAskAi={() => setCurrentPath('ai-tutor')} />;

      case 'virtual-lab':
      case 'my-experiments':
        return <VirtualLabPage onAskAi={() => setCurrentPath('ai-tutor')} />;

      case 'ai-tutor':
        return <AiTutorChat />;

      case 'learn-and-courses':
        return (
          <CourseView
            onLaunchVirtualLab={() => setCurrentPath('virtual-lab')}
            onAskAi={() => setCurrentPath('ai-tutor')}
          />
        );

      case 'practice-and-quizzes':
        return <QuizView />;

      case 'assignments':
        return <AssignmentsPage />;

      case 'progress-and-analytics':
        return <StudentProgressPage />;

      case 'study-planner':
        return <StudyPlannerPage />;

      case 'achievements':
        return <AchievementsPage />;

      case 'teacher-portal':
        return (
          <RoleGuard
            allowedRoles={['teacher', 'instructor', 'admin']}
            portalTitle="Teacher & Faculty Portal"
            onNavigate={handleNavigate}
          >
            <TeacherDashboardPage />
          </RoleGuard>
        );

      case 'institution-portal':
        return (
          <RoleGuard
            allowedRoles={['admin']}
            portalTitle="Institution Administration Portal"
            onNavigate={handleNavigate}
          >
            <InstitutionDashboardPage />
          </RoleGuard>
        );

      case 'global-search':
        return <GlobalSearchPage />;

      case 'saved-formulas':
      case 'recent-sessions':
        return <SavedItemsPage onNavigate={handleNavigate} />;

      case 'help-and-documentation':
        return <HelpDocsPage />;

      case 'settings-and-preferences':
        return <SettingsPage />;

      case 'profile':
        return <ProfilePage onNavigate={handleNavigate} />;

      default:
        return (
          <DashboardPage
            user={profile}
            onNavigate={handleNavigate}
            onOpenSearch={handleOpenSearch}
          />
        );
    }
  };

  return (
    <AppLayout currentPath={currentPath} onNavigate={handleNavigate}>
      {renderCurrentView()}
    </AppLayout>
  );
};

export default App;
