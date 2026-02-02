"use client"

import { useEffect, useState } from 'react';
import { getStoredSkills } from '@/lib/firebase/store';
import { Skill } from '@/lib/firebase/models';
import { SkillCard } from '@/components/skills/SkillCard';
import { AddSkillDialog } from '@/components/skills/AddSkillDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { BookMarked, Clock, Trophy, Target } from 'lucide-react';

export default function Home() {
  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    setSkills(getStoredSkills());
  }, []);

  const totalTime = skills.reduce((acc, s) => acc + s.milestones.reduce((mAcc, m) => mAcc + m.topics.reduce((tAcc, t) => tAcc + t.timeSpentMinutes, 0), 0), 0);
  const totalCompleted = skills.reduce((acc, s) => acc + s.milestones.reduce((mAcc, m) => mAcc + m.topics.filter(t => t.completed).length, 0), 0);
  const activeSkills = skills.filter(s => s.status === 'active').length;

  const chartData = skills.map(s => ({
    name: s.name.length > 10 ? s.name.substring(0, 10) + '...' : s.name,
    progress: Math.round((s.milestones.reduce((acc, m) => acc + m.topics.filter(t => t.completed).length, 0) / Math.max(1, s.milestones.reduce((acc, m) => acc + m.topics.length, 0))) * 100),
    time: s.milestones.reduce((mAcc, m) => mAcc + m.topics.reduce((tAcc, t) => tAcc + t.timeSpentMinutes, 0), 0),
  }));

  const COLORS = ['#3F51B5', '#7E57C2', '#4CAF50', '#FF9800', '#F44336'];

  return (
    <div className="container mx-auto p-6 space-y-8 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-primary">Your Progress</h1>
          <p className="text-muted-foreground mt-1">Consistency is key to mastering new skills.</p>
        </div>
        <AddSkillDialog />
      </header>

      {skills.length === 0 ? (
        <div className="bg-card border-dashed border-2 rounded-xl p-12 text-center flex flex-col items-center max-w-2xl mx-auto mt-12">
          <div className="bg-primary/10 p-4 rounded-full text-primary mb-4">
            <Target size={48} />
          </div>
          <h2 className="text-2xl font-headline font-semibold mb-2">No skills tracked yet</h2>
          <p className="text-muted-foreground mb-8">
            Start your learning journey by entering a skill you'd like to learn. 
            SkillAI will build a complete learning path for you.
          </p>
          <AddSkillDialog />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-primary text-white">
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-white/20 p-3 rounded-lg"><BookMarked /></div>
                <div>
                  <p className="text-white/70 text-sm font-medium">Total Skills</p>
                  <p className="text-3xl font-headline font-bold">{skills.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-secondary/10 p-3 rounded-lg text-secondary"><Trophy /></div>
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Topics Finished</p>
                  <p className="text-3xl font-headline font-bold">{totalCompleted}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-green-100 p-3 rounded-lg text-green-700"><Clock /></div>
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Time Spent</p>
                  <p className="text-3xl font-headline font-bold">{Math.round(totalTime / 60)}h {totalTime % 60}m</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <div className="bg-purple-100 p-3 rounded-lg text-purple-700"><Target /></div>
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Active Paths</p>
                  <p className="text-3xl font-headline font-bold">{activeSkills}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Skill Progress (%)</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ChartContainer config={{ progress: { label: "Progress", color: "hsl(var(--primary))" } }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="progress" fill="var(--color-progress)" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Study Time by Skill (Minutes)</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="time"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      label
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <section>
            <h2 className="text-2xl font-headline font-bold mb-6 text-primary flex items-center gap-2">
              <ListTodo className="text-secondary" />
              Active Learning Paths
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {skills.map(skill => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function ListTodo({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 12 2 2 4-4" /></svg>
  );
}
