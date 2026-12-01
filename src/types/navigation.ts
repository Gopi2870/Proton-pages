export type NavigationPath =
  | 'dashboard'
  | 'explore'
  | 'periodic-table'
  | 'molecular-explorer'
  | 'reaction-engine'
  | 'virtual-lab'
  | 'ai-tutor'
  | 'learn-and-courses'
  | 'practice-and-quizzes'
  | 'assignments'
  | 'progress-and-analytics'
  | 'study-planner'
  | 'achievements'
  | 'saved-formulas'
  | 'recent-sessions'
  | 'my-experiments'
  | 'help-and-documentation'
  | 'settings-and-preferences'
  | 'profile'
  | 'teacher-portal'
  | 'institution-portal'
  | 'chemical-mixer'
  | 'reaction-database'
  | 'functional-groups'
  | 'carbon-structures'
  | 'isomers'
  | 'structure-editor'
  | 'global-search';

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  role: string;
  avatarUrl: string;
  streakDays: number;
  xpEarned: number;
  institution: string;
  department: string;
}
