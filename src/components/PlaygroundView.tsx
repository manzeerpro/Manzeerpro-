import { useState } from 'react';
import { Check, Copy, ExternalLink, RotateCcw, Sparkles } from 'lucide-react';
import { AI_TOOLS, SAMPLE_PROMPT_PARTS } from '../data/curriculum';
import type { PromptParts, ToolCategory } from '../types/study';
import { buildPromptOutput, filterTools } from '../utils/studyLogic';
import { copyToClipboard } from '../utils/storage';

interface PlaygroundViewProps {
  toolCat: ToolCategory;
  onChangeToolCat: (cat: ToolCategory) => void;
  onLogToolUse: (toolName: string, promptScore: number) => void;
  onPromptCopied: (promptScore: number) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'writing', label: 'Writing' },
  { id: 'image', label: 'Image' },
  { id: 'coding', label: 'Coding' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'study', label: 'Study' },
];

export function PlaygroundView({
  toolCat,
  onChangeToolCat,
  onLogToolUse,
  onPromptCopied,
  onNotify,
}: PlaygroundViewProps) {
  const [parts, setParts] = useState<PromptParts>({
    role: '',
    task: '',
    context: '',
    format: '',
  });
  const [copied, setCopied] = useState(false);

  const filteredTools = filterTools(AI_TOOLS, toolCat);
  const { text: promptOutput, score, statusLabel } = buildPromptOutput(parts);

  const handleLoadSample = () => {
    setParts({ ...SAMPLE_PROMPT_PARTS });
    onNotify('Sample prompt loaded');
  };

  const handleReset = () => {
    setParts({ role: '', task: '', context: '', format: '' });
    onNotify('Prompt builder cleared');
  };

  const handleCopyPrompt = async () => {
    if (!promptOutput) {
      onNotify('Fill at least one field before copying');
      return;
    }
    const ok = await copyToClipboard(promptOutput);
    if (ok) {
      setCopied(true);
      onPromptCopied(score);
      onNotify('Prompt copied to clipboard');
      setTimeout(() => setCopied(false), 1800);
    } else {
      onNotify('Copy failed');
    }
  };

  const scoreTone =
    score === 100
      ? 'text-emerald-700'
      : score >= 50
        ? 'text-amber-700'
        : 'text-slate-600';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-brand-600">Hands-On Lab</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-0.5">
          AI Playground &amp; Prompt Studio
        </h1>
        <p className="text-sm font-tamil text-slate-600 mt-1">
          தேவைக்கு ஏற்ற AI கருவியை category மூலம் தேடி, துல்லியமான 4-Part Prompt உருவாக்குங்கள்.
        </p>
      </div>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">AI Tool Finder</h2>
            <p className="text-xs font-tamil text-slate-500 mt-0.5">
              10 curated AI tools across Writing, Image, Coding, Productivity &amp; Study.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar w-fit max-w-full">
            {CATEGORIES.map((c) => {
              const active = toolCat === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChangeToolCat(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="tool-grid">
          {filteredTools.map((tool) => (
            <div
              key={tool.name}
              className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{tool.name}</h3>
                  <span className="text-xs font-medium text-slate-500 capitalize">
                    {tool.cat}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
              </div>
              <a
                href={`https://${tool.url}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onLogToolUse(tool.name, score)}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-brand-600 hover:text-brand-700 w-fit"
              >
                <span>{tool.url}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">4-Part Prompt Builder &amp; Checker</h2>
            <p className="text-xs font-tamil text-slate-500 mt-0.5">
              Role + Task + Context + Format சேர்த்து துல்லியமான Prompt உருவாக்குங்கள்.
            </p>
          </div>
          <div
            className={`text-sm font-bold tabular-nums ${scoreTone}`}
            data-testid="prompt-score"
          >
            Score: {score}/100 · {statusLabel}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="pb-role" className="block text-xs font-semibold text-slate-700">
              Role
            </label>
            <input
              id="pb-role"
              type="text"
              value={parts.role}
              onChange={(e) => setParts((prev) => ({ ...prev, role: e.target.value }))}
              placeholder="e.g., Senior Tamil AI Mentor"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pb-task" className="block text-xs font-semibold text-slate-700">
              Task
            </label>
            <input
              id="pb-task"
              type="text"
              value={parts.task}
              onChange={(e) => setParts((prev) => ({ ...prev, task: e.target.value }))}
              placeholder="e.g., Explain RAG with a simple analogy"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pb-context" className="block text-xs font-semibold text-slate-700">
              Context
            </label>
            <input
              id="pb-context"
              type="text"
              value={parts.context}
              onChange={(e) => setParts((prev) => ({ ...prev, context: e.target.value }))}
              placeholder="e.g., Beginner, 15 minutes per day"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pb-format" className="block text-xs font-semibold text-slate-700">
              Format
            </label>
            <input
              id="pb-format"
              type="text"
              value={parts.format}
              onChange={(e) => setParts((prev) => ({ ...prev, format: e.target.value }))}
              placeholder="e.g., Clean table with one example"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl bg-navy-900 text-slate-100 p-4 font-mono text-xs sm:text-sm whitespace-pre-wrap leading-relaxed min-h-[104px]">
          {promptOutput || 'Fill the 4 fields above to generate your ready-to-use prompt.'}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Load Sample</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </section>
    </div>
  );
}
