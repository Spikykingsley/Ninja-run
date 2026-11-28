import { createClient } from "@supabase/supabase-js";

export function send(res, status, payload) {
  res.status(status).json(payload);
}
export function method(req, res, allowed) {
  if (!allowed.includes(req.method)) {
    res.setHeader("Allow", allowed.join(", "));
    send(res, 405, { error: "Method not allowed" });
    return false;
  }
  return true;
}
export async function userClient(req) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) throw Object.assign(new Error("Authentication required"), { status: 401 });
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anon) throw Object.assign(new Error("Supabase server configuration is missing"), { status: 503 });
  const client = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) throw Object.assign(new Error("Invalid or expired session"), { status: 401 });
  return { client, user: data.user };
}
export async function adminClient(req) {
  const context = await userClient(req);
  const { data, error } = await context.client.rpc("is_admin");
  if (error) throw Object.assign(new Error("Could not verify administrator access"), { status: 403 });
  if (data !== true) throw Object.assign(new Error("Administrator access required"), { status: 403 });
  return context;
}
export function fail(res, error) {
  const status = Number(error?.status) || 400;
  send(res, status, { error: status >= 500 ? "Server request failed" : error?.message || "Request failed" });
}
export function objectBody(req) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("A JSON object body is required");
  return body;
}
export async function runRpc(client, name, args) {
  const { data, error } = await client.rpc(name, args);
  if (error) throw new Error(error.message);
  return data;
}
