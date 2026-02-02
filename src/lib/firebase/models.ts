export interface Topic {
  id: string;
  name: string;
  completed: boolean;
  timeSpentMinutes: number;
  resources: string[];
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
