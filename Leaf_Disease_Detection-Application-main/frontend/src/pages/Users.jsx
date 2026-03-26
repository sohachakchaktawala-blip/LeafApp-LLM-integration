import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Shield, User, UserX, UserCheck, CheckSquare, ChevronLeft, ChevronRight } from 'lucide-react';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchUsers = async () => {
        try {
            const response = await api.get('/admin/users');
            setUsers(response.data);
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            console.error("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const toggleUserStatus = async (user) => {
        const action = user.is_active ? 'suspend' : 'activate';
        if (window.confirm(`Are you sure you want to ${action} this user?`)) {
            try {
                const updateData = {
                    username: user.username,
                    email: user.email,
                    is_admin: user.is_admin,
                    is_active: !user.is_active
                };
                const response = await api.put(`/admin/users/${user.user_id}`, updateData);
                setUsers(users.map(u => u.user_id === user.user_id ? response.data : u));
            // eslint-disable-next-line no-unused-vars
            } catch (error) {
                alert(`Failed to ${action} user`);
            }
        }
    };

    const handleBulkSuspend = async () => {
        if (!window.confirm(`Are you sure you want to toggle status for ${selectedUserIds.length} users?`)) return;
        try {
            const usersToUpdate = users.filter(u => selectedUserIds.includes(u.user_id));
            const updates = usersToUpdate.map(user => 
                api.put(`/admin/users/${user.user_id}`, {
                    username: user.username,
                    email: user.email,
                    is_admin: user.is_admin,
                    is_active: !user.is_active
                })
            );
            await Promise.all(updates);
            fetchUsers();
            setSelectedUserIds([]);
        } catch (error) {
            alert('Bulk update failed');
        }
    };

    // Pagination
    const indexOfLastUser = currentPage * itemsPerPage;
    const indexOfFirstUser = indexOfLastUser - itemsPerPage;
    const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(users.length / itemsPerPage);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedUserIds(currentUsers.map(u => u.user_id));
        } else {
            setSelectedUserIds([]);
        }
    };

    const handleSelectOne = (id) => {
        if (selectedUserIds.includes(id)) setSelectedUserIds(selectedUserIds.filter(i => i !== id));
        else setSelectedUserIds([...selectedUserIds, id]);
    };

    if (loading) return <div className="p-8 text-text-muted">Loading users data...</div>;

    const title = "User Management";
    const description = "View and manage registered users and administrators.";

    return (
        <div className="max-w-6xl mx-auto relative">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-text-main">{title}</h1>
                    <p className="text-text-muted mt-1">{description}</p>
                </div>
                {selectedUserIds.length > 0 && (
                    <button
                        onClick={handleBulkSuspend}
                        className="bg-error hover:bg-red-700 text-white px-5 py-2 rounded-xl flex items-center space-x-2 shadow-lg transition-transform hover:scale-105"
                    >
                        <CheckSquare size={18} />
                        <span>Suspend/Activate Users ({selectedUserIds.length})</span>
                    </button>
                )}
            </div>

            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-accent">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-accent text-primary-dark">
                        <tr>
                            <th className="p-5 w-12 text-primary-dark">
                                <input 
                                    type="checkbox" 
                                    className="w-4 h-4 text-primary bg-white rounded border-gray-300 focus:ring-primary focus:ring-2 cursor-pointer"
                                    onChange={handleSelectAll}
                                    checked={currentUsers.length > 0 && currentUsers.every(u => selectedUserIds.includes(u.user_id))}
                                />
                            </th>
                            <th className="p-5 font-semibold text-primary-dark">ID</th>
                            <th className="p-5 font-semibold text-primary-dark">Username</th>
                            <th className="p-5 font-semibold text-primary-dark">Email</th>
                            <th className="p-5 font-semibold text-primary-dark">Role</th>
                            <th className="p-5 font-semibold text-right text-primary-dark">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[--color-accent]">
                        {currentUsers.map((user) => (
                            <tr key={user.user_id} className="hover:bg-background transition-colors">
                                <td className="p-5">
                                    <input 
                                        type="checkbox" 
                                        className="w-4 h-4 text-primary bg-white rounded border-gray-300 focus:ring-primary focus:ring-2 cursor-pointer"
                                        checked={selectedUserIds.includes(user.user_id)}
                                        onChange={() => handleSelectOne(user.user_id)}
                                    />
                                </td>
                                <td className="p-5 text-text-main font-medium">#{user.user_id}</td>
                                <td className="p-5">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${user.is_active ? 'bg-accent text-primary' : 'bg-gray-200 text-gray-400'}`}>
                                            <User size={16} />
                                        </div>
                                        <span className={`font-medium ${user.is_active ? 'text-text-main' : 'text-gray-400 line-through'}`}>{user.username}</span>
                                    </div>
                                </td>
                                <td className={`p-5 ${user.is_active ? 'text-text-muted' : 'text-gray-400 line-through'}`}>{user.email}</td>
                                <td className="p-5">
                                    <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${user.is_admin
                                        ? 'bg-primary-light/20 text-primary'
                                        : 'bg-background text-text-muted border border-accent'
                                        }`}>
                                        {user.is_admin ? <Shield size={12} /> : <User size={12} />}
                                        <span>{user.is_admin ? 'Admin' : 'User'}</span>
                                    </span>
                                </td>
                                <td className="p-5 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {!user.is_admin && (
                                            <button
                                                onClick={() => toggleUserStatus(user)}
                                                className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-semibold
                                                    ${user.is_active
                                                        ? 'text-error hover:bg-error/10'
                                                        : 'text-green-600 hover:bg-green-100'}`}
                                                title={user.is_active ? "Suspend User" : "Activate User"}
                                            >
                                                {user.is_active ? (
                                                    <><UserX size={18} /> <span className="hidden sm:inline">Suspend</span></>
                                                ) : (
                                                    <><UserCheck size={18} /> <span className="hidden sm:inline">Activate</span></>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {users.length === 0 && <p className="p-8 text-center text-text-muted">No users or admins found in the database.</p>}
                
                {totalPages > 1 && (
                    <div className="flex justify-between items-center p-5 border-t border-accent bg-background">
                        <span className="text-text-muted text-sm">
                            Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, users.length)} of {users.length} users
                        </span>
                        <div className="flex space-x-2">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg border border-accent bg-white text-text-main disabled:opacity-50 hover:bg-gray-50 flex items-center"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`px-3 py-1 rounded-lg border focus:outline-none transition-colors ${currentPage === i + 1 ? 'bg-primary text-white border-primary' : 'bg-white text-text-main border-accent hover:bg-gray-50'}`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-lg border border-accent bg-white text-text-main disabled:opacity-50 hover:bg-gray-50 flex items-center"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Users;
