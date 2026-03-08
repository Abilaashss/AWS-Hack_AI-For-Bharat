import { Image as ImageIcon, MousePointerClick, RefreshCcw, ZoomIn } from 'lucide-react';

export function ProjectCanvas() {
    return (
        <div className="relative h-full bg-gray-100/50 rounded-xl overflow-hidden border border-gray-200 flex flex-col">
            {/* Canvas Toolbar */}
            <div className="bg-white border-b border-gray-200 p-2 flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors">
                        <MousePointerClick className="w-4 h-4" />
                    </button>
                    <div className="w-px h-4 bg-gray-300 mx-1" />
                    <button className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition-colors">
                        <ImageIcon className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                    <button className="p-1.5 hover:bg-gray-100 rounded">
                        <ZoomIn className="w-4 h-4" />
                    </button>
                    <span>100%</span>
                </div>
            </div>

            {/* Main Rendering Area (Mock) */}
            <div className="flex-1 overflow-auto p-8 relative flex items-center justify-center">
                {/* The actual canvas element simulating a multi-modal post */}
                <div className="w-[400px] bg-white shadow-premium-lg rounded-xl overflow-hidden animate-fade-in transition-all duration-500">

                    {/* Header */}
                    <div className="p-4 border-b border-gray-50 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
                        <div className="space-y-1">
                            <div className="w-24 h-3 bg-gray-200 rounded animate-pulse" />
                            <div className="w-16 h-2 bg-gray-100 rounded animate-pulse" />
                        </div>
                    </div>

                    {/* Content Body */}
                    <div className="p-4 space-y-3">
                        <div className="w-[90%] h-3 bg-gray-200 rounded animate-pulse" />
                        <div className="w-[85%] h-3 bg-gray-200 rounded animate-pulse" />
                        <div className="w-[60%] h-3 bg-gray-200 rounded animate-pulse" />
                    </div>

                    {/* Image Asset Area */}
                    <div className="w-full h-48 bg-gray-100 flex flex-col items-center justify-center text-gray-400 border-y border-dashed border-gray-200">
                        <ImageIcon className="w-8 h-8 mb-2 opacity-50" />
                        <span className="text-sm font-medium">Drag & Drop Image Asset</span>
                    </div>

                    {/* Footer */}
                    <div className="p-4 flex gap-4">
                        <div className="w-8 h-8 rounded bg-gray-100 animate-pulse" />
                        <div className="w-8 h-8 rounded bg-gray-100 animate-pulse" />
                    </div>
                </div>

                {/* Floating Alignment Guidelines (Mock) */}
                <div className="absolute top-0 bottom-0 left-[50%] w-px border-l border-dashed border-primary-300 opacity-50" />
            </div>
        </div>
    );
}
