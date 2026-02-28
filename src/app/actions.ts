'use server';

import { createClient } from '@/lib/supabase/server';
import { createCalendarEvent, deleteCalendarEvent } from '@/lib/google';
import { revalidatePath } from 'next/cache';
import type { TaskFormData } from '@/lib/types';

export async function createTask(formData: TaskFormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const { data: task, error } = await supabase
        .from('tasks')
        .insert({
            user_id: user.id,
            title: formData.title,
            description: formData.description || null,
            due_date: formData.due_date || null,
            due_time: formData.due_time || null,
            priority: formData.priority,
        })
        .select()
        .single();

    if (error) throw new Error(error.message);

    // If Google Calendar sync is enabled, push the event
    const { data: profile } = await supabase
        .from('profiles')
        .select('google_calendar_sync, google_access_token, google_refresh_token')
        .eq('id', user.id)
        .single();

    if (profile?.google_calendar_sync && profile.google_access_token && profile.google_refresh_token) {
        try {
            const eventId = await createCalendarEvent(
                profile.google_access_token,
                profile.google_refresh_token,
                {
                    title: formData.title,
                    description: formData.description,
                    due_date: formData.due_date,
                    due_time: formData.due_time,
                }
            );

            if (eventId) {
                await supabase
                    .from('tasks')
                    .update({ google_event_id: eventId })
                    .eq('id', task.id);
            }
        } catch (err) {
            console.error('Failed to create calendar event:', err);
        }
    }

    revalidatePath('/');
    return task;
}

export async function updateTask(taskId: string, formData: TaskFormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
        .from('tasks')
        .update({
            title: formData.title,
            description: formData.description || null,
            due_date: formData.due_date || null,
            due_time: formData.due_time || null,
            priority: formData.priority,
            updated_at: new Date().toISOString(),
        })
        .eq('id', taskId)
        .eq('user_id', user.id);

    if (error) throw new Error(error.message);

    revalidatePath('/');
}

export async function deleteTask(taskId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    // Check if there's a Google Calendar event to delete
    const { data: task } = await supabase
        .from('tasks')
        .select('google_event_id')
        .eq('id', taskId)
        .eq('user_id', user.id)
        .single();

    if (task?.google_event_id) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('google_access_token, google_refresh_token')
            .eq('id', user.id)
            .single();

        if (profile?.google_access_token && profile?.google_refresh_token) {
            await deleteCalendarEvent(
                profile.google_access_token,
                profile.google_refresh_token,
                task.google_event_id
            );
        }
    }

    const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id);

    if (error) throw new Error(error.message);

    revalidatePath('/');
}

export async function toggleTask(taskId: string, completed: boolean) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
        .from('tasks')
        .update({ completed, updated_at: new Date().toISOString() })
        .eq('id', taskId)
        .eq('user_id', user.id);

    if (error) throw new Error(error.message);

    revalidatePath('/');
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath('/', 'layout');
}
