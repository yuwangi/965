import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Bell, Send, Trash2, Clock, CheckCircle, XCircle, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Modal, ConfirmDialog } from '../components/Modal';

export const Notifications: React.FC = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; notifId: number | null }>({ show: false, notifId: null });
    const [publishConfirm, setPublishConfirm] = useState<{ show: boolean; notifId: number | null }>({ show: false, notifId: null });
    
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        expire_time: ''
    });

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/api/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/api/notifications', formData);
            setShowAddModal(false);
            setFormData({ title: '', message: '', expire_time: '' });
            fetchNotifications();
        } catch (err) {
            console.error(err);
        }
    };

    const handlePublish = async (id: number) => {
        try {
            await api.post(`/api/notifications/${id}/publish`);
            fetchNotifications();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/api/notifications/${id}`);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="animate-pulse space-y-4">{[1,2,3].map(i => <div key={i} className="h-24 bg-slate-100 rounded-3xl"></div>)}</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 flex items-center">
                    <Bell className="w-6 h-6 mr-3 text-blue-600" />
                    系统通知列表
                </h3>
                {user?.role === 'admin' && (
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center shadow-lg shadow-blue-200 transition-all"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        新建通知
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4">
                {notifications.map(n => (
                    <div key={n.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-start justify-between group">
                        <div className="space-y-2">
                            <div className="flex items-center space-x-3">
                                <span className={cn(
                                    "px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                    n.status === 'active' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                                )}>
                                    {n.status === 'active' ? '已发布' : '草稿'}
                                </span>
                                <h4 className="text-lg font-bold text-slate-800">{n.title}</h4>
                            </div>
                            <p className="text-slate-500 text-sm leading-relaxed">{n.message}</p>
                            <div className="flex items-center text-xs text-slate-400 space-x-4">
                                <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {n.created_at}</span>
                                {n.expire_time && <span className="flex items-center text-rose-400 font-medium">过期时间: {n.expire_time}</span>}
                            </div>
                        </div>
                        {user?.role === 'admin' && (
                            <div className="flex items-center space-x-2">
                                {n.status !== 'active' && (
                                    <button 
                                        onClick={() => setPublishConfirm({ show: true, notifId: n.id })}
                                        className="p-3 text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all"
                                        title="发布并发送至钉钉"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                )}
                                <button 
                                    onClick={() => setDeleteConfirm({ show: true, notifId: n.id })}
                                    className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition-all"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
                {notifications.length === 0 && (
                    <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                        <Bell className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                        <p className="text-slate-400 font-medium">暂无系统通知</p>
                    </div>
                )}
            </div>

            {/* Add Notification Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="创建新通知" size="md">
                <form onSubmit={handleCreate} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">通知标题</label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                            placeholder="请输入通知标题"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">通知内容</label>
                        <textarea
                            required
                            value={formData.message}
                            onChange={(e) => setFormData({...formData, message: e.target.value})}
                            rows={5}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none resize-none"
                            placeholder="请输入通知内容"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">过期时间 (可选)</label>
                        <input
                            type="datetime-local"
                            value={formData.expire_time}
                            onChange={(e) => setFormData({...formData, expire_time: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                        />
                    </div>
                    <div className="flex items-center justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setShowAddModal(false)}
                            className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors shadow-lg shadow-blue-200"
                        >
                            创建通知
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Publish Confirmation */}
            <ConfirmDialog
                isOpen={publishConfirm.show}
                onClose={() => setPublishConfirm({ show: false, notifId: null })}
                onConfirm={() => publishConfirm.notifId && handlePublish(publishConfirm.notifId)}
                title="确认发布通知"
                message="确定要发布该通知吗？发布后将自动推送至已配置的钉钉群。"
                confirmText="发布"
                cancelText="取消"
                type="info"
            />

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={deleteConfirm.show}
                onClose={() => setDeleteConfirm({ show: false, notifId: null })}
                onConfirm={() => deleteConfirm.notifId && handleDelete(deleteConfirm.notifId)}
                title="确认删除通知"
                message="确定要删除该通知吗？此操作不可撤销。"
                confirmText="删除"
                cancelText="取消"
                type="danger"
            />
        </div>
    );
};

