import { useState, type FormEvent } from 'react'
import { LogIn } from 'lucide-react'
import { login } from '../firebase/authService'

export default function LoginForm() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()
        try {
            setSubmitting(true)
            setError(null)
            await login(email.trim(), password)
        } catch (err) {
            console.error(err)
            setError('E-mail ou mot de passe incorrect.')
            setSubmitting(false)
        }
    }

    return (
        <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <LogIn className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-semibold text-slate-800">Connexion</h2>
                <p className="mt-1 text-sm text-slate-500">
                    Connecte-toi pour accéder aux données des employés.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">E-mail</span>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                </label>

                <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">Mot de passe</span>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                </label>

                {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">❌ {error}</p>}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    {submitting ? 'Connexion...' : 'Se connecter'}
                </button>
            </form>
        </div>
    )
}