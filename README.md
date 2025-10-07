# Boutique Danse (Next.js + Tailwind)

Déployable tel quel sur **Vercel** ou via `npm run dev` en local.

## Lancer en local
```bash
npm install
npm run dev
# ouvrir http://localhost:3000
```

## Déployer sur Vercel
- Poussez ce dossier sur GitHub
- Importez le repo dans Vercel > framework Next.js (détection auto)
- Build & run

## Accéder au panneau vendeur
- Cliquez sur **Côté vendeur** dans l'en-tête **ou**
- Ouvrez l'URL avec le paramètre `?seller=1` (ex : `/?:seller=1`)

## Notes
- Paiement simulé (alert). Intégration Stripe possible plus tard.
- Livraison France uniquement (CP à 5 chiffres).
- Ajout rapide d'article : tapez un texte, ex. `pointes 27 merley` puis **Créer la fiche**.
