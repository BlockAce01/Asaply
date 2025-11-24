export enum Tab {
  DASHBOARD = 'dashboard',
  SETTINGS = 'settings',
}

export interface Persona {
  id: string;
  role: string;
  isActive: boolean;
}

export interface Skill {
  name: string;
  missing: boolean;
}

export interface JobData {
  matchScore: number;
  roleTitle: string;
  company: string;
  skills: Skill[];
  summary: string[];
}