'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Share, Download, Globe, CheckCircle2, Copy } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function PublishPage() {
    const [isExporting, setIsExporting] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleExport = (format: string) => {
        setIsExporting(true);
        // Simulate API call to /api/publish
        setTimeout(() => {
            setIsExporting(false);
            setSuccess(true);

            setTimeout(() => setSuccess(false), 3000);
        }, 1500);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Publish & Export</h1>
                <p className="text-muted-foreground">
                    Format your AI-generated content and push it to external platforms.
                </p>
            </div>

            {success && (
                <Alert className="bg-green-500/10 text-green-600 border-green-500/20">
                    <CheckCircle2 className="h-4 w-4 stroke-current" />
                    <AlertTitle>Success</AlertTitle>
                    <AlertDescription>
                        Your content has been successfully processed and downloaded!
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Download className="h-5 w-5 text-primary" />
                            Direct Export
                        </CardTitle>
                        <CardDescription>Download your content in standard formats.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors flex items-center justify-between group cursor-pointer" onClick={() => handleExport('md')}>
                            <div>
                                <h4 className="font-semibold text-sm">Markdown (.md)</h4>
                                <p className="text-xs text-muted-foreground">Best for documentation and GitHub</p>
                            </div>
                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity" disabled={isExporting}>
                                Export
                            </Button>
                        </div>
                        <div className="p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors flex items-center justify-between group cursor-pointer" onClick={() => handleExport('txt')}>
                            <div>
                                <h4 className="font-semibold text-sm">Plain Text (.txt)</h4>
                                <p className="text-xs text-muted-foreground">Clean, unformatted text</p>
                            </div>
                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity" disabled={isExporting}>
                                Export
                            </Button>
                        </div>
                        <div className="p-4 border rounded-lg bg-card hover:bg-muted/30 transition-colors flex items-center justify-between group cursor-pointer" onClick={() => handleExport('json')}>
                            <div>
                                <h4 className="font-semibold text-sm">Structured Data (.json)</h4>
                                <p className="text-xs text-muted-foreground">For API integrations</p>
                            </div>
                            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity" disabled={isExporting}>
                                Export
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5 text-blue-500" />
                            Social Publishing
                        </CardTitle>
                        <CardDescription>Push directly to your connected channels.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Destination Platform</Label>
                            <Input value="Twitter / X (Connected)" readOnly className="bg-muted/50" />
                        </div>

                        <div className="space-y-2">
                            <Label>Generated Post Preview</Label>
                            <div className="border rounded-md p-3 text-sm min-h-[100px] bg-muted/20 relative">
                                Excited to announce our new Q3 Marketing Strategy! 🚀 We're leveraging cutting-edge AI to personalize experiences like never before. Read the full brief here: [link] #Marketing #AI #Innovation
                            </div>
                            <div className="text-right text-xs text-muted-foreground">194 / 280 characters</div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between border-t border-border pt-4">
                        <Button variant="outline">
                            <Copy className="mr-2 h-4 w-4" /> Copy Text
                        </Button>
                        <Button className="bg-blue-500 hover:bg-blue-600">
                            <Share className="mr-2 h-4 w-4" /> Publish Now
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
