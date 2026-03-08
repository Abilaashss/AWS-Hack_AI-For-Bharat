'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Calendar, TrendingUp, Users, FileText, MousePointerClick, RefreshCw } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AnalyticsPage() {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
                    <p className="text-muted-foreground">
                        Track engagement and generation metrics across your team.
                    </p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Select defaultValue="7d">
                        <SelectTrigger className="w-[140px]">
                            <Calendar className="mr-2 h-4 w-4" />
                            <SelectValue placeholder="Select Range" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7d">Last 7 Days</SelectItem>
                            <SelectItem value="30d">Last 30 Days</SelectItem>
                            <SelectItem value="90d">Last 3 Months</SelectItem>
                            <SelectItem value="all">All Time</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" className="w-full sm:w-auto">
                        <Download className="mr-2 h-4 w-4" /> Export
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total AI Generations</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">1,248</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            <span className="text-green-500 font-medium">+14.2%</span> from last week
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Collaborators</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">34</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            <span className="text-green-500 font-medium">+2</span> from last week
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Published Content</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">142</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            <span className="text-green-500 font-medium">+18.1%</span> from last week
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Top Feature Usage</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Design Co-Pilot</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            42% of total generations
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-1 lg:col-span-4">
                    <CardHeader>
                        <CardTitle>Generation Trends</CardTitle>
                        <CardDescription>
                            AI processing requests over time.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px] flex items-center justify-center border-t border-muted bg-muted/10 relative">
                        <div className="absolute inset-0 p-6 flex items-end justify-between px-12 gap-2 opacity-50">
                            {/* Mock chart bars */}
                            {[40, 60, 45, 80, 55, 90, 100].map((h, i) => (
                                <div key={i} className="w-full bg-primary/20 rounded-t-sm relative group" style={{ height: `${h}%` }}>
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs p-1 rounded shadow">
                                        {h * 2}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="relative z-10 text-muted-foreground font-mono text-sm opacity-50 text-center w-full mt-4">
                            [ Interactive Chart Canvas ]
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1 lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>
                            Latest platform events from the team.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            {[
                                { name: 'Sarah J.', action: 'published', item: 'Q3 Marketing Strategy', time: '10 mins ago', type: 'publish' },
                                { name: 'Mike T.', action: 'generated', item: 'Brand Persona Draft', time: '2 hours ago', type: 'generate' },
                                { name: 'System', action: 'synced', item: 'Project Metadata Update', time: '5 hours ago', type: 'sync' },
                                { name: 'Alice R.', action: 'exported', item: 'Campaign Analytics Report', time: '1 day ago', type: 'export' },
                                { name: 'Sarah J.', action: 'edited', item: 'Homepage Copy V2', time: '2 days ago', type: 'edit' },
                            ].map((event, i) => (
                                <div key={i} className="flex items-start gap-4">
                                    <div className={`mt-0.5 rounded-full p-1.5 ${event.type === 'publish' ? 'bg-green-500/10 text-green-500' :
                                        event.type === 'generate' ? 'bg-blue-500/10 text-blue-500' :
                                            event.type === 'export' ? 'bg-amber-500/10 text-amber-500' :
                                                'bg-muted text-muted-foreground'
                                        }`}>
                                        {event.type === 'publish' && <TrendingUp className="h-3 w-3" />}
                                        {event.type === 'generate' && <FileText className="h-3 w-3" />}
                                        {event.type === 'export' && <Download className="h-3 w-3" />}
                                        {(event.type === 'sync' || event.type === 'edit') && <RefreshCw className="h-3 w-3" />}
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                        <p className="text-sm font-medium leading-none">
                                            {event.name} {event.action}
                                        </p>
                                        <p className="text-sm text-foreground/80">
                                            "{event.item}"
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {event.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
