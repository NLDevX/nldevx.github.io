/**
 * Worker Cloudflare - notifications du portfolio
 *
 * Reçoit un POST JSON du site : { name, phone, subject }
 * et envoie :
 *   - une notification WhatsApp courte à Ali (nom + téléphone),
 *   - une auto-réponse WhatsApp au client (si template approuvé),
 *   - un SMS optionnel (Twilio).
 *
 * Les clés ne sont jamais exposées côté site : elles vivent dans les secrets du Worker.
 * Voir README.md pour la mise en place.
 */

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function cors(env) {
    return {
        'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    };
}

function json(body, status, env) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { ...JSON_HEADERS, ...cors(env) }
    });
}

/**
 * Envoie un message WhatsApp « template » (obligatoire pour un message
 * initié par l'entreprise hors fenêtre de 24 h).
 */
async function sendWhatsAppTemplate(env, to, template, params) {
    const url = `https://graph.facebook.com/v21.0/${env.PHONE_NUMBER_ID}/messages`;
    const payload = {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
            name: template,
            language: { code: env.WHATSAPP_LANG || 'fr' },
            components: params.length
                ? [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text: text || '-' })) }]
                : []
        }
    };

    const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, ...JSON_HEADERS },
        body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`WhatsApp ${res.status} : ${await res.text()}`);
    return res.json();
}

/** SMS optionnel via Twilio. */
async function sendSms(env, to, text) {
    const body = new URLSearchParams({ To: to, From: env.TWILIO_FROM, Body: text });
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Messages.json`, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${btoa(`${env.TWILIO_SID}:${env.TWILIO_TOKEN}`)}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body
    });

    if (!res.ok) throw new Error(`Twilio ${res.status} : ${await res.text()}`);
    return res.json();
}

export default {
    async fetch(request, env) {
        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: cors(env) });
        }
        if (request.method !== 'POST') {
            return json({ error: 'Method not allowed' }, 405, env);
        }

        const origin = request.headers.get('Origin') || '';
        if (env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN) {
            return json({ error: 'Forbidden' }, 403, env);
        }

        const data = await request.json().catch(() => null);
        if (!data || typeof data.name !== 'string' || !data.name.trim()) {
            return json({ error: 'Bad request' }, 400, env);
        }

        const name = data.name.trim().slice(0, 120);
        const phone = String(data.phone || '').slice(0, 40);
        const results = {};

        // 1. Notification courte à Ali (nom + téléphone)
        try {
            if (env.OWNER_WHATSAPP && env.WHATSAPP_TOKEN) {
                await sendWhatsAppTemplate(env, env.OWNER_WHATSAPP, env.OWNER_TEMPLATE || 'nouveau_contact', [name, phone]);
                results.owner = 'sent';
            }
        } catch (error) {
            results.owner = String(error.message || error);
        }

        // 2. Auto-réponse WhatsApp au client (template approuvé requis)
        try {
            const digits = phone.replace(/\D/g, '');
            if (digits.length >= 8 && env.CLIENT_TEMPLATE && env.WHATSAPP_TOKEN) {
                await sendWhatsAppTemplate(env, digits, env.CLIENT_TEMPLATE, [name]);
                results.client = 'sent';
            }
        } catch (error) {
            results.client = String(error.message || error);
        }

        // 3. SMS optionnel (Twilio)
        try {
            if (env.TWILIO_SID && env.TWILIO_FROM && env.OWNER_SMS) {
                await sendSms(env, env.OWNER_SMS, `Nouveau contact portfolio : ${name} - ${phone}`);
                results.sms = 'sent';
            }
        } catch (error) {
            results.sms = String(error.message || error);
        }

        return json({ ok: true, results }, 200, env);
    }
};
