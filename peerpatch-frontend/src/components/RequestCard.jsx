import { Link } from 'react-router-dom';
import { Badge } from './ui/badge';
import { GitBranch, MessageSquare } from 'lucide-react';

/**
 * Compact card for a single open review request on the board.
 */
export default function RequestCard({ request, highlighted = false }) {
  const tags = request.tags ?? [];
  const branch = request.branchName || request.branch;
  const author = request.author?.username || request.authorUsername;

  return (
    <Link
      to={`/requests/${request.id}`}
      className={`block glass-card p-5 transition-colors hover:border-zinc-300 dark:hover:border-white/20 ${
        highlighted ? 'border-violet-500/40 bg-violet-500/5' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-zinc-900 dark:text-white leading-snug line-clamp-2 min-w-0">
          {request.title}
        </h3>
        {highlighted && (
          <Badge className="shrink-0 bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-violet-300 border-violet-500/30 text-xs hover:bg-violet-600/20">
            Match
          </Badge>
        )}
      </div>

      {/* Repo & branch */}
      {(request.repoName || branch) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          {request.repoName && <span className="truncate max-w-full">{request.repoName}</span>}
          {branch && (
            <span className="inline-flex items-center gap-1 text-zinc-500 truncate max-w-full">
              <GitBranch className="w-3.5 h-3.5 shrink-0" />
              {branch}
            </span>
          )}
        </div>
      )}

      {/* Tags & metadata footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 text-xs font-normal"
            >
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-500 ml-auto">
          {author && <span>@{author}</span>}
          {typeof request.commentCount === 'number' && (
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              {request.commentCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
