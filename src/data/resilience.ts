export type ResilienceTabId = 'replication' | 'pannes' | 'attaques' | 'traitement'

export interface InfoPoint {
    title: string
    text: string
}

export interface ResilienceTab {
    id: ResilienceTabId
    label: string
    intro: string
    points: InfoPoint[]
}

export interface Region {
    id: string
    name: string
    code: string
    role: 'Lecture-écriture' | 'Témoin'
}

// Exemple : la zone multi-régions europe (eur3)
export const REGIONS: Region[] = [
    { id: 'be', name: 'Belgique', code: 'europe-west1', role: 'Lecture-écriture' },
    { id: 'nl', name: 'Pays-Bas', code: 'europe-west4', role: 'Lecture-écriture' },
    { id: 'fi', name: 'Finlande', code: 'europe-north1', role: 'Témoin' },
]

export const SOURCES =
    'Documentation Firebase : Emplacements, Reprise après sinistre, App Check, Quotas et limites. À revérifier avant la présentation.'

export const RESILIENCE_TABS: ResilienceTab[] = [
    {
        id: 'replication',
        label: 'Réplication',
        intro: 'Une copie unique d’une donnée est risquée. Firestore en garde plusieurs.',
        points: [
            {
                title: 'Réplication synchrone',
                text: 'Une écriture est copiée sur plusieurs zones. Le développeur ne règle rien : tout est automatique.',
            },
            {
                title: 'Base régionale',
                text: 'Les données sont copiées sur au moins trois zones dans une même région.',
            },
            {
                title: 'Base multi-régions',
                text: 'Les données sont copiées sur cinq zones, dans trois régions : deux régions de service et une région témoin.',
            },
            {
                title: 'Région témoin',
                text: 'Elle ne garde pas toutes les données, mais elle participe à la réplication.',
            },
            {
                title: 'Choix définitif',
                text: 'On choisit l’emplacement à la création de la base. Il ne peut plus être changé ensuite.',
            },
        ],
    },
    {
        id: 'pannes',
        label: 'Pannes',
        intro: 'Une panne peut venir d’une zone, d’une région, d’une erreur humaine ou du réseau.',
        points: [
            {
                title: 'Panne d’une zone',
                text: 'Les données restent servies depuis les autres zones de la région.',
            },
            {
                title: 'Panne d’une région entière',
                text: 'Avec une base multi-régions, les données restent disponibles même si une région entière tombe.',
            },
            {
                title: 'Disponibilité promise (SLA)',
                text: '99,999 % en multi-régions et 99,99 % en régional.',
            },
            {
                title: 'Erreur humaine : retour à un instant précis',
                text: 'On peut relire les données jusqu’à 7 jours en arrière, minute par minute. La perte maximale est de 1 minute.',
            },
            {
                title: 'Sauvegardes planifiées',
                text: 'Une sauvegarde par jour ou par semaine, conservée jusqu’à 14 semaines. Elle se restaure dans une nouvelle base du même projet.',
            },
            {
                title: 'Panne du réseau de l’utilisateur',
                text: 'Le cache local garde les données et la file d’écritures attend le retour du réseau (voir le panneau Mode hors-ligne).',
            },
        ],
    },
    {
        id: 'attaques',
        label: 'Attaques',
        intro: 'Trois protections se complètent, chacune répond à une question différente.',
        points: [
            {
                title: 'Authentification : qui es-tu ?',
                text: 'Seul un utilisateur connecté avec e-mail et mot de passe accède aux données. C’est en place dans notre projet.',
            },
            {
                title: 'Règles de sécurité : que peux-tu faire ?',
                text: 'Les règles sont vérifiées par le serveur, pas par notre interface. Elles contrôlent aussi la forme des données : champs, types, tailles, statuts autorisés.',
            },
            {
                title: 'App Check : la requête vient-elle de notre application ?',
                text: 'Il vérifie que la requête vient d’une application authentique. Il réduit les abus mais ne les supprime pas tous. Il n’est pas activé dans notre projet : c’est une amélioration possible.',
            },
            {
                title: 'Limite de notre projet',
                text: 'Tous les utilisateurs connectés ont les mêmes droits. On pourrait ajouter des rôles (administrateur, lecture seule).',
            },
        ],
    },
    {
        id: 'traitement',
        label: 'Traitement',
        intro: 'Comment les données sont rangées et préparées pour être utilisées.',
        points: [
            {
                title: 'Organisation',
                text: 'Les données sont rangées en collections qui contiennent des documents. Chaque document est un ensemble de champs. Il ne peut pas dépasser 1 Mio.',
            },
            {
                title: 'Index',
                text: 'Firestore indexe les champs pour répondre vite. Une requête sur deux champs demande un index composite : on l’a vu dans le terrain de requêtes.',
            },
            {
                title: 'Temps réel',
                text: 'onSnapshot prévient l’application à chaque changement. Le tableau et les statistiques se mettent à jour sans recharger la page.',
            },
            {
                title: 'Analyse de grands volumes',
                text: 'Firestore sert l’application. Pour les gros calculs, une extension officielle envoie en continu les changements d’une collection vers BigQuery.',
            },
        ],
    },
]