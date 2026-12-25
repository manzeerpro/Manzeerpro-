import type { AuthUser, ViewMode } from '../types/study';
import { getInitials } from '../utils/studyLogic';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeView: ViewMode;
  onSelectView: (view: ViewMode) => void;
  currentUser: AuthUser | null;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: ViewMode; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'courses', label: 'Courses' },
  { id: 'playground', label: 'Playground' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'certificate', label: 'Certificate' },
];

export function Header({ activeView, onSelectView, currentUser, onOpenAuth }: HeaderProps) {
  const authLabel = currentUser
    ? currentUser.isGuest
      ? 'Guest'
      : getInitials(currentUser.name)
    : 'Sign In';

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur border-b border-slate-200/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectView('overview')}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 rounded-lg"
          aria-label="AI 2K27: Learn AI Overview"
        >
          <BrandLogo size="sm" />
          <span className="text-[15px] sm:text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
            AI 2K27: Learn AI
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[17px] h-[2px] bg-brand-600 transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
            aria-label={currentUser ? `Open profile for ${currentUser.name}` : 'Sign in with email'}
          >
            {authLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
