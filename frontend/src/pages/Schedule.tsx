import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Save, UserCheck, Moon, Sun, Coffee } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export const Schedule: React.FC = () => {
    const { user } = useAuth();
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [users, setUsers] = useState<any[]>([]);
    const [shifts, setShifts] = useState<any[]>([]);
    const [limits, setLimits] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const daysInMonth = (m: string) => {
        const [y, mm] = m.split('-').map(Number);
        return new Date(y, mm, 0).getDate();
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, shiftsRes, limitsRes] = await Promise.all([
                api.get('/api/users'),
                api.get('/api/shifts', { params: { month } }),
                api.get('/api/shifts/limits', { params: { month } })
            ]);
            setUsers(usersRes.data);
            setShifts(shiftsRes.data);
            setLimits(limitsRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [month]);

    const getShift = (userId: number, date: string) => {
        return shifts.find(s => s.user_id === userId && s.shift_date === date)?.shift_type || 'none';
    };

    const toggleShift = (userId: number, date: string) => {
        if (user?.role !== 'admin') return;
        const types = ['none', 'morning', 'afternoon', 'rest'];
        const current = getShift(userId, date);
        const next = types[(types.indexOf(current) + 1) % types.length];
        
        setShifts(prev => {
            const filtered = prev.filter(s => !(s.user_id === userId && s.shift_date === date));
            if (next === 'none') return filtered;
            return [...filtered, { user_id: userId, shift_date: date, shift_type: next }];
        });
    };

    const saveShifts = async () => {
        setSaving(true);
        try {
            // Only need to send shifts that are in our current local state
            await api.post('/api/shifts', { shifts });
            alert('保存成功');
        } catch (err) {
            alert('保存失败');
        } finally {
            setSaving(false);
        }
    };

    const days = Array.from({ length: daysInMonth(month) }, (_, i) => ({
        day: i + 1,
        date: `${month}-${String(i + 1).padStart(2, '0')}`
    }));

    if (loading) return <div className="animate-pulse space-y-4"><div className="h-8 bg-slate-100 rounded-xl w-48"></div><div className="h-96 bg-slate-100 rounded-3xl"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
                    <button onClick={() => {
                        const d = new Date(month + '-01');
                        d.setMonth(d.getMonth() - 1);
                        setMonth(d.toISOString().slice(0, 7));
                    }} className="p-2 hover:bg-slate-50 rounded-xl">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="font-bold text-slate-900 min-w-32 text-center">{month}</span>
                    <button onClick={() => {
                        const d = new Date(month + '-01');
                        d.setMonth(d.getMonth() + 1);
                        setMonth(d.toISOString().slice(0, 7));
                    }} className="p-2 hover:bg-slate-50 rounded-xl">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
                {user?.role === 'admin' && (
                    <button
                        onClick={saveShifts}
                        disabled={saving}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center shadow-lg shadow-blue-200 transition-all disabled:opacity-50"
                    >
                        <Save className="w-5 h-5 mr-2" />
                        保存排班表
                    </button>
                )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead>
                        <tr className="bg-slate-50">
                            <th className="px-6 py-4 font-bold text-slate-900 sticky left-0 bg-slate-50 z-10 w-40 border-r border-slate-200">员工</th>
                            {days.map(d => (
                                <th key={d.day} className="px-3 py-4 text-center text-xs font-bold text-slate-500 min-w-12 border-r border-slate-100 last:border-0">
                                    {d.day}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 sticky left-0 bg-white z-10 border-r border-slate-200">
                                    <div className="flex items-center space-x-3">
                                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs uppercase">
                                            {u.username?.[0] ?? '?'}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-900">{u.username}</div>
                                            <div className="text-[10px] text-slate-400 font-medium">{u.department_name}</div>
                                        </div>
                                    </div>
                                </td>
                                {days.map(d => {
                                    const type = getShift(u.id, d.date);
                                    const colors: any = {
                                        none: 'bg-slate-50 text-slate-300',
                                        morning: 'bg-amber-100 text-amber-700',
                                        afternoon: 'bg-indigo-100 text-indigo-700',
                                        rest: 'bg-emerald-100 text-emerald-700'
                                    };
                                    const Icons: any = {
                                        morning: Sun,
                                        afternoon: Moon,
                                        rest: Coffee,
                                        none: CalendarIcon
                                    };
                                    const Icon = Icons[type];

                                    return (
                                        <td key={d.day} className="p-1 border-r border-slate-100 last:border-0">
                                            <button
                                                onClick={() => toggleShift(u.id, d.date)}
                                                className={cn(
                                                    "w-full h-10 rounded-lg flex items-center justify-center transition-all duration-200",
                                                    colors[type],
                                                    user?.role === 'admin' ? "hover:scale-105 active:scale-95" : "cursor-default"
                                                )}
                                            >
                                                <Icon className="w-4 h-4" />
                                            </button>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center space-x-8 text-sm font-medium text-slate-500 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <span className="flex items-center"><Sun className="w-4 h-4 mr-2 text-amber-500" /> 早班</span>
                <span className="flex items-center"><Moon className="w-4 h-4 mr-2 text-indigo-500" /> 晚班</span>
                <span className="flex items-center"><Coffee className="w-4 h-4 mr-2 text-emerald-500" /> 休息</span>
                <span className="text-slate-300 italic">点击方格切换班次 (仅管理员)</span>
            </div>
        </div>
    );
};
