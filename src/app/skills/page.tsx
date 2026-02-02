"use client"

import { useEffect, useState } from 'react';
import { getStoredSkills } from '@/lib/firebase/store';
import { Skill } from '@/lib/firebase/models';
import { SkillCard } from '@/components/skills/SkillCard';
import { AddSkillDialog } from '@/components/skills/AddSkillDialog';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setSkills(getStoredSkills());
  }, []);

  const filteredSkills = skills.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto p-6 space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold text-primary">My Learning Library</h1>
          <p className="text-muted-foreground mt-1">Manage all your curated learning paths.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input 
              placeholder="Search skills..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <AddSkillDialog />
        </div>
      </header>

      {filteredSkills.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl border-2 border-dashed">
          <p className="text-muted-foreground">No skills found. Start by adding a new one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredSkills.map(skill => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      )}
    </div>
  );
}
