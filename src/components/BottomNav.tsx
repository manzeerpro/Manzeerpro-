import { Award, BookOpen, BrainCircuit, Compass, FlaskConical } from 'lucide-react';
import type { ViewMode } from '../types/study';

interface BottomNavProps {
  activeView: ViewMode;
  onSelectView: (view: ViewMode) => void;
}

const ITEMS: { id: ViewMode; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Store', icon: Compass },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'playground', label: 'Lab', icon: FlaskConical },
  { id: 'quiz', label: 'Quiz', icon: BrainCircuit },
  { id: 'certificate', label: 'Cert', icon: Award },
];

export function BottomNav({ activeView, onSelectView }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200"
    >
      <div className="grid grid-cols-5 h-[58px] px-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 1.9} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
