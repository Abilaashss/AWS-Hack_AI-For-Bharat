"use client";

import { useState } from 'react';
import { ProjectCanvas } from '@/components/features/design-copilot/canvas';
import { AiSuggestionsPanel } from '@/components/features/design-copilot/ai-panel';
import { BrandManager } from '@/components/features/design-copilot/brand-manager';
import { Button } from '@/components/ui/button';
import { Download, Share2, Save, FileImage, Sparkles } from 'lucide-react';

// Mock data
const MOCK_SUGGESTIONS = [
    {
        id: '1',
        type: 'layout' as const,
        title: 'Align to Grid',
        description: 'The image asset is slightly off-center. Snapping it to the grid will improve visual balance.',
        confidence: 0.94
    },
    {
        id: '2',
        type: 'color' as const,
        title: 'Contrast Warning',
        description: 'Based on brand guidelines, the text contrast ratio is too low for accessibility.',
        confidence: 0.88
    },
    {
        id: '3',
        type: 'copy' as const,
        title: 'Shorten Headline',
        description: 'Platform best practices suggest making the headline 20% shorter for maximum impact.',
        confidence: 0.82
    }
];

export default function DesignCopilotPage() {
    const [suggestions, setSuggestions] = useState(MOCK_SUGGESTIONS);
    const [isSaving, setIsSaving] = useState(false);
    const [isBrandManagerOpen, setIsBrandManagerOpen] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [assets, setAssets] = useState<string[]>([]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAssets(prev => [...prev, reader.result as string]);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleApplySuggestion = (id: string) => {
        console.log(`Applied suggestion ${id}`);
    };

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 1000);
    };

    const handleAnalyze = async () => {
        setIsAnalyzing(true);
        try {
            let token = localStorage.getItem('token');
            if (!token) {
                const loginRes = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: 'dev@kiro.ai', password: 'password123' })
                });
                if (loginRes.ok) {
                    const loginData = await loginRes.json();
                    if (loginData.data?.token) {
                        token = loginData.data.token as string;
                        localStorage.setItem('token', token);
                    }
                }
            }

            const response = await fetch('/api/workflows/design-copilot', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify({
                    action: 'validate-compliance',
                    design: {
                        copy: ['Buy now!'],
                        assets: assets
                    },
                    brandGuidelines: {
                        colors: { primary: ['#000'], secondary: ['#fff'], accent: ['#f00'] },
                        fonts: { heading: 'Inter', body: 'Roboto', sizes: {} },
                        tone: ['professional']
                    }
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error?.message || 'Failed to analyze design');

            if (data.success && data.data && data.data.result) {
                const report = data.data.result;
                const newSuggestions = report.violations?.map((v: any, idx: number) => ({
                    id: `v-${idx}`,
                    type: v.type === 'color' ? 'color' : 'copy',
                    title: `${v.severity.toUpperCase()}: ${v.type} issue`,
                    description: v.description,
                    confidence: 0.95
                })) || [];

                setSuggestions(newSuggestions.length > 0 ? newSuggestions : [
                    { id: 'ok-1', type: 'layout', title: 'Looking Good', description: 'Design matches all guidelines!', confidence: 1.0 }
                ]);
            }
        } catch (error: any) {
            console.error('Analyze error:', error);
            alert(`Backend error: ${error.message}`);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="h-[calc(100vh-6rem)] max-h-screen flex flex-col space-y-4 animate-fade-in -mt-4 -mb-8">

            {/* Top Toolbar */}
            <div className="flex items-center justify-between border-b pb-4">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-gray-900 border-l-4 border-primary-500 pl-3">Design Co-Pilot</h1>
                        <span className="px-2.5 py-0.5 rounded-full bg-accent-100 text-accent-700 text-xs font-bold uppercase tracking-wider">
                            Beta
                        </span>
                    </div>
                    <p className="text-sm text-gray-500 pl-4">Review content structure and ensure it adheres to brand guidelines.</p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving}>
                        <Save className={`w-4 h-4 mr-2 ${isSaving ? 'animate-spin' : ''}`} />
                        {isSaving ? 'Saving...' : 'Save Draft'}
                    </Button>
                    <div className="w-px h-6 bg-gray-200" />
                    <Button variant="outline" size="sm" onClick={handleAnalyze} disabled={isAnalyzing}>
                        <Sparkles className={`w-4 h-4 mr-2 ${isAnalyzing ? 'animate-pulse text-primary-500' : ''}`} />
                        {isAnalyzing ? 'Analyzing...' : 'Analyze Design'}
                    </Button>
                    <Button variant="outline" size="sm">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                    </Button>
                    <Button size="sm" className="bg-primary-600 shadow-premium">
                        <Download className="w-4 h-4 mr-2" />
                        Export Assets
                    </Button>
                </div>
            </div>

            {/* Main Workspace Layout */}
            <div className="flex-1 grid lg:grid-cols-4 gap-6 min-h-0 pb-4">

                {/* Left Sidebar (Assets & Brand) */}
                <div className="hidden lg:flex flex-col gap-4 overflow-y-auto">
                    <div className="bg-white rounded-xl border p-4 shadow-sm flex-1">
                        <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                            <FileImage className="w-4 h-4 mr-2" />
                            Project Assets
                        </h3>

                        <div className="grid grid-cols-2 gap-2">
                            {assets.map((asset, i) => (
                                <div key={i} className="aspect-square bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative group">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={asset} alt={`Asset ${i}`} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            className="h-6 text-[10px]"
                                            onClick={() => setAssets(assets.filter((_, index) => index !== i))}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {assets.length === 0 && [1, 2].map(i => (
                                <div key={i} className="aspect-square bg-gray-50 rounded-lg border border-dashed border-gray-200 flex items-center justify-center">
                                    <span className="text-xs text-gray-400 font-medium">Empty slot</span>
                                </div>
                            ))}
                        </div>

                        <div className="relative w-full mt-4">
                            <input
                                type="file"
                                id="asset-upload"
                                accept="image/png, image/jpeg, image/webp"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleFileUpload}
                            />
                            <Button variant="outline" className="w-full text-xs h-8 border-dashed pointer-events-none">
                                + Upload New Asset
                            </Button>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-5 text-white shadow-premium">
                        <h3 className="font-bold text-sm mb-2 text-white/90">Brand Guidelines active</h3>
                        <ul className="text-xs text-gray-300 space-y-2 mb-3">
                            <li>• Tech-Focused Tone</li>
                            <li>• Primary: #0F172A</li>
                            <li>• Secondary: #3B82F6</li>
                        </ul>
                        <Button
                            size="sm"
                            variant="secondary"
                            className="w-full h-8 text-xs bg-white/10 hover:bg-white/20 text-white border-none"
                            onClick={() => setIsBrandManagerOpen(true)}
                        >
                            Manage Brand
                        </Button>
                    </div>
                </div>

                {/* Center Canvas */}
                <div className="lg:col-span-2 relative">
                    <ProjectCanvas />
                </div>

                {/* Right Sidebar (AI Suggestions) */}
                <div className="flex flex-col h-full bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                    <AiSuggestionsPanel
                        suggestions={suggestions}
                        onApply={handleApplySuggestion}
                    />
                </div>

            </div>
            <BrandManager
                isOpen={isBrandManagerOpen}
                onClose={() => setIsBrandManagerOpen(false)}
            />
        </div>
    );
}
