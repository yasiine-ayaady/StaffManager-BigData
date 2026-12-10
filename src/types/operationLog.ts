export type OperationType = 'CREATE' | 'READ' | 'UPDATE' | 'DELETE'

export interface OperationLogEntry {
    id: number
    type: OperationType
    title: string // ex. « Ajout de Sara Trabelsi »
    call: string // l'appel Firebase exécuté
    detail: string // le résultat
    time: string // heure de l'opération
}