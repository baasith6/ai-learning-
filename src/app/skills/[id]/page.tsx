"use client"

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredSkills, updateTopicStatus, updateTopicTime, getMoreResources } from '@/lib/firebase/store';
import { Skill, Milestone, Topic } from '@/lib/firebase/models';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Clock, ExternalLink, RefreshCcw, Star, Trophy, Sparkles, Plus } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function SkillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loadingResources, setLoadingResources] = useState<string | null>(null);
  const [timeDialogOpen, setTimeDialogOpen] = useState(false);
  const [activeTopic, setActiveTopic] = useState<{ mId: string, tId: string } | null>(null);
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
    setActiveTopic({ mId, tId });
    setTimeDialogOpen(true);
  };

  const submitTime = () => {
    if (activeTopic && minutesToAdd) {
      updateTopicTime(skill.id, activeTopic.mId, activeTopic.tId, parseInt(minutesToAdd));
      setTimeDialogOpen(false);
      setMinutesToAdd('15');
      toast({ title: "Time Tracked", description: `Added ${minutesToAdd} minutes to your learning sessions.` });
      loadSkill();
    }
  };

  const fetchMoreResources = async (milestone: Milestone, topic: Topic) => {
    setLoadingResources(topic.id);
    try {
      const more = await getMoreResources(skill.name, milestone.name, topic.name);
      // In a real app we'd save these back to the topic. 
      // For the demo, we show them via a toast or mock update
      toast({ 
        title: "AI Resources Curated", 
        description: more.slice(0, 3).join(", ") 
      });
    } finally {
      setLoadingResources(null);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-5xl space-y-8 pb-20">
      <Button variant="ghost" className="mb-4 -ml-2" onClick={() => router.back()}>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
            <RefreshCcw className="text-secondary" />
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
                          "group flex items-start gap-4 p-4 rounded-lg border transition-all duration-300",
                          topic.completed ? "bg-secondary/5 border-secondary/20 scale-[0.99] opacity-80" : "hover:border-primary/30"
                        )}
                      >
                        <Checkbox 
                          id={topic.id}
                          checked={topic.completed}
                          onCheckedChange={(checked) => handleToggleTopic(milestone.id, topic.id, !!checked)}
                          className="mt-1"
                        />
                        <div className="flex-1 space-y-3">
                          <div className="flex justify-between items-start">
                            <label 
                              htmlFor={topic.id} 
                              className={cn(
                                "font-semibold text-base leading-tight cursor-pointer",
                                topic.completed && "line-through text-muted-foreground"
                              )}
                            >
                              {topic.name}
                            </label>
                            <Badge variant="ghost" className="text-xs flex gap-1 items-center">
                              <Clock size={12} />
                              {topic.timeSpentMinutes}m
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 text-xs px-2"
                              onClick={() => handleAddTime(milestone.id, topic.id)}
                            >
                              <Plus size={12} className="mr-1" /> Track Time
                            </Button>
                            
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-7 text-xs px-2 text-primary hover:text-primary hover:bg-primary/5"
                              disabled={loadingResources === topic.id}
                              onClick={() => fetchMoreResources(milestone, topic)}
                            >
                              <Sparkles size={12} className="mr-1" />
                              {loadingResources === topic.id ? "Loading..." : "AI Resources"}
                            </Button>
                          </div>

                          {topic.resources && topic.resources.length > 0 && topic.resources[0] !== "" && (
                            <div className="pt-2 flex flex-wrap gap-2">
                              {topic.resources.map((res, idx) => (
                                <a 
                                  key={idx} 
                                  href={res.startsWith('http') ? res : `https://www.google.com/search?q=${encodeURIComponent(res)}`} 
                                  target="_blank" 
                                  rel="noreferrer"
                                  className="text-xs bg-muted px-2 py-1 rounded flex items-center gap-1 hover:bg-muted/80 transition-colors border max-w-[200px] truncate"
                                >
                                  <ExternalLink size={10} />
                                  {res}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="space-y-6">
          <Card className="bg-secondary text-white shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy size={20} />
                Daily Motivation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-white/90 italic font-medium">
                "The expert in anything was once a beginner. Take one small step today, master one small topic."
              </p>
              <Separator className="my-4 bg-white/20" />
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span>Current Streak</span>
                  <span className="font-bold">4 Days</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span>Goal for Today</span>
                  <span className="font-bold">30 mins</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>• Try <b>active recall</b>: explain a topic back to yourself after reading.</p>
              <p>• Use <b>spaced repetition</b>: review completed milestones every 7 days.</p>
              <p>• Track your time consistently to visualize your dedication.</p>
            </CardContent>
          </Card>
        </div>
      </div>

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
            <Button onClick={submitTime} className="w-full">Track Sessions</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
