import { Bell, Search, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 sm:px-6 lg:px-8">
            <div className="flex flex-1 items-center gap-4">
                {/* Search */}
                <div className="relative w-full max-w-sm hidden sm:block">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search className="h-4 w-4 text-gray-400" aria-hidden="true" />
                    </div>
                    <input
                        type="search"
                        name="search"
                        id="search"
                        className="block w-full rounded-md border-0 py-1.5 pl-10 pr-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        placeholder="Search projects..."
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="relative">
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent-500" />
                    <span className="sr-only">View notifications</span>
                    <Bell className="h-5 w-5 text-gray-500" aria-hidden="true" />
                </Button>

                {/* Profile dropdown stub */}
                <button className="flex items-center rounded-full bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2">
                    <span className="sr-only">Open user menu</span>
                    <UserCircle className="h-8 w-8 text-gray-400" aria-hidden="true" />
                </button>
            </div>
        </header>
    );
}
