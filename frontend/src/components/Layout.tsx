import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Calendar, Users, Settings, Bell, BarChart2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const menuItems = [
        { name: '仪表盘', icon: BarChart2, path: '/' },
        { name: '排班管理', icon: Calendar, path: '/schedule' },
        { name: '员工管理', icon: Users, path: '/users', adminOnly: true },
        { name: '系统通知', icon: Bell, path: '/notifications' },
        { name: '系统设置', icon: Settings, path: '/settings', adminOnly: true },
    ];

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200">
                <div className="p-6">
                    <h1 className="text-xl font-bold text-slate-900 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        排班管理系统
                    </h1>
                </div>
                <nav className="mt-4 px-4 space-y-1">
                    {menuItems.map((item) => {
                        if (item.adminOnly && user?.role !== 'admin') return null;
                        const active = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200",
                                    active 
                                        ? "bg-blue-50 text-blue-600 shadow-sm"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                )}
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>
                <div className="absolute bottom-6 left-0 w-64 px-4">
                    <button
                        onClick={logout}
                        className="flex items-center space-x-3 w-full px-4 py-3 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all duration-200"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">退出登录</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
                    <h2 className="text-lg font-semibold text-slate-800">
                        {menuItems.find(i => i.path === location.pathname)?.name || '概览'}
                    </h2>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-slate-500">
                            {user?.role === 'admin' ? '管理员' : '普通用户'}
                        </span>
                        <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                            {(user?.username?.[0] || 'U').toUpperCase()}
                        </div>
                    </div>
                </header>
                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};
