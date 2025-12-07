import { Sun, Moon, Globe, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Settings() {
    const [isDark, setIsDark] = useState(() => {
        return document.documentElement.classList.contains('dark');
    });

    const toggleTheme = () => {
        const newValue = !isDark;
        setIsDark(newValue);
        if (newValue) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    return (
        <div className="space-y-6 pb-24 md:pb-0">
            <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-purple-600">
                Settings
            </h1>

            {/* Theme Card */}
            <div className="card">
                <div className="flex items-center gap-3 mb-4">
                    {isDark ? <Moon size={24} className="text-primary-500" /> : <Sun size={24} className="text-yellow-500" />}
                    <h2 className="text-lg font-semibold">Appearance</h2>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                    <div>
                        <p className="font-medium">Dark Mode</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Toggle between light and dark theme</p>
                    </div>
                    <button
                        onClick={toggleTheme}
                        className={`relative w-14 h-8 rounded-full transition-colors ${isDark ? 'bg-primary-500' : 'bg-gray-300'
                            }`}
                    >
                        <span
                            className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${isDark ? 'translate-x-7' : 'translate-x-1'
                                }`}
                        />
                    </button>
                </div>
            </div>

            {/* Notifications Card */}
            <div className="card">
                <div className="flex items-center gap-3 mb-4">
                    <Bell size={24} className="text-primary-500" />
                    <h2 className="text-lg font-semibold">Notifications</h2>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between py-2">
                        <p className="font-medium">Email Notifications</p>
                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm rounded-full">Enabled</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                        <p className="font-medium">Push Notifications</p>
                        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-500 text-sm rounded-full">Coming Soon</span>
                    </div>
                </div>
            </div>

            {/* About Card */}
            <div className="card">
                <div className="flex items-center gap-3 mb-4">
                    <Globe size={24} className="text-primary-500" />
                    <h2 className="text-lg font-semibold">About</h2>
                </div>

                <div className="space-y-2 text-gray-600 dark:text-gray-400">
                    <p><span className="font-medium text-gray-900 dark:text-gray-100">Version:</span> 1.0.0</p>
                    <p><span className="font-medium text-gray-900 dark:text-gray-100">Built with:</span> React, Vite, Tailwind CSS</p>
                    <p><span className="font-medium text-gray-900 dark:text-gray-100">Backend:</span> Supabase</p>
                </div>
            </div>
        </div>
    );
}
