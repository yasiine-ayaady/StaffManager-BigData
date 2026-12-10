import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import type { User } from 'firebase/auth'
import Header from './components/Header'
import LoginForm from './components/LoginForm'
import StatsSection from './components/StatsSection'
import ConnectionStatus from './components/ConnectionStatus'
import EmployeeTable from './components/EmployeeTable'
import EmployeeFormModal from './components/EmployeeFormModal'
import ConfirmDeleteModal from './components/ConfirmDeleteModal'
import QueryPlayground from './components/QueryPlayground'
import OperationConsole from './components/OperationConsole'
import CrudSection from './components/CrudSection'
import ResilienceSection from './components/ResilienceSection'
import { useOnlineStatus } from './hooks/useOnlineStatus'
import { listenToAuth, logout } from './firebase/authService'
import {
  createEmployee,
  deleteEmployee,
  listenToEmployees,
  updateEmployee,
} from './firebase/employeeService'
import type { Employee, EmployeeFormData } from './types/employee'
import type { OperationLogEntry, OperationType } from './types/operationLog'

const OFFLINE_DETAIL =
  'Hors ligne : écriture enregistrée dans le cache local, envoyée au retour du réseau.'

function App() {
  // Authentification
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // État du réseau et de la synchronisation
  const online = useOnlineStatus()
  const [fromCache, setFromCache] = useState(false)
  const [pendingWrites, setPendingWrites] = useState(false)

  // État des modales
  const [formOpen, setFormOpen] = useState(false)
  const [employeeToEdit, setEmployeeToEdit] = useState<Employee | null>(null)
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null)

  // Message de succès
  const [notice, setNotice] = useState<string | null>(null)

  // Journal des opérations Firestore (console pédagogique)
  const [logs, setLogs] = useState<OperationLogEntry[]>([])
  const nextLogId = useRef(0)

  const addLog = useCallback(
    (type: OperationType, title: string, call: string, detail: string) => {
      nextLogId.current += 1
      const entry: OperationLogEntry = {
        id: nextLogId.current,
        type,
        title,
        call,
        detail,
        time: new Date().toLocaleTimeString('fr-FR'),
      }
      // Entrée la plus récente en haut, 30 entrées maximum
      setLogs((previous) => [entry, ...previous].slice(0, 30))
    },
    [],
  )

  const showNotice = (message: string) => {
    setNotice(message)
    setTimeout(() => setNotice(null), 4000)
  }

  // Suit l'état de connexion
  useEffect(() => {
    const unsubscribe = listenToAuth((currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  // READ : écoute Firestore en temps réel, seulement si l'utilisateur est connecté
  useEffect(() => {
    if (!user) return

    const unsubscribe = listenToEmployees(
      (data, info) => {
        setEmployees(data)
        setError(null)
        setLoading(false)
        setFromCache(info.fromCache)
        setPendingWrites(info.hasPendingWrites)

        // On ne journalise que les données confirmées par le serveur
        if (!info.fromCache && !info.hasPendingWrites) {
          addLog(
            'READ',
            'Lecture de la collection employees',
            "onSnapshot(query(collection(db, 'employees'), orderBy('createdAt', 'desc')))",
            `${data.length} document(s) reçu(s) de Firestore.`,
          )
        }
      },
      (err) => {
        console.error(err)
        setError('Impossible de lire les employés. Vérifie ta connexion et les règles Firestore.')
        setLoading(false)
      },
    )
    return () => unsubscribe()
  }, [user, addLog])

  // Exécute une écriture Firestore.
  // En ligne : on attend la confirmation du serveur (retourne true).
  // Hors ligne : la promesse ne se termine qu'au retour du réseau,
  // donc on ne l'attend pas (retourne false).
  const runWrite = async (write: Promise<unknown>): Promise<boolean> => {
    if (online) {
      await write
      return true
    }
    write.catch((err) => console.error(err))
    return false
  }

  // Ouvre le formulaire vide (ajout)
  const openAddForm = () => {
    setEmployeeToEdit(null)
    setFormOpen(true)
  }

  // Ouvre le formulaire pré-rempli (modification)
  const openEditForm = (employee: Employee) => {
    setEmployeeToEdit(employee)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEmployeeToEdit(null)
  }

  // CREATE ou UPDATE selon le cas
  const handleSave = async (data: EmployeeFormData) => {
    const fullName = `${data.firstName} ${data.lastName}`

    if (employeeToEdit) {
      const id = employeeToEdit.id
      const confirmed = await runWrite(updateEmployee(id, data))
      addLog(
        'UPDATE',
        `Modification de ${fullName}`,
        `updateDoc(doc(db, 'employees', '${id}'), data)`,
        confirmed ? `Document ${id} mis à jour (createdAt inchangé).` : OFFLINE_DETAIL,
      )
      showNotice(
        confirmed
          ? `${fullName} a été modifié.`
          : `${fullName} : modification enregistrée en local, synchronisation au retour du réseau.`,
      )
    } else {
      let newId: string | null = null
      const confirmed = await runWrite(
        createEmployee(data).then((id) => {
          newId = id
        }),
      )
      addLog(
        'CREATE',
        `Ajout de ${fullName}`,
        "addDoc(collection(db, 'employees'), { ...data, createdAt: serverTimestamp() })",
        confirmed ? `Document créé avec l’identifiant ${newId}.` : OFFLINE_DETAIL,
      )
      showNotice(
        confirmed
          ? `${fullName} a été ajouté.`
          : `${fullName} : ajout enregistré en local, synchronisation au retour du réseau.`,
      )
    }
    closeForm()
  }

  // DELETE après confirmation
  const handleDelete = async () => {
    if (!employeeToDelete) return
    const id = employeeToDelete.id
    const fullName = `${employeeToDelete.firstName} ${employeeToDelete.lastName}`

    const confirmed = await runWrite(deleteEmployee(id))
    addLog(
      'DELETE',
      `Suppression de ${fullName}`,
      `deleteDoc(doc(db, 'employees', '${id}'))`,
      confirmed ? `Document ${id} supprimé définitivement.` : OFFLINE_DETAIL,
    )
    showNotice(
      confirmed
        ? `${fullName} a été supprimé.`
        : `${fullName} : suppression enregistrée en local, synchronisation au retour du réseau.`,
    )
    setEmployeeToDelete(null)
  }

  // 1) Vérification de la connexion en cours
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        Chargement...
      </div>
    )
  }

  // 2) Utilisateur non connecté : formulaire de connexion (même page)
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <main className="px-4 py-12 sm:px-6">
          <LoginForm />
        </main>
      </div>
    )
  }

  // 3) Utilisateur connecté : tableau de bord
  return (
    <div className="min-h-screen bg-slate-50">
      <Header userEmail={user.email} onLogout={logout} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <StatsSection employees={employees} />

        <ConnectionStatus online={online} fromCache={fromCache} pendingWrites={pendingWrites} />

        {notice && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            {notice}
          </div>
        )}

        <EmployeeTable
          employees={employees}
          loading={loading}
          error={error}
          onAdd={openAddForm}
          onEdit={openEditForm}
          onDelete={setEmployeeToDelete}
        />

        <QueryPlayground
          onExecuted={(call, count) =>
            addLog(
              'READ',
              'Requête personnalisée',
              `getDocs(${call.replace(/\s+/g, ' ')})`,
              `${count} document(s) lu(s) par getDocs.`,
            )
          }
        />

        <OperationConsole logs={logs} onClear={() => setLogs([])} />
        <ResilienceSection />
        <CrudSection />
      </main>

      {formOpen && (
        <EmployeeFormModal
          employee={employeeToEdit}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}

      {employeeToDelete && (
        <ConfirmDeleteModal
          employee={employeeToDelete}
          onCancel={() => setEmployeeToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}

export default App