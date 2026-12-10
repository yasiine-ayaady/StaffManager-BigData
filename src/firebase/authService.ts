import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    type Unsubscribe,
    type User,
} from 'firebase/auth'
import { auth } from './config'

// Suit l'état de connexion (connecté ou non)
export function listenToAuth(callback: (user: User | null) => void): Unsubscribe {
    return onAuthStateChanged(auth, callback)
}

// Connexion avec e-mail et mot de passe
export async function login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth, email, password)
}

// Déconnexion
export async function logout(): Promise<void> {
    await signOut(auth)
}