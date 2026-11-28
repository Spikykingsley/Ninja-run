import { supabase } from "./supabase.js";

export async function apiFetch(input, init = {}) {
  const headers = new Headers(init.headers || {});
  if (supabase) {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const token = data?.session?.access_token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers, credentials: "same-origin" });
}
