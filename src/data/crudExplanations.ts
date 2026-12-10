import employeeServiceSource from '../firebase/employeeService.ts?raw'

export type CrudId = 'create' | 'read' | 'update' | 'delete'

export interface CrudExplanation {
    id: CrudId
    operation: string
    title: string
    cardText: string
    definition: string
    goal: string
    codeFile: string
    code: string
    steps: { instruction: string; meaning: string }[]
    firebaseFunction: { name: string; description: string }
    example: string
    firestoreResult: string
}

// Extrait du vrai fichier le bloc qui commence par "// CREATE :" (ou READ, UPDATE, DELETE)
// et s'arrête avant le repère suivant.
function extractCode(source: string, operation: string): string {
    const lines = source.split(/\r?\n/)
    const start = lines.findIndex((line) => line.startsWith(`// ${operation} :`))

    if (start === -1) {
        return `// Code introuvable : le repère "// ${operation} :" est absent de employeeService.ts`
    }

    let end = lines.length
    for (let i = start + 1; i < lines.length; i++) {
        if (/^\/\/ (CREATE|READ|UPDATE|DELETE) :/.test(lines[i])) {
            end = i
            break
        }
    }

    return lines.slice(start, end).join('\n').trim()
}

const CODE_FILE = 'src/firebase/employeeService.ts'

