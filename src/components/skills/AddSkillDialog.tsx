"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createSkillFromAI } from '@/lib/firebase/store';
import { Sparkles, Loader2, Plus } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function AddSkillDialog() {
  const [skillName, setSkillName] = useState('');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleGenerate = async () => {
    if (!skillName.trim()) {
      toast({ title: "Please enter a skill", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const newSkill = await createSkillFromAI(skillName);
      toast({ title: "Skill Roadmap Generated!", description: `We've created a custom path for ${skillName}.` });
      setOpen(false);
      setSkillName('');
      router.push(`/skills/${newSkill.id}`);
    } catch (error) {
      console.error(error);
      toast({ title: "Generation failed", description: "There was an error generating the roadmap. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="font-semibold shadow-lg shadow-primary/20">
          <Plus className="mr-2" size={18} />
          New Skill
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Start New Journey</DialogTitle>
          <DialogDescription>
            Enter a skill you want to master. Our AI will curate milestones, topics, and resources for you.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="skill">Skill Name</Label>
            <Input
              id="skill"
              placeholder="e.g. Modern Web Development, Piano, Quantum Physics"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              disabled={loading}
              autoFocus
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleGenerate} disabled={loading} className="min-w-[140px] bg-secondary hover:bg-secondary/90">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Curating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2" size={18} />
                Generate Path
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
