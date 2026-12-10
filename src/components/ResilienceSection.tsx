import { useState } from 'react'
import {
    CheckCircle2,
    Copy,
    Database,
    LifeBuoy,
    Server,
    ShieldCheck,
    AlertTriangle,
    type LucideIcon,
} from 'lucide-react'
import firestoreRules from '../../firestore.rules?raw'
import {
    REGIONS,
    RESILIENCE_TABS,
    SOURCES,
    type ResilienceTabId,
} from '../data/resilience'

const TAB_ICONS: Record<ResilienceTabId, LucideIcon> = {
    replication: Copy,
    pannes: LifeBuoy,
    attaques: ShieldCheck,
    traitement: Database,
}

// Schéma de réplication avec simulateur de panne
function ReplicationDiagram() {
    const [down, setDown] = useState<string[]>([])

    const toggle = (id: string) => {
        setDown((previous) =>
            previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
        )
    }

    let result: { tone: string; Icon: LucideIcon; text: string }
    if (down.length === 0) {
        result = {
            tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
            Icon: CheckCircle2,
            text: 'Les trois régions fonctionnent. La base répond normalement.',
        }
    } else if (down.length === 1) {
        result = {
            tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
            Icon: CheckCircle2,
            text: 'Une région est en panne. La base reste disponible : c’est le cas que la multi-région est conçue pour supporter.',
        }
    } else {
        result = {
            tone: 'border-amber-200 bg-amber-50 text-amber-800',
            Icon: AlertTriangle,
            text: 'Plusieurs régions sont en panne. La documentation ne garantit que la perte d’une seule région.',
        }
    }

    return (
        <div className="rounded-lg border border-slate-200 p-4">
            <p className="mb-1 text-sm font-semibold text-slate-800">
                Simulateur de panne (exemple : multi-région eur3)
            </p>
            <p className="mb-4 text-xs text-slate-500">
                Clique sur une région pour la mettre en panne. C’est une simulation : elle ne touche pas à ta
                base.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {REGIONS.map((region) => {
                    const isDown = down.includes(region.id)
                    return (
                        <button
                            key={region.id}
                            onClick={() => toggle(region.id)}
                            className={`rounded-lg border p-4 text-left transition ${isDown
                                    ? 'border-red-300 bg-red-50'
                                    : 'border-slate-200 bg-white hover:border-blue-300'
                                }`}
                        >
                            <div className="mb-2 flex items-center justify-between">
                                <Server className={`h-6 w-6 ${isDown ? 'text-red-500' : 'text-blue-600'}`} />
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${isDown ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                                        }`}
                                >
                                    {isDown ? 'En panne' : 'Active'}
                                </span>
                            </div>
                            <p className="font-semibold text-slate-800">{region.name}</p>
                            <p className="font-mono text-xs text-slate-500">{region.code}</p>
                            <p className="mt-1 text-xs text-slate-600">{region.role}</p>
                        </button>
                    )
                })}
            </div>

            <div className={`mt-4 flex items-start gap-2 rounded-lg border p-3 text-sm ${result.tone}`}>
                <result.Icon className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{result.text}</p>
            </div>
        </div>
    )
}

export default function ResilienceSection() {
    const [activeId, setActiveId] = useState<ResilienceTabId>('replication')
    const tab = RESILIENCE_TABS.find((item) => item.id === activeId) ?? RESILIENCE_TABS[0]

    return (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-200 p-5">
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                        Réplication, pannes et sécurité
                    </h2>
                    <p className="text-sm text-slate-500">
                        Comment Firestore garde les données et résiste aux pannes et aux attaques.
                    </p>
                </div>
            </div>

            {/* Onglets */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 px-5 py-3">
                {RESILIENCE_TABS.map((item) => {
                    const Icon = TAB_ICONS[item.id]
                    const active = item.id === activeId
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveId(item.id)}
                            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ${active
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            <Icon className="h-4 w-4" />
                            {item.label}
                        </button>
                    )
                })}
            </div>

            <div className="space-y-5 p-5">
                <p className="text-slate-600">{tab.intro}</p>

                {tab.id === 'replication' && <ReplicationDiagram />}

                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {tab.points.map((point) => (
                        <li key={point.title} className="rounded-lg bg-slate-50 p-4">
                            <p className="font-semibold text-slate-800">{point.title}</p>
                            <p className="mt-1 text-sm text-slate-600">{point.text}</p>
                        </li>
                    ))}
                </ul>

                {tab.id === 'attaques' && (
                    <div>
                        <p className="mb-1 text-sm font-semibold text-slate-800">
                            Nos règles de sécurité
                        </p>
                        <p className="mb-2 text-xs text-slate-500">
                            Fichier : <code className="rounded bg-slate-100 px-1">firestore.rules</code> (copie
                            du fichier du projet, lue directement par l’application)
                        </p>
                        <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 text-sm leading-relaxed text-slate-100">
                            <code>{firestoreRules}</code>
                        </pre>
                    </div>
                )}

                <p className="text-xs text-slate-400">Sources : {SOURCES}</p>
            </div>
        </section>
    )
}