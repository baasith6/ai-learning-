
"use client"

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredSkills, updateTopicStatus, updateTopicTime } from '@/lib/firebase/store';
import { Skill } from '@/lib/firebase/models';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  ArrowLeft, 
  Clock, 
  RefreshCcw, 
  Star, 
  Trophy, 
  Plus, 
  FileText,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function SkillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [timeDialogOpen, setTimeDialogOpen] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<{ mId: string, tId: string } | null>(null);
  const [minutesToAdd, setMinutesToAdd] = useState('15');

  const loadSkill = () => {
    const skills = getStoredSkills();
    const found = skills.find(s => s.id === id);
    if (!found) {
      router.push('/');
      return;
    }
    setSkill(found);
  };

  useEffect(() => {
    loadSkill();
  }, [id]);

  if (!skill) return null;

  const totalTopics = skill.milestones.reduce((acc, m) => acc + m.topics.length, 0);
  const completedTopics = skill.milestones.reduce((acc, m) => acc + m.topics.filter(t => t.completed).length, 0);
  const progressPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const handleToggleTopic = (mId: string, tId: string, checked: boolean) => {
    updateTopicStatus(skill.id, mId, tId, checked);
    if (checked) {
      toast({ title: "Topic Completed!", description: "Great progress, keep it up!", variant: "default" });
    }
    loadSkill();
  };

  const handleAddTime = (mId: string, tId: string) => {
    setActiveTopicId({ mId, tId });
    setTimeDialogOpen(true);
  };

  const submitTime = () => {
    if (activeTopicId && minutesToAdd) {
      updateTopicTime(skill.id, activeTopicId.mId, activeTopicId.tId, parseInt(minutesToAdd));
      setTimeDialogOpen(false);
      setMinutesToAdd('15');
      toast({ title: "Time Tracked", description: `Added ${minutesToAdd} minutes to your learning sessions.` });
      loadSkill();
    }
  };

  const navigateToTopic = (topicId: string) => {
    router.push(`/skills/${skill.id}/topics/${topicId}`);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl space-y-8 pb-20">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => router.push('/')}>
        <ArrowLeft className="mr-2" size={18} />
        Back to Dashboard
      </Button>

      <header className="flex flex-col md:flex-row justify-between items-start gap-6 bg-card p-8 rounded-2xl border shadow-sm">
        <div className="space-y-4 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-headline font-bold text-primary">{skill.name}</h1>
            {skill.status === 'completed' && <Trophy className="text-yellow-500" size={32} />}
          </div>
          <div className="space-y-2 max-w-md">
            <div className="flex justify-between text-sm font-medium">
              <span>Overall progress</span>
              <span>{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2.5" />
          </div>
          <div className="flex flex-wrap gap-4">
            <Badge variant="outline" className="px-3 py-1 flex gap-1.5 items-center">
              <RefreshCcw size={14} />
              <span>{skill.milestones.length} Milestones</span>
            </Badge>
            <Badge variant="outline" className="px-3 py-1 flex gap-1.5 items-center">
              <Star size={14} className="text-yellow-500 fill-yellow-500" />
              <span>{totalTopics} Focused Topics</span>
            </Badge>
          </div>
        </div>
        <div className="bg-primary/5 p-6 rounded-xl border border-primary/10 flex flex-col items-center justify-center min-w-[150px]">
          <span className="text-primary font-bold text-4xl">{Math.round(skill.milestones.reduce((acc, m) => acc + m.topics.reduce((tAcc, t) => tAcc + t.timeSpentMinutes, 0), 0) / 60)}h</span>
          <span className="text-muted-foreground text-sm">Learning Time</span>
        </div>
      </header>

      <section className="space-y-6">
        <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
          <BookOpen className="text-secondary" />
          Learning Path
        </h2>
        
        <Accordion type="single" collapsible className="space-y-4 w-full">
          {skill.milestones.map((milestone) => (
            <AccordionItem key={milestone.id} value={milestone.id} className="border rounded-xl bg-card overflow-hidden">
              <AccordionTrigger className="px-6 hover:no-underline hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-4 text-left w-full pr-4">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 font-bold",
                    milestone.completed ? "bg-primary text-white border-primary" : "border-muted-foreground/30 text-muted-foreground"
                  )}>
                    {milestone.completed ? <Trophy size={20} /> : milestone.id.replace('m-', '')}
                  </div>
                  <div className="flex-1">
                    <div className="font-headline font-bold text-lg">{milestone.name}</div>
                    <div className="text-xs text-muted-foreground font-medium">
                      {milestone.topics.filter(t => t.completed).length} of {milestone.topics.length} topics completed
                    </div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6 pt-2">
                <div className="space-y-4 pt-4">
                  {milestone.topics.map((topic) => (
                    <div 
                      key={topic.id} 
                      className={cn(
                        "group flex flex-col gap-3 p-4 rounded-lg border transition-all duration-300 cursor-pointer",
                        topic.completed ? "bg-secondary/5 border-secondary/20" : "hover:border-primary/30"
                      )}
                      onClick={() => navigateToTopic(topic.id)}
                    >
                      <div className="flex items-start gap-4">
                        <Checkbox 
                          id={topic.id}
                          checked={topic.completed}
                          onCheckedChange={(checked) => handleToggleTopic(milestone.id, topic.id, !!checked)}
                          className="mt-1"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-start">
                            <span className={cn(
                              "font-semibold text-base leading-tight",
                              topic.completed && "line-through text-muted-foreground"
                            )}>
                              {topic.name}
                            </span>
                            <Badge variant="ghost" className="text-xs flex gap-1 items-center">
                              <Clock size={12} />
                              {topic.timeSpentMinutes}m
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 text-xs px-2 p-0 text-muted-foreground hover:text-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddTime(milestone.id, topic.id);
                              }}
                            >
                              <Plus size={12} className="mr-1" /> Add Time
                            </Button>
                            {topic.notes ? (
                              <span className="text-xs text-green-600 flex items-center gap-1 font-medium">
                                <FileText size={12} /> Study Notes Ready
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium italic">
                                Click to generate notes
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-muted-foreground shrink-0 self-center group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <Dialog open={timeDialogOpen} onOpenChange={setTimeDialogOpen}>
        <DialogContent className="sm:max-w-[300px]">
          <DialogHeader>
            <DialogTitle>Track Study Time</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="minutes">Minutes spent learning</Label>
              <Input
                id="minutes"
                type="number"
                value={minutesToAdd}
                onChange={(e) => setMinutesToAdd(e.target.value)}
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={submitTime} className="w-full">Track Session</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
