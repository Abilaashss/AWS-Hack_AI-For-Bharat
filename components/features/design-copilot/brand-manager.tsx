"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X, Plus, Trash2, Save } from 'lucide-react';

interface BrandManagerProps {
    isOpen: boolean;
    onClose: () => void;
}

export function BrandManager({ isOpen, onClose }: BrandManagerProps) {
    const [colors, setColors] = useState(['#0F172A', '#3B82F6', '#10B981']);
    const [voice, setVoice] = useState('Tech-focused, optimistic, and professional.');
    const [avoidWords, setAvoidWords] = useState(['cheap', 'slow', 'legacy']);
    const [newColor, setNewColor] = useState('');
    const [newWord, setNewWord] = useState('');

    if (!isOpen) return null;

    const handleAddColor = () => {
        if (newColor && /^#[0-9A-F]{6}$/i.test(newColor)) {
            setColors([...colors, newColor]);
            setNewColor('');
        }
    };

    const handleAddWord = () => {
        if (newWord) {
            setAvoidWords([...avoidWords, newWord]);
            setNewWord('');
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
            <Card className="w-full max-w-2xl bg-white shadow-premium-lg">
                <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                    <CardTitle className="text-xl font-bold">Brand Guidelines Manager</CardTitle>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                        <X className="w-5 h-5 text-gray-500" />
                    </Button>
                </CardHeader>

                <CardContent className="space-y-6 pt-6 max-h-[70vh] overflow-y-auto">

                    {/* Brand Colors */}
                    <div className="space-y-3">
                        <Label className="font-semibold text-gray-800">Brand Colors</Label>
                        <div className="flex flex-wrap gap-3 mb-2">
                            {colors.map((color, idx) => (
                                <div key={idx} className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg p-1.5 pl-3">
                                    <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: color }} />
                                    <span className="text-sm font-mono text-gray-600">{color}</span>
                                    <button onClick={() => setColors(colors.filter((_, i) => i !== idx))} className="text-gray-400 hover:text-red-500 p-0.5">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2 w-64">
                            <Input
                                placeholder="#HEXCODE"
                                value={newColor}
                                onChange={(e) => setNewColor(e.target.value)}
                                className="font-mono text-sm uppercase"
                                maxLength={7}
                            />
                            <Button onClick={handleAddColor} variant="secondary">Add</Button>
                        </div>
                    </div>

                    {/* Tone & Voice */}
                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        <Label className="font-semibold text-gray-800">Voice & Tone Direction</Label>
                        <Textarea
                            value={voice}
                            onChange={(e) => setVoice(e.target.value)}
                            className="resize-none h-24 text-gray-700"
                            placeholder="Describe how your brand talks..."
                        />
                    </div>

                    {/* Avoided Words */}
                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        <Label className="font-semibold text-gray-800">Restricted Vocabulary (Avoid Words)</Label>
                        <div className="flex flex-wrap gap-2 mb-2">
                            {avoidWords.map((word, idx) => (
                                <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                                    {word}
                                    <button onClick={() => setAvoidWords(avoidWords.filter((_, i) => i !== idx))} className="ml-1.5 hover:text-red-900">
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2 w-64">
                            <Input
                                placeholder="Word to avoid..."
                                value={newWord}
                                onChange={(e) => setNewWord(e.target.value)}
                                className="text-sm"
                            />
                            <Button onClick={handleAddWord} variant="secondary">Add</Button>
                        </div>
                    </div>

                </CardContent>

                <CardFooter className="flex justify-end gap-3 border-t bg-gray-50/50 py-4">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={onClose} className="shadow-sm">
                        <Save className="w-4 h-4 mr-2" />
                        Save Guidelines
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
