import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Calendar as CalendarIcon, Users, Bell, BarChart2, TrendingUp, Clock } from 'lucide-react';

export const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<any>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/api/shifts/stats', { params: { date: new Date().toISOString().split('T')[0] } });
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const cards = [
        { title: '早班人数', value: stats.find((s: any) => s.shift_type === 'morning')?.count || 0, color: 'bg-amber-500', icon: Clock },
        { title: '晚班人数', value: stats.find((s: any) => s.shift_type === 'afternoon')?.count || 0, color: 'bg-indigo-500', icon: TrendingUp },
        { title: '休息人数', value: stats.find((s: any) => s.shift_type === 'rest')?.count || 0, color: 'bg-emerald-500', icon: CalendarIcon },
    ];

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map((card, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${card.color} p-3 rounded-2xl`}>
                                <card.icon className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
                        </div>
                        <div className="text-3xl font-bold text-slate-900">{card.value} <span className="text-sm font-medium text-slate-400">人</span></div>
                    </div>
                ))}
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center">
                    <BarChart2 className="w-5 h-5 mr-2 text-blue-600" />
                    今日出勤概况
                </h3>
                <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden flex">
                    {stats.map((s: any, idx: number) => {
                        const colors: any = { morning: 'bg-amber-500', afternoon: 'bg-indigo-500', rest: 'bg-emerald-500' };
                        const total = stats.reduce((acc: number, cur: any) => acc + parseInt(cur.count), 0);
                        const width = (parseInt(s.count) / total) * 100;
                        return (
                            <div key={idx} className={`${colors[s.shift_type]} h-full`} style={{ width: `${width}%` }} />
                        );
                    })}
                </div>
                <div className="mt-4 flex justify-between text-xs font-medium text-slate-500">
                    <span>早班</span>
                    <span>中/晚班</span>
                    <span>休息</span>
                </div>
            </div>
        </div>
    );
};
