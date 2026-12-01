import { useEffect, useState } from 'react'
import api, { getErrorMessage, getFieldErrors } from '../api'
import Alert from '../components/Alert'
import ConfirmDialog from '../components/ConfirmDialog'
import Modal from '../components/Modal'
import { firstError, formatDate, fullName } from '../utils'

const EMPTY_FORM = {
  module_id: '',
  teacher_id: '',
  nombre: '',
  apellidos: '',
  fecha_nacimiento: '',
  expediente: '',
}

function moduleLabel(module) {
  if (!module) return '—'
  return `${module.codigo} · ${module.nombre}`
}

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [modules, setModules] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function loadData() {
    setLoading(true)

    const [studentsRes, modulesRes, teachersRes] = await Promise.allSettled([
      api.get('/students'),
      api.get('/modules'),
      api.get('/teachers'),
    ])

    if (studentsRes.status === 'fulfilled') setStudents(studentsRes.value.data)
    if (modulesRes.status === 'fulfilled') setModules(modulesRes.value.data)
    if (teachersRes.status === 'fulfilled') setTeachers(teachersRes.value.data)

    const failed = [studentsRes, modulesRes, teachersRes].find(
      (result) => result.status === 'rejected',
    )

    if (failed) {
      setError(getErrorMessage(failed.reason))
    } else {
      setError('')
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFieldErrors({})
    setError('')
    setNotice('')
    setModalOpen(true)
  }

  function openEdit(student) {
    setEditing(student)
    setForm({
      module_id: String(student.module_id),
      teacher_id: String(student.teacher_id),
      nombre: student.nombre,
      apellidos: student.apellidos,
      fecha_nacimiento: String(student.fecha_nacimiento).slice(0, 10),
      expediente: student.expediente,
    })
    setFieldErrors({})
    setError('')
    setNotice('')
    setModalOpen(true)
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  function validate() {
    const errors = {}
    if (!editing && !form.module_id) errors.module_id = 'Selecciona un módulo.'
    if (!editing && !form.teacher_id) errors.teacher_id = 'Selecciona un docente.'
    if (!form.nombre.trim()) errors.nombre = 'El nombre es obligatorio.'
    if (!form.apellidos.trim()) errors.apellidos = 'Los apellidos son obligatorios.'
    if (!form.fecha_nacimiento) {
      errors.fecha_nacimiento = 'La fecha de nacimiento es obligatoria.'
    }
    if (!form.expediente.trim()) errors.expediente = 'El expediente es obligatorio.'
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const localErrors = validate()
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors)
      return
    }

    setSaving(true)
    setFieldErrors({})
    setError('')

    const payload = {
      nombre: form.nombre,
      apellidos: form.apellidos,
      fecha_nacimiento: form.fecha_nacimiento,
      expediente: form.expediente,
    }

    try {
      if (editing) {
        await api.put(
          `/students/${editing.module_id}/${editing.teacher_id}`,
          payload,
        )
        setNotice('Estudiante actualizado correctamente.')
      } else {
        await api.post('/students', {
          ...payload,
          module_id: Number(form.module_id),
          teacher_id: Number(form.teacher_id),
        })
        setNotice('Estudiante registrado correctamente.')
      }
      setModalOpen(false)
      await loadData()
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!toDelete) return
    setDeleting(true)
    setError('')

    try {
      await api.delete(`/students/${toDelete.module_id}/${toDelete.teacher_id}`)
      setToDelete(null)
      setNotice('Estudiante eliminado correctamente.')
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
          <h1>Estudiantes</h1>
          <p className="page-subtitle">
            Cada estudiante se asocia a un módulo y a un docente.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Nuevo estudiante
        </button>
      </div>

      {notice && (
        <Alert type="success" onClose={() => setNotice('')}>
          {notice}
        </Alert>
      )}

      {error && !modalOpen && (
        <Alert type="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="state">Cargando estudiantes…</div>
      ) : students.length === 0 ? (
        <div className="empty-state">
          <p>Todavía no hay estudiantes registrados.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Registrar el primero
          </button>
        </div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Expediente</th>
                <th className="hide-sm">Nacimiento</th>
                <th>Módulo</th>
                <th>Docente</th>
                <th className="right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={`${student.module_id}-${student.teacher_id}`}>
                  <td>
                    <strong>{fullName(student)}</strong>
                  </td>
                  <td>{student.expediente}</td>
                  <td className="hide-sm">{formatDate(student.fecha_nacimiento)}</td>
                  <td>{moduleLabel(student.module)}</td>
                  <td>{fullName(student.teacher)}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(student)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => setToDelete(student)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editing ? 'Editar estudiante' : 'Nuevo estudiante'}
          onClose={saving ? undefined : () => setModalOpen(false)}
        >
          {error && (
            <Alert type="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {editing ? (
              <div className="readonly-box">
                <span>Módulo</span>
                <strong>{moduleLabel(editing.module)}</strong>
                <span>Docente</span>
                <strong>{fullName(editing.teacher)}</strong>
              </div>
            ) : (
              <div className="form-grid">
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
            )}

            <div className="form-grid">
              <div className="field">
                <label htmlFor="nombre">Nombre *</label>
                <input
                  id="nombre"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  className={fieldErrors.nombre ? 'invalid' : ''}
                />
                {fieldErrors.nombre && (
                  <span className="field-error">
                    {firstError(fieldErrors.nombre)}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="apellidos">Apellidos *</label>
                <input
                  id="apellidos"
                  name="apellidos"
                  value={form.apellidos}
                  onChange={handleChange}
                  className={fieldErrors.apellidos ? 'invalid' : ''}
                />
                {fieldErrors.apellidos && (
                  <span className="field-error">
                    {firstError(fieldErrors.apellidos)}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="fecha_nacimiento">Fecha de nacimiento *</label>
                <input
                  id="fecha_nacimiento"
                  name="fecha_nacimiento"
                  type="date"
                  value={form.fecha_nacimiento}
                  onChange={handleChange}
                  className={fieldErrors.fecha_nacimiento ? 'invalid' : ''}
                />
                {fieldErrors.fecha_nacimiento && (
                  <span className="field-error">
                    {firstError(fieldErrors.fecha_nacimiento)}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="expediente">Expediente *</label>
                <input
                  id="expediente"
                  name="expediente"
                  value={form.expediente}
                  onChange={handleChange}
                  className={fieldErrors.expediente ? 'invalid' : ''}
                />
                {fieldErrors.expediente && (
                  <span className="field-error">
                    {firstError(fieldErrors.expediente)}
                  </span>
                )}
              </div>
            </div>

            {editing && (
              <p className="hint form-note">
                El módulo y el docente forman la clave del estudiante y no se
                pueden cambiar al editar. Si necesitas moverlo, elimínalo y
                regístralo de nuevo.
              </p>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setModalOpen(false)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? 'Guardando…'
                  : editing
                    ? 'Guardar cambios'
                    : 'Registrar estudiante'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Eliminar estudiante"
          message={`¿Seguro que deseas eliminar a ${fullName(toDelete)} del módulo ${moduleLabel(toDelete.module)}?`}
          busy={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  )
}
