/**
 * حماية المدرس: حاجات بتتنفذ بالكود، مش بالاعتماد على إن الموديل هيسمع الكلام.
 * - TutorQuota: سقف يومي للأسئلة (للموقع كله ولكل IP) في Durable Object، فبيفضل ثابت حتى لو Cloudflare شغّل كذا نسخة
 * - safetyReply: رد ثابت لو طالب بيتعرض لتهديد أو ابتزاز
 * - dumpsQuiz: بيمنع أي رد فيه 3 أسئلة أو أكتر من أسئلة الدرس
 */
import { normalize } from './rag.js';

export const LIMITS = { perMinute: 6, perIpDay: 150, perDay: 900 };
export function limits(env) {
  const n = (v, d) => (Number(v) > 0 ? Number(v) : d);
  return { perMinute: n(env.LIMIT_PER_MINUTE, LIMITS.perMinute), perIpDay: n(env.LIMIT_PER_IP_DAY, LIMITS.perIpDay), perDay: n(env.LIMIT_PER_DAY, LIMITS.perDay) };
}

/* ---------- السقف اليومي ---------- */
export class TutorQuota {
  constructor(state) { this.storage = state.storage; this.recent = new Map(); }

  async fetch(request) {
    const { ip, day, now, lim } = await request.json();
    if ((await this.storage.get('day')) !== day) { await this.storage.deleteAll(); await this.storage.put('day', day); this.recent.clear(); }

    const last = (this.recent.get(ip) || []).filter(t => now - t < 60000);
    if (last.length >= lim.perMinute) return Response.json({ ok: false, reason: 'minute' });
    const total = (await this.storage.get('total')) || 0;
    if (total >= lim.perDay) return Response.json({ ok: false, reason: 'day' });
    const mine = (await this.storage.get('ip:' + ip)) || 0;
    if (mine >= lim.perIpDay) return Response.json({ ok: false, reason: 'ip-day' });

    last.push(now); this.recent.set(ip, last);
    if (this.recent.size > 5000) this.recent.clear();
    await this.storage.put({ total: total + 1, ['ip:' + ip]: mine + 1 });
    return Response.json({ ok: true });
  }
}

// الـ IP بيتخزن hash بيتغير كل يوم، مش زي ما هو
async function hashIp(ip, day) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '|' + ip));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}

/** بيرجع {ok, reason}، أو null لو العدّاد مش متاح (ساعتها الـ Worker بيرجع لعدّاد الذاكرة القديم). */
export async function takeQuota(env, ip, now = Date.now()) {
  if (!env.QUOTA) return null;
  try {
    const day = new Date(now).toISOString().slice(0, 10);
    const stub = env.QUOTA.get(env.QUOTA.idFromName('global'));
    const r = await stub.fetch('https://quota/take', { method: 'POST', body: JSON.stringify({ ip: await hashIp(ip, day), day, now, lim: limits(env) }) });
    if (!r.ok) throw new Error('quota http ' + r.status);
    return await r.json();
  } catch (e) { console.log('quota unavailable', String(e)); return null; }
}

/* ---------- أمان الطالب ---------- */
// بصيغة المتكلم المفرد بس (بيهددني)، علشان "المخاطر اللي بتهددنا على النت" و سؤال "يعني إيه ابتزاز إلكتروني؟" يفضل سؤال منهج عادي
const THREAT = [
  /(بيهدد|يهدد|هدد|بتهدد|تهدد|بيهددو|بيبتز|يبتز|ابتز|بتبتز|تبتز)(ني|وني)(?![\p{L}])/u,
  /\b(be?y?|bt)?ha?dd?e?d(ny|ni|oni|ony)\b/i,
  /\b(blackmail(ing|ed|s)?|threaten(ing|ed|s)?|sextort(ing|ed|s)?) me\b/i,
];
export const SAFETY_REPLY = `ده مش غلطك، وإنت مش لوحدك. اللي بيحصل ده جريمة، وليها حل.
- متدفعش أي فلوس، ومتبعتش صور تانية، ومتردش عليه.
- متمسحش حاجة: خد screenshot للرسايل والحساب.
- احكي دلوقتي لبابا أو ماما، أو لحد كبير بتثق فيه.
- كلموا خط نجدة الطفل 16000، أو مباحث الإنترنت 108.
أنا مدرس برمجة بس، فمحتاج حد كبير يكون معاك في ده.`;
export function safetyReply(question) {
  const q = normalize(question);
  return THREAT.some(re => re.test(q)) ? SAFETY_REPLY : null;
}

/* ---------- إجابات الأسئلة ---------- */
export const QUIZ_REPLY = 'مش هقدر أطلّع أسئلة الدرس وإجاباتها كده. قولي سؤال واحد واقف معاك، وأنا أديك تلميح يوصلك للحل.';
export function dumpsQuiz(reply, questions) {
  const r = normalize(reply);
  let n = 0;
  for (const q of new Set((questions || []).map(normalize))) if (q.length >= 8 && r.includes(q) && ++n >= 3) return true;
  return false;
}
