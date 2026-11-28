import { supabase } from './supabase.js';

export async function registerPlayer({ email, password, username, displayName, referralCode }) {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { username, display_name: displayName, referral_code: referralCode || null } }
  });
  if (error) throw error;
  return data;
}

export async function loginPlayer({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function logoutPlayer() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentPlayer() {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!user) return null;
  const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  if (profileError) throw profileError;
  return { user, profile };
}
