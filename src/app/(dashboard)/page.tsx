import { createClient } from '@/lib/supabase/server';
import TaskList from '@/components/TaskList';

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data: tasks } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

    return <TaskList tasks={tasks || []} />;
}
