// POST /api/visita {p: página, r: referrer, u: utm_source, e?: clic, l?: local} — lo envía /estadisticas.js (sin cookies)
import { tablaVisitas, origenDe, dispositivoDe, esBot } from './_estadisticas.js';

const EVENTOS = ['vista', 'reservar', 'whatsapp', 'llamar', 'como_llegar', 'carta', 'club', 'instagram'];
const LOCALES = ['Salou', 'Tarragona'];
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const vacio = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

export const onRequestPost = async ({ request, env, waitUntil }) => {
  try {
    const ua = request.headers.get('user-agent') || '';
    if (esBot(ua) || !env.DB) return vacio();
    const d = JSON.parse((await request.text()).slice(0, 2000) || '{}');
    const tipo = EVENTOS.includes(d.e) ? d.e : 'vista';
    const local = LOCALES.includes(d.l) ? d.l : null;
    let ruta = String(d.p || '/').split('?')[0].split('#')[0].slice(0, 80) || '/';
    ruta = ruta.replace(/\.html$/, '').replace(/\/index$/, '/');

    const partes = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map((p) => [p.type, p.value]));
    const dia = `${partes.year}-${partes.month}-${partes.day}`;
    const ip = request.headers.get('cf-connecting-ip') || '';
    const sal = 'm7-visitas:' + dia + ':' + (env.SAL_VISITAS || 'm7lounge');
    const visitante = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sal + '|' + ip + '|' + ua))).slice(0, 16);
    const origen = origenDe({ utm: d.u, referrer: d.r, host: new URL(request.url).hostname, ua });

    waitUntil((async () => {
      await tablaVisitas(env.DB);
      await env.DB.prepare('INSERT INTO visitas (dia, hora, minuto, tipo, local, ruta, origen, dispositivo, pais, visitante) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(dia, Number(partes.hour), Number(partes.minute), tipo, local, ruta, origen, dispositivoDe(ua), (request.cf && request.cf.country) || null, visitante).run();
    })().catch((e) => console.error('visita', e)));
  } catch (e) { /* una visita mal formada no importa */ }
  return vacio();
};
