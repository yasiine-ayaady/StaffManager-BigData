import {
  collection,
  getDocs,
  limit,
  query,
  where,
  type QueryConstraint,
} from 'firebase/firestore'
import { db } from './config'
import type { Employee } from '../types/employee'

export type QueryField =
  | 'firstName'
  | 'lastName'
  | 'status'
  | 'department'
  | 'position'
  | 'salary'
  | 'hireDate'

export type QueryOperator = '==' | '!=' | '<' | '<=' | '>' | '>=' | 'in' | 'not-in'

export interface QueryCondition {
  field: QueryField
  operator: QueryOperator
  value: string | number | (string | number)[]
}

// QUERY : filtrer les employés directement dans Firestore
export async function queryEmployees(
  conditions: QueryCondition[],
  maxResults: number,
): Promise<Employee[]> {
  const constraints: QueryConstraint[] = conditions.map((condition) =>
    where(condition.field, condition.operator, condition.value),
  )
  constraints.push(limit(maxResults))

  const q = query(collection(db, 'employees'), ...constraints)
  const snapshot = await getDocs(q)

  return snapshot.docs.map(
    (document) => ({ id: document.id, ...document.data() }) as Employee,
  )
}