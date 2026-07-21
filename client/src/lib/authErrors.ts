import { supabase } from './supabase';

export function isAuthError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes('jwt') ||
    m.includes('token') ||
    m.includes('session') ||
    m.includes('not authenticated') ||
    m.includes('invalid claim')
  );
}

export async function clearSessionIfAuthError(message: string): Promise<boolean> {
  if (!isAuthError(message)) return false;
  await supabase.auth.signOut();
  return true;
}
