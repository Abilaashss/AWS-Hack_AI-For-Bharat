import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Copy, CheckCircle2, RefreshCcw, ArrowRight, Wand2 } from 'lucide-react';

interface HalfThoughtResultsViewProps {
    originalContent: string;
    polishedContent: string;
    explanation: string;
    suggestions: string[];
}

export function HalfThoughtResultsView({
    originalContent,
    polishedContent,
    explanation,
    suggestions
}: HalfThoughtResultsViewProps) {
    const [editedContent, setEditedContent] = useState(polishedContent);
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(editedContent);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleApplySuggestion = (suggestion: string) => {
        // In a real app, this would trigger an LLM rewrite with the suggestion
        setEditedContent(prev => prev + '\n\n' + suggestion);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid lg:grid-cols-2 gap-6">

                {/* Before */}
                <Card className="shadow-sm border-dashed border-2 border-gray-200 bg-gray-50/50">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold text-gray-500 uppercase tracking-wider flex items-center">
                            Raw Input
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-gray-600 whitespace-pre-wrap font-mono text-sm">
                            {originalContent}
                        </p>
                    </CardContent>
                </Card>

                {/* After */}
                <Card className="shadow-premium glass relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-100 rounded-full blur-3xl -z-10 translate-x-12 -translate-y-12" />

                    <CardHeader className="pb-3 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-bold text-primary-700 uppercase tracking-wider flex items-center">
                            <Wand2 className="w-4 h-4 mr-2" />
                            Polished Output
                        </CardTitle>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8"
                                onClick={() => setEditedContent(polishedContent)} // Reset
                            >
                                <RefreshCcw className="w-3.5 h-3.5 mr-2" />
                                Reset
                            </Button>
                            <Button
                                variant="default"
                                size="sm"
                                className={`h-8 ${isCopied ? 'bg-green-600 hover:bg-green-700' : ''}`}
                                onClick={handleCopy}
                            >
                                {isCopied ? (
                                    <><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Copied</>
                                ) : (
                                    <><Copy className="w-3.5 h-3.5 mr-2" /> Copy</>
                                )}
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Textarea
                            value={editedContent}
                            onChange={(e) => setEditedContent(e.target.value)}
                            className="min-h-[250px] resize-y rounded-lg border-primary-200 focus-visible:ring-primary-500 text-gray-800 leading-relaxed font-medium bg-white/80"
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Analysis & Suggestions */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card className="md:col-span-2 shadow-sm border-accent-100 bg-gradient-to-br from-white to-accent-50/30">
                    <CardHeader>
                        <CardTitle className="text-lg font-bold text-gray-800">Why these changes?</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-gray-600 leading-relaxed">
                            {explanation}
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-bold text-gray-800">Quick Iterations</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {suggestions.map((suggestion, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleApplySuggestion(suggestion)}
                                    className="w-full text-left p-3 rounded-lg border border-gray-100 hover:border-primary-300 hover:bg-primary-50 text-sm text-gray-700 transition-all flex items-start group"
                                >
                                    <ArrowRight className="w-4 h-4 text-primary-400 mr-2 mt-0.5 shrink-0 group-hover:translate-x-1 transition-transform" />
                                    <span>{suggestion}</span>
                                </button>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}
