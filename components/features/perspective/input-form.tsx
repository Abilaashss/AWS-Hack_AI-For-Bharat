'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UploadCloud, Zap } from 'lucide-react';

const perspectiveSchema = z.object({
    content: z.string().min(10, 'Please enter at least 10 characters').max(5000),
    targetAudience: z.string().optional(),
});

type PerspectiveFormValues = z.infer<typeof perspectiveSchema>;

interface InputFormProps {
    onSubmit: (data: PerspectiveFormValues) => void;
    isLoading: boolean;
}

export function PerspectiveInputForm({ onSubmit, isLoading }: InputFormProps) {
    const [fileAttached, setFileAttached] = useState<boolean>(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<PerspectiveFormValues>({
        resolver: zodResolver(perspectiveSchema),
        defaultValues: {
            content: '',
        },
    });

    return (
        <div className="glass rounded-xl p-6 shadow-premium">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Content Input</h2>
            <p className="text-sm text-gray-600 mb-6">
                Enter your content or upload a document to analyze and shift its perspective.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                    <label htmlFor="content" className="sr-only">
                        Content to transform
                    </label>
                    <Textarea
                        id="content"
                        rows={8}
                        placeholder="Paste your article, draft, or opinion piece here..."
                        className="w-full resize-y font-mono text-sm"
                        {...register('content')}
                        error={errors.content?.message}
                    />
                </div>

                {/* File Upload Area */}
                <div
                    className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors cursor-pointer ${fileAttached
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-300 hover:border-gray-400 bg-gray-50'
                        }`}
                    onClick={() => setFileAttached(!fileAttached)}
                >
                    <UploadCloud className="h-8 w-8 text-gray-400 mb-3" />
                    <p className="text-sm font-medium text-gray-900">
                        {fileAttached ? 'document.docx attached' : 'Upload document or media'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        Supports TXT, DOCX, PDF up to 10MB
                    </p>
                </div>

                <div className="flex justify-end pt-4">
                    <Button type="submit" size="lg" disabled={isLoading} className="gap-2">
                        {isLoading ? (
                            <span className="animate-pulse">Analyzing...</span>
                        ) : (
                            <>
                                <Zap className="h-4 w-4" />
                                Shift Perspective
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
