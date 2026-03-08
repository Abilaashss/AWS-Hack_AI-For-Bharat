import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Mic, Upload, Settings2, Sparkles, MessageSquare, Twitter, Linkedin, Briefcase } from 'lucide-react';

interface HalfThoughtInputFormProps {
    onSubmit: (content: string, format: string, traits: string[]) => void;
    isLoading: boolean;
}

export function HalfThoughtInputForm({ onSubmit, isLoading }: HalfThoughtInputFormProps) {
    const [content, setContent] = useState('');
    const [selectedFormat, setSelectedFormat] = useState('post');
    const [selectedTraits, setSelectedTraits] = useState<string[]>(['professional', 'concise']);
    const [isRecording, setIsRecording] = useState(false);

    const formats = [
        { id: 'post', name: 'LinkedIn Post', icon: Linkedin },
        { id: 'thread', name: 'Twitter Thread', icon: Twitter },
        { id: 'article', name: 'Blog Article', icon: MessageSquare },
        { id: 'email', name: 'Professional Email', icon: Briefcase },
    ];

    const voiceTraits = [
        'professional', 'casual', 'humorous', 'academic',
        'enthusiastic', 'concise', 'detailed', 'storytelling'
    ];

    const handleTraitToggle = (trait: string) => {
        setSelectedTraits(prev =>
            prev.includes(trait)
                ? prev.filter(t => t !== trait)
                : [...prev, trait]
        );
    };

    const handleMicClick = () => {
        // Mock recording toggle
        setIsRecording(!isRecording);
        if (!isRecording) {
            setTimeout(() => setContent(prev => prev + (prev ? ' ' : '') + 'I was thinking about how AI could change our daily workflows...'), 2000);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (content.trim()) {
            onSubmit(content, selectedFormat, selectedTraits);
        }
    };

    return (
        <Card className="w-full glass shadow-premium">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                            Half-Thought to Polished
                        </CardTitle>
                        <CardDescription className="text-gray-600 mt-1">
                            Turn your raw braindumps or voice memos into ready-to-publish content.
                        </CardDescription>
                    </div>
                    <Button variant="outline" size="icon" className="rounded-full">
                        <Settings2 className="w-5 h-5 text-gray-500" />
                    </Button>
                </div>
            </CardHeader>

            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-6">
                    <div className="space-y-3">
                        <div className="flex justify-between items-center mb-1">
                            <Label htmlFor="braindump" className="font-semibold text-gray-800">Raw Input</Label>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant={isRecording ? 'default' : 'outline'}
                                    size="sm"
                                    className={isRecording ? 'bg-red-500 hover:bg-red-600 border-none' : 'text-gray-600'}
                                    onClick={handleMicClick}
                                >
                                    <Mic className={`w-4 h-4 mr-2 ${isRecording ? 'animate-pulse text-white' : ''}`} />
                                    {isRecording ? 'Recording...' : 'Dictate'}
                                </Button>
                                <Button type="button" variant="outline" size="sm" className="text-gray-600">
                                    <Upload className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        <div className={`relative rounded-xl border-2 transition-all ${isRecording ? 'border-red-400 ring-4 ring-red-50' : 'border-gray-200'}`}>
                            <Textarea
                                id="braindump"
                                placeholder="Type your raw thoughts here, or click Dictate to speak..."
                                className="min-h-[160px] resize-y rounded-xl border-none focus-visible:ring-0 shadow-none text-base bg-transparent p-4"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                disabled={isLoading}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        <Label className="font-semibold text-gray-800">Output Format</Label>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            {formats.map((format) => {
                                const Icon = format.icon;
                                return (
                                    <label
                                        key={format.id}
                                        className={`cursor-pointer flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all
                      ${selectedFormat === format.id
                                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                                : 'border-gray-100 hover:border-gray-200 bg-white text-gray-600'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="format"
                                            value={format.id}
                                            checked={selectedFormat === format.id}
                                            onChange={() => setSelectedFormat(format.id)}
                                            className="sr-only"
                                        />
                                        <Icon className="w-5 h-5 mb-2" />
                                        <span className="text-sm font-medium text-center">{format.name}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Label className="font-semibold text-gray-800">Voice & Tone Traits</Label>
                        <div className="flex flex-wrap gap-2">
                            {voiceTraits.map(trait => (
                                <button
                                    key={trait}
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => handleTraitToggle(trait)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all capitalize border
                    ${selectedTraits.includes(trait)
                                            ? 'bg-accent-100 border-accent-300 text-accent-800'
                                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                                >
                                    {trait}
                                </button>
                            ))}
                        </div>
                    </div>

                </CardContent>
                <CardFooter className="bg-gray-50 rounded-b-xl py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-gray-500">
                        Your input will be analyzed and restructured based on formatting rules.
                    </p>
                    <Button
                        type="submit"
                        className="w-full sm:w-auto rounded-full px-8 shadow-premium hover:shadow-premium-lg"
                        isLoading={isLoading}
                        disabled={!content.trim() || isRecording}
                    >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Polish Content
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
