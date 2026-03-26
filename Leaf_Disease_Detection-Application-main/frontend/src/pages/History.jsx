import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Trash2, ExternalLink, Calendar, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const History = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchHistory = async () => {
        try {
            const response = await api.get('/admin/history');
            setHistory(response.data);
        // eslint-disable-next-line no-unused-vars
        } catch (error) {
            console.error("Failed to fetch history");
        } finally {
            setLoading(false);
        }
    };

    const deleteHistory = async (id) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            try {
                await api.delete(`/admin/history/${id}`);
                setHistory(history.filter(h => h.id !== id));
            // eslint-disable-next-line no-unused-vars
            } catch (error) {
                alert("Failed to delete record");
            }
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    if (loading) return <div className="p-8 text-text-muted">Loading history data...</div>;

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = history.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(history.length / itemsPerPage);

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-main">Detection History</h1>
                <p className="text-text-muted mt-1">Log of all disease predictions made by the system.</p>
            </div>

            <div className="bg-surface rounded-3xl shadow-xl overflow-hidden border border-accent">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-accent text-primary-dark">
                        <tr>
                            <th className="p-5 font-semibold">Image Evidence</th>
                            <th className="p-5 font-semibold">Predicted Disease</th>
                            <th className="p-5 font-semibold">Confidence</th>
                            <th className="p-5 font-semibold">Timestamp</th>
                            <th className="p-5 font-semibold text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[--color-accent]">
                        {currentItems.map((item, index) => (
                            <tr key={item.id || index} className="hover:bg-background transition-colors">
                                <td className="p-5">
                                    <a
                                        href={`http://localhost:8000/${item.filename}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center space-x-2 text-primary hover:text-primary-light font-medium"
                                    >
                                        <ExternalLink size={16} />
                                        <span>View Image</span>
                                    </a>
                                </td>
                                <td className="p-5">
                                    <span className="font-semibold text-text-main">{item.disease}</span>
                                </td>
                                <td className="p-5">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-24 h-2 bg-accent rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-success"
                                                style={{ width: `${item.confidence * 100}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-sm font-bold text-text-main">{(item.confidence * 100).toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td className="p-5 text-text-muted">
                                    <div className="flex items-center space-x-2">
                                        <Calendar size={14} />
                                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                                    </div>
                                </td>
                                <td className="p-5 text-right">
                                    {item.id && (
                                        <button
                                            onClick={() => deleteHistory(item.id)}
                                            className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {history.length === 0 && (
                    <div className="flex flex-col items-center justify-center p-12 text-text-muted">
                        <AlertCircle size={48} className="mb-4 opacity-20" />
                        <p>No detection records found.</p>
                    </div>
                )}
                
                {totalPages > 1 && (
                    <div className="flex justify-between items-center p-5 border-t border-accent bg-background">
                        <span className="text-text-muted text-sm">
                            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, history.length)} of {history.length} records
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

export default History;
