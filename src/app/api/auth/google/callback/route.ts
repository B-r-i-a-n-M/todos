import { getOAuth2Client } from '@/lib/google';
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
        return NextResponse.redirect(`${origin}/settings?error=no_code`);
    }

    try {
        const oauth2Client = getOAuth2Client();
        const { tokens } = await oauth2Client.getToken(code);

        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.redirect(`${origin}/login`);
        }

        await supabase
            .from('profiles')
            .update({
                google_access_token: tokens.access_token,
                google_refresh_token: tokens.refresh_token,
                google_token_expiry: tokens.expiry_date
                    ? new Date(tokens.expiry_date).toISOString()
                    : null,
                google_calendar_sync: true,
                updated_at: new Date().toISOString(),
            })
            .eq('id', user.id);

        return NextResponse.redirect(`${origin}/settings?google=connected`);
    } catch (error) {
        console.error('Google OAuth error:', error);
        return NextResponse.redirect(`${origin}/settings?error=google_auth_failed`);
    }
}
