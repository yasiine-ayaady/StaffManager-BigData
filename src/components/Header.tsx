import { LogOut, Users } from 'lucide-react'

interface HeaderProps {
    userEmail?: string | null
    onLogout?: () => void
}

export default function Header({ userEmail, onLogout }: HeaderProps) {
    return (
        <header className="bg-blue-600 text-white shadow">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                    <Users className="h-7 w-7" />
                    <div>
                        <h1 className="text-2xl font-bold leading-tight">StaffManager</h1>
                        <p className="text-sm text-blue-100">
                            Gestion des employés avec Firebase Cloud Firestore
                        </p>
                    </div>
                </div>

                {userEmail && onLogout && (
                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm text-blue-100 sm:inline">{userEmail}</span>
                        <button
                            onClick={onLogout}
                            className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium hover:bg-white/25"
                        >
                            <LogOut className="h-4 w-4" />
                            Déconnexion
                        </button>
                    </div>
                )}
            </div>
        </header>
    )
}