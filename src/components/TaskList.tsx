'use client';

import { useState } from 'react';
import type { Task, Priority } from '@/lib/types';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';

interface TaskListProps {
    tasks: Task[];
}

type FilterType = 'all' | 'active' | 'completed';
type SortType = 'newest' | 'due_date' | 'priority';

export default function TaskList({ tasks }: TaskListProps) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editTask, setEditTask] = useState<Task | null>(null);
    const [filter, setFilter] = useState<FilterType>('all');
    const [sort, setSort] = useState<SortType>('newest');

    const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

    const filteredTasks = tasks
        .filter((t) => {
            if (filter === 'active') return !t.completed;
            if (filter === 'completed') return t.completed;
            return true;
        })
        .sort((a, b) => {
            if (sort === 'due_date') {
                if (!a.due_date) return 1;
                if (!b.due_date) return -1;
                return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
            }
            if (sort === 'priority') {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

    const handleEdit = (task: Task) => {
        setEditTask(task);
        setModalOpen(true);
    };

    const handleClose = () => {
        setModalOpen(false);
        setEditTask(null);
    };

    const activeCount = tasks.filter((t) => !t.completed).length;
    const completedCount = tasks.filter((t) => t.completed).length;

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">My Tasks</h1>
                    <p className="text-text-muted text-sm mt-1">
                        {activeCount} active · {completedCount} completed
                    </p>
                </div>
                <button
                    id="add-task-btn"
                    onClick={() => { setEditTask(null); setModalOpen(true); }}
                    className="btn btn-primary"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add Task
                </button>
            </div>

            {/* Filters & Sort */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
                <div className="flex gap-1 p-1 rounded-xl bg-bg-secondary border border-border">
                    {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 capitalize ${filter === f
                                    ? 'bg-accent text-white'
                                    : 'text-text-muted hover:text-text-primary'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortType)}
                    className="input-field text-sm py-1.5 px-3 w-auto"
                >
                    <option value="newest">Newest First</option>
                    <option value="due_date">Due Date</option>
                    <option value="priority">Priority</option>
                </select>
            </div>

            {/* Task List */}
            {filteredTasks.length === 0 ? (
                <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 mb-4">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 11l3 3L22 4" />
                            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                        </svg>
                    </div>
                    <h3 className="text-text-primary font-semibold text-lg mb-1">
                        {filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
                    </h3>
                    <p className="text-text-muted text-sm">
                        {filter === 'all'
                            ? 'Create your first task to get started!'
                            : 'Try changing the filter.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredTasks.map((task, index) => (
                        <div key={task.id} style={{ animationDelay: `${index * 50}ms` }}>
                            <TaskCard task={task} onEdit={handleEdit} />
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            <TaskModal isOpen={modalOpen} onClose={handleClose} editTask={editTask} />
        </div>
    );
}
