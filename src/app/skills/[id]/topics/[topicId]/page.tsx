
"use client"

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredSkills, enrichTopicWithAI, updateTopicStatus } from '@/lib/firebase/store';
import { Skill, Topic } from '@/lib/firebase/models';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  ExternalLink, 
  RefreshCcw, 
  Sparkles, 
  Video, 
  BookOpen, 
  FileText,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function TopicDetailPage({ params }: { params: Promise<{ id: string, topicId: string }> }) {
  const { id, topicId } = use(params);
  const router = useRouter();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [milestoneId, setMilestoneId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = () => {
    const skills = getStoredSkills();
    const foundSkill = skills.find(s => s.id === id);
    if (!foundSkill) {
      router.push('/');
      return;
    }
    
    setSkill(foundSkill);
    
    // Find topic and milestoneId
    for (const milestone of foundSkill.milestones) {
      const foundTopic = milestone.topics.find(t => t.id === topicId);
      if (foundTopic) {
        setTopic(foundTopic);
        setMilestoneId(milestone.id);
        break;
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [id, topicId]);

  const handleGenerateMaterials = async () => {
    if (!skill || !milestoneId || !topic) return;
    
    setLoading(true);
    try {
      await enrichTopicWithAI(skill.id, milestoneId, topic.id);
      toast({ title: "Study material saved", description: "Notes and resources are ready for you." });
      loadData();
    } catch (err) {
      toast({ title: "Failed to curate", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const toggleComplete = () => {
    if (!skill || !milestoneId || !topic) return;
    updateTopicStatus(skill.id, milestoneId, topic.id, !topic.completed);
    loadData();
    toast({ 
      title: !topic.completed ? "Topic Completed" : "Topic Re-opened",
      description: !topic.completed ? "Great work!" : "Take your time to learn."
    });
  };

  if (!skill || !topic) return null;

  return (
    <div className="container mx-auto p-6 max-w-5xl space-y-8 pb-20">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" className="-ml-2" onClick={() => router.push(`/skills/${skill.id}`)}>
          <ArrowLeft className="mr-2" size={18} />
          Back to Path
        </Button>
        <Button 
          variant={topic.completed ? "secondary" : "default"} 
          className="flex gap-2 items-center"
          onClick={toggleComplete}
        >
          {topic.completed ? (
            <CheckCircle2 size={18} className="text-green-600" />
          ) : (
            <Circle size={18} />
          )}
          {topic.completed ? "Completed" : "Mark as Done"}
        </Button>
      </div>

      <header className="space-y-4">
        <div className="flex items-center gap-2 text-muted-foreground font-medium">
          <span className="hover:text-primary cursor-pointer" onClick={() => router.push(`/skills/${skill.id}`)}>{skill.name}</span>
          <span>/</span>
          <span>Topic Details</span>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-headline font-bold text-primary">{topic.name}</h1>
            <p className="text-muted-foreground">Master this topic to progress in your {skill.name} journey.</p>
          </div>
          {topic.notes && (
            <Button variant="outline" size="sm" onClick={handleGenerateMaterials} disabled={loading}>
              <RefreshCcw className={cn("mr-2", loading && "animate-spin")} size={16} />
              Update Notes
            </Button>
          )}
        </div>
      </header>

      {topic.notes ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-card border rounded-2xl p-8 shadow-sm">
              <h2 className="text-2xl font-headline font-bold mb-6 flex items-center gap-2">
                <FileText className="text-primary" /> 
                Study Notes
              </h2>
              <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {topic.notes}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="bg-card border rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-headline font-bold mb-4 flex items-center gap-2">
                <Video className="text-red-500" /> Videos
              </h3>
              <div className="space-y-3">
                {topic.videoReferences?.map((video, idx) => (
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
                <BookOpen className="text-blue-500" /> Docs
              </h3>
              <div className="space-y-3">
                {topic.documentation?.map((doc, idx) => (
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

            <section className="bg-card border rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-headline font-bold mb-4 flex items-center gap-2">
                <FileText className="text-green-500" /> Articles
              </h3>
              <div className="space-y-3">
                {topic.articles?.map((article, idx) => (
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
        </div>
      ) : (
        <Card className="border-2 border-dashed bg-muted/10">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-primary/10 p-4 rounded-full text-primary mb-4">
              <Sparkles size={48} />
            </div>
            <h3 className="text-2xl font-headline font-semibold mb-2">Generate Study Plan</h3>
            <p className="text-muted-foreground max-w-sm mb-8">
              Click below to generate comprehensive notes, curated videos, and technical documentation for <b>{topic.name}</b>.
            </p>
            <Button 
              size="lg"
              className="bg-secondary hover:bg-secondary/90 px-8"
              onClick={handleGenerateMaterials}
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCcw className="mr-2 animate-spin" size={20} />
                  Curating content...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2" size={20} />
                  Get AI Study Materials
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
