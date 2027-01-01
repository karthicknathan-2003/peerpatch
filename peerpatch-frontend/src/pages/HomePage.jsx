import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Card, CardContent } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import {
    MessageSquareCode,
    Star,
    Users,
    Zap,
    ShieldCheck,
    ArrowRight,
    GitPullRequest,
} from 'lucide-react';
import Logo from '../Logo';
import Footer from '../components/Footer';
import GitHubIcon from '../components/GitHubIcon';
import ThemeToggle from '../components/ThemeToggle';

// Steps shown in the "How it works" section.
const STEPS = [
    {
        num: '01',
        icon: <GitPullRequest className="w-6 h-6" />,
        title: 'Submit your branch',
        desc: 'Point PeerPatch at any public GitHub repo. We diff your feature branch against main, up to 500 changed lines per request.',
    },
    {
        num: '02',
        icon: <Users className="w-6 h-6" />,
        title: 'Get matched with reviewers',
        desc: 'We surface your request to the top matching reviewers based on their stack, experience, and reputation, with no cold-posting.',
    },
    {
        num: '03',
        icon: <MessageSquareCode className="w-6 h-6" />,
        title: 'Review like a real PR',
        desc: 'Reviewers leave inline threaded comments on exact diff lines. You reply, resolve, and iterate just like a team PR workflow.',
    },
];

// Feature cards displayed in the 3-column grid.
const FEATURES = [
    {
        icon: <GitPullRequest className="w-5 h-5 text-violet-400" />,
        title: 'PR-style split diff',
        desc: 'Monaco-powered side-by-side diff. Base branch on the left, your changes on the right. Exactly what you are used to.',
        tags: ['Monaco Editor', 'Split view'],
    },
    {
        icon: <MessageSquareCode className="w-5 h-5 text-purple-400" />,
        title: 'Inline threaded comments',
        desc: 'Click any line to open a thread. Reply, resolve, and reopen in context without switching tabs.',
        tags: ['Line-level', 'Threaded', 'Resolve'],
    },
    {
        icon: <Star className="w-5 h-5 text-pink-400" />,
        title: 'Reputation that means something',
        desc: 'Reviewers earn points for helpful comments and completed reviews. Authors see reviewer scores to prioritize quality over quantity.',
        tags: ['Points', 'Verdicts', 'Helpful marks'],
    },
    {
        icon: <Zap className="w-5 h-5 text-yellow-400" />,
        title: 'Smart reviewer matching',
        desc: 'Your request is surfaced to reviewers who actually know your stack, not just whoever happens to be online.',
        tags: ['Stack match', 'Reputation weighted'],
    },
    {
        icon: <ShieldCheck className="w-5 h-5 text-green-400" />,
        title: 'Structured verdicts',
        desc: 'Every review ends with a clear verdict: APPROVED, SUGGESTIONS, or NEEDS CHANGES, with no ambiguous one-liners.',
        tags: ['Verdict', 'Summary required'],
    },
    {
        icon: <Users className="w-5 h-5 text-blue-400" />,
        title: 'Up to 3 reviewers per request',
        desc: 'Get multiple perspectives on the same change. Each reviewer submits their own independent verdict.',
        tags: ['Multi-reviewer', 'Independent'],
    },
];

const STACKS = ['React', 'Spring Boot', 'Next.js', 'Node.js', 'TypeScript', 'Python', 'Go', 'Rust', 'Vue', 'Django'];

