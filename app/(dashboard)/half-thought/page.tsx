"use client";

import { useState } from 'react';
import { HalfThoughtInputForm } from '@/components/features/half-thought/input-form';
import { HalfThoughtResultsView } from '@/components/features/half-thought/results-view';

export default function HalfThoughtPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [originalInput, setOriginalInput] = useState('');

    const handleSubmit = async (content: string, format: string, traits: string[]) => {
        setIsLoading(true);
        setOriginalInput(content);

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

            const response = await fetch('/api/workflows/half-thought', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify({
                    rawInput: content,
                    outputFormat: format.toLowerCase() || 'post',
                    voiceProfile: { vocabulary: traits }
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error?.message || 'Failed to process thought');
            }

            if (data.success && data.data) {
                const polished = data.data.polishedContent;
                setResult({
                    polishedContent: polished?.text || "No content generated.",
                    explanation: data.data.metadata?.intent?.mainMessage
                        ? `Identified intent: ${data.data.metadata.intent.mainMessage}`
                        : 'Transformed your raw thought into structured content.',
                    suggestions: polished?.improvements?.map((i: any) => i.enhanced) || ['Review and publish']
                });
            } else {
                throw new Error('Unexpected response format');
            }
        } catch (error: any) {
            console.error('API Error:', error);
            alert(`Backend error: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
            <div className="space-y-2 max-w-3xl">
                <h1 className="text-3xl font-bold text-gray-900 border-l-4 border-primary-500 pl-4">Half-Thought Mode</h1>
                <p className="text-gray-600 pl-4">
                    Dump your raw, unorganized thoughts, bullet points, or voice memos. We will transform them into perfectly structured, professional content matching your desired format and tone.
                </p>
            </div>

            {!result ? (
                <div className="max-w-3xl">
                    <HalfThoughtInputForm onSubmit={handleSubmit} isLoading={isLoading} />
                </div>
            ) : (
                <div className="space-y-8">
                    <HalfThoughtResultsView
                        originalContent={originalInput}
                        polishedContent={result.polishedContent}
                        explanation={result.explanation}
                        suggestions={result.suggestions}
                    />

                    <div className="flex justify-center border-t border-gray-200 pt-8 mt-8">
                        <button
                            onClick={() => setResult(null)}
                            className="px-6 py-2 text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg font-medium transition-colors"
                        >
                            Start Another Braindump
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
