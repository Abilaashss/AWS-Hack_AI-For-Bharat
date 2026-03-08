'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Share2, Users, RefreshCw, FileText } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CollaborationPage() {
    const [projectId, setProjectId] = useState<string>('');
    const [status, setStatus] = useState<string>('Disconnected');

    useEffect(() => {
        // This is a placeholder for actual socket initialization
        // using the /api/socket/io setup created earlier
        setStatus('Connecting to WebSocket...');

        const timer = setTimeout(() => {
            setStatus('Connected (Simulation)');
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Real-Time Collaboration</h1>
                <p className="text-muted-foreground">
                    Work together with your team on AI-generated content in real-time.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-primary/20 shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <RefreshCw className={`h-5 w-5 ${status.includes('Connected') ? 'text-green-500 animate-spin-slow' : 'text-yellow-500'}`} />
                            Connection Status
                        </CardTitle>
                        <CardDescription>WebSocket sync layer</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Alert variant={status.includes('Connected') ? "default" : "destructive"} className="mb-4 bg-muted/50">
                            <AlertTitle>Status</AlertTitle>
                            <AlertDescription>{status}</AlertDescription>
                        </Alert>
                        <p className="text-sm text-muted-foreground mb-4">
                            The real-time sync engine is powered by Socket.io and DynamoDB streams to ensure all clients see changes instantly.
                        </p>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setStatus('Reconnecting...')}>
                                <RefreshCw className="mr-2 h-4 w-4" /> Reconnect
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            Active Collaborators
                        </CardTitle>
                        <CardDescription>People currently in this project</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex -space-x-4 mb-6">
                            <div className="h-10 w-10 rounded-full border-2 border-background bg-blue-500 flex items-center justify-center text-white text-xs font-bold font-mono shadow-sm">
                                A
                            </div>
                            <div className="h-10 w-10 rounded-full border-2 border-background bg-pink-500 flex items-center justify-center text-white text-xs font-bold font-mono shadow-sm">
                                S
                            </div>
                            <div className="h-10 w-10 rounded-full border-2 border-background bg-amber-500 flex items-center justify-center text-white text-xs font-bold z-10 font-mono shadow-sm">
                                +2
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flexItems-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                    <span>Alice (Editing Header)</span>
                                </div>
                                <span className="text-muted-foreground">Editor</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <div className="flexItems-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                    <span>Bob (Idle)</span>
                                </div>
                                <span className="text-muted-foreground">Viewer</span>
                            </div>
                        </div>

                        <Button className="w-full mt-6" variant="secondary">
                            <Share2 className="mr-2 h-4 w-4" /> Invite Team Member
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Live Document Preview (Demo)</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="border border-dashed border-muted-foreground/30 rounded-lg p-8 text-center text-muted-foreground bg-muted/20 relative overflow-hidden">
                        <div className="absolute top-4 left-4 flex items-center gap-1 text-xs font-mono text-blue-500 bg-blue-500/10 px-2 py-1 rounded">
                            Alice is typing...
                        </div>
                        <FileText className="mx-auto h-12 w-12 opacity-20 mb-4" />
                        <h3 className="text-lg font-medium text-foreground">Content Campaign Q3</h3>
                        <div className="w-3/4 mx-auto h-2 bg-muted rounded mt-4" />
                        <div className="w-full mx-auto h-2 bg-muted rounded mt-2" />
                        <div className="w-5/6 mx-auto h-2 bg-muted rounded mt-2" />
                        <div className="w-1/2 mx-auto h-2 bg-blue-500/30 rounded mt-2 animate-pulse" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
