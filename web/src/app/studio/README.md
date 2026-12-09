# InBetween Studio : tableau de bord des studios

Interface seule, avec des données factices. Aucun appel à Supabase, aucune authentification, aucun paiement, aucun envoi. Les règles de travail sont dans `web/AGENTS.md` (section « Dashboard studio »).

```bash
npm run dev --prefix web
```

Puis http://localhost:3000/studio

## Les écrans

| Route | Référence |
|---|---|
| `/studio` | DST-Overview, ou DST-NewStudio en scénario `new` |
| `/studio/coaches`, `/studio/coaches/[id]` | DST-Coaches, DST-CoachDetail / DST-CoachPrivate |
| `/studio/students`, `/studio/students/[id]` | DST-Students, DST-StudentDetail |
| `/studio/insights` (`?tab=month`) | DST-InsightsLocked (Free), DST-Insights, DST-InsightsMonth / DST-InsightsNoSpend |
| `/studio/competitions` | DST-Competitions |
| `/studio/ask` (`?q=…`) | DST-AskLocked (Free), DST-AI (Pro) |
| `/studio/notifications` | DST-Notifications |
| `/studio/settings` | DST-Settings |
| `/studio/plans`, `/plans/checkout`, `/plans/trial-started` | DST-Plans, DST-Checkout, DST-TrialStarted |
| `/studio/signup`, `/studio/setup/studio` · `coaches` · `plan` | DST-SignIn, DST-SetupStudio · Coaches · Plan |
| `/studio/kit` | tous les composants partagés et leurs états, plus le stress test de la heatmap |

L'aide (DST-Help) et le menu du compte (DST-Account) s'ouvrent par-dessus n'importe quelle page, depuis la barre latérale ou la barre du haut.

## Où est quoi

| Sujet | Fichier |
|---|---|
| **Tokens du design « Dome »** (couleurs, rayons, ombres, typo) | `src/app/studio/studio.css`, variables `--s-*` limitées à `.studio`, dans la couche `components` de Tailwind |
| Polices Outfit et Michroma | `src/app/studio/layout.tsx` (`next/font`, seulement sous `/studio`) |
| **Couche d'accès aux données** | `src/lib/studio/data.ts` : la seule porte d'entrée des vues |
| Types (forme proche de la base : uuid, dates ISO, `snake_case`) | `src/lib/studio/types.ts` |
| Données factices | `src/lib/studio/mock/*.ts` : seul `data.ts` les importe |
| **Actions à brancher** (inviter, envoyer, exporter, payer, supprimer…) | `src/lib/studio/actions.ts` |
| **Constantes** : prix, seuils de readiness, taille minimale des groupes, options de mise en place, support | `src/lib/studio/constants.ts` |
| Formats (dates, montants, pronoms, nom court du studio) | `src/lib/studio/format.ts` |
| Données dont les écrans ont besoin, pour concevoir le schéma dans `inbetween-app` | `src/lib/studio/NEEDS.md` |
| Composants partagés | `src/components/studio/` (`ui.tsx`, `controls.tsx`, `DataTable.tsx`, `Modal.tsx`, `Popover.tsx`, `charts/`) |
| Coquille (barre latérale, barre du haut, aide, compte) | `src/components/studio/shell/` |

## Brancher les vraies données

**Phase 1 branchée** (migration `20261210b_studio_dashboard.sql` dans `inbetween-app`) : connexion (`/studio/signin`, `/studio/signup`, `/studio/auth/callback`), création du studio, invitations de coachs, profil, Overview, Coaches, Students et les fiches. Une personne connectée et membre d'un studio voit ses vraies données ; sinon `/studio` renvoie vers la connexion, sauf si un lien démo (`?demo=…`) a été ouvert. Notifications, Insights, Competitions, Ask et le paiement restent en démo (vides ou exemples étiquetés pour un studio réel).

Variable d'environnement en plus : `NEXT_PUBLIC_SUPABASE_ANON_KEY` (la clé publique anon, la même que l'app). La clé service role n'est jamais utilisée par le dashboard.


