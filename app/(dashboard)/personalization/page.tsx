"use client";

import { useState } from 'react';
import { PersonalizationInputForm } from '@/components/features/personalization/input-form';
import { PersonalizationResultsView } from '@/components/features/personalization/results-view';

// Mock data setup
const generateMockResults = (content: string, audience: string, platforms: string[]) => {
    return platforms.map(platform => ({
        platform,
        content: platform === 'twitter'
            ? `Check out these thoughts on the topic! Perfect for ${audience}. 🧵👇\n\n${content.substring(0, 100)}... #Insights #Tech`
            : platform === 'linkedin'
                ? `I've been thinking about this lately and wanted to share my perspective with my network, especially for those in ${audience}.\n\n${content}\n\nWhat are your thoughts? Let's discuss below. 👇`
                : `Here's a fresh take customized for ${platform} aimed at ${audience}:\n\n${content}`,
        tone: platform === 'twitter' ? 'Punchy & Conversational' : platform === 'linkedin' ? 'Professional & Engaging' : 'Casual & Direct',
        keyChanges: [
            `Adapted format specifically for ${platform} best practices`,
            `Adjusted vocabulary for ${audience} comprehension level`,
            'Added platform-specific call-to-actions (CTAs)'
        ]
    }));
};

export default function PersonalizationPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const [originalContent, setOriginalContent] = useState('');

    const handleSubmit = async (content: string, audience: string, platforms: string[]) => {
        setIsLoading(true);
        setOriginalContent(content);

        try {
            let token = localStorage.getItem('token');
            if (!token) {
                // Auto-generate a dev token by hitting the login route if none exists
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

            const response = await fetch('/api/workflows/personalize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify({
                    sourceContent: content,
                    audience,
                    platforms
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error?.message || 'Failed to personalize content');
            }

            if (data.success && data.data && data.data.platforms) {
                const resultsArray = platforms.map(platform => {
                    const pData = data.data.platforms[platform];
                    return {
                        platform,
                        content: pData?.text || pData || "No content generated.",
                        tone: pData?.metadata?.tone || 'Tailored to audience',
                        keyChanges: pData?.metadata?.improvements?.map((i: any) => i.enhanced) || ['Adapted per platform best practices']
                    };
                });
                setResults(resultsArray);
            } else {
                const mockResults = generateMockResults(content, audience, platforms);
                setResults(mockResults);
            }
        } catch (error: any) {
            console.error('API Error:', error);
            alert(`Backend error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in relative">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900 border-l-4 border-primary-500 pl-4">Audience Personalization</h1>
                <p className="text-gray-600 pl-4 max-w-2xl">
                    Adapt your source content into multi-platform variations tailored specifically for different target audiences.
                </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
                <div className={`transition-all duration-500 ${results.length > 0 ? 'lg:col-span-4' : 'lg:col-span-8 lg:col-start-3'}`}>
                    <PersonalizationInputForm onSubmit={handleSubmit} isLoading={isLoading} />
                </div>

                {results.length > 0 && (
                    <div className="lg:col-span-8 animate-fade-in">
                        <PersonalizationResultsView
                            results={results}
                            originalContent={originalContent}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
