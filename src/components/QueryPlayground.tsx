import { useState } from 'react'
import { Play, Plus, Search, X } from 'lucide-react'
import {
    queryEmployees,
    type QueryCondition,
    type QueryField,
    type QueryOperator,
} from '../firebase/queryService'
import { STATUSES, type Employee } from '../types/employee'

interface QueryPlaygroundProps {
    onExecuted: (call: string, count: number) => void
}

interface DraftRow {
    field: QueryField
    operator: QueryOperator
    value: string
}

const FIELDS: { value: QueryField; label: string }[] = [
    { value: 'status', label: 'Statut' },
    { value: 'department', label: 'Département' },
    { value: 'position', label: 'Poste' },
    { value: 'salary', label: 'Salaire' },
    { value: 'hireDate', label: 'Date d’embauche (AAAA-MM-JJ)' },
    { value: 'firstName', label: 'Prénom' },
    { value: 'lastName', label: 'Nom' },
]

const OPERATORS: { value: QueryOperator; label: string }[] = [
    { value: '==', label: '==  égal à' },
    { value: '!=', label: '!=  différent de' },
    { value: '<', label: '<  inférieur à' },
    { value: '<=', label: '<=  inférieur ou égal' },
    { value: '>', label: '>  supérieur à' },
    { value: '>=', label: '>=  supérieur ou égal' },
    { value: 'in', label: 'in  parmi (séparés par des virgules)' },
    { value: 'not-in', label: 'not-in  pas parmi (séparés par des virgules)' },
]

const PRESETS: { label: string; rows: DraftRow[] }[] = [
    { label: 'Les stagiaires', rows: [{ field: 'status', operator: '==', value: 'Stagiaire' }] },
    { label: 'Salaire > 2000', rows: [{ field: 'salary', operator: '>', value: '2000' }] },
    {
        label: 'Chefs ou responsables',
        rows: [{ field: 'status', operator: 'in', value: 'Chef, Responsable' }],
    },
    {
        label: 'Informatique et salaire > 1500 (demande un index)',
        rows: [
            { field: 'department', operator: '==', value: 'Informatique' },
            { field: 'salary', operator: '>', value: '1500' },
        ],
    },
]

const EMPTY_ROW: DraftRow = { field: 'status', operator: '==', value: '' }

// Transforme une ligne du formulaire en condition Firestore
function toCondition(row: DraftRow): QueryCondition {
    const text = row.value.trim()
    if (text === '') throw new Error('Remplis la valeur de chaque condition.')

    const isNumber = row.field === 'salary'
    const convert = (item: string) => {
        if (!isNumber) return item
        const number = Number(item)
        if (Number.isNaN(number)) throw new Error('Le salaire doit être un nombre.')
        return number
    }

    if (row.operator === 'in' || row.operator === 'not-in') {
        const items = text
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
            .map(convert)
        if (items.length === 0) throw new Error('Entre au moins une valeur.')
        return { field: row.field, operator: row.operator, value: items }
    }

    return { field: row.field, operator: row.operator, value: convert(text) }
}

const formatValue = (value: QueryCondition['value']): string => {
    if (Array.isArray(value)) return `[${value.map(formatValue).join(', ')}]`
    if (typeof value === 'number') return String(value)
    return `'${value.replace(/'/g, "\\'")}'`
}

// Construit le code TypeScript affiché à l'utilisateur
function buildCode(conditions: QueryCondition[], maxResults: number): string {
    const lines = [
        "collection(db, 'employees'),",
        ...conditions.map(
            (c) => `where('${c.field}', '${c.operator}', ${formatValue(c.value)}),`,
        ),
        `limit(${maxResults}),`,
    ]
    return `query(\n${lines.map((line) => `  ${line}`).join('\n')}\n)`
}

const selectClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200'

