export interface Resource {
  title: string;
  url: string;
}

export interface Topic {
  id: string;
  name: string;
  completed: boolean;
  timeSpentMinutes: number;
  resources: string[];
  notes?: string;
  videoReferences?: Resource[];
  documentation?: Resource[];
  articles?: Resource[];
  completedAt?: string;
}

export interface Milestone {
  id: string;
  name: string;
  topics: Topic[];
  completed: boolean;
  completedAt?: string;
}

export interface Skill {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  milestones: Milestone[];
  status: 'active' | 'completed';
}
