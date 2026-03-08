'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    async function onSubmit(data: LoginFormValues) {
        setIsLoading(true);
        // TODO: Connect to backend API
        console.log(data);
        setTimeout(() => setIsLoading(false), 1000);
    }

    return (
        <>
            <h3 className="text-xl font-semibold text-center mt-2 text-gray-900">
                Sign in to your account
            </h3>

            <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-4">
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium leading-6 text-gray-900 mb-1"
                        >
                            Email address
                        </label>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            {...register('email')}
                            error={errors.email?.message}
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium leading-6 text-gray-900 mb-1"
                        >
                            Password
                        </label>
                        <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            {...register('password')}
                            error={errors.password?.message}
                        />
                    </div>
                </div>

                <div>
                    <Button
                        type="submit"
                        className="w-full justify-center"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Signing in...' : 'Sign in'}
                    </Button>
                </div>
            </form>

            {/* OAuth Options Stub */}
            <div className="mt-6">
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-sm font-medium leading-6">
                        <span className="bg-white px-6 text-gray-500 rounded-full">
                            Or continue with
                        </span>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                    <Button variant="outline" className="w-full">
                        <span className="sr-only">Sign in with Google</span>
                        Google
                    </Button>
                    <Button variant="outline" className="w-full">
                        <span className="sr-only">Sign in with GitHub</span>
                        GitHub
                    </Button>
                </div>
            </div>

            <p className="mt-10 text-center text-sm text-gray-500">
                Not a member?{' '}
                <Link
                    href="/register"
                    className="font-semibold leading-6 text-primary-600 hover:text-primary-500"
                >
                    Start a 14-day free trial
                </Link>
            </p>
        </>
    );
}
