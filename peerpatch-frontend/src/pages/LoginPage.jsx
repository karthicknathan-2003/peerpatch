import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { ArrowLeft, GitPullRequest, MessageSquareCode, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../Logo';
import GitHubIcon from '../components/GitHubIcon';
import ThemeToggle from '../components/ThemeToggle';

// Feature highlights shown beside the login card.
const PERKS = [
    { icon: <GitPullRequest className="w-4 h-4 text-violet-400" />, text: 'PR-style split diff' },
    { icon: <MessageSquareCode className="w-4 h-4 text-purple-400" />, text: 'Inline threaded comments' },
    { icon: <Star className="w-4 h-4 text-pink-400" />, text: 'Reputation-ranked reviewers' },
];

// Decorative background glow orb.
function GlowOrb({ className }) {
    return (
        <div
            aria-hidden="true"
            className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`}
        />
    );
}

export default function LoginPage() {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    // Redirect authenticated users straight to the board.
    useEffect(() => {
        if (!loading && user) navigate('/board', { replace: true });
    }, [user, loading, navigate]);

    // Wait for silent token refresh before rendering.
    if (loading) return null;

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white flex flex-col overflow-x-hidden">
            {/* Minimal top navbar */}
            <header className="shrink-0 border-b border-zinc-200 dark:border-white/5 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                    <Link to="/">
                        <Logo />
                    </Link>
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Link to="/">
                            <Button variant="ghost" size="sm" className="text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/5 gap-1.5">
                                <ArrowLeft className="w-4 h-4" />
                                Back to home
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Two-column layout: pitch on the left, login card on the right */}
            <main className="flex-1 flex items-center justify-center px-4 py-12 lg:py-16">
                <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

                    {/* Left column: brand pitch (desktop only) */}
                    <div className="relative hidden lg:block">
                        <GlowOrb className="w-72 h-72 bg-violet-600 -top-16 -left-16" />
                        <GlowOrb className="w-56 h-56 bg-pink-600 bottom-0 right-0" />

                        <div className="relative space-y-6">
                            <Badge className="bg-violet-600/20 text-violet-300 border-violet-500/30 hover:bg-violet-600/20">
                                Free reviews in R1
                            </Badge>

                            <h1 className="text-4xl font-bold leading-tight">
                                Peer review{' '}
                                <span className="bg-brand-gradient bg-clip-text text-transparent">
                                    for your code.
                                </span>
                            </h1>

                            <p className="text-zinc-400 leading-relaxed">
                                Submit a Git branch. Get real inline reviews from experienced
                                developers, PR-style with verdicts. No teammates required.
                            </p>

                            {/* Feature list */}
                            <div className="space-y-3 pt-2">
                                {PERKS.map(({ icon, text }) => (
                                    <div
                                        key={text}
                                        className="flex items-center gap-3 glass-card px-4 py-3"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                            {icon}
                                        </div>
                                        <span className="text-sm text-zinc-300">{text}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Sample review verdict card */}
                            <div className="glass-card p-4 mt-4 space-y-3">
                                <p className="text-xs text-zinc-500 uppercase tracking-widest">
                                    Sample review verdict
                                </p>
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-green-600/20 text-green-300 border-green-500/30 hover:bg-green-600/20 text-xs">
                                        APPROVED
                                    </Badge>
                                    <span className="text-zinc-400 text-xs">auth-flow branch · 2 threads</span>
                                </div>
                                <p className="text-zinc-400 text-sm leading-relaxed">
                                    "JWT filter placement is correct. Token rotation on refresh
                                    is a solid security call. Left one suggestion on the cookie path."
                                </p>
                                <div className="flex items-center gap-2 pt-1">
                                    <div className="w-6 h-6 rounded-full bg-brand-gradient flex items-center justify-center text-xs font-bold shrink-0">
                                        A
                                    </div>
                                    <span className="text-xs text-zinc-500">Admin · 248 rep</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right column: login card */}
                    <div className="w-full max-w-sm mx-auto lg:mx-0 lg:ml-auto">
                        {/* Mobile logo shown when left column is hidden */}
                        <div className="flex justify-center mb-8 lg:hidden">
                            <Logo />
                        </div>

                        <div className="glass-card p-8 space-y-6">
                            <div className="text-center space-y-1">
                                <h2 className="text-xl font-bold">Welcome to PeerPatch</h2>
                                <p className="text-zinc-400 text-sm">
                                    Sign in to submit or review code
                                </p>
                            </div>

                            <Separator className="bg-white/5" />

                            {/* GitHub OAuth sign-in trigger */}
                            <a
                                href="/oauth2/authorization/github"
                                className="block"
                                aria-label="Sign in with GitHub"
                            >
                                <Button
                                    size="lg"
                                    className="w-full h-11 bg-brand-gradient hover:opacity-90 text-white font-semibold gap-3 shadow-lg shadow-violet-900/40 transition-opacity"
                                >
                                    <GitHubIcon className="w-5 h-5 shrink-0" />
                                    Continue with GitHub
                                </Button>
                            </a>

                            <p className="text-center text-xs text-zinc-500 leading-relaxed">
                                We request{' '}
                                <span className="text-zinc-400">read:user, user:email</span>
                                {' '}and{' '}
                                <span className="text-zinc-400">public_repo</span>
                                {' '}(public repositories only).
                                We never touch your private repos.
                            </p>

                            <Separator className="bg-white/5 lg:hidden" />

                            {/* Mobile-only perks list */}
                            <div className="lg:hidden space-y-2.5">
                                {PERKS.map(({ icon, text }) => (
                                    <div key={text} className="flex items-center gap-2.5 text-sm text-zinc-400">
                                        <span className="shrink-0">{icon}</span>
                                        <span>{text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="shrink-0 border-t border-white/5 py-5 px-4">
                <div className="max-w-6xl mx-auto text-center text-xs text-zinc-600">
                    PeerPatch · Peer review for your code.
                </div>
            </footer>
        </div>
    );
}