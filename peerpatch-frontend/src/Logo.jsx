export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2">
      {/* Icon mark: P with a patch */}
      <div className="w-7 h-7 rounded-lg bg-brand-gradient flex items-center justify-center font-bold text-white text-sm">
        P
      </div>
      {/* Wordmark (hidden in compact mode) */}
      {!compact && (
        <span className="font-bold text-zinc-900 dark:text-white tracking-tight">
          Peer<span className="text-violet-600 dark:text-violet-400">Patch</span>
        </span>
      )}
    </div>
  );
}