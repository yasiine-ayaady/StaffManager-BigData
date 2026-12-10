import { CloudOff, Database, RefreshCw, Wifi, WifiOff, type LucideIcon } from 'lucide-react'

interface ConnectionStatusProps {
    online: boolean
    fromCache: boolean
    pendingWrites: boolean
}

interface IndicatorProps {
    icon: LucideIcon
    label: string
    value: string
    tone: 'green' | 'red' | 'amber' | 'blue'
}

const TONES = {
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    amber: 'bg-amber-50 text-amber-700',
    blue: 'bg-blue-50 text-blue-700',
}

function Indicator({ icon: Icon, label, value, tone }: IndicatorProps) {
    return (
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
            <div className={`rounded-lg p-2 ${TONES[tone]}`}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-sm font-semibold text-slate-800">{value}</p>
            </div>
        </div>
    )
}

export default function ConnectionStatus({
    online,
    fromCache,
    pendingWrites,
}: ConnectionStatusProps) {
    let explanation: string
    if (!online && pendingWrites) {
        explanation =
            'Le réseau est coupé. Tes modifications sont enregistrées dans le cache local. Elles seront envoyées à Firestore dès le retour du réseau.'
    } else if (!online) {
        explanation =
            'Le réseau est coupé. L’application continue de fonctionner avec les données du cache local.'
    } else if (pendingWrites) {
        explanation =
            'Le réseau est revenu. Firestore envoie les modifications locales au serveur.'
    } else {
        explanation =
            'Tout est synchronisé. Pour tester : ouvre F12, onglet Réseau (Network), choisis « Hors connexion » (Offline), puis ajoute un employé.'
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <CloudOff className="h-5 w-5" />
                </div>
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                        Mode hors-ligne et synchronisation
                    </h2>
                    <p className="text-sm text-slate-500">
                        Firestore garde une copie locale des données et se synchronise tout seul.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Indicator
                    icon={online ? Wifi : WifiOff}
                    label="Réseau"
                    value={online ? 'En ligne' : 'Hors ligne'}
                    tone={online ? 'green' : 'red'}
                />
                <Indicator
                    icon={Database}
                    label="Source des données"
                    value={fromCache ? 'Cache local' : 'Serveur Firestore'}
                    tone={fromCache ? 'amber' : 'blue'}
                />
                <Indicator
                    icon={RefreshCw}
                    label="Écritures"
                    value={pendingWrites ? 'En attente d’envoi' : 'Synchronisées'}
                    tone={pendingWrites ? 'amber' : 'green'}
                />
            </div>

            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{explanation}</p>
        </section>
    )
}