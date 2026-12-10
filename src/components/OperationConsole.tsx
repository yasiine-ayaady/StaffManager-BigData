import { Terminal, Trash } from 'lucide-react'
import type { OperationLogEntry, OperationType } from '../types/operationLog'

interface OperationConsoleProps {
    logs: OperationLogEntry[]
    onClear: () => void
}

const BADGE_STYLES: Record<OperationType, string> = {
    CREATE: 'bg-emerald-100 text-emerald-700',
    READ: 'bg-blue-100 text-blue-700',
    UPDATE: 'bg-amber-100 text-amber-700',
    DELETE: 'bg-red-100 text-red-700',
}

export default function OperationConsole({ logs, onClear }: OperationConsoleProps) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                        <Terminal className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">Console Firestore en direct</h2>
                        <p className="text-sm text-slate-500">
                            Chaque action de l’interface exécute un appel Firebase : le voici.
                        </p>
                    </div>
                </div>
                <button
                    onClick={onClear}
                    disabled={logs.length === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                    <Trash className="h-4 w-4" />
                    Effacer
                </button>
            </div>

            {logs.length === 0 ? (
                <p className="p-5 text-sm text-slate-500">
                    Aucune opération pour le moment. Ajoute, modifie ou supprime un employé.
                </p>
            ) : (
                <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                    {logs.map((log) => (
                        <li key={log.id} className="px-5 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs text-slate-400">{log.time}</span>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${BADGE_STYLES[log.type]}`}
                                >
                                    {log.type}
                                </span>
                                <span className="text-sm font-medium text-slate-800">{log.title}</span>
                            </div>
                            <code className="mt-1 block overflow-x-auto rounded bg-slate-100 px-2 py-1 text-xs text-blue-800">
                                {log.call}
                            </code>
                            <p className="mt-1 text-xs text-slate-500">{log.detail}</p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}