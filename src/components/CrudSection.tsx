import { useState } from 'react'
import { BookOpen, Eye, Pencil, PlusCircle, Trash2, type LucideIcon } from 'lucide-react'
import CrudExplanationModal from './CrudExplanationModal'
import { CRUD_EXPLANATIONS, type CrudId } from '../data/crudExplanations'

const ICONS: Record<CrudId, LucideIcon> = {
    create: PlusCircle,
    read: Eye,
    update: Pencil,
    delete: Trash2,
}

export default function CrudSection() {
    const [selectedId, setSelectedId] = useState<CrudId | null>(null)

    const selected = CRUD_EXPLANATIONS.find((item) => item.id === selectedId) ?? null

    return (
        <section>
            <div className="mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">Comprendre les opérations CRUD</h2>
                    <p className="text-sm text-slate-500">
                        Create, Read, Update, Delete : les 4 opérations de base d’une base de données.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CRUD_EXPLANATIONS.map((item) => {
                    const Icon = ICONS[item.id]
                    return (
                        <div
                            key={item.id}
                            className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="mb-3 flex items-center gap-3">
                                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-blue-600">{item.operation}</p>
                                    <p className="font-semibold text-slate-800">{item.title}</p>
                                </div>
                            </div>

                            <p className="mb-4 flex-1 text-sm text-slate-500">{item.cardText}</p>

                            <button
                                onClick={() => setSelectedId(item.id)}
                                className="rounded-lg border border-blue-600 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                            >
                                Voir comment ça fonctionne
                            </button>
                        </div>
                    )
                })}
            </div>

            {selected && (
                <CrudExplanationModal explanation={selected} onClose={() => setSelectedId(null)} />
            )}
        </section>
    )
}