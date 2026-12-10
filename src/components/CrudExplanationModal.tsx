import Modal from './Modal'
import type { CrudExplanation } from '../data/crudExplanations'

interface CrudExplanationModalProps {
    explanation: CrudExplanation
    onClose: () => void
}

function SectionTitle({ number, title }: { number: number; title: string }) {
    return (
        <h3 className="mb-2 flex items-center gap-2 text-base font-semibold text-slate-800">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs text-white">
                {number}
            </span>
            {title}
        </h3>
    )
}

export default function CrudExplanationModal({
    explanation,
    onClose,
}: CrudExplanationModalProps) {
    return (
        <Modal
            title={`${explanation.operation} – ${explanation.title}`}
            onClose={onClose}
            wide
        >
            <div className="space-y-6">
                <section>
                    <SectionTitle number={1} title="Définition simple" />
                    <p className="text-slate-600">{explanation.definition}</p>
                </section>

                <section>
                    <SectionTitle number={2} title="Objectif" />
                    <p className="text-slate-600">{explanation.goal}</p>
                </section>

                <section>
                    <SectionTitle number={3} title="Code utilisé dans le projet" />
                    <p className="mb-2 text-xs text-slate-500">
                        Fichier : <code className="rounded bg-slate-100 px-1">{explanation.codeFile}</code>{' '}
                        (code réel de l’application)
                    </p>
                    <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm leading-relaxed text-slate-100">
                        <code>{explanation.code}</code>
                    </pre>
                </section>

                <section>
                    <SectionTitle number={4} title="Explication des instructions" />
                    <ul className="space-y-3">
                        {explanation.steps.map((step) => (
                            <li key={step.instruction} className="rounded-lg bg-slate-50 p-3">
                                <code className="block overflow-x-auto text-sm font-semibold text-blue-700">
                                    {step.instruction}
                                </code>
                                <p className="mt-1 text-sm text-slate-600">{step.meaning}</p>
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <SectionTitle number={5} title="Fonction Firebase utilisée" />
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                        <code className="font-semibold text-blue-700">
                            {explanation.firebaseFunction.name}
                        </code>
                        <p className="mt-1 text-sm text-slate-600">
                            {explanation.firebaseFunction.description}
                        </p>
                    </div>
                </section>

                <section>
                    <SectionTitle number={6} title="Exemple concret" />
                    <p className="text-slate-600">{explanation.example}</p>
                </section>

                <section>
                    <SectionTitle number={7} title="Résultat obtenu dans Firestore" />
                    <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                        {explanation.firestoreResult}
                    </pre>
                </section>
            </div>
        </Modal>
    )
}