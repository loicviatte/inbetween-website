# Besoins de données du dashboard studio

Une ligne par donnée dont un écran de `src/app/studio/` a besoin. Ce fichier sera rapporté dans `inbetween-app` pour concevoir le schéma.

| écran | donnée | niveau (aggregate/personal/sensitive) | existe dans la base ? (oui/non/?) |
|---|---|---|---|
| coquille (barre du haut, menu du compte) | studio : nom | aggregate | oui (`studios.name`) |
| coquille, Settings | studio : code d'invitation (`BELL-4821`), ville, styles enseignés | aggregate | non |
| coquille, menu du compte | propriétaire et manager du studio : nom, e-mail, rôle | personal | ? (`studios.created_by` seulement) |
| Settings, Insights « This month » | dépense moyenne mensuelle par élève (nullable) | aggregate | non |
| coquille, Plans | plan du studio (Free / Pro), fin d'essai, nombre d'élèves actifs | aggregate | non |
| coquille (cloche), Notifications | notifications du studio : catégorie, titre, lu/non lu, réservée Pro | personal | non |
| Coaches, Overview | par coach : élèves, cours du mois, écart vs mois précédent, readiness moyenne, nombre en retard | aggregate | ? |
| Coaches | par coach : mode de partage (`shares_details` / `private`) | aggregate | non |
| Coaches (coach qui partage seulement) | date du dernier cours | personal | ? |
| Students (coach qui partage seulement) | par élève : nom, style, niveau, coach, readiness, nombre de cours, dernière pratique, mineur ou non | sensitive | ? |
| Students (coach privé) | nombre d'élèves, sans aucune donnée individuelle | aggregate | ? |
| Overview | readiness moyenne du studio par mois (6 mois), écart vs mois précédent | aggregate | non |
| Overview | heatmap de pratique : niveau par jour × créneau horaire, plage la plus fréquentée | aggregate | non |
| Overview | corrections données / corrigées ce mois, élèves « à relancer » (compte) | aggregate | non |
| Overview (studio neuf) | cours enregistrés, coachs invités (nom, date d'invitation, statut), élèves inscrits, confidentialité revue ou non | personal | non |
| Coaches, coach | pronoms du coach (pour les phrases « His students », « with him ») | personal | non |
| Coaches, coach | date d'arrivée du coach dans le studio | personal | ? |
| Coaches | invitations de coach en attente : e-mail, date | personal | non |
| Coach (partage) | readiness moyenne de ses élèves par mois + moyenne studio | aggregate | non |
| Coach (partage) | sujets les plus corrigés ce mois : danse, sujet, nb de fois, nb d'élèves | sensitive | non |
| Coach (partage) | couples inscrits à la prochaine compétition : noms, catégorie, readiness, focus | sensitive | non |
| Coach (privé) | nombre de couples inscrits à la prochaine compétition, sans noms | aggregate | non |
| Students | statut des élèves d'un coach privé, compté seulement (ready / on track / behind) | aggregate | non |
| Élève | pronoms de l'élève (pour « She skipped her last 2 lessons ») | personal | non |
| Élève | readiness par mois, séances de pratique et écart, dernière pratique, cours manqués d'affilée | sensitive | non |
| Élève | focus areas partagés par le coach : danse, sujet, depuis, état (stagne / progresse / revient) | sensitive | non |
| Élève | inscrit ou non à la prochaine compétition | personal | non |
| Insights | thème suggéré par type de cours collectif (style · niveau) : dernier cours, prochain thème, élèves concernés, cours enregistrés | aggregate | non |
| Insights | personnes à relancer (pas de pratique / corrections qui reviennent / moins de cours) : nom si le coach partage, sinon compte | personal | non |
| Insights | corrections qui reviennent pour 10 cours, par style × catégorie, écart vs mois précédent | aggregate | non |
| Insights | séances confirmées après un cours collectif | aggregate | non |
| Insights (mois) | élèves relancés / revenus le mois dernier, dépense moyenne par élève (saisie par le studio) | aggregate | non |
| Insights (mois) | idée de cours : thème, semaines consécutives, élèves par niveau, prix d'un cours | aggregate | non |
| Insights (mois) | cours de chaque coach vs sa propre moyenne sur 3 mois | aggregate | non |
| Competitions | compétitions : nom, date, couples inscrits, inscriptions closes ou non | aggregate | non |
| Competitions | couples inscrits : noms, catégorie (dont juniors mineurs), readiness, focus avant l'événement ; compte seul pour un coach privé | sensitive | non |
| Competitions | historique : finalistes / inscrits par compétition passée, corrections les plus travaillées avant | aggregate | non |
| Ask InBetween | conversations : questions, réponses, cartes de données, date ; historique des conversations | personal | non |
| Notifications | notifications du studio : catégorie, titre, détail, date, lu, réservée Pro, lien | personal | non |
| Notifications, Settings | préférences e-mail (résumé hebdo, brief mensuel, relances, notices de cours) ; pushes téléphone et heures calmes (lus depuis l'app) | personal | non |
| Settings | profil du studio : adresse, styles / tags de cours, logo | aggregate | ? |
| Settings | équipe : admins du dashboard (nom, e-mail, rôle) | personal | non |
| Account | studios dont la personne est membre (pour « Add another studio ») | personal | non |
| Plans, Checkout | abonnement du studio : plan, dates d'essai (début, fin, rappel), première échéance, factures | personal | non |
| Plans, Checkout | Premium élèves : activé ou non, nombre d'élèves actifs facturés | aggregate | non |
| Checkout | e-mail de facturation, pays, n° de TVA (la carte reste chez le prestataire de paiement, jamais chez nous) | personal | non |
