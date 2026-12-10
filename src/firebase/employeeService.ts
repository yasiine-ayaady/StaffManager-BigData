import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from './config'
import type { Employee, EmployeeFormData } from '../types/employee'

// Référence vers la collection "employees"
const employeesCollection = collection(db, 'employees')

// État de synchronisation fourni par Firestore avec chaque lecture
export interface SnapshotInfo {
  fromCache: boolean // true = données lues dans le cache local
  hasPendingWrites: boolean // true = écriture locale pas encore envoyée au serveur
}

// CREATE : ajouter un employé
export async function createEmployee(data: EmployeeFormData): Promise<string> {
  const docRef = await addDoc(employeesCollection, {
    ...data,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

// READ : lire les employés en temps réel
export function listenToEmployees(
  onData: (employees: Employee[], info: SnapshotInfo) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const q = query(employeesCollection, orderBy('createdAt', 'desc'))

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const employees = snapshot.docs.map(
        (document) => ({ id: document.id, ...document.data() }) as Employee,
      )
      onData(employees, {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      })
    },
    (error) => onError(error),
  )
}

// UPDATE : modifier un employé
export async function updateEmployee(
  id: string,
  data: Partial<EmployeeFormData>,
): Promise<void> {
  const employeeRef = doc(db, 'employees', id)
  await updateDoc(employeeRef, data)
}

// DELETE : supprimer un employé
export async function deleteEmployee(id: string): Promise<void> {
  const employeeRef = doc(db, 'employees', id)
  await deleteDoc(employeeRef)
}