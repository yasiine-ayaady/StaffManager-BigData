import type { Timestamp } from 'firebase/firestore'

// Liste des statuts possibles
export const STATUSES = [
    'Salarié',
    'Stagiaire',
    'Chef',
    'Saisonnier',
    'Responsable',
] as const

// Type "Statut" : uniquement l'une des 5 valeurs ci-dessus
export type EmployeeStatus = (typeof STATUSES)[number]

// Données saisies dans le formulaire (sans id ni date de création)
export interface EmployeeFormData {
    firstName: string
    lastName: string
    email: string
    phone: string
    position: string
    department: string
    status: EmployeeStatus
    hireDate: string // format AAAA-MM-JJ
    salary: number
}

// Un employé tel que stocké dans Firestore
export interface Employee extends EmployeeFormData {
    id: string // identifiant du document, généré par Firestore
    createdAt: Timestamp | null
}