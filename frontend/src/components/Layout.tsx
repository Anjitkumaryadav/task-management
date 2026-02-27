import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, ListTodo, Plus, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';

export const Layout: React.FC = () => {
    const { user, logout } = useAuthStore();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex h-screen bg-zinc-50 font-sans overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-zinc-900/50 backdrop-blur-sm lg:hidden transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 bg-zinc-900 text-zinc-300 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 flex flex-col",
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded bg-accent-500 flex items-center justify-center text-zinc-900 font-bold">
                            T
                        </div>
                        <span className="font-semibold text-lg text-zinc-50 tracking-tight">TaskFlow</span>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden text-zinc-400 hover:text-white focus:outline-none"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <a href="/" className="flex items-center space-x-3 px-3 py-2 rounded-md bg-zinc-800 text-white group">
                        <ListTodo className="w-5 h-5 text-zinc-400 group-hover:text-accent-400" />
                        <span>Dashboard</span>
                    </a>
                </nav>

                <div className="p-4 border-t border-zinc-800">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-white line-clamp-1">{user.name}</span>
                            <span className="text-xs text-zinc-500 line-clamp-1">{user.email}</span>
                        </div>
                        <button
                            onClick={logout}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
                            title="Logout"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden w-full relative z-0">
                <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-white border-b border-zinc-200">
                    <div className="flex items-center">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="mr-4 lg:hidden text-zinc-500 hover:text-zinc-900 focus:outline-none"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <h1 className="text-xl font-semibold text-zinc-800 hidden sm:block">Tasks</h1>
                    </div>

                    <button
                        id="create-task-btn"
                        className="flex items-center space-x-2 bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        <span>New Task</span>
                    </button>
                </header>

                <div className="flex-1 overflow-auto p-4 lg:p-8 bg-zinc-50">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
