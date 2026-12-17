
// GT — Grow Together · secure Telegram login (Supabase Edge Function)
// Name this function exactly:  telegram-login      Turn OFF "Verify JWT" for it.
// Needs ONE secret in Supabase (Edge Functions → Secrets):  BOT_TOKEN  = your bot's token.
//
// What it does: Telegram gives the mini app a signed proof of who the student is
// (initData). This function checks that signature with your bot token, so nobody
// can pretend to be another student, then signs the student in.

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const enc = new TextEncoder();

async function hmac(key: Uint8Array, data: string): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}
const toHex = (u: Uint8Array) => [...u].map((b) => b.toString(16).padStart(2, "0")).join("");

// Returns the Telegram user if the signature is valid and fresh (< 24 h), otherwise null.
export async function verifyInitData(initData: string, botToken: string, nowSec = Date.now() / 1000) {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const dataCheckString = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = await hmac(enc.encode("WebAppData"), botToken);
  const calc = toHex(await hmac(secret, dataCheckString));
  if (calc.length !== hash.length) return null;
  let diff = 0;
  for (let i = 0; i < calc.length; i++) diff |= calc.charCodeAt(i) ^ hash.charCodeAt(i);
  if (diff !== 0) return null;
  const authDate = Number(params.get("auth_date"));
  if (!authDate || nowSec - authDate > 86400) return null;
  try {
    const user = JSON.parse(params.get("user") ?? "null");
    return user && typeof user.id === "number" ? user : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "method_not_allowed" }, 405);

  const botToken = Deno.env.get("BOT_TOKEN");
  if (!botToken) return reply({ error: "server_not_configured" }, 500);

  let initData = "";
  try {
    const body = await req.json();
    initData = typeof body?.initData === "string" ? body.initData : "";
  } catch { /* handled below */ }
  if (!initData || initData.length > 4096) return reply({ error: "bad_request" }, 400);

  const user = await verifyInitData(initData, botToken);
  if (!user) return reply({ error: "invalid_telegram_data" }, 401);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // One hidden account per Telegram user. The e-mail is never used to send anything.
  const email = `tg${user.id}@users.example.com`;
  const name = String(user.first_name ?? "").trim().slice(0, 40) || "Student";

  // Returning students are already known (fast path: no account creation needed).
  const { data: known } = await admin.from("tg_links").select("user_id").eq("tg_id", user.id).maybeSingle();
  if (!known) {
    await admin.auth.admin.createUser({ email, email_confirm: true, app_metadata: { tg_id: user.id } });
    // (If the account already exists this returns an error, which we ignore on purpose.)
  }

  const [linkRes] = await Promise.all([
    admin.auth.admin.generateLink({ type: "magiclink", email }),
    // make sure the profile exists (never overwrite a name the student chose)
    known
      ? admin.from("profiles").upsert({ id: known.user_id, name, photo_url: user.photo_url ?? null }, { onConflict: "id", ignoreDuplicates: true })
      : Promise.resolve(null),
  ]);
  const { data: link, error: linkError } = linkRes;
  if (linkError || !link?.user || !link.properties?.hashed_token) {
    console.error("generateLink failed", linkError?.message);
    return reply({ error: "login_failed" }, 500);
  }
  const uid = link.user.id;

  if (!known) {
    await admin.from("tg_links").upsert({ user_id: uid, tg_id: user.id }, { onConflict: "user_id" });
    await admin.from("profiles").upsert(
      { id: uid, name, photo_url: user.photo_url ?? null },
      { onConflict: "id", ignoreDuplicates: true },
    );
  }
  // Not needed for the reply: refresh photo + "last seen" in the background.
  const bg = admin.from("profiles")
    .update({ photo_url: user.photo_url ?? null, last_seen: new Date().toISOString() })
    .eq("id", uid).then(() => {});
  // deno-lint-ignore no-explicit-any
  const rt = (globalThis as any).EdgeRuntime;
  if (rt?.waitUntil) rt.waitUntil(bg); else await bg;

  return reply({ token_hash: link.properties.hashed_token, uid, name });
});
