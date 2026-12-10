import { useState, type FormEvent, type ReactNode } from 'react'
import Modal from './Modal'
import {
    STATUSES,
    type Employee,
    type EmployeeFormData,
    type EmployeeStatus,
} from '../types/employee'

interface EmployeeFormModalProps {
    employee: Employee | null // null = ajout, sinon = modification
    onClose: () => void
    onSubmit: (data: EmployeeFormData) => Promise<void>
}

// Valeurs du formulaire (le salaire est du texte tant qu'on tape)
interface FormValues {
    firstName: string
    lastName: string
    email: string
    phone: string
    position: string
    department: string
    status: EmployeeStatus
    hireDate: string
    salary: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY_FORM: FormValues = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    status: 'Salarié',
    hireDate: '',
    salary: '',
}

function toFormValues(employee: Employee): FormValues {
    return {
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        phone: employee.phone,
        position: employee.position,
        department: employee.department,
        status: employee.status,
        hireDate: employee.hireDate,
        salary: String(employee.salary),
    }
}

function validate(values: FormValues): FormErrors {
    const errors: FormErrors = {}

    if (!values.firstName.trim()) errors.firstName = 'Le prénom est obligatoire.'
    if (!values.lastName.trim()) errors.lastName = 'Le nom est obligatoire.'
    if (!values.email.trim()) {
        errors.email = 'L’e-mail est obligatoire.'
    } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
        errors.email = 'L’adresse e-mail n’est pas valide.'
    }
    if (!values.phone.trim()) errors.phone = 'Le téléphone est obligatoire.'
    if (!values.position.trim()) errors.position = 'Le poste est obligatoire.'
    if (!values.department.trim()) errors.department = 'Le département est obligatoire.'
    if (!values.hireDate) errors.hireDate = 'La date d’embauche est obligatoire.'

    const salary = Number(values.salary)
    if (values.salary === '' || Number.isNaN(salary) || salary < 0) {
        errors.salary = 'Entre un salaire valide (0 ou plus).'
    }

    return errors
}

const inputClass = (hasError: boolean) =>
    `w-full rounded-lg border px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 ${hasError
        ? 'border-red-400 focus:ring-red-200'
        : 'border-slate-300 focus:border-blue-500 focus:ring-blue-200'
    }`

function Field({
    label,
    error,
    children,
}: {
    label: string
    error?: string
    children: ReactNode
}) {
    return (
        <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
            {children}
            {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
        </label>
    )
}

export default function EmployeeFormModal({
    employee,
    onClose,
    onSubmit,
}: EmployeeFormModalProps) {
    const isEditing = employee !== null

    const [values, setValues] = useState<FormValues>(
        employee ? toFormValues(employee) : EMPTY_FORM,
    )
    const [errors, setErrors] = useState<FormErrors>({})
    const [saving, setSaving] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)

    const handleChange = (field: keyof FormValues, value: string) => {
        setValues((previous) => ({ ...previous, [field]: value }))
    }

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault()

        const foundErrors = validate(values)
        setErrors(foundErrors)
        if (Object.keys(foundErrors).length > 0) return

        const data: EmployeeFormData = {
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            position: values.position.trim(),
            department: values.department.trim(),
            status: values.status,
            hireDate: values.hireDate,
            salary: Number(values.salary),
        }

        try {
            setSaving(true)
            setSubmitError(null)
            await onSubmit(data)
        } catch (error) {
            console.error(error)
            setSubmitError('Impossible d’enregistrer. Vérifie ta connexion et réessaie.')
            setSaving(false)
        }
    }

    return (
        <Modal
            title={isEditing ? 'Modifier un employé' : 'Ajouter un employé'}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Prénom" error={errors.firstName}>
                        <input
                            type="text"
                            value={values.firstName}
                            onChange={(e) => handleChange('firstName', e.target.value)}
                            className={inputClass(!!errors.firstName)}
                        />
                    </Field>

                    <Field label="Nom" error={errors.lastName}>
                        <input
                            type="text"
                            value={values.lastName}
                            onChange={(e) => handleChange('lastName', e.target.value)}
                            className={inputClass(!!errors.lastName)}
                        />
                    </Field>

                    <Field label="E-mail" error={errors.email}>
                        <input
                            type="email"
                            value={values.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            className={inputClass(!!errors.email)}
                        />
                    </Field>

                    <Field label="Téléphone" error={errors.phone}>
                        <input
                            type="tel"
                            value={values.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            className={inputClass(!!errors.phone)}
                        />
                    </Field>

                    <Field label="Poste" error={errors.position}>
                        <input
                            type="text"
                            value={values.position}
                            onChange={(e) => handleChange('position', e.target.value)}
                            className={inputClass(!!errors.position)}
                        />
                    </Field>

                    <Field label="Département" error={errors.department}>
                        <input
                            type="text"
                            value={values.department}
                            onChange={(e) => handleChange('department', e.target.value)}
                            className={inputClass(!!errors.department)}
                        />
                    </Field>

                    <Field label="Statut" error={errors.status}>
                        <select
                            value={values.status}
                            onChange={(e) => handleChange('status', e.target.value)}
                            className={inputClass(false)}
                        >
                            {STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Date d’embauche" error={errors.hireDate}>
                        <input
                            type="date"
                            value={values.hireDate}
                            onChange={(e) => handleChange('hireDate', e.target.value)}
                            className={inputClass(!!errors.hireDate)}
                        />
                    </Field>

                    <Field label="Salaire (€)" error={errors.salary}>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={values.salary}
                            onChange={(e) => handleChange('salary', e.target.value)}
                            className={inputClass(!!errors.salary)}
                        />
                    </Field>
                </div>

                {submitError && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">❌ {submitError}</p>
                )}

                <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                        Annuler
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? 'Enregistrement...' : isEditing ? 'Enregistrer les modifications' : 'Ajouter'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}