import { Skill, Milestone, Topic, Resource, NoteSection } from './models';
import { generateLearningMilestones } from '@/ai/flows/generate-learning-milestones';
import { recommendLearningResources, RecommendLearningResourcesOutput } from '@/ai/flows/recommend-learning-resources';

const STORAGE_KEY = 'skillai_user_data';

export const getStoredSkills = (): Skill[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveSkills = (skills: Skill[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
};

export const createSkillFromAI = async (skillName: string): Promise<Skill> => {
  const aiOutput = await generateLearningMilestones({ skill: skillName });
  
  const newSkill: Skill = {
    id: Math.random().toString(36).substr(2, 9),
    name: skillName,
    createdAt: new Date().toISOString(),
    status: 'active',
    milestones: aiOutput.milestones.map((m, mIdx) => ({
      id: `m-${mIdx}`,
      name: m.name,
      completed: false,
      topics: m.topics.map((t, tIdx) => ({
        id: `m-${mIdx}-t-${tIdx}`,
        name: t,
        completed: false,
        timeSpentMinutes: 0,
        resources: m.resources ? [m.resources[tIdx] || ''] : []
      }))
    }))
  };

  const current = getStoredSkills();
  saveSkills([...current, newSkill]);
  return newSkill;
};

export const updateTopicStatus = (skillId: string, milestoneId: string, topicId: string, completed: boolean) => {
  const skills = getStoredSkills();
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return;

  const milestone = skill.milestones.find(m => m.id === milestoneId);
  if (!milestone) return;

  const topic = milestone.topics.find(t => t.id === topicId);
  if (!topic) return;

  topic.completed = completed;
  topic.completedAt = completed ? new Date().toISOString() : undefined;

  milestone.completed = milestone.topics.every(t => t.completed);
  if (milestone.completed) milestone.completedAt = new Date().toISOString();

  skill.status = skill.milestones.every(m => m.completed) ? 'completed' : 'active';

  saveSkills(skills);
};

export const updateTopicTime = (skillId: string, milestoneId: string, topicId: string, minutes: number) => {
  const skills = getStoredSkills();
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return;
  const milestone = skill.milestones.find(m => m.id === milestoneId);
  if (!milestone) return;
  const topic = milestone.topics.find(t => t.id === topicId);
  if (!topic) return;

  topic.timeSpentMinutes += minutes;
  saveSkills(skills);
};

export const enrichTopicWithAI = async (skillId: string, milestoneId: string, topicId: string) => {
  const skills = getStoredSkills();
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return;
  const milestone = skill.milestones.find(m => m.id === milestoneId);
  if (!milestone) return;
  const topic = milestone.topics.find(t => t.id === topicId);
  if (!topic) return;

  const aiOutput = await recommendLearningResources({
    skill: skill.name,
    milestone: milestone.name,
    topic: topic.name
  });

  topic.notes = aiOutput.sections; // Save the structured sections
  topic.videoReferences = aiOutput.videoReferences;
  topic.documentation = aiOutput.documentation;
  topic.articles = aiOutput.articles;

  saveSkills(skills);
  return aiOutput;
};
