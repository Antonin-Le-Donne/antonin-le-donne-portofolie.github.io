# Portfolio d'Antonin Le Donné

**Français** | [English](#antonin-le-donné-portfolio)

Site en ligne : **[portfolio.antoninledonne.fr](https://portfolio.antoninledonne.fr)**

## Sommaire

- [Présentation](#présentation)
- [Contenu du site](#contenu-du-site)
- [Fonctionnalités](#fonctionnalités)
- [Technique](#technique)
- [Structure des fichiers](#structure-des-fichiers)
- [Lancer le site en local](#lancer-le-site-en-local)
- [Personnaliser](#personnaliser)
- [Accessibilité](#accessibilité)
- [Déploiement](#déploiement)
- [Crédits et licences](#crédits-et-licences)

## Présentation

Portfolio personnel d'Antonin Le Donné, étudiant en 3ᵉ année de BUT Informatique à l'IUT de Blagnac. Il s'adresse avant tout aux recruteurs : je cherche **un stage de 6 mois, de mars à août 2027, en développement Python/back-end orienté data et IA**, avec ensuite le souhait de poursuivre en Master IA en alternance à partir de septembre 2027.

Le site est entièrement statique (HTML, CSS et JavaScript, sans framework ni étape de build) et publié avec GitHub Pages sur un domaine personnalisé.

## Contenu du site

La page principale (`index.html`) enchaîne :

1. **Accueil** : nom, phrase de présentation, accès au contact, aux projets et au CV.
2. **À propos** : parcours et qualités.
3. **Expérience** : stage chez Vectory3 (Voorburg, Pays-Bas), addon Blender Metrix.
4. **Projets**, en deux onglets :
   - *Développement* : plateforme d'évaluation entre pairs, Chess Insights, RAG Doc Assistant, Chess App, recueil de besoins, Le Roi Merlin, Bomberman ;
   - *Projets de vie* : Sunken Vigil (jeu solo en pixel art), objectif Maître FIDE, classements Chess.com et Lichess en direct, plan d'entraînement aux échecs.
5. **Compétences** : langages et outils, savoir-être.
6. **Objectifs** : stage, Master IA en alternance, moteur d'IA, titre FIDE.
7. **Contact** : coordonnées et formulaire.

Le **CV** (`cv.html`) est une page A4 imprimable, en version deux colonnes (une seule page) ou une colonne (plus sobre, lisible par les logiciels de tri), téléchargeable en PDF via l'impression du navigateur.

## Fonctionnalités

- **Bilingue FR/EN** sur tout le site et le CV. La langue choisie est mémorisée (`localStorage`, clé `lang`) et partagée entre le portfolio et le CV.
- **Thème sombre (par défaut) ou clair**, mémorisé (clé `theme`), appliqué avant l'affichage pour éviter un flash.
- **Classements d'échecs en direct** depuis les API publiques de Chess.com et Lichess : classements bullet, blitz et rapide, records, et courbe d'évolution Lichess. Les données reçues sont converties en nombres et insérées comme texte.
- **Captures de projets** : chaque carte essaie de charger `images/projets/<nom>.png` ; si l'image manque, un panneau en dégradé d'une seule teinte s'affiche avec l'icône ou le chiffre clé du projet.
- **Formulaire de contact** envoyé à Formspree en AJAX (sans redirection), avec messages de succès ou d'erreur. Protection anti-spam :
  - champ pot de miel `_gotcha` (Formspree) ;
  - Cloudflare Turnstile en option (voir [Personnaliser](#personnaliser)).
- **Easter eggs et Hall des Succès** : 12 succès à débloquer, sauvegardés dans le navigateur, avec notifications. Un indice est caché en pied de page.

<details>
<summary>Liste des easter eggs (attention, ça divulgue tout)</summary>

| Déclencheur | Effet |
| --- | --- |
| Taper `TROPHY` | ouvre le Hall des Succès |
| Taper `SUDO` ou `HACK` | mode Matrix (le retaper pour revenir) |
| Taper `BIN` | titres et liens en binaire pendant 4 secondes |
| Taper `RESET` | efface les succès |
| Cliquer 5 fois sur le logo « ALD. » | mode légendaire et pluie de pièces d'échecs |
| Cliquer sur le © du pied de page | feu de camp |
| Visiter entre minuit et 6 h | succès « Oiseau de nuit » |
| Défiler tout le site en moins de 2 secondes | succès « Speedrunner » |
| Cliquer 50 fois, changer 10 fois de thème, ouvrir la console | autres succès |

Les codes clavier sont ignorés pendant la saisie dans un champ du formulaire.
</details>

## Technique

- **HTML, CSS et JavaScript natifs**, sans framework, sans bundler, sans `package.json`.
- **Polices** (Google Fonts) : Chakra Petch (titres, boutons, chiffres, style interface de jeu) et Inter (texte courant).
- **Couleurs et effets** : variables CSS en OKLCH en tête de `style.css`, thème sombre par défaut, dégradé violet → cyan, lueurs, boutons à coins coupés, grille et réseau de neurones animés dans l'accueil (figés si l'utilisateur demande moins d'animations).
- **Icônes** : sprite SVG intégré directement dans `index.html` et `cv.html`, avec uniquement les icônes [Lucide](https://lucide.dev) utilisées (lucide-static 1.77.0), pour qu'elles s'affichent aussi en ouvrant le fichier en local ; logos de marque (GitHub, LinkedIn, outils) issus de [devicon](https://devicon.dev) 2.17.0, version figée sur jsDelivr.
- **Composants natifs** : `<dialog>` pour le Hall des Succès, onglets ARIA utilisables au clavier, validation native du formulaire.

## Structure des fichiers

```text
.
├── index.html   page principale
├── cv.html      CV imprimable (styles et script intégrés)
├── style.css    styles du portfolio (variables de couleurs et de polices en tête)
├── script.js    langue, thème, onglets, API d'échecs, formulaire, easter eggs
├── images/      photo, logo Chess App, images de Sunken Vigil
│   └── projets/ captures des projets (facultatives)
├── CNAME        domaine personnalisé pour GitHub Pages
└── README.md
```

## Lancer le site en local

On peut ouvrir `index.html` directement dans le navigateur, mais certaines fonctions ont besoin d'une vraie adresse web (le captcha Turnstile en particulier). Le plus fidèle est un petit serveur local :

```bash
python -m http.server 8000
```

puis ouvrir <http://localhost:8000>.

## Personnaliser

- **Pseudos d'échecs** : constante `CHESS_ACCOUNTS` dans `script.js` (et liens des cartes dans `index.html`).
- **Captures de projets** : déposer les images dans `images/projets/` avec ces noms : `metrix.png`, `evaluation-pairs.png`, `chess-insights.png`, `rag-doc-assistant.png`, `recueil-besoins.png`, `le-roi-merlin.png`, `bomberman.png` (format 16:9 conseillé).
- **Formulaire** : l'adresse Formspree est dans l'attribut `action` du formulaire (`index.html`).
- **Cloudflare Turnstile** : renseigner la *site key* dans la constante `TURNSTILE_SITE_KEY` en haut de `script.js`. Tant qu'elle vaut `'À_REMPLACER'`, Turnstile n'est pas chargé et le formulaire fonctionne avec le seul pot de miel. Une fois la clé renseignée, la *clé secrète* doit être ajoutée dans les réglages CAPTCHA du formulaire Formspree.
- **Textes** : chaque texte existe en deux versions, soit dans deux éléments `class="lang-fr"` / `class="lang-en"`, soit dans les attributs `data-fr` / `data-en` (et `data-fr-alt`, `data-fr-aria-label`, `data-fr-title` pour les attributs).

## Accessibilité

- Focus clavier visible sur tous les éléments interactifs, lien « Aller au contenu ».
- `prefers-reduced-motion` respecté : pas d'animation de défilement, de frappe ni de canvas animé ; l'animation du hero a aussi un bouton pause.
- Contenu lisible sans JavaScript.
- Textes alternatifs et libellés d'accessibilité dans les deux langues ; attribut `lang` de la page mis à jour.

## Déploiement

GitHub Pages publie le site à partir de la branche configurée dans les réglages du dépôt, avec le domaine du fichier `CNAME`. Aucune étape de build : les fichiers du dépôt sont servis tels quels.

## Crédits et licences

- Icônes : [Lucide](https://lucide.dev), licence ISC (mention reprise dans le sprite intégré aux pages).
- Logos de marque : [devicon](https://devicon.dev), licence MIT.
- Polices : Chakra Petch et Inter, licence SIL Open Font License, via Google Fonts.
- Contenu, photos et pixel art : © Antonin Le Donné.

---

# Antonin Le Donné Portfolio

[Français](#portfolio-dantonin-le-donné) | **English**

Live site: **[portfolio.antoninledonne.fr](https://portfolio.antoninledonne.fr)**

## Contents

- [Overview](#overview)
- [What is on the site](#what-is-on-the-site)
- [Features](#features)
- [Tech](#tech)
- [File structure](#file-structure)
- [Run it locally](#run-it-locally)
- [Customise](#customise)
- [Accessibility](#accessibility)
- [Deployment](#deployment)
- [Credits and licences](#credits-and-licences)

## Overview

Personal portfolio of Antonin Le Donné, a third-year Computer Science student (BUT Informatique) at the IUT of Blagnac, France. It is written mainly for recruiters: I am looking for **a 6-month internship, from March to August 2027, in Python/back-end development focused on data and AI**, and I aim to continue with a Master's in AI as a work-study student from September 2027.

The site is fully static (HTML, CSS and JavaScript, no framework, no build step) and published with GitHub Pages on a custom domain.

## What is on the site

The main page (`index.html`) runs through:

1. **Home**: name, one-line introduction, links to contact, projects and resume.
2. **About**: background and qualities.
3. **Experience**: internship at Vectory3 (Voorburg, Netherlands), Metrix Blender addon.
4. **Projects**, in two tabs:
   - *Development*: peer evaluation platform, Chess Insights, RAG Doc Assistant, Chess App, requirements gathering, Le Roi Merlin, Bomberman;
   - *Life projects*: Sunken Vigil (solo pixel-art game), FIDE Master goal, live Chess.com and Lichess ratings, chess training plan.
5. **Skills**: languages and tools, soft skills.
6. **Goals**: internship, work-study Master's in AI, AI engine, FIDE title.
7. **Contact**: details and contact form.

The **resume** (`cv.html`) is a printable A4 page, in a two-column version (a single page) or a one-column version (plainer, easy for applicant tracking systems), downloadable as a PDF through the browser's print dialog.

## Features

- **Bilingual FR/EN** across the site and the resume. The chosen language is remembered (`localStorage`, key `lang`) and shared between the portfolio and the resume.
- **Dark (default) or light theme**, remembered (key `theme`), applied before the first paint to avoid a flash.
- **Live chess ratings** from the public Chess.com and Lichess APIs: bullet, blitz and rapid ratings, peaks, and a Lichess rating chart. API data is converted to numbers and inserted as text.
- **Project screenshots**: each card tries to load `images/projets/<name>.png`; if the image is missing, a single-hue gradient panel shows the project's icon or key figure instead.
- **Contact form** sent to Formspree with AJAX (no redirect), with success and error notifications. Spam protection:
  - Formspree `_gotcha` honeypot field;
  - optional Cloudflare Turnstile (see [Customise](#customise)).
- **Easter eggs and Hall of Achievements**: 12 achievements to unlock, saved in the browser, with notifications. A hint is hidden in the footer.

<details>
<summary>Easter egg list (spoilers)</summary>

| Trigger | Effect |
| --- | --- |
| Type `TROPHY` | opens the Hall of Achievements |
| Type `SUDO` or `HACK` | Matrix mode (type it again to go back) |
| Type `BIN` | headings and links turn to binary for 4 seconds |
| Type `RESET` | clears the achievements |
| Click the "ALD." logo 5 times | legendary mode and falling chess pieces |
| Click the © in the footer | bonfire |
| Visit between midnight and 6 am | "Night Owl" achievement |
| Scroll the whole site in under 2 seconds | "Speedrunner" achievement |
| Click 50 times, switch theme 10 times, open the console | more achievements |

Keyboard codes are ignored while typing in a form field.
</details>

## Tech

- **Plain HTML, CSS and JavaScript**: no framework, no bundler, no `package.json`.
- **Fonts** (Google Fonts): Chakra Petch (headings, buttons, figures, game-interface style) and Inter (body text).
- **Colours and effects**: OKLCH CSS variables at the top of `style.css`, dark theme by default, violet → cyan gradient, glows, cut-corner buttons, animated grid and neural network in the hero (still when the visitor asks for reduced motion).
- **Icons**: SVG sprite inlined in `index.html` and `cv.html`, holding only the [Lucide](https://lucide.dev) icons in use (lucide-static 1.77.0), so they also show when the file is opened locally; brand logos (GitHub, LinkedIn, tools) from [devicon](https://devicon.dev) 2.17.0, pinned on jsDelivr.
- **Native components**: `<dialog>` for the Hall of Achievements, keyboard-friendly ARIA tabs, native form validation.

## File structure

```text
.
├── index.html   main page
├── cv.html      printable resume (inline styles and script)
├── style.css    portfolio styles (colour and font variables at the top)
├── script.js    language, theme, tabs, chess APIs, form, easter eggs
├── images/      photo, Chess App logo, Sunken Vigil artwork
│   └── projets/ project screenshots (optional)
├── CNAME        custom domain for GitHub Pages
└── README.md
```

## Run it locally

You can open `index.html` directly in a browser, but some features need a real web address (the Turnstile captcha in particular). A small local server is the closest to the live site:

```bash
python -m http.server 8000
```

then open <http://localhost:8000>.

## Customise

- **Chess usernames**: `CHESS_ACCOUNTS` constant in `script.js` (and the card links in `index.html`).
- **Project screenshots**: put the images in `images/projets/` with these names: `metrix.png`, `evaluation-pairs.png`, `chess-insights.png`, `rag-doc-assistant.png`, `recueil-besoins.png`, `le-roi-merlin.png`, `bomberman.png` (16:9 recommended).
- **Form**: the Formspree endpoint is the form's `action` attribute (`index.html`).
- **Cloudflare Turnstile**: set the *site key* in the `TURNSTILE_SITE_KEY` constant at the top of `script.js`. While it is `'À_REMPLACER'`, Turnstile is not loaded and the form relies on the honeypot alone. Once the key is set, the *secret key* must be added to the Formspree form's CAPTCHA settings.
- **Text**: every text exists in two versions, either as two elements with `class="lang-fr"` / `class="lang-en"`, or in `data-fr` / `data-en` attributes (and `data-fr-alt`, `data-fr-aria-label`, `data-fr-title` for attributes).

## Accessibility

- Visible keyboard focus on every interactive element, "Skip to content" link.
- `prefers-reduced-motion` is respected: no smooth scrolling, typing effect or animated canvas; the hero animation also has a pause button.
- Content is readable without JavaScript.
- Alternative text and accessible labels in both languages; the page's `lang` attribute is updated.

## Deployment

GitHub Pages publishes the site from the branch set in the repository settings, using the domain in the `CNAME` file. There is no build step: the repository files are served as they are.

## Credits and licences

- Icons: [Lucide](https://lucide.dev), ISC licence (notice kept in the sprite inlined in the pages).
- Brand logos: [devicon](https://devicon.dev), MIT licence.
- Fonts: Chakra Petch and Inter, SIL Open Font License, via Google Fonts.
- Content, photos and pixel art: © Antonin Le Donné.