export const CRUD_EXPLANATIONS: CrudExplanation[] = [
    {
        id: 'create',
        operation: 'CREATE',
        title: 'Ajouter un employé',
        cardText: 'Enregistrer un nouvel employé dans la collection Firestore.',
        definition:
            'CREATE signifie « créer » : on ajoute une nouvelle donnée dans la base.',
        goal:
            'Enregistrer un nouvel employé dans la collection employees pour qu’il soit conservé même après la fermeture de la page.',
        codeFile: CODE_FILE,
        code: extractCode(employeeServiceSource, 'CREATE'),
        steps: [
            {
                instruction: 'addDoc(employeesCollection, { ... })',
                meaning:
                    'Ajoute un nouveau document dans la collection. Firestore génère lui-même l’identifiant du document.',
            },
            {
                instruction: '...data',
                meaning:
                    'Copie tous les champs du formulaire (prénom, nom, e-mail, etc.) dans le document.',
            },
            {
                instruction: 'createdAt: serverTimestamp()',
                meaning:
                    'Demande à Firestore d’enregistrer la date et l’heure du serveur, plus fiables que celles de l’ordinateur.',
            },
            {
                instruction: 'await',
                meaning:
                    'Attend que Firestore ait terminé avant de continuer. Le mot async va avec await.',
            },
            {
                instruction: 'return docRef.id',
                meaning: 'Retourne l’identifiant du document qui vient d’être créé.',
            },
        ],
        firebaseFunction: {
            name: 'addDoc()',
            description:
                'Ajoute un document dans une collection avec un identifiant généré automatiquement.',
        },
        example:
            'On remplit le formulaire avec Sara Trabelsi, Comptable, Finance, Salarié, 1700 €, puis on clique sur « Ajouter ». L’application appelle createEmployee avec ces valeurs.',
        firestoreResult: `Collection : employees
Document   : (identifiant généré, ex. 7fQ2xK9aLmN3pR)

  firstName  : "Sara"
  lastName   : "Trabelsi"
  email      : "sara.trabelsi@example.com"
  position   : "Comptable"
  department : "Finance"
  status     : "Salarié"
  salary     : 1700
  createdAt  : (date et heure du serveur)`,
    },
    {
        id: 'read',
        operation: 'READ',
        title: 'Afficher les employés',
        cardText: 'Lire les employés et suivre les changements en temps réel.',
        definition:
            'READ signifie « lire » : on récupère les données déjà enregistrées pour les afficher.',
        goal:
            'Remplir le tableau et les statistiques avec les employés de Firestore, et les mettre à jour automatiquement à chaque changement.',
        codeFile: CODE_FILE,
        code: extractCode(employeeServiceSource, 'READ'),
        steps: [
            {
                instruction: "query(employeesCollection, orderBy('createdAt', 'desc'))",
                meaning:
                    'Construit une requête : tous les employés, du plus récent au plus ancien.',
            },
            {
                instruction: 'onSnapshot(q, ...)',
                meaning:
                    'Écoute la base en temps réel. La fonction est rappelée une première fois au chargement, puis à chaque ajout, modification ou suppression.',
            },
            {
                instruction: 'snapshot.docs.map(...)',
                meaning:
                    'Transforme chaque document Firestore en objet Employee, en ajoutant son identifiant (id).',
            },
            {
                instruction: '{ includeMetadataChanges: true }',
                meaning:
                    'Demande à Firestore de nous prévenir aussi quand seule l’état de synchronisation change (par exemple quand le serveur confirme une écriture).',
            },
            {
                instruction: 'onData(employees, { fromCache, hasPendingWrites })',
                meaning:
                    'Envoie la liste à l’application, avec deux informations : les données viennent-elles du cache local, et reste-t-il des écritures non envoyées au serveur ?',
            },
            {
                instruction: 'onError',
                meaning:
                    'Si la lecture échoue (réseau, règles de sécurité), un message d’erreur est affiché.',
            },
            {
                instruction: 'return onSnapshot(...)',
                meaning:
                    'Retourne une fonction « Unsubscribe » qui arrête l’écoute quand elle n’est plus utile.',
            },
        ],
        firebaseFunction: {
            name: 'onSnapshot()',
            description:
                'Écoute une requête en temps réel : l’interface se met à jour sans recharger la page.',
        },
        example:
            'Au chargement de la page, le tableau affiche tous les employés de la collection. Si un autre utilisateur ajoute un employé depuis un autre ordinateur, il apparaît aussi chez toi sans recharger.',
        firestoreResult: `Rien n'est modifié dans Firestore : READ ne fait que lire.

Résultat dans l'application :
  - le tableau affiche un employé par document ;
  - les cartes de statistiques comptent ces employés ;
  - le tri se fait du plus récent au plus ancien.`,
    },
    {
        id: 'update',
        operation: 'UPDATE',
        title: 'Modifier un employé',
        cardText: 'Changer les informations d’un employé déjà enregistré.',
        definition:
            'UPDATE signifie « mettre à jour » : on modifie une donnée qui existe déjà.',
        goal:
            'Corriger ou changer les informations d’un employé (salaire, poste, statut...) sans le recréer.',
        codeFile: CODE_FILE,
        code: extractCode(employeeServiceSource, 'UPDATE'),
        steps: [
            {
                instruction: 'id: string',
                meaning: 'L’identifiant du document à modifier (celui de l’employé choisi).',
            },
            {
                instruction: 'data: Partial<EmployeeFormData>',
                meaning:
                    'Les nouvelles valeurs. Partial rend tous les champs facultatifs : on peut ne modifier que le salaire.',
            },
            {
                instruction: "doc(db, 'employees', id)",
                meaning:
                    'Désigne un document précis : la base db, la collection employees, l’identifiant id.',
            },
            {
                instruction: 'updateDoc(employeeRef, data)',
                meaning:
                    'Modifie uniquement les champs fournis. Les autres champs, dont createdAt, restent intacts.',
            },
        ],
        firebaseFunction: {
            name: 'updateDoc()',
            description:
                'Modifie des champs d’un document existant sans toucher aux autres champs.',
        },
        example:
            'On clique sur « Modifier » pour Sara Trabelsi, on change le salaire de 1700 à 2300 et on enregistre. L’application appelle updateEmployee avec son identifiant et les nouvelles valeurs.',
        firestoreResult: `Collection : employees
Document   : (identifiant de Sara)

  firstName  : "Sara"        (inchangé)
  position   : "Comptable"   (inchangé)
  salary     : 2300          ← modifié (avant : 1700)
  createdAt  : (inchangé)

Le document garde le même identifiant.`,
    },
    {
        id: 'delete',
        operation: 'DELETE',
        title: 'Supprimer un employé',
        cardText: 'Supprimer définitivement un employé après confirmation.',
        definition:
            'DELETE signifie « supprimer » : on efface définitivement une donnée de la base.',
        goal:
            'Retirer un employé qui ne fait plus partie de l’entreprise. Une confirmation est demandée avant, car l’action est définitive.',
        codeFile: CODE_FILE,
        code: extractCode(employeeServiceSource, 'DELETE'),
        steps: [
            {
                instruction: 'id: string',
                meaning: 'L’identifiant du document à supprimer.',
            },
            {
                instruction: "doc(db, 'employees', id)",
                meaning: 'Désigne le document précis à supprimer.',
            },
            {
                instruction: 'deleteDoc(employeeRef)',
                meaning:
                    'Supprime définitivement le document de Firestore. Il n’y a pas de retour en arrière.',
            },
        ],
        firebaseFunction: {
            name: 'deleteDoc()',
            description: 'Supprime un document de la base de données.',
        },
        example:
            'On clique sur « Supprimer » pour Omar Khelifi. Une fenêtre demande confirmation. Au clic sur le bouton rouge, l’application appelle deleteEmployee avec son identifiant.',
        firestoreResult: `Collection : employees

Le document d'Omar Khelifi n'existe plus.
Le nombre de documents de la collection diminue de 1.
Le tableau et les statistiques se mettent à jour automatiquement.`,
    },
]