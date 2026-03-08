import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Layout, Type, Palette, Sparkles, Image as ImageIcon, CheckCircle2 } from 'lucide-react';

interface Suggestion {
    id: string;
    type: 'layout' | 'color' | 'typography' | 'copy';
    title: string;
    description: string;
    confidence: number;
}

export function AiSuggestionsPanel({ suggestions, onApply }: { suggestions: Suggestion[], onApply: (id: string) => void }) {
    const [applied, setApplied] = useState<string[]>([]);

    const handleApply = (id: string) => {
        onApply(id);
        setApplied(prev => [...prev, id]);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'layout': return <Layout className="w-4 h-4" />;
            case 'color': return <Palette className="w-4 h-4" />;
            case 'typography': return <Type className="w-4 h-4" />;
            case 'copy': return <Sparkles className="w-4 h-4" />;
            default: return <Sparkles className="w-4 h-4" />;
        }
    };

    return (
        <Card className="h-full border-l-0 rounded-l-none shadow-sm flex flex-col">
            <CardHeader className="border-b border-gray-100 bg-gray-50/50">
                <CardTitle className="text-sm font-bold flex items-center text-primary-700">
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI Suggestions
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {suggestions.length === 0 ? (
                    <div className="text-center p-8 text-gray-400">
                        <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-20" />
                        <p className="text-sm">Analyzing canvas... suggestions will appear here.</p>
                    </div>
                ) : (
                    suggestions.map((suggestion) => (
                        <div
                            key={suggestion.id}
                            className={`p-4 rounded-xl border transition-all ${applied.includes(suggestion.id)
                                    ? 'bg-gray-50 border-gray-200'
                                    : 'bg-white border-primary-100 hover:border-primary-300 shadow-sm hover:shadow'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-lg ${applied.includes(suggestion.id) ? 'bg-gray-100 text-gray-500' : 'bg-primary-50 text-primary-600'}`}>
                                        {getIcon(suggestion.type)}
                                    </div>
                                    <h4 className={`text-sm font-semibold ${applied.includes(suggestion.id) ? 'text-gray-500 line-through decoration-gray-300' : 'text-gray-800'}`}>
                                        {suggestion.title}
                                    </h4>
                                </div>
                                {!applied.includes(suggestion.id) && (
                                    <span className="text-[10px] font-bold text-accent-600 bg-accent-50 px-2 py-0.5 rounded-full">
                                        {Math.round(suggestion.confidence * 100)}% Match
                                    </span>
                                )}
                            </div>
                            <p className={`text-xs mb-3 ${applied.includes(suggestion.id) ? 'text-gray-400' : 'text-gray-600'}`}>
                                {suggestion.description}
                            </p>

                            <Button
                                variant={applied.includes(suggestion.id) ? "outline" : "default"}
                                size="sm"
                                className="w-full h-8 text-xs font-medium"
                                onClick={() => handleApply(suggestion.id)}
                                disabled={applied.includes(suggestion.id)}
                            >
                                {applied.includes(suggestion.id) ? (
                                    <><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Applied</>
                                ) : (
                                    'Apply Change'
                                )}
                            </Button>
                        </div>
                    ))
                )}
            </CardContent>
        </Card>
    );
}
