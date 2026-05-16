import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Users as UsersIcon, UserPlus, Trash2, Edit2, Filter, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { Modal, ConfirmDialog } from '../components/Modal';

export const Users: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [depts, setDepts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDept, setSelectedDept] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; userId: number | null }>({ show: false, userId: null });
    const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' }>({ show: false, message: '', type: 'success' });
    
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'employee',
        department_id: ''
    });
    
    const [editData, setEditData] = useState<any>(null);

    const fetchData = async () => {
        try {
            const [usersRes, deptsRes] = await Promise.all([
                api.get('/api/users'),
                api.get('/api/departments')
            ]);
            setUsers(usersRes.data);
            setDepts(deptsRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredUsers = users.filter(u => 
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (selectedDept === '' || u.department_id == selectedDept)
    );

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/api/users', formData);
            setShowAddModal(false);
            setFormData({ username: '', password: '', role: 'employee', department_id: '' });
            fetchData();
            showToast('员工创建成功！');
        } catch (err: any) {
            showToast(err.response?.data?.error || '创建失败，请重试', 'error');
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await api.delete(`/api/users/${id}`);
            setUsers(prev => prev.filter(u => u.id !== id));
            showToast('员工已删除');
        } catch (err: any) {
            showToast(err.response?.data?.error || '删除失败', 'error');
        }
    };
    
    const handleEdit = (user: any) => {
        setEditData(user);
        setShowEditModal(true);
    };
    
    const handleUpdateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.put(`/api/users/${editData.id}`, editData);
            setShowEditModal(false);
            fetchData();
            showToast('员工信息已更新');
        } catch (err: any) {
            showToast(err.response?.data?.error || '更新失败', 'error');
        }
    };

    if (loading) return <div>加载中...</div>;

    return (
        <>
            {/* Toast Notification */}
            {toast.show && (
                <div className={cn(
                    "fixed top-4 right-4 px-6 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 z-[100] animate-in slide-in-from-top text-white font-bold",
                    toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
                )}>
                    {toast.message}
                </div>
            )}
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4 flex-1">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="搜索员工用户名..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-slate-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium text-slate-900"
                        />
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <select
                            value={selectedDept}
                            onChange={(e) => setSelectedDept(e.target.value)}
                            className="pl-11 pr-8 py-3 rounded-2xl bg-white border border-slate-200 outline-none focus:border-blue-500 transition-all font-medium text-slate-900 appearance-none"
                        >
                            <option value="">所有部门</option>
                            {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                </div>
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center shadow-lg shadow-blue-200 transition-all"
                >
                    <UserPlus className="w-5 h-5 mr-2" />
                    添加员工
                </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50">
                            <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">员工信息</th>
                            <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">部门</th>
                            <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider">身份</th>
                            <th className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredUsers.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-8 py-5">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-10 w-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold uppercase transition-transform group-hover:scale-110">
                                            {u.username?.[0] ?? '?'}
                                        </div>
                                        <span className="font-bold text-slate-900">{u.username}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-5">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600">
                                        {u.department_name || '未分配'}
                                    </span>
                                </td>
                                <td className="px-8 py-5">
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-xs font-bold",
                                        u.role === 'admin' ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-600"
                                    )}>
                                        {u.role === 'admin' ? '管理员' : '普通员工'}
                                    </span>
                                </td>
                                <td className="px-8 py-5 text-right">
                                    <div className="flex items-center justify-end space-x-2">
                                        <button 
                                            onClick={() => handleEdit(u)}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => setDeleteConfirm({ show: true, userId: u.id })}
                                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add User Modal */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="添加新员工" size="md">
                <form onSubmit={handleAddUser} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">用户名</label>
                        <input
                            type="text"
                            required
                            value={formData.username}
                            onChange={(e) => setFormData({...formData, username: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                            placeholder="请输入用户名"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">密码</label>
                        <input
                            type="password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                            placeholder="请输入密码"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">部门</label>
                        <select
                            required
                            value={formData.department_id}
                            onChange={(e) => setFormData({...formData, department_id: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                        >
                            <option value="">请选择部门</option>
                            {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">角色</label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({...formData, role: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                        >
                            <option value="employee">普通员工</option>
                            <option value="admin">管理员</option>
                        </select>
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
                            创建员工
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={deleteConfirm.show}
                onClose={() => setDeleteConfirm({ show: false, userId: null })}
                onConfirm={() => deleteConfirm.userId && handleDelete(deleteConfirm.userId)}
                title="确认删除员工"
                message="确定要删除该员工吗？离职员工的所有排班记录将被自动清理。"
                confirmText="删除"
                cancelText="取消"
                type="danger"
            />
            
            {/* Edit User Modal */}
            {editData && (
                <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="编辑员工信息" size="md">
                    <form onSubmit={handleUpdateUser} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">用户名</label>
                            <input
                                type="text"
                                value={editData.username}
                                disabled
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
                            />
                            <p className="mt-1 text-xs text-slate-400">用户名不可修改</p>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">新密码（可选）</label>
                            <input
                                type="password"
                                value={editData.password || ''}
                                onChange={(e) => setEditData({...editData, password: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                                placeholder="留空则不修改密码"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">部门</label>
                            <select
                                value={editData.department_id}
                                onChange={(e) => setEditData({...editData, department_id: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                            >
                                {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">角色</label>
                            <select
                                value={editData.role}
                                onChange={(e) => setEditData({...editData, role: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
                            >
                                <option value="employee">普通员工</option>
                                <option value="admin">管理员</option>
                            </select>
                        </div>
                        <div className="flex items-center justify-end space-x-3 pt-4">
                            <button
                                type="button"
                                onClick={() => setShowEditModal(false)}
                                className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-colors"
                            >
                                取消
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors shadow-lg shadow-blue-200"
                            >
                                保存修改
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
        </>
    );
};

