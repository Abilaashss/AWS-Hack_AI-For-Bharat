import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Upload, Send } from 'lucide-react';

interface PersonalizationInputFormProps {
    onSubmit: (content: string, audience: string, platforms: string[]) => void;
    isLoading: boolean;
}

export function PersonalizationInputForm({ onSubmit, isLoading }: PersonalizationInputFormProps) {
    const [content, setContent] = useState('');
    const [audience, setAudience] = useState('');
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);

    const platformsList = [
        { id: 'twitter', name: 'Twitter' },
        { id: 'linkedin', name: 'LinkedIn' },
        { id: 'instagram', name: 'Instagram' },
        { id: 'blog', name: 'Blog' },
        { id: 'email', name: 'Email Newsletter' }
    ];

    const handlePlatformToggle = (platformId: string) => {
        setSelectedPlatforms(prev =>
            prev.includes(platformId)
                ? prev.filter(p => p !== platformId)
                : [...prev, platformId]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (content.trim() && audience.trim() && selectedPlatforms.length > 0) {
            onSubmit(content, audience, selectedPlatforms);
        }
    };

    return (
        <Card className="w-full glass shadow-premium">
            <CardHeader>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                    Personalize Content
                </CardTitle>
                <CardDescription className="text-gray-600">
                    Adapt your content for specific audiences and platforms.
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="content" className="font-semibold text-gray-800">Source Content</Label>
                        <Textarea
                            id="content"
                            placeholder="Paste your original content here..."
                            className="min-h-[150px] resize-y rounded-xl focus:ring-primary-500"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            disabled={isLoading}
                            required
                        />

                        <div className="flex border-t border-gray-100 pt-4 mt-2">
                            <Button type="button" variant="outline" size="sm" className="text-gray-600">
                                <Upload className="w-4 h-4 mr-2" />
                                Upload Document
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="audience" className="font-semibold text-gray-800">Target Audience Profile</Label>
                        <Input
                            id="audience"
                            placeholder="e.g., Tech-savvy millennials, Corporate executives, Beginners in AI"
                            className="rounded-xl focus:ring-primary-500"
                            value={audience}
                            onChange={(e) => setAudience(e.target.value)}
                            disabled={isLoading}
                            required
                        />
                    </div>

                    <div className="space-y-3">
                        <Label className="font-semibold text-gray-800">Target Platforms</Label>
                        <div className="flex flex-wrap gap-2">
                            {platformsList.map(platform => (
                                <button
                                    key={platform.id}
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => handlePlatformToggle(platform.id)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all
                    ${selectedPlatforms.includes(platform.id)
                                            ? 'bg-primary-600 text-white shadow-md'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                >
                                    {platform.name}
                                </button>
                            ))}
                        </div>
                        {selectedPlatforms.length === 0 && (
                            <p className="text-sm text-red-500 mt-1">Please select at least one platform.</p>
                        )}
                    </div>

                </CardContent>
                <CardFooter className="bg-gray-50 rounded-b-xl py-4 flex justify-end">
                    <Button
                        type="submit"
                        className="rounded-full px-8 shadow-premium hover:shadow-premium-lg"
                        isLoading={isLoading}
                        disabled={!content.trim() || !audience.trim() || selectedPlatforms.length === 0}
                    >
                        <Send className="w-4 h-4 mr-2" />
                        Generate Variations
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
