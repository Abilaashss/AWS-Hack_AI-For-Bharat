'use client';

import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

interface ResultData {
    original: string;
    transformed: string;
    biasDetected: string[];
    explanation: string;
}

interface ResultsViewProps {
    data: ResultData | null;
}

export function PerspectiveResultsView({ data }: ResultsViewProps) {
    if (!data) {
        return (
            <div className="glass rounded-xl p-12 shadow-premium flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Info className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Waiting for input
                </h3>
                <p className="text-gray-500 max-w-sm">
                    Submit your content to see the AI-driven perspective shift, bias analysis,
                    and alternative framings.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Analysis Banner */}
            <div className="bg-gradient-to-r from-accent-50 to-primary-50 border border-primary-100 rounded-xl p-6">
                <h3 className="flex items-center gap-2 font-semibold text-primary-900 mb-2">
                    <CheckCircle2 className="h-5 w-5 text-primary-600" />
                    Analysis Complete
                </h3>
                <p className="text-sm text-primary-800 mb-4">{data.explanation}</p>

                <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Bias Detected:
                    </span>
                    {data.biasDetected.map((bias) => (
                        <span
                            key={bias}
                            className="inline-flex items-center rounded-full bg-white px-2 py-1 text-xs font-medium text-accent-700 ring-1 ring-inset ring-accent-600/20"
                        >
                            {bias}
                        </span>
                    ))}
                </div>
            </div>

            {/* Side-by-Side Comparison */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Original */}
                <div className="glass rounded-xl p-6 relative">
                    <div className="absolute top-4 right-4 translate-y-[-50%]">
                        <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                            Original
                        </span>
                    </div>
                    <div className="prose prose-sm prose-gray max-w-none mt-2 whitespace-pre-wrap">
                        {data.original}
                    </div>
                </div>

                {/* Transformed */}
                <div className="glass border-primary-100 rounded-xl p-6 relative bg-white/60">
                    <div className="absolute top-4 right-4 translate-y-[-50%]">
                        <span className="bg-gradient-to-r from-primary-600 to-accent-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                            Shifted Perspective
                        </span>
                    </div>
                    <div className="prose prose-sm prose-gray max-w-none mt-2 whitespace-pre-wrap">
                        {data.transformed}
                    </div>
                </div>
            </div>
        </div>
    );
}
