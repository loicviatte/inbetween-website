<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:studio-dashboard-rules -->
# Dashboard studio (`src/app/studio/`)

## Contexte
- Ce dashboard sert aux propriétaires de studios de danse. Il affiche des données qui viennent de l'app mobile InBetween.
- La base de données (Supabase) appartient au repo `inbetween-app`. Ce repo-ci n'en est qu'un client.
- Phase actuelle : **front-end seulement, avec des données factices.** Le branchement à la vraie base viendra plus tard, depuis `inbetween-app`.

## Règles
1. **Ne jamais toucher à la base depuis ce repo** : pas de migration, de table, de policy RLS, de RPC ni d'edge function. Si un écran a besoin d'une donnée qui n'existe pas, l'ajouter dans `src/lib/studio/NEEDS.md` et continuer avec une donnée factice.
2. **Toutes les données passent par `src/lib/studio/data.ts`**, avec des fonctions async typées (`getStudioCoaches()`, `getStudioStats()`…) qui renvoient pour l'instant des mocks. Les composants et les pages n'importent jamais de mock directement, ni `supabase`.
3. **Les types vont dans `src/lib/studio/types.ts`.** Garder la forme la plus proche possible de ce que la base renverra : ids en `uuid` string, dates ISO, `snake_case` pour les champs qui viennent de la base.
4. **Chaque fonction de `data.ts` porte un commentaire avec le niveau de sensibilité de ce qu'elle renvoie** :
   - `// data: aggregate` : stats globales, aucune donnée individuelle
   - `// data: personal` : noms d'élèves, présence, cours
   - `// data: sensitive` : focus points détaillés, santé/blessures, mineurs, transcriptions ou contenu des cours
   Ce niveau décidera plus tard des règles d'accès et du consentement nécessaire. Ne jamais l'omettre.
5. **Les mocks doivent rester réalistes** : danseurs, coachs, cours Latin/Ballroom, couples, élèves mineurs, coachs avec plusieurs styles. Aucun vrai nom, aucun vrai email : utiliser `@demo.useinbetween.com`.
6. **Pas de clé service role ni de secret côté client.** Quand le branchement arrivera, ce sera clé anon + RLS, ou une route serveur.
7. **Le dashboard suit le design « Dome »** (validé le 9 déc. 2026) : Outfit pour tout, Michroma pour les grands chiffres seulement, tokens dans `src/app/studio/studio.css` (limités à `.studio`). Il ne touche pas au style du site marketing (`globals.css`, `dome.css`, `home.css` ; Outfit et Michroma via `--font-sans` / `--font-num` dans `app/layout.tsx`). Seule librairie UI approuvée : `lucide-react` pour les icônes. Pas d'autre librairie UI sans demander.
8. **Next.js 16** : lire le guide concerné dans `node_modules/next/dist/docs/` avant d'utiliser une API (voir plus haut).

## Fichier `src/lib/studio/NEEDS.md`
À tenir à jour, une ligne par besoin : `écran | donnée | niveau (aggregate/personal/sensitive) | existe dans la base ? (oui/non/?)`. C'est ce fichier qu'on rapportera dans `inbetween-app` pour concevoir le schéma.
<!-- END:studio-dashboard-rules -->
