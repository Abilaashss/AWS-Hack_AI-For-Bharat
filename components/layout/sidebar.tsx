'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    Repeat,
    Users,
    Lightbulb,
    Palette,
    MessageSquare,
    Settings,
    FileText,
    BarChart,
    Share,
    CheckCircle,
} from 'lucide-react';

const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Perspective Shift', href: '/perspective-shift', icon: Repeat },
    { name: 'Personalization', href: '/personalization', icon: Users },
    { name: 'Half-Thought Mode', href: '/half-thought', icon: Lightbulb },
    { name: 'Design Co-Pilot', href: '/design-copilot', icon: Palette },
    { name: 'Collaboration', href: '/collaboration', icon: MessageSquare },
    { name: 'Content Library', href: '/content', icon: FileText },
    { name: 'Analytics', href: '/analytics', icon: BarChart },
    { name: 'Publish', href: '/publish', icon: Share },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <div className="flex h-full w-64 flex-col gap-4 bg-white border-r border-gray-200 px-4 py-6">
            <div className="flex items-center gap-2 px-2 font-bold text-xl text-primary-600 mb-6">
                <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                    KIRO AI
                </span>
            </div>

            <nav className="flex flex-1 flex-col gap-1">
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-primary-50 text-primary-700'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            )}
                        >
                            <item.icon
                                className={cn(
                                    'h-5 w-5 flex-shrink-0',
                                    isActive ? 'text-primary-700' : 'text-gray-400'
                                )}
                                aria-hidden="true"
                            />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto">
                <Link
                    href="/settings"
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
                >
                    <Settings className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    Settings
                </Link>
            </div>
        </div>
    );
}
