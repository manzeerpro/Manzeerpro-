import { useState } from 'react';
import { ArrowRight, ChevronDown, Mail, Star, User } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface StoreOverviewProps {
  onOpenCourses: () => void;
  onOpenAuth: () => void;
  completedCount: number;
  totalLessons: number;
  isSignedIn: boolean;
}

export function StoreOverview({
  onOpenCourses,
  onOpenAuth,
  completedCount,
  totalLessons,
  isSignedIn,
}: StoreOverviewProps) {
  const [aboutExpanded, setAboutExpanded] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <BrandLogo size="lg" />
          <div className="flex-1 min-w-0 space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              AI 2K27: Learn AI
            </h1>
            <p className="text-sm font-semibold text-brand-600 font-tamil">
              tutor_manzeerpro · ஆழமான தமிழ் விளக்கங்களுடன்
            </p>
            <p className="text-sm text-slate-600">
              Beginner friendly · Interactive lessons · Verifiable completion certificate
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-slate-200 py-4 border-y border-slate-100 text-center tabular-nums">
          <div>
            <div className="text-base sm:text-lg font-extrabold text-slate-900 inline-flex items-center gap-1">
              <span>4.9</span>
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
            <div className="text-xs text-slate-500 mt-0.5">128K reviews</div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-extrabold text-slate-900">4 Modules</div>
            <div className="text-xs text-slate-500 font-tamil mt-0.5">
              {totalLessons} தமிழ் Lessons
            </div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-extrabold text-slate-900">5 min/day</div>
            <div className="text-xs text-slate-500 mt-0.5">
              {completedCount}/{totalLessons} done
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onOpenCourses}
            className="w-full py-3 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <span>Open Study App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            className="w-full py-3 px-5 rounded-xl bg-brand-50 hover:bg-brand-100 border border-brand-100 text-brand-700 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            {isSignedIn ? <User className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            <span>{isSignedIn ? 'View Profile' : 'Sign In with Email'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-navy-900 text-white p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-semibold text-blue-200">Module 01–04</div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">14 Deep Tamil Lessons</h2>
            <p className="text-xs text-blue-100 mt-1.5 font-tamil leading-relaxed">
              வரையறை, விளக்கம், Practical Prompt மற்றும் Tamil/English Voice Guide.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-brand-700 text-white p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-semibold text-blue-200">Playground</div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">AI Tool Finder &amp; Prompt Lab</h2>
            <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">
              Filter everyday AI tools and craft structured prompts with live 0–100 scoring.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-amber-700 to-navy-900 text-white p-5 flex flex-col justify-between gap-2">
          <div className="text-xs font-semibold text-amber-200">Credential</div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">tutor_manzeerpro Certificate</h2>
            <p className="text-xs text-amber-100 mt-1.5 leading-relaxed">
              Landscape A4 PNG/PDF export paired with built-in registry ID verification.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setAboutExpanded((prev) => !prev)}
          aria-expanded={aboutExpanded}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-base font-bold text-slate-900">About this course</span>
          <ChevronDown
            className={`w-5 h-5 text-slate-500 transition-transform duration-150 ${
              aboutExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>
        <p className="text-sm text-slate-600 mt-2.5 font-tamil leading-relaxed max-w-3xl">
          தொடக்கநிலையாளர்களுக்கான முழுமையான AI கற்றல் தளம். AI கருவிகள், Prompt Engineering,
          தினசரி workflows மற்றும் 2027 எதிர்காலத் திறன்களை எளிய தமிழில் கற்றுக்கொள்ளுங்கள்.
        </p>
        {aboutExpanded && (
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
            <div>
              <div className="font-bold text-slate-900">Founder &amp; Agency</div>
              <div className="mt-0.5">tutor_manzeerpro (MHD_MANZEER)</div>
            </div>
            <div>
              <div className="font-bold text-slate-900">Progress Saving</div>
              <div className="mt-0.5">Saved per email account in your browser</div>
            </div>
            <div>
              <div className="font-bold text-slate-900">Voice Guide</div>
              <div className="mt-0.5">Built-in Tamil &amp; English speech playback</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
