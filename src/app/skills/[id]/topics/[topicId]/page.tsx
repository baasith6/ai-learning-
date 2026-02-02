"use client"

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredSkills, enrichTopicWithAI, updateTopicStatus } from '@/lib/firebase/store';
import { Skill, Topic, NoteSection } from '@/lib/firebase/models';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  ArrowLeft, 
  ExternalLink, 
  RefreshCcw, 
  Sparkles, 
  Video, 
  BookOpen, 
  FileText,
  CheckCircle2,
  Circle,
  Lightbulb,
  AlertTriangle,
  Code2,
  ListChecks,
  Info
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

function NoteSectionRenderer({ section }: { section: NoteSection }) {
  const getIcon = () => {
    switch (section.type) {
      case 'tip': return <Lightbulb className="text-green-500" size={20} />;
      case 'warning': return <AlertTriangle className="text-amber-500" size={20} />;
      case 'code': return <Code2 className="text-primary" size={20} />;
      case 'list': return <ListChecks className="text-secondary" size={20} />;
      default: return <Info className="text-blue-500" size={20} />;
    }
  };

  const getStyle = () => {
    switch (section.type) {
      case 'tip': return "bg-green-50 border-green-100";
      case 'warning': return "bg-amber-50 border-amber-100";
      case 'code': return "bg-slate-900 text-slate-100 border-slate-800";
      default: return "bg-card border-border";
    }
  };

  return (
    <div className={cn("p-5 rounded-xl border space-y-3 shadow-sm", getStyle())}>
      <div className="flex items-center gap-2">
        {getIcon()}
        <h3 className={cn("font-headline font-bold text-lg", section.type === 'code' ? 'text-slate-100' : 'text-foreground')}>
          {section.title}
        </h3>
      </div>
      
      {section.type === 'code' ? (
        <pre className="p-4 rounded-lg bg-black/30 overflow-x-auto font-code text-sm leading-relaxed">
          <code>{section.content}</code>
        </pre>
      ) : section.type === 'list' ? (
        <ul className="space-y-2">
          {section.content.split('\n').map((item, i) => item.trim() && (
            <li key={i} className="flex gap-3 text-muted-foreground">
              <span className="text-primary font-bold">•</span>
              <span>{item.replace(/^[•\-\*]\s*/, '')}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={cn("leading-relaxed", section.type === 'code' ? 'text-slate-300' : 'text-muted-foreground')}>
          {section.content}
        </p>
      )}
    </div>
  );
}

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
      toast({ title: "Study materials updated", description: "Your structured notes are ready." });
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
          <span>Topic Library</span>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-headline font-bold text-primary">{topic.name}</h1>
            <p className="text-muted-foreground">Deep dive into the core concepts and resources for this module.</p>
          </div>
          {topic.notes && (
            <Button variant="outline" size="sm" onClick={handleGenerateMaterials} disabled={loading} className="rounded-full">
              <RefreshCcw className={cn("mr-2", loading && "animate-spin")} size={16} />
              Refresh Content
            </Button>
          )}
        </div>
      </header>

      {topic.notes && Array.isArray(topic.notes) ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b">
              <FileText className="text-primary" size={20} />
              <h2 className="text-xl font-headline font-bold">Comprehensive Study Notes</h2>
            </div>
            <div className="space-y-6">
              {topic.notes.map((section, idx) => (
                <NoteSectionRenderer key={idx} section={section} />
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b">
              <BookOpen className="text-primary" size={20} />
              <h2 className="text-xl font-headline font-bold">External Resources</h2>
            </div>
            
            <section className="bg-card border rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-headline font-bold mb-4 flex items-center gap-2">
                <Video className="text-red-500" /> Curated Videos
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
                <FileText className="text-blue-500" /> Technical Docs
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
                <BookOpen className="text-green-500" /> Deep-Dive Articles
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
            <h3 className="text-2xl font-headline font-semibold mb-2">Build Study Plan</h3>
            <p className="text-muted-foreground max-w-sm mb-8">
              Generate structured notes, code examples, and curated resources for <b>{topic.name}</b>.
            </p>
            <Button 
              size="lg"
              className="bg-secondary hover:bg-secondary/90 px-8 rounded-full h-12"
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
                  Generate Structured Notes
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
