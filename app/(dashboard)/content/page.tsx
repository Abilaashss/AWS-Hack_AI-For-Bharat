'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    FileText,
    Search,
    MoreVertical,
    Clock,
    CheckCircle2,
    FileEdit,
    Trash2,
    FolderOpen
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const dummyData = [
    { id: 1, title: 'Q3 Marketing Strategy - AI Outline', status: 'draft', date: '2 hours ago', format: 'markdown' },
    { id: 2, title: 'Brand Story Refinement', status: 'published', date: '1 day ago', format: 'text' },
    { id: 3, title: 'Email Campaign A/B Tests', status: 'review', date: '3 days ago', format: 'json' },
    { id: 4, title: 'Product Launch Web Copy', status: 'draft', date: '1 week ago', format: 'markdown' },
];

export default function ContentLibraryPage() {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Content Library</h1>
                    <p className="text-muted-foreground">
                        Manage, edit, and export all your generated content.
                    </p>
                </div>
                <Button>
                    <FileEdit className="mr-2 h-4 w-4" /> New Document
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input type="search" placeholder="Search content..." className="pl-8 bg-background" />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Button variant="outline" className="w-full sm:w-auto">
                        <FolderOpen className="mr-2 h-4 w-4" /> Filter
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {dummyData.map((item) => (
                    <Card key={item.id} className="hover:border-primary/50 transition-colors group cursor-pointer overflow-hidden">
                        <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between space-y-0">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-primary/10 rounded-md text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <FileText className="h-4 w-4" />
                                </div>
                                <div className="text-xs font-mono text-muted-foreground uppercase">{item.format}</div>
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 -m-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem>Edit Content</DropdownMenuItem>
                                    <DropdownMenuItem>View Details</DropdownMenuItem>
                                    <DropdownMenuItem>Export</DropdownMenuItem>
                                    <DropdownMenuItem className="text-destructive focus:text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <h3 className="font-semibold line-clamp-2 leading-snug mb-3">
                                {item.title}
                            </h3>

                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {item.date}
                                </div>
                                <div className="flex items-center gap-1 capitalize">
                                    {item.status === 'published' ? (
                                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                                    ) : item.status === 'review' ? (
                                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                                    ) : (
                                        <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                                    )}
                                    {item.status}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {/* Placeholder for "Load More" or Empty State */}
                <Card className="border-dashed bg-muted/20 hover:bg-muted/50 transition-colors cursor-pointer flex flex-col items-center justify-center p-6 min-h-[160px]">
                    <FolderOpen className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-sm font-medium text-muted-foreground">Load more content</p>
                </Card>
            </div>
        </div>
    );
}
