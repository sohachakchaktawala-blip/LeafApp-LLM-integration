import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, Activity, Database, MessageSquare, PieChart, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Card = ({ title, count, icon: Icon, colorClass, bgClass, onClick }) => (
    <motion.div
        whileHover={{ scale: 1.05, y: -5 }}
        onClick={onClick}
        className="p-6 rounded-2xl shadow-xl bg-white border border-accent flex items-center space-x-4 relative overflow-hidden group cursor-pointer"
    >
        <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${bgClass}`}></div>
        <div className={`p-4 rounded-xl shadow-inner ${bgClass}`}>
            <Icon size={32} className={`text-white`} />
        </div>
        <div className="z-10 relative">
            <p className="text-text-muted font-bold text-sm uppercase tracking-wider">{title}</p>
            <h3 className="text-4xl font-extrabold text-text-main mt-1">{count}</h3>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total_users: 0,
        diseases_detected: 0,
        datasets: 0,
        total_feedback: 0,
        recent_activity: []
    });
    const [loading, setLoading] = useState(true);

    const api_stats = [
        { title: 'Total Users', count: stats.total_users, icon: Users, colorClass: 'text-blue-600', bgClass: 'bg-blue-500', path: '/admin/users' },
        { title: 'Diseases Detected', count: stats.diseases_detected, icon: Activity, colorClass: 'text-red-600', bgClass: 'bg-red-500', path: '/admin/history' },
        { title: 'Datasets', count: stats.datasets, icon: Database, colorClass: 'text-emerald-600', bgClass: 'bg-emerald-500', path: '/admin/datasets' },
        { title: 'Feedback', count: stats.total_feedback, icon: MessageSquare, colorClass: 'text-amber-600', bgClass: 'bg-amber-500', path: '/admin/feedback' },
    ];

    const chartData = [
        { name: 'Users', value: stats.total_users, color: '#3b82f6', path: '/admin/users' },
        { name: 'Detections', value: stats.diseases_detected, color: '#ef4444', path: '/admin/history' },
        { name: 'Datasets', value: stats.datasets, color: '#10b981', path: '/admin/datasets' },
        { name: 'Feedback', value: stats.total_feedback, color: '#f59e0b', path: '/admin/feedback' },
    ];

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/dashboard');
                setStats(response.data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const handleChartClick = (data) => {
        if (data && data.activePayload && data.activePayload.length > 0) {
            navigate(data.activePayload[0].payload.path);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-extrabold text-primary mb-2 flex items-center gap-3">
                        <BarChart2 className="text-primary" size={36} />
                        Dashboard Overview
                    </h1>
                    <p className="text-text-muted text-lg tracking-wide">System performance and analytics visualized.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {api_stats.map((stat) => (
                    <Card key={stat.title} {...stat} onClick={() => navigate(stat.path)} />
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart Section */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-accent">
                    <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
                        <PieChart className="text-primary" />
                        Statistics Overview
                    </h2>
                    <div className="h-80 w-full">
                        {loading ? (
                            <div className="h-full flex items-center justify-center text-text-muted">Loading chart data...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }} onClick={handleChartClick} style={{ cursor: 'pointer' }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontWeight: 600 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                                    <Tooltip 
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={50}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Activity Section */}
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-accent flex flex-col h-full">
                    <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
                        <Activity className="text-primary" />
                        Recent Scans
                    </h2>

                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <p className="text-gray-500">Loading activity...</p>
                        </div>
                    ) : stats.recent_activity.length === 0 ? (
                        <div className="h-64 flex items-center justify-center border border-dashed border-gray-300 rounded-2xl flex-1">
                            <p className="text-gray-400 font-medium">No recent activity found.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto flex-1">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-text-muted uppercase text-xs font-bold tracking-wider rounded-t-xl">
                                    <tr>
                                        <th className="px-4 py-3 rounded-tl-xl">Image</th>
                                        <th className="px-4 py-3">Disease Detected</th>
                                        <th className="px-4 py-3">Confidence</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {stats.recent_activity.slice(0, 5).map((activity) => (
                                        <tr key={activity.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-4 py-4 text-sm font-semibold text-text-main truncate max-w-[150px]">{activity.filename.split('/').pop() || activity.filename}</td>
                                            <td className="px-4 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${activity.disease === 'Healthy' || activity.disease.toLowerCase().includes('healthy')
                                                    ? 'bg-green-100 text-green-700 border border-green-200'
                                                    : 'bg-red-100 text-red-700 border border-red-200'
                                                    }`}>
                                                    {activity.disease}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-sm font-bold text-text-muted">{(activity.confidence * 100).toFixed(0)}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {stats.recent_activity.length > 5 && (
                                <div className="mt-4 text-center">
                                    <button onClick={() => navigate('/admin/history')} className="text-primary hover:text-primary-dark font-semibold text-sm transition-colors cursor-pointer">View All History &rarr;</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
