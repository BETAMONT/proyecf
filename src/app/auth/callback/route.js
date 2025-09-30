import { createClient } from '@/Utils/supabase/client';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');
    const codeVerifier = requestUrl.searchParams.get('code_verifier');
    const next = requestUrl.searchParams.get('next') || '/projects';

    if (!code || !codeVerifier) {
      console.error('No code or code_verifier provided in callback');
      throw new Error('No code or code_verifier provided');
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code, codeVerifier);

    if (error) {
      console.error('Auth error:', error);
      throw error;
    }

    // Captura detalles del usuario después de OAuth/email
    if (data.user) {
      try {
        const { data: existingUser, error: selectError } = await supabase
          .from('users')
          .select('id')
          .eq('id', data.user.id)
          .single();

        if (!existingUser) {
          const { error: insertError } = await supabase.from('users').insert([
            {
              id: data.user.id,
              email: data.user.email,
              provider: data.user.app_metadata?.provider || 'email',
            },
          ]);
          if (insertError) {
            console.error('Insert user error:', insertError);
          }
        }
      } catch (error) {
        console.error('Error capturing user details:', error);
      }
    }

    return NextResponse.redirect(new URL(next, requestUrl.origin));
  } catch (error) {
    console.error('Callback error:', error);
    const errorUrl = new URL('/auth/auth-error', request.url);
    errorUrl.searchParams.set('error', 'Failed to sign in');
    return NextResponse.redirect(errorUrl);
  }
}