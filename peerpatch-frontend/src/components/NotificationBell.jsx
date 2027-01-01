import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import api from '../api/api';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Poll every 30 seconds
  useEffect(() => {
    const fetch = () => {
      api.get('/me/notifications')
         .then(r => setNotifications(r.data))
         .catch(() => {}); // silent fail so a network hiccup does not break the UI
    };
    fetch();
    const id = setInterval(fetch, 30_000);
    return () => clearInterval(id);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifications.filter(n => !n.read).length;

  const markRead = async (id) => {
    await api.post(`/notifications/${id}/read`).catch(() => {});
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(o => !o)}
        className="relative text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/5"
        aria-label={`${unread} unread notifications`}
      >
        <Bell className="w-5 h-5" />
        {/* Unread badge */}
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] glass-card bg-white/95 dark:bg-zinc-900/95 shadow-xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-white/5">
            <span className="text-sm font-semibold">Notifications</span>
            {unread > 0 && (
              <Badge className="bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-violet-300 border-violet-500/30 text-xs hover:bg-violet-600/20">
                {unread} new
              </Badge>
            )}
          </div>

          {/* List */}
          <div className="max-h-72 overflow-y-auto divide-y divide-zinc-200 dark:divide-white/5">
            {notifications.length === 0 ? (
              <p className="text-center text-zinc-500 text-sm py-8">
                No notifications yet
              </p>
            ) : (
              notifications.map(n => (
                <button
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-white/5 ${
                    n.read ? 'text-zinc-500' : 'text-zinc-900 dark:text-zinc-200'
                  }`}
                >
                  {/* Unread dot */}
                  <div className="flex items-start gap-2">
                    {!n.read && (
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-violet-500 dark:bg-violet-400 shrink-0" />
                    )}
                    <span className={n.read ? 'ml-3.5' : ''}>{n.message}</span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-600 mt-1 ml-3.5">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}