const STATS = [
    { value: 'Free', label: 'All R1 reviews' },
    { value: '500', label: 'Max lines per review' },
    { value: 'PR-style', label: 'Diff experience' },
    { value: 'Public', label: 'Repos only (R1)' },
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

export default function HomePage() {
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white overflow-x-hidden">
            {/* Top navigation bar */}
            <header className="sticky top-0 z-50 border-b border-zinc-200 dark:border-white/5 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
                <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                    <Logo />
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        <Link to="/login">
                            <Button size="sm" className="bg-violet-600 hover:bg-violet-500 text-white gap-2 px-3">
                                <GitHubIcon className="w-4 h-4" />
                                Sign in with GitHub
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero section */}
            <section className="relative pt-24 pb-20 px-4 text-center overflow-hidden">
                <GlowOrb className="w-96 h-96 bg-violet-600 -top-20 -left-20" />
                <GlowOrb className="w-80 h-80 bg-purple-600 top-10 right-0" />
                <GlowOrb className="w-64 h-64 bg-pink-600 bottom-0 left-1/2 -translate-x-1/2" />

                <div className="relative max-w-4xl mx-auto animate-fade-up">
                    <Badge className="mb-6 bg-violet-600/20 text-violet-300 border-violet-500/30 hover:bg-violet-600/20">
                        Free reviews in R1 · Public repos · GitHub login
                    </Badge>

                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6">
                        Peer review{' '}
                        <span className="bg-brand-gradient bg-clip-text text-transparent">
                            for your code.
                        </span>
                    </h1>

                    <p className="text-zinc-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                        No teammates? No problem. Submit a Git branch and get real,
                        structured inline reviews from experienced developers.
                    </p>

                    {/* Primary and secondary call-to-action buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link to="/login" className="w-full sm:w-auto">
                            <Button
                                size="lg"
                                className="w-full sm:w-auto h-11 px-6 bg-brand-gradient hover:opacity-90 text-white gap-2 font-semibold shadow-lg shadow-violet-900/40"
                            >
                                <GitHubIcon className="w-5 h-5" />
                                Get a free review
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </Link>
                        <Link to="/board" className="w-full sm:w-auto">
                            <Button
                                size="lg"
                                variant="outline"
                                className="w-full sm:w-auto h-11 px-6 border-white/10 bg-white/5 hover:bg-white/10 text-white"
                            >
                                Browse open requests
                            </Button>
                        </Link>
                    </div>

                    {/* Supported tech stack badges */}
                    <div className="mt-12 flex flex-wrap justify-center gap-2">
                        {STACKS.map((stack) => (
                            <Badge
                                key={stack}
                                variant="secondary"
                                className="bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-white/20 transition-colors"
                            >
                                {stack}
                            </Badge>
                        ))}
                    </div>
                </div>
            </section>

            {/* Quick stats strip */}
            <section className="border-y border-white/5 bg-white/[0.02] py-10 px-4">
                <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    {STATS.map(({ value, label }) => (
                        <div key={label}>
                            <div className="text-2xl font-bold bg-brand-gradient bg-clip-text text-transparent">
                                {value}
                            </div>
                            <div className="text-sm text-zinc-500 mt-1">{label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* How it works section */}
            <section className="py-24 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <Badge className="mb-3 bg-violet-600/20 text-violet-300 border-violet-500/30 hover:bg-violet-600/20">
                            How it works
                        </Badge>
                        <h2 className="text-3xl sm:text-4xl font-bold">
                            From branch to review in minutes
                        </h2>
                        <p className="text-zinc-400 mt-3 max-w-xl mx-auto">
                            Three steps. No setup. No waiting for teammates to be online.
                        </p>
                    </div>

                    {/* 3-step cards with desktop connector line aligned to icon center */}
                    <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div
                            aria-hidden="true"
                            className="hidden md:block absolute top-15 left-[calc(16.6%+1rem)] right-[calc(16.6%+1rem)] h-px bg-gradient-to-r from-violet-600/0 via-violet-500/50 to-violet-600/0"
                        />

                        {STEPS.map(({ num, icon, title, desc }) => (
                            <div key={num} className="glass-card p-6 relative flex flex-col">
                                <div className="absolute -top-3 left-6 bg-brand-gradient text-white text-xs font-bold px-3 py-1 rounded-full">
                                    {num}
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-4 mt-3 shrink-0">
                                    {icon}
                                </div>
                                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                                <p className="text-zinc-400 text-sm leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5 max-w-6xl mx-auto" />

            {/* Features grid section */}
            <section className="py-24 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <Badge className="mb-3 bg-violet-600/20 text-violet-300 border-violet-500/30 hover:bg-violet-600/20">
                            Features
                        </Badge>
                        <h2 className="text-3xl sm:text-4xl font-bold">
                            Built for solo devs and freelancers
                        </h2>
                        <p className="text-zinc-400 mt-3 max-w-xl mx-auto">
                            Everything you get in a team PR review, without needing a team.
                        </p>
                    </div>

                    {/* Equal-height feature cards with tags pinned to the bottom */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {FEATURES.map(({ icon, title, desc, tags }) => (
                            <Card
                                key={title}
                                className="glass-card py-0 bg-transparent border-white/10 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 group"
                            >
                                <CardContent className="p-6 flex flex-col h-full">
                                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:border-white/20 transition-colors shrink-0">
                                        {icon}
                                    </div>
                                    <h3 className="font-semibold mb-2">{title}</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed mb-4">{desc}</p>
                                    <div className="flex flex-wrap gap-1.5 mt-auto">
                                        {tags.map((tag) => (
                                            <Badge
                                                key={tag}
                                                variant="secondary"
                                                className="text-xs bg-white/5 border border-white/10 text-zinc-400"
                                            >
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            <Separator className="bg-white/5 max-w-6xl mx-auto" />

            {/* Reviewer reputation section */}
            <section className="py-24 px-4">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <Badge className="mb-4 bg-pink-600/20 text-pink-300 border-pink-500/30 hover:bg-pink-600/20">
                            For reviewers
                        </Badge>
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4 leading-tight">
                            Build your reputation.{' '}
                            <span className="bg-brand-gradient bg-clip-text text-transparent">
                                One review at a time.
                            </span>
                        </h2>
                        <p className="text-zinc-400 leading-relaxed mb-6">
                            Every helpful comment, every resolved thread, every completed
                            review earns you reputation points. Your score is public,
                            giving authors a real signal of expertise before they pick you.
                        </p>

                        {/* Reputation points breakdown */}
                        <div className="space-y-3">
                            {[
                                { action: 'Thread resolved', pts: '+2 pts', color: 'text-violet-400' },
                                { action: 'Comment marked helpful', pts: '+5 pts', color: 'text-purple-400' },
                                { action: 'Review completed', pts: '+10 pts', color: 'text-pink-400' },
                            ].map(({ action, pts, color }) => (
                                <div key={action} className="flex items-center justify-between glass-card px-4 py-3">
                                    <span className="text-sm text-zinc-300">{action}</span>
                                    <span className={`text-sm font-bold ${color}`}>{pts}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sample reviewer profile preview */}
                    <div className="glass-card p-6 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-brand-gradient flex items-center justify-center font-bold text-lg shrink-0">
                                A
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold truncate">Admin</p>
                                <p className="text-xs text-zinc-400">Spring Boot | React | 4 yrs</p>
                            </div>
                            <Badge className="ml-auto shrink-0 bg-green-600/20 text-green-300 border-green-500/30 hover:bg-green-600/20">
                                Available
                            </Badge>
                        </div>

                        <Separator className="bg-white/5" />

                        <div className="grid grid-cols-3 gap-3 text-center">
                            {[
                                { v: '248', l: 'Reputation' },
                                { v: '12', l: 'Reviews' },
                                { v: '94%', l: 'Helpful rate' },
                            ].map(({ v, l }) => (
                                <div key={l} className="bg-white/5 rounded-lg py-3">
                                    <div className="font-bold text-lg bg-brand-gradient bg-clip-text text-transparent">{v}</div>
                                    <div className="text-xs text-zinc-500 mt-0.5">{l}</div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-white/5 rounded-lg p-3 text-sm">
                            <div className="flex items-center gap-2 mb-1">
                                <Badge className="bg-green-600/20 text-green-300 border-green-500/30 hover:bg-green-600/20 text-xs">
                                    APPROVED
                                </Badge>
                                <span className="text-zinc-400 text-xs">on auth-flow branch</span>
                            </div>
                            <p className="text-zinc-400 text-xs leading-relaxed">
                                "Clean separation of concerns. JWT filter placement is correct..."
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bottom call-to-action */}
            <section className="relative py-24 px-4 text-center overflow-hidden">
                <GlowOrb className="w-96 h-96 bg-violet-600 top-0 left-1/2 -translate-x-1/2" />
                <div className="relative max-w-2xl mx-auto glass-card py-16 px-8">
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                        Ready to get reviewed?
                    </h2>
                    <p className="text-zinc-400 mb-8">
                        Sign in with GitHub, pick a branch, and have a real reviewer
                        looking at your code today. Free in R1.
                    </p>
                    <Link to="/login" className="inline-block">
                        <Button
                            size="lg"
                            className="h-11 px-6 bg-brand-gradient hover:opacity-90 text-white gap-2 font-semibold shadow-xl shadow-violet-900/40"
                        >
                            <GitHubIcon className="w-5 h-5" />
                            Start with GitHub
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <Footer />
        </div>
    );
}