import { useEffect, useState } from 'react'
import api, { getErrorMessage, getFieldErrors } from '../api'
import Alert from '../components/Alert'
import ConfirmDialog from '../components/ConfirmDialog'
import { firstError, fullName } from '../utils'

const EMPTY_FORM = {
  module_id: '',
  teacher_id: '',
}

function moduleLabel(module) {
  if (!module) return '—'
  return `${module.codigo} · ${module.nombre}`
}

export default function ModuleTeachersPage() {
  const [assignments, setAssignments] = useState([])
  const [modules, setModules] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [assigning, setAssigning] = useState(false)

  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function loadData() {
    setLoading(true)
    try {
      const [assignmentsRes, modulesRes, teachersRes] = await Promise.all([
        api.get('/module-teachers'),
        api.get('/modules'),
        api.get('/teachers'),
      ])
      setAssignments(assignmentsRes.data)
      setModules(modulesRes.data)
      setTeachers(teachersRes.data)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  async function handleAssign(event) {
    event.preventDefault()

    const localErrors = {}
    if (!form.module_id) localErrors.module_id = 'Selecciona un módulo.'
    if (!form.teacher_id) localErrors.teacher_id = 'Selecciona un docente.'
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors)
      return
    }

    setAssigning(true)
    setFieldErrors({})
    setError('')
    setNotice('')

    try {
      await api.post('/module-teachers', {
        module_id: Number(form.module_id),
        teacher_id: Number(form.teacher_id),
      })
      setForm(EMPTY_FORM)
      setNotice('Docente asignado al módulo correctamente.')
      await loadData()
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
    } finally {
      setAssigning(false)
    }
  }

  async function handleDelete() {
    if (!toDelete) return
    setDeleting(true)
    setError('')

    try {
      await api.delete(`/module-teachers/${toDelete.id}`)
      setToDelete(null)
      setNotice('Asignación eliminada correctamente.')
      await loadData()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Docente – Módulo</h1>
          <p className="page-subtitle">
            Asignaciones de docentes a módulos (tabla module_teacher).
          </p>
        </div>
      </div>

      {notice && (
        <Alert type="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}

      {error && (
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <div className="stack">
        <form className="card" onSubmit={handleAssign} noValidate>
          <h2>Asignar docente a un módulo</h2>
          <p className="page-subtitle">
            Selecciona el módulo y el docente que lo imparte.
          </p>

          <div className="form-grid form-grid-spaced">
            <div className="field">
              <label htmlFor="module_id">Módulo *</label>
              <select
                id="module_id"
                name="module_id"
                value={form.module_id}
                onChange={handleChange}
                className={fieldErrors.module_id ? 'invalid' : ''}
              >
                <option value="">Selecciona un módulo</option>
                {modules.map((module) => (
                  <option key={module.id} value={module.id}>
                    {moduleLabel(module)}
                  </option>
                ))}
              </select>
              {fieldErrors.module_id && (
                <span className="field-error">
                  {firstError(fieldErrors.module_id)}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="teacher_id">Docente *</label>
              <select
                id="teacher_id"
                name="teacher_id"
                value={form.teacher_id}
                onChange={handleChange}
                className={fieldErrors.teacher_id ? 'invalid' : ''}
              >
                <option value="">Selecciona un docente</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {fullName(teacher)}
                  </option>
                ))}
              </select>
              {fieldErrors.teacher_id && (
                <span className="field-error">
                  {firstError(fieldErrors.teacher_id)}
                </span>
              )}
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={assigning}>
              {assigning ? 'Asignando…' : 'Asignar docente'}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="state">Cargando asignaciones…</div>
        ) : assignments.length === 0 ? (
          <div className="empty-state">
            <p>No hay docentes asignados a módulos todavía.</p>
          </div>
        ) : (
          <div className="table-wrap card">
            <table>
              <thead>
                <tr>
                  <th>Módulo</th>
                  <th>Docente</th>
                  <th className="right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td>{moduleLabel(assignment.module)}</td>
                    <td>
                      <strong>{fullName(assignment.teacher)}</strong>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => setToDelete(assignment)}
                        >
                          Quitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Quitar docente del módulo"
          message={`¿Quitar a ${fullName(toDelete.teacher)} del módulo ${moduleLabel(toDelete.module)}?`}
          confirmLabel="Quitar"
          busy={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  )
}
