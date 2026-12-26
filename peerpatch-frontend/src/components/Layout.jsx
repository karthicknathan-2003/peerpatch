import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import Logo from '../Logo';
import Footer from './Footer';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, PlusCircle, User, LogOut } from 'lucide-react';

// Shared nav links for desktop and mobile.
const NAV_LINKS = [
  { to: '/board', label: 'Board', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/new', label: 'New request', icon: <PlusCircle className="w-4 h-4" /> },
  { to: '/profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  // User's initials for avatar fallback.
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.username?.[0]?.toUpperCase() ?? '?';

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">

      {/* Top navbar */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-6">
          {/* Logo */}
          <Logo />
          {/* Desktop nav links */}
          <nav className="hidden md:flex items-center gap-1 ml-2">
            {NAV_LINKS.map(({ to, label, icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isActive
                    ? 'bg-violet-600/20 text-violet-300'      // active state
                    : 'text-zinc-400 hover:text-white hover:bg-white/5' // idle
                  }`
                }
              >
                {icon}
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right side: notifications and user menu */}
          <div className="ml-auto flex items-center gap-3">
            {/* Notification bell */}
            <NotificationBell />
            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user?.avatarUrl} alt={user?.username} />
                    <AvatarFallback className="bg-brand-gradient text-white text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-48 bg-zinc-900 border border-white/10 text-white"
              >
                {/* Username label */}
                <div className="px-3 py-2">
                  <p className="text-sm font-medium truncate">{user?.name || user?.username}</p>
                  <p className="text-xs text-zinc-500 truncate">@{user?.username}</p>
                </div>

                <DropdownMenuSeparator className="bg-white/10" />

                <DropdownMenuItem
                  onClick={() => navigate('/profile')}
                  className="gap-2 text-zinc-300 hover:text-white focus:text-white focus:bg-white/10 cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  Profile
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-white/10" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="gap-2 text-red-400 hover:text-red-300 focus:text-red-300 focus:bg-red-500/10 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      {/* Mobile bottom nav (desktop uses the top nav) */}
      <nav className="md:hidden sticky bottom-0 z-50 border-t border-white/5 bg-zinc-950/90 backdrop-blur-md">
        <div className="flex items-center justify-around h-14 px-2">
          {NAV_LINKS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-4 py-1 rounded-lg text-xs transition-colors ${isActive ? 'text-violet-400' : 'text-zinc-500'
                }`
              }
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

    </div>
  );
}