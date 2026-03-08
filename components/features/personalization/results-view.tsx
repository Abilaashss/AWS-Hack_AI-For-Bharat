import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, CheckCircle2, ChevronRight, Share2 } from 'lucide-react';

interface PlatformResult {
    platform: string;
    content: string;
    tone: string;
    keyChanges: string[];
}

interface PersonalizationResultsViewProps {
    results: PlatformResult[];
    originalContent: string;
}

export function PersonalizationResultsView({ results, originalContent }: PersonalizationResultsViewProps) {
    const [activeTab, setActiveTab] = useState<string>(results[0]?.platform || '');
    const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

    const handleCopy = (text: string, platform: string) => {
        navigator.clipboard.writeText(text);
        setCopiedStates(prev => ({ ...prev, [platform]: true }));
        setTimeout(() => {
            setCopiedStates(prev => ({ ...prev, [platform]: false }));
        }, 2000);
    };

    const activeResult = results.find(r => r.platform === activeTab);

    if (!results.length) return null;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex bg-white rounded-xl shadow-sm p-2 gap-2 overflow-x-auto">
                {results.map((result) => (
                    <button
                        key={result.platform}
                        onClick={() => setActiveTab(result.platform)}
                        className={`px-6 py-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap
              ${activeTab === result.platform
                                ? 'bg-primary-50 text-primary-700 shadow-sm'
                                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
                    >
                        {result.platform.charAt(0).toUpperCase() + result.platform.slice(1)}
                    </button>
                ))}
            </div>

            {activeResult && (
                <div className="grid md:grid-cols-3 gap-6">
                    <Card className="md:col-span-2 glass shadow-premium">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                                <span className="capitalize">{activeResult.platform}</span> Variation
                            </CardTitle>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => { }}>
                                    <Share2 className="w-4 h-4 mr-2" />
                                    Publish
                                </Button>
                                <Button
                                    variant="default"
                                    size="sm"
                                    className={copiedStates[activeResult.platform] ? 'bg-green-600 hover:bg-green-700' : ''}
                                    onClick={() => handleCopy(activeResult.content, activeResult.platform)}
                                >
                                    {copiedStates[activeResult.platform] ? (
                                        <><CheckCircle2 className="w-4 h-4 mr-2" /> Copied</>
                                    ) : (
                                        <><Copy className="w-4 h-4 mr-2" /> Copy text</>
                                    )}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-inner whitespace-pre-wrap font-medium text-gray-800 leading-relaxed">
                                {activeResult.content}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-6">
                        <Card className="shadow-sm border-accent-100">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm tracking-widest uppercase text-accent-700 font-bold">
                                    Tone Analysis
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="bg-accent-50 text-accent-800 px-4 py-3 rounded-lg font-medium">
                                    {activeResult.tone}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-bold text-gray-700">
                                    Key Adaptations
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-3">
                                    {activeResult.keyChanges.map((change, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600">
                                            <ChevronRight className="w-4 h-4 text-primary-500 mr-2 shrink-0 mt-0.5" />
                                            {change}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}
