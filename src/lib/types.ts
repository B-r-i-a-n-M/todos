export type Priority = 'low' | 'medium' | 'high';
export type ThemeName = 'midnight' | 'emerald' | 'sunset';

export interface Task {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    due_date: string | null;
    due_time: string | null;
    priority: Priority;
    completed: boolean;
    google_event_id: string | null;
    created_at: string;
    updated_at: string;
}

export interface Profile {
    id: string;
    email: string | null;
    theme: ThemeName;
    google_access_token: string | null;
    google_refresh_token: string | null;
    google_token_expiry: string | null;
    google_calendar_sync: boolean;
    created_at: string;
    updated_at: string;
}

export interface TaskFormData {
    title: string;
    description: string;
    due_date: string;
    due_time: string;
    priority: Priority;
}
