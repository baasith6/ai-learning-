import Link from 'next/link';
import { Skill } from '@/lib/firebase/models';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Calendar, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface SkillCardProps {
  skill: Skill;
}

export function SkillCard({ skill }: SkillCardProps) {
  const totalTopics = skill.milestones.reduce((acc, m) => acc + m.topics.length, 0);
  const completedTopics = skill.milestones.reduce((acc, m) => acc + m.topics.filter(t => t.completed).length, 0);
  const progressPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return (
    <Link href={`/skills/${skill.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-primary group">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-headline font-semibold group-hover:text-primary transition-colors">
              {skill.name}
            </CardTitle>
            <Badge variant={skill.status === 'completed' ? 'default' : 'secondary'} className={skill.status === 'completed' ? 'bg-green-600' : ''}>
              {skill.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground font-medium">
              <span>Overall Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <BookOpen size={14} />
              <span>{completedTopics}/{totalTopics} topics</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              <span>Started {format(new Date(skill.createdAt), 'MMM d, yyyy')}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="pt-0 flex justify-end">
          <ChevronRight className="text-muted-foreground group-hover:text-primary translate-x-0 group-hover:translate-x-1 transition-all" size={20} />
        </CardFooter>
      </Card>
    </Link>
  );
}
