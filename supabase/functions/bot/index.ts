
// GT — Grow Together · the Telegram bot (Supabase Edge Function)
// Name this function exactly:  bot        Turn OFF "Verify JWT" for it.
// Uses the SAME secret as the login function:  BOT_TOKEN   (no new secrets needed).
//
// It does three things:
//   1. Answers /start and the menu buttons (greeting, guide, XP, invite link, feedback).
//   2. Delivers notifications: the database calls it when someone sends you a request,
//      accepts it, writes to you, etc.  (secret shared through the bot_config table)
//   3. One-time setup: open  <function address>?setup=1&app=<your app link>  in a browser.
//      It connects the bot to this function and writes the bot bio, commands and menu button.

import { createClient } from "npm:@supabase/supabase-js@2";

const TOKEN = Deno.env.get("BOT_TOKEN") ?? "";
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const db = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
  auth: { persistSession: false, autoRefreshToken: false },
});

const J = { "Content-Type": "application/json" };
const tgApi = async (method: string, body: Record<string, unknown>) => {
  try {
    const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: "POST", headers: J, body: JSON.stringify(body) });
    return await r.json();
  } catch (e) {
    return { ok: false, description: String(e) };
  }
};
const esc = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

// ---------- config (cached for a few seconds) ----------
let cfgCache: { at: number; v: Record<string, string> } | null = null;
async function cfg(fresh = false): Promise<Record<string, string>> {
  if (!fresh && cfgCache && Date.now() - cfgCache.at < 20000) return cfgCache.v;
  const { data } = await db.from("bot_config").select("key,value");
  const v: Record<string, string> = {};
  (data ?? []).forEach((r: { key: string; value: string }) => (v[r.key] = r.value));
  cfgCache = { at: Date.now(), v };
  return v;
}
const same = (a = "", b = "") => {
  if (!a || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};

// ---------- texts ----------
type Lang = "uz" | "en";
const TXT = {
  uz: {
    hi: (n: string) =>
      `Salom, <b>${esc(n)}</b>! 👋\n\n<b>GT — Grow Together</b>: birga o‘qiydigan hamroh topuvchi ilova.\n\n` +
      `🎯 2 daqiqalik savollarga javob berasiz — maqsadi, darajasi va <b>o‘qish vaqti</b> mos o‘quvchilarni topamiz.\n` +
      `🤝 Kim bilan o‘qishni o‘zingiz tanlaysiz.\n` +
      `⚔️ Chat va musobaqalar rejadan chiqarmaydi.\n\n` +
      `Boshlash uchun pastdagi tugmani bosing 👇`,
    open: "🚀 GT ni ochish", how: "📖 Qanday ishlaydi?", xp: "⭐ XP nima?", inv: "📨 Do‘st taklif qilish", fb: "💬 Fikr / yordam", back: "⬅️ Orqaga",
    other: "🌐 English",
    guide:
      `📖 <b>GT qanday ishlaydi</b>\n\n` +
      `<b>1.</b> Savollarga javob bering (2 daqiqa): nimaga tayyorlanyapsiz, darajangiz, qachon o‘qiysiz.\n` +
      `<b>2.</b> «Topish» bo‘limida sizga mos o‘quvchilar chiqadi. <b>Vaqti mos</b> kelganlar eng tepada.\n` +
      `<b>3.</b> «Birga o‘qishni taklif qilish» tugmasini bosing. U rozi bo‘lsa, shu bot sizga xabar yuboradi.\n` +
      `<b>4.</b> Chatlashing, vaqt kelishing va ⚔️ musobaqa boshlang: so‘z yodlash, matematika, kod yozish…\n\n` +
      `<b>Nima foyda?</b> Yolg‘iz o‘qish qiyin. Hamroh bilan reja buzilmaydi, savol berish oson, musobaqa esa ruh beradi.`,
    xpText:
      `⭐ <b>XP qanday yig‘iladi</b>\n\n` +
      `• So‘rovnomani to‘ldirish — <b>+20</b>\n• Hamroh topish (taklif qabul qilinganda) — <b>+30</b>\n` +
      `• Musobaqada g‘alaba — <b>+150</b> (yutqazsangiz ham <b>+50</b>)\n• Jamoaviy musobaqa bajarilsa — <b>+120</b>\n` +
      `• Do‘stingiz sizning havolangiz orqali qo‘shilsa — <b>+25</b>\n\n` +
      `XP ortgan sari o‘sasiz: 🌱 Urug‘ → 🌿 Nihol (100) → 🪴 Ko‘chat (300) → 🌳 Daraxt (700) → 🌲 O‘rmon (1500).`,
    invOk: (link: string, n: number) =>
      `📨 <b>Sizning shaxsiy havolangiz</b>\n\n${esc(link)}\n\nDo‘stlaringiz shu havola orqali kirib savolnomani to‘ldirsa, sizga <b>+25 XP</b> va xabar keladi.\n` +
      `Hozirgacha taklif qilganlar: <b>${n}</b>`,
    invNo: "Shaxsiy havola olish uchun avval ilovani bir marta oching, so‘rovnomani to‘ldiring.",
    share: "📤 Do‘stga yuborish", shareText: "GT da menga qo‘shiling — birga o‘qiydigan hamroh toping!",
    fbText: `💬 <b>Fikr yoki yordam</b>\n\nIlova ichida: <i>Men → Fikr va yordam</i>.\nYoki shu yerning o‘zida yozing:\n<code>/feedback sizning fikringiz</code>`,
    fbThanks: "Rahmat! Fikringiz yetib bordi 🙌", fbShort: "Fikringizni yozing: /feedback matn", fbNeed: "Avval ilovani bir marta oching, keyin yozing.",
    ref: (n: string) => `🎁 <b>${esc(n)}</b> sizni GT ga taklif qildi.\n\n`,
    id: (id: number) => `Sizning Telegram ID: <code>${id}</code>`,
    menuTitle: "Asosiy menyu 👇",
  },
  en: {
    hi: (n: string) =>
      `Hi, <b>${esc(n)}</b>! 👋\n\n<b>GT — Grow Together</b> helps you find someone to study with.\n\n` +
      `🎯 Answer a 2-minute survey — we match you by goals, level and <b>study time</b>.\n` +
      `🤝 You choose who to study with.\n` +
      `⚔️ Chat and challenges keep you on track.\n\n` +
      `Tap the button below to start 👇`,
    open: "🚀 Open GT", how: "📖 How it works", xp: "⭐ What is XP?", inv: "📨 Invite a friend", fb: "💬 Feedback / help", back: "⬅️ Back",
    other: "🌐 O‘zbekcha",
    guide:
      `📖 <b>How GT works</b>\n\n` +
      `<b>1.</b> Answer the survey (2 min): what you prepare for, your level, when you study.\n` +
      `<b>2.</b> “Discover” lists students who fit you. People with the <b>same study time</b> come first.\n` +
      `<b>3.</b> Tap “Ask to study together”. If they accept, this bot messages you.\n` +
      `<b>4.</b> Chat, agree on a time, and start a ⚔️ challenge: words, math, coding…\n\n` +
      `<b>Why?</b> Studying alone is hard. A partner keeps you consistent, questions get answered, and challenges keep you motivated.`,
    xpText:
      `⭐ <b>How to earn XP</b>\n\n` +
      `• Finish the survey — <b>+20</b>\n• Get a study partner (request accepted) — <b>+30</b>\n` +
      `• Win a challenge — <b>+150</b> (lose: still <b>+50</b>)\n• Finish a team challenge — <b>+120</b>\n` +
      `• A friend joins through your link — <b>+25</b>\n\n` +
      `You grow with XP: 🌱 Seed → 🌿 Sprout (100) → 🪴 Sapling (300) → 🌳 Tree (700) → 🌲 Forest (1500).`,
    invOk: (link: string, n: number) =>
      `📨 <b>Your personal invite link</b>\n\n${esc(link)}\n\nWhen a friend joins through it and finishes the survey you get <b>+25 XP</b> and a message.\nInvited so far: <b>${n}</b>`,
    invNo: "To get your personal link, open the app once and finish the survey first.",
    share: "📤 Send to a friend", shareText: "Join me on GT — find a study partner and grow together!",
    fbText: `💬 <b>Feedback or help</b>\n\nIn the app: <i>Me → Feedback & support</i>.\nOr write right here:\n<code>/feedback your message</code>`,
    fbThanks: "Thank you! Your feedback arrived 🙌", fbShort: "Write your feedback: /feedback text", fbNeed: "Open the app once first, then write to us.",
    ref: (n: string) => `🎁 <b>${esc(n)}</b> invited you to GT.\n\n`,
    id: (id: number) => `Your Telegram ID: <code>${id}</code>`,
    menuTitle: "Main menu 👇",
  },
};
const DESC = {
  uz: {
    short: "Maqsadi va vaqti mos o‘quv hamroh toping — birga o‘sing 🌱",
    long:
      "GT — Grow Together: IELTS, milliy sertifikat, matematika, ona tili, dasturlash va boshqa yo‘nalishlarda birga o‘qiydigan hamroh topuvchi ilova.\n\n" +
      "🎯 2 daqiqalik savollar — maqsad, daraja va o‘qish vaqtiga mos o‘quvchilar\n" +
      "⏰ Avvalo o‘qish vaqti mos keladiganlar chiqadi\n" +
      "💬 Chat va ⚔️ musobaqalar — rejadan chiqmaysiz\n" +
      "🔔 Takliflar va xabarlar shu yerga keladi\n\nBoshlash uchun START ni bosing 👇",
    cmds: [
      ["start", "Boshlash"], ["menu", "Asosiy menyu"], ["help", "Qo‘llanma"], ["xp", "XP qanday yig‘iladi"],
      ["invite", "Do‘stni taklif qilish"], ["feedback", "Fikr yoki muammo yuborish"],
    ],
  },
  en: {
    short: "Find a study partner who fits your goals and schedule 🌱",
    long:
      "GT — Grow Together: find a partner to study with for IELTS, national certificate, math, mother tongue, coding and more.\n\n" +
      "🎯 A 2-minute survey matches you by goal, level and study time\n" +
      "⏰ People with the same study time come first\n" +
      "💬 Chat and ⚔️ challenges keep you on track\n" +
      "🔔 Requests and messages arrive right here\n\nTap START to begin 👇",
    cmds: [
      ["start", "Start"], ["menu", "Main menu"], ["help", "How it works"], ["xp", "How to earn XP"],
      ["invite", "Invite a friend"], ["feedback", "Send feedback"],
    ],
  },
};
const langOf = (code?: string): Lang => (code === "en" ? "en" : "uz");

// ---------- keyboards ----------
type Btn = Record<string, unknown>;
const webBtn = (text: string, app: string, go?: string): Btn => ({
  text, web_app: { url: go ? `${app}${app.includes("?") ? "&" : "?"}go=${encodeURIComponent(go)}` : app },
});
function mainKb(l: Lang, app: string): Btn[][] {
  const t = TXT[l];
  const rows: Btn[][] = [];
  if (app) rows.push([webBtn(t.open, app)]);
  rows.push([{ text: t.how, callback_data: `how:${l}` }, { text: t.xp, callback_data: `xp:${l}` }]);
  rows.push([{ text: t.inv, callback_data: `inv:${l}` }, { text: t.fb, callback_data: `fb:${l}` }]);
  rows.push([{ text: t.other, callback_data: `menu:${l === "uz" ? "en" : "uz"}` }]);
  return rows;
}
const subKb = (l: Lang, app: string): Btn[][] => {
  const rows: Btn[][] = [];
  if (app) rows.push([webBtn(TXT[l].open, app)]);
  rows.push([{ text: TXT[l].back, callback_data: `menu:${l}` }]);
  return rows;
};

// ---------- helpers ----------
const HEX32 = /^[0-9a-f]{32}$/;
const hexToUuid = (h: string) => h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
async function userOf(tgId: number) {
  const { data } = await db.from("tg_links").select("user_id").eq("tg_id", tgId).maybeSingle();
  if (!data) return null;
  const { data: p } = await db.from("profiles").select("id,name,lang,answers").eq("id", data.user_id).maybeSingle();
  return p ?? null;
}
async function botName(c: Record<string, string>) {
  if (c.bot_username) return c.bot_username;
  const me = await tgApi("getMe", {});
  const u = me?.result?.username ?? "";
  if (u) { await db.from("bot_config").upsert({ key: "bot_username", value: u }); cfgCache = null; }
  return u;
}

async function sendMenu(chat: number, l: Lang, name: string, prefix = "") {
  const c = await cfg();
  await tgApi("sendMessage", {
    chat_id: chat, text: prefix + TXT[l].hi(name), parse_mode: "HTML", disable_web_page_preview: true,
    reply_markup: { inline_keyboard: mainKb(l, c.app_url) },
  });
}

async function handleMessage(m: any) {
  if (!m?.from || m.chat?.type !== "private") return;
  const chat = m.chat.id as number;
  const from = m.from;
  const text: string = (m.text ?? "").trim();
  const c = await cfg();
  const prof = await userOf(from.id);
  const l: Lang = prof?.lang === "en" || prof?.lang === "uz" ? prof.lang : langOf(from.language_code);
  const name = from.first_name ?? "";
  const cmd = text.startsWith("/") ? text.split(/[\s@]/)[0].toLowerCase() : "";
  const arg = text.includes(" ") ? text.slice(text.indexOf(" ") + 1).trim() : "";

  if (cmd === "/start") {
    let prefix = "";
    const ref = arg.startsWith("ref_") ? arg.slice(4) : "";
    if (HEX32.test(ref)) {
      const inviterId = hexToUuid(ref);
      const { data: inv } = await db.from("profiles").select("id,name").eq("id", inviterId).maybeSingle();
      const alreadyIn = prof && prof.answers && (prof.answers as any).goal;
      if (inv && !alreadyIn && inv.id !== prof?.id) {
        await db.from("pending_refs").upsert({ tg_id: from.id, inviter: inv.id }, { onConflict: "tg_id" });
        prefix = TXT[l].ref(inv.name);
      }
    }
    return sendMenu(chat, l, name, prefix);
  }
  if (cmd === "/help" || cmd === "/guide") {
    return tgApi("sendMessage", { chat_id: chat, text: TXT[l].guide, parse_mode: "HTML", reply_markup: { inline_keyboard: subKb(l, c.app_url) } });
  }
  if (cmd === "/xp") {
    return tgApi("sendMessage", { chat_id: chat, text: TXT[l].xpText, parse_mode: "HTML", reply_markup: { inline_keyboard: subKb(l, c.app_url) } });
  }
  if (cmd === "/invite") return sendInvite(chat, from.id, l, c, null);
  if (cmd === "/id") return tgApi("sendMessage", { chat_id: chat, text: TXT[l].id(from.id), parse_mode: "HTML" });
  if (cmd === "/feedback") {
    if (!arg) return tgApi("sendMessage", { chat_id: chat, text: TXT[l].fbShort });
    if (!prof) return tgApi("sendMessage", { chat_id: chat, text: TXT[l].fbNeed });
    if (arg.length >= 3) await db.from("feedback").insert({ user_id: prof.id, kind: "other", text: arg.slice(0, 1000) });
    return tgApi("sendMessage", { chat_id: chat, text: TXT[l].fbThanks });
  }
  // /menu or any other message: show the menu
  return sendMenu(chat, l, name);
}

async function sendInvite(chat: number, tgId: number, l: Lang, c: Record<string, string>, editMsg: number | null) {
  const prof = await userOf(tgId);
  const done = prof && prof.answers && (prof.answers as any).goal;
  let text = TXT[l].invNo;
  const kb: Btn[][] = [];
  if (prof && done) {
    const bot = await botName(c);
    const link = `https://t.me/${bot}?start=ref_${String(prof.id).replace(/-/g, "")}`;
    const { count } = await db.from("profiles").select("id", { count: "exact", head: true }).eq("invited_by", prof.id);
    text = TXT[l].invOk(link, count ?? 0);
    kb.push([{ text: TXT[l].share, url: `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(TXT[l].shareText)}` }]);
  }
  kb.push(...subKb(l, c.app_url));
  if (editMsg) return tgApi("editMessageText", { chat_id: chat, message_id: editMsg, text, parse_mode: "HTML", disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } });
  return tgApi("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } });
}

async function handleCallback(q: any) {
  const msg = q.message;
  const [act, lg] = String(q.data ?? "").split(":");
  const l: Lang = lg === "en" ? "en" : "uz";
  await tgApi("answerCallbackQuery", { callback_query_id: q.id });
  if (!msg) return;
  const c = await cfg();
  const base = { chat_id: msg.chat.id, message_id: msg.message_id, parse_mode: "HTML", disable_web_page_preview: true };
  if (act === "menu") {
    return tgApi("editMessageText", { ...base, text: TXT[l].hi(q.from?.first_name ?? ""), reply_markup: { inline_keyboard: mainKb(l, c.app_url) } });
  }
  if (act === "how") return tgApi("editMessageText", { ...base, text: TXT[l].guide, reply_markup: { inline_keyboard: subKb(l, c.app_url) } });
  if (act === "xp") return tgApi("editMessageText", { ...base, text: TXT[l].xpText, reply_markup: { inline_keyboard: subKb(l, c.app_url) } });
  if (act === "fb") return tgApi("editMessageText", { ...base, text: TXT[l].fbText, reply_markup: { inline_keyboard: subKb(l, c.app_url) } });
  if (act === "inv") return sendInvite(msg.chat.id, q.from.id, l, c, msg.message_id);
}

// ---------- one-time setup ----------
async function setup(app: string, key: string) {
  const c = await cfg(true);
  if (!/^https:\/\/[^\s]+$/.test(app)) return { ok: false, error: "app must be a full https:// link" };
  if (c.app_url && c.app_url !== app && !same(key, c.secret)) {
    return { ok: false, error: "The app link is already set. To change it, add &key=<secret from table bot_config> to the address." };
  }
  await db.from("bot_config").upsert({ key: "app_url", value: app });
  cfgCache = null;
  const me = await tgApi("getMe", {});
  if (!me?.ok) return { ok: false, error: "Telegram rejected BOT_TOKEN: " + (me?.description ?? "unknown") };
  await db.from("bot_config").upsert({ key: "bot_username", value: me.result.username });
  const fn = `${SB_URL}/functions/v1/bot`;
  const out: Record<string, unknown> = { bot: "@" + me.result.username };
  out.webhook = (await tgApi("setWebhook", { url: fn, secret_token: c.secret, allowed_updates: ["message", "callback_query"] })).ok;
  for (const l of ["uz", "en"] as Lang[]) {
    const d = DESC[l];
    const extra = l === "uz" ? {} : { language_code: "en" };
    await tgApi("setMyDescription", { description: d.long, ...extra });
    await tgApi("setMyShortDescription", { short_description: d.short, ...extra });
    await tgApi("setMyCommands", { commands: d.cmds.map(([command, description]) => ({ command, description })), ...extra });
  }
  out.menu_button = (await tgApi("setChatMenuButton", { menu_button: { type: "web_app", text: "GT", web_app: { url: app } } })).ok;
  out.ok = true;
  return out;
}

// ---------- server ----------
Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === "GET") {
    if (url.searchParams.get("setup")) {
      const r = await setup(url.searchParams.get("app") ?? "", url.searchParams.get("key") ?? "");
      return new Response(JSON.stringify(r, null, 2), { status: (r as any).ok ? 200 : 400, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
    return new Response("GT bot is running ✅", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });

  let body: any = null;
  try { body = await req.json(); } catch { return new Response("bad request", { status: 400 }); }
  const c = await cfg();

  // (a) notification pushed by the database
  if (typeof body?.secret === "string") {
    if (!same(body.secret, c.secret)) return new Response("forbidden", { status: 403 });
    const tg = Number(body.tg_id);
    if (!tg || typeof body.text !== "string") return new Response("bad request", { status: 400 });
    const kb = c.app_url ? { inline_keyboard: [[webBtn(String(body.btn || "Open GT"), c.app_url, body.go ? String(body.go) : undefined)]] } : undefined;
    const r = await tgApi("sendMessage", { chat_id: tg, text: String(body.text).slice(0, 1000), reply_markup: kb });
    return new Response(JSON.stringify({ ok: !!r?.ok }), { headers: J });
  }

  // (b) an update from Telegram
  if (typeof body?.update_id === "number") {
    if (!same(req.headers.get("x-telegram-bot-api-secret-token") ?? "", c.secret)) return new Response("forbidden", { status: 403 });
    try {
      if (body.message) await handleMessage(body.message);
      else if (body.callback_query) await handleCallback(body.callback_query);
    } catch (e) {
      console.error("update failed", String(e));
    }
    return new Response("ok");
  }
  return new Response("ignored");
});
