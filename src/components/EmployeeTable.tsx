import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { STATUSES, type Employee, type EmployeeStatus } from '../types/employee'

interface EmployeeTableProps {
    employees: Employee[]
    loading: boolean
    error: string | null
    onAdd: () => void
    onEdit: (employee: Employee) => void
    onDelete: (employee: Employee) => void
}

// Couleur du badge selon le statut
const STATUS_STYLES: Record<EmployeeStatus, string> = {
    Salarié: 'bg-blue-100 text-blue-700',
    Stagiaire: 'bg-amber-100 text-amber-700',
    Chef: 'bg-purple-100 text-purple-700',
    Saisonnier: 'bg-emerald-100 text-emerald-700',
    Responsable: 'bg-rose-100 text-rose-700',
}

const formatSalary = (salary: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(salary)

const formatDate = (date: string) =>
    date ? new Date(date).toLocaleDateString('fr-FR') : '—'

export default function EmployeeTable({
    employees,
    loading,
    error,
    onAdd,
    onEdit,
    onDelete,
}: EmployeeTableProps) {
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState<EmployeeStatus | 'Tous'>('Tous')

    // Applique la recherche et le filtre de statut
    const filteredEmployees = useMemo(() => {
        const term = search.trim().toLowerCase()

        return employees.filter((employee) => {
            const matchesStatus = statusFilter === 'Tous' || employee.status === statusFilter

            const matchesSearch =
                term === '' ||
                [
                    employee.firstName,
                    employee.lastName,
                    employee.email,
                    employee.position,
                    employee.department,
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(term)

            return matchesStatus && matchesSearch
        })
    }, [employees, search, statusFilter])

    return (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* Titre et bouton Ajouter */}
            <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">Gestion des employés</h2>
                    <p className="text-sm text-slate-500">
                        {filteredEmployees.length} résultat(s) sur {employees.length} employé(s)
                    </p>
                </div>
                <button
                    onClick={onAdd}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
                >
                    <Plus className="h-4 w-4" />
                    Ajouter un employé
                </button>
            </div>

            {/* Recherche et filtres */}
            <div className="space-y-3 border-b border-slate-200 p-5">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Rechercher par nom, e-mail, poste ou département..."
                        className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {(['Tous', ...STATUSES] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`rounded-full px-3 py-1 text-sm font-medium ${statusFilter === status
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Messages d'état */}
            {error && (
                <p className="m-5 rounded-lg bg-red-50 p-3 text-red-700">❌ {error}</p>
            )}
            {loading && <p className="p-5 text-slate-500">Chargement des employés...</p>}
            {!loading && !error && filteredEmployees.length === 0 && (
                <p className="p-5 text-slate-500">Aucun employé trouvé.</p>
            )}

            {/* Tableau */}
            {!loading && filteredEmployees.length > 0 && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Nom</th>
                                <th className="px-5 py-3">Contact</th>
                                <th className="px-5 py-3">Poste</th>
                                <th className="px-5 py-3">Statut</th>
                                <th className="px-5 py-3">Embauche</th>
                                <th className="px-5 py-3">Salaire</th>
                                <th className="px-5 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredEmployees.map((employee) => (
                                <tr key={employee.id} className="hover:bg-slate-50">
                                    <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-800">
                                        {employee.firstName} {employee.lastName}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        <div>{employee.email}</div>
                                        <div className="text-xs text-slate-400">{employee.phone}</div>
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        <div>{employee.position}</div>
                                        <div className="text-xs text-slate-400">{employee.department}</div>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[employee.status]}`}
                                        >
                                            {employee.status}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                                        {formatDate(employee.hireDate)}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                                        {formatSalary(employee.salary)}
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => onEdit(employee)}
                                                className="inline-flex items-center gap-1 rounded-lg border border-blue-600 px-3 py-1 text-blue-600 hover:bg-blue-50"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Modifier
                                            </button>
                                            <button
                                                onClick={() => onDelete(employee)}
                                                className="inline-flex items-center gap-1 rounded-lg border border-red-600 px-3 py-1 text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Supprimer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}