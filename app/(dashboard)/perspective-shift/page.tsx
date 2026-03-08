'use client';

import { useState } from 'react';
import { PerspectiveInputForm } from '@/components/features/perspective/input-form';
import { PerspectiveResultsView } from '@/components/features/perspective/results-view';



export default function PerspectiveShiftPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<any | null>(null);

    const handleSubmit = async (data: any) => {
        setIsLoading(true);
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

            const res = await fetch('/api/workflows/perspective-shift', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify({
                    content: data.content,
                    options: { targetAudience: data.targetAudience }
                })
            });

            const responseData = await res.json();

            if (!res.ok) {
                throw new Error(responseData.error?.message || 'Failed to shift perspective');
            }

            if (responseData.success && responseData.data) {
                const result = responseData.data.result;

                // The orchestration aggregates back a JSON object.
                // Depending on whether it's the raw transformer output or the aggregated result:
                const transformedText = result?.text || result?.perspectiveShift?.text || "No output generated.";
                const explanation = result?.explanation || result?.perspectiveShift?.explanation || 'Transformed perspective using AI.';

                // Bias analysis comes from the first step in the pipeline
                const biases = result?.biasAnalysis?.detectedBiases
                    ? result.biasAnalysis.detectedBiases.map((b: any) => typeof b === 'string' ? b : b.type || 'Unknown')
                    : ['Neutral'];

                setResults({
                    original: data.content,
                    transformed: transformedText,
                    biasDetected: biases,
                    explanation: explanation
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
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Perspective Shift</h1>
                <p className="mt-2 text-gray-600">
                    Transform your content to reveal hidden biases and explore alternative viewpoints.
                </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* Input Column */}
                <div className="lg:col-span-5 hidden-scrollbar">
                    <PerspectiveInputForm onSubmit={handleSubmit} isLoading={isLoading} />
                </div>

                {/* Results Column */}
                <div className="lg:col-span-7 hidden-scrollbar">
                    <PerspectiveResultsView data={results} />
                </div>
            </div>
        </div>
    );
}
