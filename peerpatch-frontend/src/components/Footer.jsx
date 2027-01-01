import { useState, useEffect, useRef } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Badge } from './ui/badge';
import Logo from './../Logo';

const RELEASES = [
  {
    version: 'v1.0',
    date: '26-DEC-2026',
    title: 'GitHub OAuth & Core Platform',
    items: [
      'Sign in with GitHub and silent session refresh.',
      'Public repository support and notification bell.',
    ],
  },
  {
    version: 'v1.0.1',
    date: '01-JAN-2027',
    title: 'Profile & Dark Mode Support',
    items: [
      'User profile page with editable name, username, and tech stack.',
      'Dark mode support with theme toggle button in the top navbar.',
    ],
  },
];

export default function Footer() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <footer className="border-t border-zinc-200 dark:border-white/5 py-6 px-4">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-zinc-500">
        <div className="flex items-center gap-2">
          <Logo compact />
          <span>Peer review for your code.</span>
        </div>

        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" />
            What&apos;s new
          </button>

          {open && (
            <div className="absolute bottom-full right-1/2 translate-x-1/2 sm:right-0 sm:translate-x-0 mb-2 w-72 sm:w-80 glass-card bg-white/95 dark:bg-zinc-900/95 shadow-xl z-50 overflow-hidden text-left">
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-white/5">
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">What&apos;s new</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  aria-label="Close what's new"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-zinc-200 dark:divide-white/5">
                {/* Copy before reversing so React re-renders don't mutate RELEASES and flip order back and forth. */}
                {[...RELEASES].reverse().map((rel) => (
                  <div key={rel.version} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white block">{rel.title}</span>
                        {rel.date && (
                          <span className="text-[11px] text-zinc-500">{rel.date}</span>
                        )}
                      </div>
                      <Badge className="shrink-0 bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-violet-300 border-violet-500/30 text-[10px] hover:bg-violet-600/20">
                        {rel.version}
                      </Badge>
                    </div>
                    <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400 list-disc list-inside">
                      {rel.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}