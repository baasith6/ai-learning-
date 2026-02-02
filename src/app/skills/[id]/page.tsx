"use client"

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredSkills, updateTopicStatus, updateTopicTime, enrichTopicWithAI } from '@/lib/firebase/store';
import { Skill, Milestone, Topic } from '@/lib/firebase/models';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft, 
  Clock, 
  ExternalLink, 
  RefreshCcw, 
  Star, 
  Trophy, 
  Sparkles, 
  Plus, 
  Video, 
  BookOpen, 
  FileText,
  ChevronRight
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function SkillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loadingResources, setLoadingResources] = useState<string | null>(null);
  const [timeDialogOpen, setTimeDialogOpen] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<{ mId: string, tId: string } | null>(null);
  const [minutesToAdd, setMinutesToAdd] = useState('15');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  const loadSkill = () => {
    const skills = getStoredSkills();
    const found = skills.find(s => s.id === id);
    if (!found) {
      router.push('/');
      return;
    }
    setSkill(found);
    if (selectedTopic) {
      const updatedTopic = found.milestones
        .flatMap(m => m.topics)
        .find(t => t.id === selectedTopic.id);
      if (updatedTopic) setSelectedTopic(updatedTopic);
    }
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

  const fetchAIStudyMaterial = async (mId: string, tId: string) => {
    setLoadingResources(tId);
    try {
      await enrichTopicWithAI(skill.id, mId, tId);
      toast({ 
        title: "Study Material Generated", 
        description: "Notes, videos, and docs are now available for this topic." 
      });
      loadSkill();
    } catch (err) {
      toast({ 
        title: "Generation Failed", 
        description: "Could not curate materials. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingResources(null);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-8 pb-20">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Learning Path */}
        <div className="lg:col-span-5 space-y-6">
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
                          "group flex flex-col gap-3 p-4 rounded-lg border transition-all duration-300 cursor-pointer",
                          topic.completed ? "bg-secondary/5 border-secondary/20" : "hover:border-primary/30",
                          selectedTopic?.id === topic.id ? "ring-2 ring-primary border-primary" : ""
                        )}
                        onClick={() => setSelectedTopic(topic)}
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
                                <Plus size={12} className="mr-1" /> Time
                              </Button>
                              {!topic.notes && (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-7 text-xs px-2 p-0 text-primary animate-pulse"
                                  disabled={loadingResources === topic.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    fetchAIStudyMaterial(milestone.id, topic.id);
                                  }}
                                >
                                  <Sparkles size={12} className="mr-1" />
                                  {loadingResources === topic.id ? "Curating..." : "Get AI Materials"}
                                </Button>
                              )}
                              {topic.notes && (
                                <span className="text-xs text-green-600 flex items-center gap-1 font-medium">
                                  <FileText size={12} /> Study Ready
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-muted-foreground shrink-0 self-center" />
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Right Column: Content Viewer */}
        <div className="lg:col-span-7">
          {selectedTopic ? (
            <Card className="sticky top-8 border-none shadow-none bg-transparent">
              <CardHeader className="px-0">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-secondary">{selectedTopic.completed ? 'Mastered' : 'Learning'}</Badge>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      const mId = selectedTopic.id.split('-t-')[0];
                      fetchAIStudyMaterial(mId, selectedTopic.id);
                    }}
                    disabled={loadingResources === selectedTopic.id}
                  >
                    <Sparkles size={14} className="mr-2" /> Refresh Materials
                  </Button>
                </div>
                <CardTitle className="text-3xl font-headline font-bold text-primary">{selectedTopic.name}</CardTitle>
              </CardHeader>
              <CardContent className="px-0 space-y-8">
                {selectedTopic.notes ? (
                  <div className="space-y-8">
                    <section className="bg-card border rounded-2xl p-8 shadow-sm">
                      <h3 className="text-xl font-headline font-bold mb-4 flex items-center gap-2">
                        <FileText className="text-primary" /> Study Notes
                      </h3>
                      <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {selectedTopic.notes}
                      </div>
                    </section>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <section className="bg-card border rounded-2xl p-6 shadow-sm">
                        <h3 className="text-lg font-headline font-bold mb-4 flex items-center gap-2">
                          <Video className="text-red-500" /> Video References
                        </h3>
                        <div className="space-y-3">
                          {selectedTopic.videoReferences?.map((video, idx) => (
                            <a 
                              key={idx} 
                              href={video.url} 
                              target="_blank" 
                              className="block p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 hover:border-primary/30 transition-all text-sm font-medium flex justify-between items-center group"
                            >
                              <span className="truncate flex-1 pr-4">{video.title}</span>
                              <ExternalLink size={14} className="text-muted-foreground group-hover:text-primary" />
                            </a>
                          ))}
                        </div>
                      </section>

                      <section className="bg-card border rounded-2xl p-6 shadow-sm">
                        <h3 className="text-lg font-headline font-bold mb-4 flex items-center gap-2">
                          <BookOpen className="text-blue-500" /> Documentation
                        </h3>
                        <div className="space-y-3">
                          {selectedTopic.documentation?.map((doc, idx) => (
                            <a 
                              key={idx} 
                              href={doc.url} 
                              target="_blank" 
                              className="block p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 hover:border-primary/30 transition-all text-sm font-medium flex justify-between items-center group"
                            >
                              <span className="truncate flex-1 pr-4">{doc.title}</span>
                              <ExternalLink size={14} className="text-muted-foreground group-hover:text-primary" />
                            </a>
                          ))}
                        </div>
                      </section>
                    </div>

                    <section className="bg-card border rounded-2xl p-6 shadow-sm">
                      <h3 className="text-lg font-headline font-bold mb-4 flex items-center gap-2">
                        <FileText className="text-green-500" /> Helpful Articles
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {selectedTopic.articles?.map((article, idx) => (
                          <a 
                            key={idx} 
                            href={article.url} 
                            target="_blank" 
                            className="block p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 hover:border-primary/30 transition-all text-sm font-medium flex justify-between items-center group"
                          >
                            <span className="truncate flex-1 pr-4">{article.title}</span>
                            <ExternalLink size={14} className="text-muted-foreground group-hover:text-primary" />
                          </a>
                        ))}
                      </div>
                    </section>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed">
                    <div className="bg-primary/10 p-4 rounded-full text-primary mb-4">
                      <Sparkles size={48} />
                    </div>
                    <h3 className="text-xl font-headline font-semibold mb-2 text-center">AI Study Assistant is Ready</h3>
                    <p className="text-muted-foreground text-center max-w-sm mb-6 px-4">
                      Click the button below to generate comprehensive notes, curated videos, and documentation for <b>{selectedTopic.name}</b>.
                    </p>
                    <Button 
                      className="bg-secondary hover:bg-secondary/90"
                      onClick={() => {
                        const mId = selectedTopic.id.split('-t-')[0];
                        fetchAIStudyMaterial(mId, selectedTopic.id);
                      }}
                      disabled={loadingResources === selectedTopic.id}
                    >
                      {loadingResources === selectedTopic.id ? (
                        <RefreshCcw className="mr-2 animate-spin" size={18} />
                      ) : (
                        <Sparkles className="mr-2" size={18} />
                      )}
                      {loadingResources === selectedTopic.id ? "Generating Materials..." : "Generate Study Material"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center opacity-40">
              <BookOpen size={64} className="mb-4 text-muted-foreground" />
              <h3 className="text-2xl font-headline font-bold">Select a Topic</h3>
              <p className="max-w-xs">Pick a topic from your learning path to view notes and resources.</p>
            </div>
          )}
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
