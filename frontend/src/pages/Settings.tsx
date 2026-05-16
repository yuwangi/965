import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Settings as SettingsIcon, Save, Bot, Users, Activity, CheckCircle } from 'lucide-react';

export const Settings: React.FC = () => {
    const [configs, setConfigs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const fetchConfigs = async () => {
        try {
            const res = await api.get('/api/config');
            setConfigs(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConfigs();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const data: any = {};
        configs.forEach(c => data[c.config_key] = c.config_value);
        try {
            await api.post('/api/config', { configs: data });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    const updateValue = (key: string, val: string) => {
        setConfigs(prev => {
            const exists = prev.find(c => c.config_key === key);
            if (exists) {
                return prev.map(c => c.config_key === key ? { ...c, config_value: val } : c);
            }
            return [...prev, { config_key: key, config_value: val, description: '' }];
        });
    };

    if (loading) return <div>加载中...</div>;

    return (
        <div className="max-w-4xl space-y-8">
            {/* Success Toast */}
            {showSuccess && (
                <div className="fixed top-4 right-4 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 z-[100] animate-in slide-in-from-top">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-bold">配置已成功更新</span>
                </div>
            )}

            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center mb-8">
                    <div className="bg-blue-50 p-3 rounded-2xl mr-4">
                        <Bot className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">钉钉机器人配置</h3>
                        <p className="text-sm text-slate-500 mt-1">配置自动通知和预警的 Webhook 地址及安全密钥</p>
                    </div>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Webhook URL</label>
                            <input
                                type="text"
                                value={configs.find(c => c.config_key === 'dingtalk_webhook')?.config_value || ''}
                                onChange={(e) => updateValue('dingtalk_webhook', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                placeholder="https://oapi.dingtalk.com/robot/send?access_token=..."
                            />
                            <p className="mt-2 text-xs text-slate-500">钉钉机器人的 Webhook 地址</p>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">安全密钥 (Secret)</label>
                            <input
                                type="text"
                                value={configs.find(c => c.config_key === 'dingtalk_secret')?.config_value || ''}
                                onChange={(e) => updateValue('dingtalk_secret', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                placeholder="SEC..."
                            />
                            <p className="mt-2 text-xs text-slate-500">钉钉机器人的安全密钥，用于签名验证</p>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-50">
                        <div className="flex items-center mb-6">
                            <div className="bg-amber-50 p-3 rounded-2xl mr-4">
                                <Activity className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">出勤预警设置</h3>
                                <p className="text-sm text-slate-500 mt-1">设置每日最低出勤人数阈值</p>
                            </div>
                        </div>

                        {configs.filter(c => c.config_key === 'min_attendance_threshold').map(c => (
                            <div key={c.config_key} className="max-w-xs">
                                <label className="block text-sm font-bold text-slate-700 mb-2">{c.description}</label>
                                <input
                                    type="number"
                                    value={c.config_value || ''}
                                    onChange={(e) => updateValue(c.config_key, e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                />
                            </div>
                        ))}
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-slate-900 hover:bg-black text-white px-8 py-3 rounded-2xl font-bold flex items-center transition-all disabled:opacity-50"
                    >
                        <Save className="w-5 h-5 mr-2" />
                        {saving ? '保存中...' : '保存所有系统配置'}
                    </button>
                </form>
            </div>
        </div>
    );
};

