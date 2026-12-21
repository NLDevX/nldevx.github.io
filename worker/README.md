# Worker de notifications - portfolio

Petit Worker Cloudflare qui reçoit `{ name, phone, subject }` depuis le formulaire du
portfolio et envoie :

| Action | Destinataire | Contenu |
| --- | --- | --- |
| WhatsApp | Ali (toi) | Message court : nom + téléphone |
| WhatsApp | Le client | Accusé de réception (si template approuvé) |
| SMS (option) | Ali | Nom + téléphone (Twilio) |

L'email complet et l'auto-réponse email, eux, passent par EmailJS directement depuis le site.

## 1. Prérequis WhatsApp

1. Créer une app sur [Meta for Developers](https://developers.facebook.com) avec le produit
   **WhatsApp Business Platform**.
2. Récupérer dans *WhatsApp > API Setup* : le **token permanent** et le **Phone number ID**.
3. Créer les templates dans *WhatsApp Manager > Message templates* (catégorie « Utility ») :
   - `nouveau_contact` (fr) :
     `Nouveau contact portfolio : {{1}} - {{2}}`
   - `accuse_reception` (fr) :
     `Bonjour {{1}}, votre demande a bien été reçue. Elle sera prise en charge rapidement.`
     (l'envoi au client nécessite son opt-in et l'approbation Meta)

> Un message WhatsApp initié par l'entreprise doit obligatoirement être un template
> approuvé (hors fenêtre de 24 h après un message du client).

## 2. Déploiement du Worker

```bash
npm install -g wrangler
wrangler login
cd worker
wrangler deploy
```

Puis les secrets (jamais dans le repo) :

```bash
wrangler secret put WHATSAPP_TOKEN
wrangler secret put PHONE_NUMBER_ID
# SMS optionnel :
wrangler secret put TWILIO_SID
wrangler secret put TWILIO_TOKEN
```

Les variables non secrètes sont dans `wrangler.toml` (`OWNER_WHATSAPP`, templates, langue,
origine autorisée).

## 3. Brancher le site

Dans `js/main.js`, renseigne l'URL du Worker (ex. `https://portfolio-notify.xxx.workers.dev`) :

```js
const CONTACT = {
    ...
    notifyEndpoint: 'https://portfolio-notify.xxx.workers.dev'
};
```

## 4. Auto-réponse email au client

1. EmailJS > Email Templates > nouveau template, contenu de `emails/auto-reply.html`,
   champ **To** = `{{email}}`.
2. Renseigne son ID dans `js/main.js` :

```js
autoReplyTemplateId: 'template_xxxxxxx'
```

## Notes

- Le Worker n'envoie que des notifications : aucune donnée n'est stockée.
- En cas d'échec d'un canal, la réponse JSON indique le détail (`results.owner`, `results.client`,
  `results.sms`) sans bloquer les autres envois.
- L'origine (`ALLOWED_ORIGIN`) limite les appels au domaine du portfolio.
- `subject` est transmis mais volontairement non inclus dans le message WhatsApp court.
