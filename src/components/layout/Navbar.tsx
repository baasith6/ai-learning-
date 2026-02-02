import Link from 'next/link';
import { BrainCircuit, LayoutDashboard, ListTodo } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-1.5 rounded-lg text-white group-hover:bg-secondary transition-colors">
            <BrainCircuit size={24} />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-primary">SkillAI</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link href="/skills" className="flex items-center gap-1.5 text-sm font-medium hover:text-primary transition-colors">
            <ListTodo size={18} />
            <span>My Skills</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
