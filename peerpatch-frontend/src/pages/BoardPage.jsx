import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Skeleton } from '../components/ui/skeleton';
import RequestCard from '../components/RequestCard';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Search, SlidersHorizontal, Inbox } from 'lucide-react';

export default function BoardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests]       = useState([]);
  const [techStacks, setTechStacks]   = useState([]);
  const [selectedStack, setSelected]  = useState(null); // active filter chip
  const [search, setSearch]           = useState('');
  const [loading, setLoading]         = useState(true);

  // Load open requests + tech stacks on mount
  useEffect(() => {
    const load = async () => {
      const [reqRes, stackRes] = await Promise.allSettled([
        api.get('/requests?status=OPEN'),
        api.get('/tech-stacks'),
      ]);
      if (reqRes.status === 'fulfilled') setRequests(reqRes.value.data);
      if (stackRes.status === 'fulfilled') setTechStacks(stackRes.value.data);
      setLoading(false);
    };
    load();
  }, []);

  // Filter requests by selected stack and search text
  const filtered = requests.filter(r => {
    const matchStack = !selectedStack ||
      r.tags?.some(t => t.toLowerCase() === selectedStack.toLowerCase());
    const matchSearch = !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.repoName?.toLowerCase().includes(search.toLowerCase());
    return matchStack && matchSearch;
  });

  // Split requests into matched for the current user vs. all others
  // "Matched" = any tag overlaps with the user's skills
  const userSkills = new Set(user?.skills?.map(s => s.techStack?.name?.toLowerCase()) ?? []);
  const matched  = filtered.filter(r =>
    r.tags?.some(t => userSkills.has(t.toLowerCase()))
  );
  const others   = filtered.filter(r =>
    !r.tags?.some(t => userSkills.has(t.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Review board</h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm mt-1">
            {loading ? '…' : `${requests.length} open request${requests.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
          <Input
            placeholder="Search requests…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-white dark:bg-white/5 border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-500 focus-visible:ring-violet-500"
          />
        </div>
      </div>

      {/* Stack filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <SlidersHorizontal className="w-4 h-4 text-zinc-500 shrink-0" />

        {/* "All" chip */}
        <button
          onClick={() => setSelected(null)}
          className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
            !selectedStack
              ? 'bg-violet-600/15 border-violet-500/40 text-violet-700 dark:bg-violet-600/30 dark:border-violet-500/50 dark:text-violet-300'
              : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:bg-white/5 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white dark:hover:border-white/20'
          }`}
        >
          All
        </button>

        {/* One chip per tech stack */}
        {techStacks.map(ts => (
          <button
            key={ts.id}
            onClick={() => setSelected(prev => prev === ts.name ? null : ts.name)}
            className={`px-3 py-1 rounded-full text-sm font-medium border transition-colors ${
              selectedStack === ts.name
                ? 'bg-violet-600/15 border-violet-500/40 text-violet-700 dark:bg-violet-600/30 dark:border-violet-500/50 dark:text-violet-300'
                : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 dark:bg-white/5 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white dark:hover:border-white/20'
            }`}
          >
            {ts.name}
          </button>
        ))}
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-3">
              <Skeleton className="h-4 w-3/4 bg-zinc-200 dark:bg-white/5" />
              <Skeleton className="h-3 w-1/2 bg-zinc-200 dark:bg-white/5" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-white/5" />
                <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-white/5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Matched for you */}
      {!loading && matched.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Matched for you</h2>
            <Badge className="bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-violet-300 border-violet-500/30 text-xs hover:bg-violet-600/20">
              {matched.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matched.map(r => (
              <RequestCard key={r.id} request={r} highlighted />
            ))}
          </div>
        </section>
      )}

      {/* All other open requests */}
      {!loading && others.length > 0 && (
        <section className="space-y-3">
          {/* Only show the section label if there's also a "matched" section */}
          {matched.length > 0 && (
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">All open requests</h2>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {others.map(r => (
              <RequestCard key={r.id} request={r} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 flex items-center justify-center">
            <Inbox className="w-7 h-7 text-zinc-500" />
          </div>
          <div>
            <p className="font-semibold text-zinc-700 dark:text-zinc-300">No requests found</p>
            <p className="text-zinc-500 text-sm mt-1">
              {search || selectedStack
                ? 'Try clearing your filters'
                : 'Be the first to submit a review request'}
            </p>
          </div>
          {!search && !selectedStack && (
            <Button
              onClick={() => navigate('/new')}
              className="bg-brand-gradient hover:opacity-90 text-white mt-2"
            >
              New request
            </Button>
          )}
        </div>
      )}

    </div>
  );
}