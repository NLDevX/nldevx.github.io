<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brands/nldev-logo-clair.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/brands/nldev-logo-sombre.svg">
    <img src="assets/brands/nldev-logo-clair.svg" alt="NLDEV" width="240">
  </picture>
</p>

<h1 align="center">Portfolio Ali Noual</h1>

<p align="center">
  <a href="https://nldevx.github.io"><img src="https://img.shields.io/badge/site-nldevx.github.io-ff2d20?style=flat-square&labelColor=0a0a0d" alt="Site"></a> <img src="https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-fdd687?style=flat-square&labelColor=0a0a0d" alt="Stack"> <img src="https://img.shields.io/badge/langues-FR%20%7C%20EN-f5f3ef?style=flat-square&labelColor=0a0a0d" alt="Langues">
</p>

Chef de projet & développeur fullstack Laravel/PHP. Ce portfolio présente mon
parcours, mes projets phares et mes services, et permet de me contacter en un
formulaire.

<p align="center">
  <img src="assets/preview-devices.png" alt="Aperçu du portfolio sur ordinateur, tablette et mobile" width="760">
</p>

## Fonctionnalités

- **Design dark tech** : glassmorphisme, dégradés linéaires rouges, grilles bento,
  accents or.
- **Bilingue FR / EN** : bascule instantanée, mémorisée, sans rechargement.
- **Formulaire de contact** : indicatif pays détecté, masque téléphone, validation
  maison (messages custom en français localisé), envoi via EmailJS et auto-réponse
  au client.
- **Expérience soignée** : loader avec pourcentage, animations au scroll, bordures
  et pulsations animées, curseur « Angularis », bouton retour en haut.
- **SEO** : données structurées JSON-LD (Person, ProfilePage, WebSite), hreflang,
  sitemap, Open Graph.
- **100 % statique**, sans dépendance npm ni étape de build.

## Stack

- HTML / CSS / JavaScript vanilla
- GitHub Pages (avec `_config.yml` pour le sitemap Jekyll)
- [EmailJS](https://www.emailjs.com) pour le formulaire

## Structure

```
index.html            Page unique du portfolio
css/style.css         Styles (design system complet)
js/main.js            Navigation, animations, formulaire, i18n
js/translations.js    Dictionnaires FR / EN
assets/               Images, logos, icônes et favicons
emails/               Templates EmailJS (notification + auto-réponse)
```

## Formulaire de contact

La configuration est dans `js/main.js` (`CONTACT`) :

- `serviceId`, `templateId`, `publicKey` : compte EmailJS
- `autoReplyTemplateId` : ID du template d'auto-réponse au client
  (à créer depuis `emails/auto-reply-fr.html`, champ `To` = `{{email}}`)

Les clés EmailJS sont publiques par nature ; restreindre les domaines
autorisés depuis le dashboard EmailJS.

## Crédits

- Curseurs « Angularis » par Rigimotor3d via
  [Cursors-4U](https://www.cursors-4u.com/cursor/angularis-cursor-set) (usage personnel)

## Lancement en local

Ouvrir `index.html` directement, ou servir le dossier :

```bash
python3 -m http.server 8000
```

## Déploiement

Push sur `main` : GitHub Pages publie automatiquement.
URL : https://nldevx.github.io
