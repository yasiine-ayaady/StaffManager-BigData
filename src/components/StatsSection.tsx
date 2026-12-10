import {
    Briefcase,
    GraduationCap,
    ShieldCheck,
    Sun,
    Users,
    type LucideIcon,
} from 'lucide-react'
import type { Employee, EmployeeStatus } from '../types/employee'

interface StatsSectionProps {
    employees: Employee[]
}

interface StatCardProps {
    label: string
    value: number
    icon: LucideIcon
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
    return (
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <Icon className="h-6 w-6" />
            </div>
            <div>
                <p className="text-sm text-slate-500">{label}</p>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
            </div>
        </div>
    )
}

export default function StatsSection({ employees }: StatsSectionProps) {
    // Compte les employés qui ont l'un des statuts demandés
    const countByStatus = (...statuses: EmployeeStatus[]) =>
        employees.filter((employee) => statuses.includes(employee.status)).length

    return (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Total employés" value={employees.length} icon={Users} />
            <StatCard label="Salariés" value={countByStatus('Salarié')} icon={Briefcase} />
            <StatCard label="Stagiaires" value={countByStatus('Stagiaire')} icon={GraduationCap} />
            <StatCard label="Saisonniers" value={countByStatus('Saisonnier')} icon={Sun} />
            <StatCard
                label="Responsables et chefs"
                value={countByStatus('Responsable', 'Chef')}
                icon={ShieldCheck}
            />
        </section>
    )
}