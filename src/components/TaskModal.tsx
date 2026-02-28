'use client';

import { useState, useEffect } from 'react';
import type { Task, TaskFormData, Priority } from '@/lib/types';
import { createTask, updateTask } from '@/app/actions';

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    editTask?: Task | null;
}

export default function TaskModal({ isOpen, onClose, editTask }: TaskModalProps) {
    const [formData, setFormData] = useState<TaskFormData>({
        title: '',
        description: '',
        due_date: '',
        due_time: '',
        priority: 'medium',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (editTask) {
            setFormData({
                title: editTask.title,
                description: editTask.description || '',
                due_date: editTask.due_date || '',
                due_time: editTask.due_time || '',
                priority: editTask.priority,
            });
        } else {
            setFormData({
                title: '',
                description: '',
                due_date: '',
                due_time: '',
                priority: 'medium',
            });
        }
        setError('');
    }, [editTask, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            setError('Title is required');
            return;
        }

        setLoading(true);
        setError('');

        try {
            if (editTask) {
                await updateTask(editTask.id, formData);
            } else {
                await createTask(formData);
            }
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const priorities: { value: Priority; label: string; color: string }[] = [
        { value: 'low', label: 'Low', color: 'var(--priority-low)' },
        { value: 'medium', label: 'Medium', color: 'var(--priority-medium)' },
        { value: 'high', label: 'High', color: 'var(--priority-high)' },
    ];

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal-content">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-text-primary">
                        {editTask ? 'Edit Task' : 'New Task'}
                    </h2>
                    <button onClick={onClose} className="btn-ghost rounded-lg p-2">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1.5">Title *</label>
                        <input
                            id="task-title"
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="input-field"
                            placeholder="What needs to be done?"
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1.5">Description</label>
                        <textarea
                            id="task-description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="input-field resize-none"
                            placeholder="Add details..."
                            rows={3}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Due Date</label>
                            <input
                                id="task-due-date"
                                type="date"
                                value={formData.due_date}
                                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1.5">Time</label>
                            <input
                                id="task-due-time"
                                type="time"
                                value={formData.due_time}
                                onChange={(e) => setFormData({ ...formData, due_time: e.target.value })}
                                className="input-field"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-2">Priority</label>
                        <div className="flex gap-2">
                            {priorities.map((p) => (
                                <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, priority: p.value })}
                                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${formData.priority === p.value
                                            ? 'border-transparent'
                                            : 'border-border text-text-muted hover:border-border-focus'
                                        }`}
                                    style={
                                        formData.priority === p.value
                                            ? { background: `color-mix(in srgb, ${p.color} 20%, transparent)`, color: p.color, borderColor: p.color }
                                            : undefined
                                    }
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-sm text-danger">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
                            Cancel
                        </button>
                        <button
                            id="task-submit"
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary flex-1"
                        >
                            {loading ? (
                                <span className="inline-flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Saving…
                                </span>
                            ) : editTask ? (
                                'Update Task'
                            ) : (
                                'Create Task'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
