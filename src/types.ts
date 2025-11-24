export enum Tab {
  DASHBOARD = 'dashboard',
  SETTINGS = 'settings',
}

export type { Persona } from './types/schema';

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