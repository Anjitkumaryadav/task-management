import React, { useState, useEffect } from 'react';
import { tasksApi, Task } from '../api/tasks';
import {
    CheckCircle2,
    Circle,
    Clock,
    Trash2,
    Edit2,
    Search,
    ChevronLeft,
    ChevronRight,
    Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { TaskModal } from '../components/TaskModal';

export const Dashboard: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalTasks, setTotalTasks] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | undefined>();

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const res = await tasksApi.getAll({
                page,
                limit: 10,
                search: debouncedSearch,
                status: statusFilter,
            });
            setTasks(res.data);
            setTotalPages(res.pagination.pages);
            setTotalTasks(res.pagination.total);
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [page, debouncedSearch, statusFilter]);

    useEffect(() => {
        const btn = document.getElementById('create-task-btn');
        const handleOpen = () => {
            setEditingTask(undefined);
            setIsModalOpen(true);
        };
        btn?.addEventListener('click', handleOpen);
        return () => btn?.removeEventListener('click', handleOpen);
    }, []);

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await tasksApi.delete(id);
                fetchTasks();
            } catch (error) {
                console.error('Failed to delete task', error);
            }
        }
    };

    const handleToggleStatus = async (task: Task) => {
        try {
            const newStatus = task.status === 'completed' ? 'todo' : 'completed';
            await tasksApi.updateStatus(task._id, newStatus);
            // Optimistic update
            setTasks(tasks.map(t => t._id === task._id ? { ...t, status: newStatus } : t));
        } catch (error) {
            console.error('Failed to update status', error);
            fetchTasks();
        }
    };

    const handleEdit = (task: Task) => {
        setEditingTask(task);
        setIsModalOpen(true);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Filters & Search Bar */}
            <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:w-96 flex-shrink-0">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-zinc-300 rounded-md leading-5 bg-white placeholder-zinc-500 focus:outline-none focus:placeholder-zinc-400 focus:ring-1 focus:ring-accent-500 focus:border-accent-500 sm:text-sm transition-colors"
                        placeholder="Search tasks by title or description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto">
                    <Filter className="h-4 w-4 text-zinc-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                        className="block w-full sm:w-40 pl-3 pr-10 py-2 text-base border-zinc-300 focus:outline-none focus:ring-accent-500 focus:border-accent-500 sm:text-sm rounded-md"
                    >
                        <option value="">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {/* Task List */}
            <div className="bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden">
                {loading && tasks.length === 0 ? (
                    <div className="p-12 text-center text-zinc-500">Loading tasks...</div>
                ) : tasks.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center">
                        <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle2 className="w-8 h-8 text-zinc-300" />
                        </div>
                        <h3 className="text-lg font-medium text-zinc-900">No tasks found</h3>
                        <p className="text-zinc-500 mt-1">Get started by creating a new task.</p>
                    </div>
                ) : (
                    <ul className="divide-y divide-zinc-200">
                        {tasks.map((task) => (
                            <li
                                key={task._id}
                                className={cn(
                                    "p-5 hover:bg-zinc-50 transition-colors group flex items-start gap-4",
                                    task.status === 'completed' && "opacity-75 bg-zinc-50/50"
                                )}
                            >
                                <button
                                    onClick={() => handleToggleStatus(task)}
                                    className="mt-1 text-zinc-400 hover:text-accent-500 transition-colors focus:outline-none"
                                >
                                    {task.status === 'completed' ? (
                                        <CheckCircle2 className="w-5 h-5 text-accent-500" />
                                    ) : task.status === 'in-progress' ? (
                                        <Clock className="w-5 h-5 text-amber-500" />
                                    ) : (
                                        <Circle className="w-5 h-5" />
                                    )}
                                </button>

                                <div className="flex-1 min-w-0">
                                    <h4 className={cn(
                                        "text-sm font-medium text-zinc-900 line-clamp-1",
                                        task.status === 'completed' && "line-through text-zinc-500"
                                    )}>
                                        {task.title}
                                    </h4>
                                    {task.description && (
                                        <p className="mt-1 text-sm text-zinc-500 line-clamp-2">
                                            {task.description}
                                        </p>
                                    )}
                                    <div className="mt-2 flex items-center space-x-4 text-xs text-zinc-400">
                                        <span>
                                            {format(new Date(task.createdAt), 'MMM d, yyyy')}
                                        </span>
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full font-medium",
                                            task.status === 'completed' ? "bg-zinc-100 text-zinc-600" :
                                                task.status === 'in-progress' ? "bg-amber-100 text-amber-700" :
                                                    "bg-zinc-100 text-zinc-600"
                                        )}>
                                            {task.status.replace('-', ' ')}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleEdit(task)}
                                        className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-md hover:bg-zinc-100 transition-colors"
                                        title="Edit task"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(task._id)}
                                        className="p-1.5 text-zinc-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                                        title="Delete task"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Pagination Footer */}
                {totalPages > 1 && (
                    <div className="bg-zinc-50 px-4 py-3 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-4 sm:px-6">
                        <div className="w-full flex-1 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <p className="text-sm text-zinc-700 text-center sm:text-left">
                                    Showing <span className="font-medium">{(page - 1) * 10 + 1}</span> to{' '}
                                    <span className="font-medium">{Math.min(page * 10, totalTasks)}</span> of{' '}
                                    <span className="font-medium">{totalTasks}</span> results
                                </p>
                            </div>
                            <div className="flex justify-center w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-zinc-300 bg-white text-sm font-medium text-zinc-500 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <span className="sr-only">Previous</span>
                                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                    {[...Array(totalPages)].map((_, i) => (
                                        <button
                                            key={i + 1}
                                            onClick={() => setPage(i + 1)}
                                            className={cn(
                                                "relative inline-flex items-center px-3 sm:px-4 py-2 border text-sm font-medium",
                                                page === i + 1
                                                    ? "z-10 bg-accent-50 border-accent-500 text-accent-700"
                                                    : "bg-white border-zinc-300 text-zinc-500 hover:bg-zinc-50"
                                            )}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-zinc-300 bg-white text-sm font-medium text-zinc-500 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <span className="sr-only">Next</span>
                                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <TaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                task={editingTask}
                onSuccess={fetchTasks}
            />
        </div>
    );
};
