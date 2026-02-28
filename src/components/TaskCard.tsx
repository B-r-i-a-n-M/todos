'use client';

import type { Task } from '@/lib/types';
import { toggleTask, deleteTask } from '@/app/actions';
import { useState } from 'react';

interface TaskCardProps {
    task: Task;
    onEdit: (task: Task) => void;
}

const priorityConfig = {
    low: { label: 'Low', color: 'var(--priority-low)', bg: 'rgba(34,197,94,0.12)' },
    medium: { label: 'Medium', color: 'var(--priority-medium)', bg: 'rgba(245,158,11,0.12)' },
    high: { label: 'High', color: 'var(--priority-high)', bg: 'rgba(239,68,68,0.12)' },
};

export default function TaskCard({ task, onEdit }: TaskCardProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const priority = priorityConfig[task.priority];

    const handleToggle = async () => {
        await toggleTask(task.id, !task.completed);
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        await deleteTask(task.id);
        setIsDeleting(false);
        setShowDeleteConfirm(false);
    };

    const formatDate = (date: string | null) => {
        if (!date) return null;
        return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (time: string | null) => {
        if (!time) return null;
        const [hours, minutes] = time.split(':');
        const h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12}:${minutes} ${ampm}`;
    };

    const isOverdue = task.due_date && !task.completed && new Date(task.due_date + 'T23:59:59') < new Date();

    return (
        <div className={`glass-card p-4 sm:p-5 animate-fade-in ${task.completed ? 'opacity-60' : ''}`}>
            <div className="flex items-start gap-3 sm:gap-4">
                {/* Checkbox */}
                <button
                    onClick={handleToggle}
                    className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${task.completed
                            ? 'bg-accent border-accent'
                            : 'border-border hover:border-accent'
                        }`}
                >
                    {task.completed && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-semibold text-sm sm:text-base ${task.completed ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                            {task.title}
                        </h3>
                        <span
                            className="text-xs font-medium px-2 py-0.5 rounded-full"
                            style={{ color: priority.color, background: priority.bg }}
                        >
                            {priority.label}
                        </span>
                        {task.google_event_id && (
                            <span className="text-xs text-text-muted flex items-center gap-1">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                                Synced
                            </span>
                        )}
                    </div>

                    {task.description && (
                        <p className="text-text-muted text-xs sm:text-sm mt-1 line-clamp-2">{task.description}</p>
                    )}

                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {task.due_date && (
                            <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-danger' : 'text-text-muted'}`}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                                {formatDate(task.due_date)}
                                {isOverdue && ' · Overdue'}
                            </span>
                        )}
                        {task.due_time && (
                            <span className="text-xs text-text-muted flex items-center gap-1">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                                {formatTime(task.due_time)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                        onClick={() => onEdit(task)}
                        className="btn-ghost rounded-lg p-2"
                        title="Edit task"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                    </button>

                    {showDeleteConfirm ? (
                        <div className="flex items-center gap-1">
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="btn-ghost text-danger rounded-lg p-2"
                                title="Confirm delete"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12" /></svg>
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="btn-ghost rounded-lg p-2"
                                title="Cancel"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="btn-ghost text-text-muted hover:text-danger rounded-lg p-2"
                            title="Delete task"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