1. Dans `data.ts`, remplace le corps de chaque fonction. Garde sa signature et son commentaire `// data: aggregate | personal | sensitive`. Ce niveau décidera des règles d'accès et du consentement.
2. Les vues reçoivent déjà des objets typés. Elles ne lisent jamais les mocks.
3. Supprime ensuite `mock/`, `scenario.ts`, `getDemoScenario()` et la partie démo de `src/proxy.ts`.
4. **Vie privée garantie par les types** : un élève d'un coach privé est une ligne `kind: "private_group"`, sans nom ni readiness, et un coach privé est un `PrivateCoachDetail`, sans élèves ni dates de cours. Aucun type ne porte d'audio ni de transcription. Garde ces formes quand tu branches.
5. Pas de clé service role côté client : clé anon + RLS, ou une route serveur.

### Fonctions de `data.ts`

`getStudio`, `getPlan`, `getOverview(period)`, `getOnboarding`, `getStudentStats`, `getCoaches`, `getCoach(id)`, `getPendingInvites`, `getStudents`, `getStudent(id)`, `getInsights('next' | 'month')`, `getCompetitions`, `getChat(id?)`, `getAskContext`, `getAskSuggestions`, `getNotifications`, `getNotificationPrefs`.

### Actions de `actions.ts`

Toutes affichent aujourd'hui le toast « Demo: nothing was sent ». Pour en brancher une, remplace son corps sans changer ses arguments : `inviteCoach`, `resendInvite`, `sendRecordingGuide`, `requestCoachSharing`, `messageCoach`, `offerPremium`, `sendProgressRecap`, `sendClassNudge`, `exportReport`, `addCompetition`, `askQuestion`, `sendSupportMessage`, `startTrial`, `submitCheckout`, `saveSettings`, `transferOwnership`, `closeStudio`, `createStudioAccount`, `logOut`.

Le paiement (`/plans/checkout`) ne contient aucun SDK : il vérifie seulement la forme de la saisie. Au branchement, remplace les champs de carte par le formulaire hébergé du prestataire. La carte ne doit jamais passer par nos serveurs. Retire alors les bandeaux « Demo: … » du paiement et de l'inscription.

## Changer de scénario de démo

Ajoute un paramètre à n'importe quelle adresse sous `/studio`. Il est retenu dans un cookie, donc la navigation garde le scénario.

| Paramètre | Effet |
|---|---|
| `?demo=free` (par défaut) | Bellini Dance Studio sur Studio Free. Insights et Ask sont verrouillés. |
| `?demo=pro` | Essai Studio Pro en cours. Insights et Ask sont ouverts. |
| `?demo=new` | Kingsway Dance Academy, studio neuf, aucun cours enregistré |
| `?spend=unset` / `?spend=set` | Studio sans / avec dépense moyenne par élève (DST-InsightsNoSpend) |

Autres réglages de démo dans `constants.ts` :

- `SHOW_TOPBAR_ON_OVERVIEW` : `true` affiche la barre du haut aussi sur l'Overview, `false` reproduit DST-Overview.
- `MOCK_LATENCY_MS` : latence factice de la couche de données, pour voir les squelettes de chargement.

La date du jour de la démo est le 25 octobre 2026 (`AS_OF` dans `mock/people.ts`). C'est elle qui donne « in 20 days » pour l'UK Open et les dates relatives.

## Ce qui reste à faire ou à vérifier

- Les largeurs de 1280 et 1920 px, et le texte agrandi de 30 %, n'ont pas été vérifiés écran par écran.
- La recherche de la barre du haut, le choix de période et le bouton Filtre ne changent pas encore les chiffres.
- Prix, e-mail du support (`SUPPORT.email`) et durée des essais sont à vérifier avant la mise en ligne.
- Les pages `/studio` portent `noindex`. Avant tout déploiement public, décide où le tableau de bord doit vivre et comment l'authentification le protège.
