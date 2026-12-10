import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'
import type { Employee } from '../types/employee'

interface ConfirmDeleteModalProps {
    employee: Employee
    onCancel: () => void
    onConfirm: () => Promise<void>
}

export default function ConfirmDeleteModal({
    employee,
    onCancel,
    onConfirm,
}: ConfirmDeleteModalProps) {
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleConfirm = async () => {
        try {
            setDeleting(true)
            setError(null)
            await onConfirm()
        } catch (err) {
            console.error(err)
            setError('Impossible de supprimer cet employé. Réessaie.')
            setDeleting(false)
        }
    }

    return (
        <Modal title="Confirmer la suppression" onClose={onCancel}>
            <div className="flex gap-4">
                <div className="h-fit rounded-full bg-red-100 p-3 text-red-600">
                    <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                    <p className="text-slate-700">
                        Voulez-vous vraiment supprimer{' '}
                        <strong>
                            {employee.firstName} {employee.lastName}
                        </strong>{' '}
                        ?
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Cette action est définitive : le document sera supprimé de Firestore.
                    </p>
                </div>
            </div>

            {error && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">❌ {error}</p>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                    onClick={onCancel}
                    disabled={deleting}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                    Annuler
                </button>
                <button
                    onClick={handleConfirm}
                    disabled={deleting}
                    className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
                >
                    {deleting ? 'Suppression...' : 'Supprimer'}
                </button>
            </div>
        </Modal>
    )
}