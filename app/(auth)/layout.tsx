export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 glass p-8 rounded-xl shadow-premium">
                <div className="text-center">
                    <h2 className="mt-6 text-3xl font-bold tracking-tight bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                        KIRO AI
                    </h2>
                </div>
                {children}
            </div>
        </div>
    );
}