export default function QueryPlayground({ onExecuted }: QueryPlaygroundProps) {
    const [rows, setRows] = useState<DraftRow[]>([{ ...EMPTY_ROW }])
    const [maxResults, setMaxResults] = useState(10)
    const [results, setResults] = useState<Employee[] | null>(null)
    const [duration, setDuration] = useState(0)
    const [running, setRunning] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const updateRow = (index: number, changes: Partial<DraftRow>) => {
        setRows((previous) =>
            previous.map((row, i) => (i === index ? { ...row, ...changes } : row)),
        )
    }

    // Aperçu du code en direct (null tant que le formulaire est incomplet)
    let previewCode: string | null
    try {
        previewCode = buildCode(rows.map(toCondition), maxResults)
    } catch {
        previewCode = null
    }

    const handleRun = async () => {
        setError(null)
        setResults(null)

        let conditions: QueryCondition[]
        try {
            conditions = rows.map(toCondition)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Valeur invalide.')
            return
        }

        try {
            setRunning(true)
            const start = performance.now()
            const data = await queryEmployees(conditions, maxResults)
            setDuration(Math.round(performance.now() - start))
            setResults(data)
            onExecuted(buildCode(conditions, maxResults), data.length)
        } catch (err) {
            console.error(err)
            setError(err instanceof Error ? err.message : 'La requête a échoué.')
        } finally {
            setRunning(false)
        }
    }

    const indexLink = error?.match(/https?:\/\/\S+/)?.[0]

    return (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-200 p-5">
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <Search className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">Terrain de requêtes</h2>
                    <p className="text-sm text-slate-500">
                        Construis une requête : Firestore filtre les documents, pas le navigateur.
                    </p>
                </div>
            </div>

            <div className="space-y-4 p-5">
                {/* Exemples */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-slate-500">Exemples :</span>
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            onClick={() => {
                                setRows(preset.rows.map((row) => ({ ...row })))
                                setResults(null)
                                setError(null)
                            }}
                            className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600 hover:bg-slate-200"
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>

                {/* Conditions */}
                <div className="space-y-3">
                    {rows.map((row, index) => (
                        <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                            <select
                                value={row.field}
                                onChange={(e) => updateRow(index, { field: e.target.value as QueryField })}
                                className={selectClass}
                                aria-label="Champ"
                            >
                                {FIELDS.map((field) => (
                                    <option key={field.value} value={field.value}>
                                        {field.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={row.operator}
                                onChange={(e) => updateRow(index, { operator: e.target.value as QueryOperator })}
                                className={selectClass}
                                aria-label="Opérateur"
                            >
                                {OPERATORS.map((operator) => (
                                    <option key={operator.value} value={operator.value}>
                                        {operator.label}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="text"
                                list={row.field === 'status' ? 'status-values' : undefined}
                                value={row.value}
                                onChange={(e) => updateRow(index, { value: e.target.value })}
                                placeholder="Valeur"
                                className={selectClass}
                                aria-label="Valeur"
                            />

                            {rows.length > 1 ? (
                                <button
                                    onClick={() => setRows((previous) => previous.filter((_, i) => i !== index))}
                                    aria-label="Retirer la condition"
                                    className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:bg-slate-100"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            ) : (
                                <span />
                            )}
                        </div>
                    ))}

                    <datalist id="status-values">
                        {STATUSES.map((status) => (
                            <option key={status} value={status} />
                        ))}
                    </datalist>

                    <div className="flex flex-wrap items-center gap-3">
                        {rows.length < 2 && (
                            <button
                                onClick={() => setRows((previous) => [...previous, { ...EMPTY_ROW }])}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
                            >
                                <Plus className="h-4 w-4" />
                                Ajouter une condition
                            </button>
                        )}

                        <label className="flex items-center gap-2 text-sm text-slate-600">
                            Limite
                            <select
                                value={maxResults}
                                onChange={(e) => setMaxResults(Number(e.target.value))}
                                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
                            >
                                {[5, 10, 25, 50].map((n) => (
                                    <option key={n} value={n}>
                                        {n}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <button
                            onClick={handleRun}
                            disabled={running}
                            className="ml-auto inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Play className="h-4 w-4" />
                            {running ? 'Exécution...' : 'Exécuter la requête'}
                        </button>
                    </div>
                </div>

                {/* Code généré */}
                <div>
                    <p className="mb-1 text-sm font-medium text-slate-700">Code généré</p>
                    <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm leading-relaxed text-slate-100">
                        <code>{previewCode ?? '// Complète les valeurs pour voir le code.'}</code>
                    </pre>
                </div>

                {/* Erreur */}
                {error && (
                    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        <p>❌ {error}</p>
                        {indexLink && (
                            <p className="mt-2">
                                Firestore demande un <strong>index composite</strong> pour cette requête.{' '}
                                <a
                                    href={indexLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-medium underline"
                                >
                                    Créer l’index
                                </a>
                                , attends sa construction (quelques minutes), puis relance.
                            </p>
                        )}
                    </div>
                )}

                {/* Résultats */}
                {results && (
                    <div>
                        <p className="mb-2 text-sm text-slate-600">
                            <strong>{results.length}</strong> document(s) trouvé(s) en {duration} ms.
                            Firestore facture un document lu par résultat renvoyé.
                        </p>

                        {results.length === 0 ? (
                            <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                                Aucun document ne correspond à cette requête.
                            </p>
                        ) : (
                            <div className="overflow-x-auto rounded-lg border border-slate-200">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-4 py-2">Nom</th>
                                            <th className="px-4 py-2">Statut</th>
                                            <th className="px-4 py-2">Département</th>
                                            <th className="px-4 py-2">Salaire</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {results.map((employee) => (
                                            <tr key={employee.id}>
                                                <td className="px-4 py-2 font-medium text-slate-800">
                                                    {employee.firstName} {employee.lastName}
                                                </td>
                                                <td className="px-4 py-2 text-slate-600">{employee.status}</td>
                                                <td className="px-4 py-2 text-slate-600">{employee.department}</td>
                                                <td className="px-4 py-2 text-slate-600">{employee.salary} €</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    )
}