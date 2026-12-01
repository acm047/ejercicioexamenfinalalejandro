import { useEffect, useState } from 'react'
import api, { getErrorMessage, getFieldErrors } from '../api'
import Alert from '../components/Alert'
import ConfirmDialog from '../components/ConfirmDialog'
import Modal from '../components/Modal'
import { firstError } from '../utils'

const EMPTY_FORM = {
  codigo: '',
  nombre: '',
}

export default function ModulesPage() {
  const [modules, setModules] = useState([])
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

  async function loadModules() {
    setLoading(true)
    try {
      const { data } = await api.get('/modules')
      setModules(data)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadModules()
  }, [])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFieldErrors({})
    setError('')
    setNotice('')
    setModalOpen(true)
  }

  function openEdit(module) {
    setEditing(module)
    setForm({ codigo: module.codigo, nombre: module.nombre })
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
    if (!form.codigo.trim()) errors.codigo = 'El código es obligatorio.'
    if (!form.nombre.trim()) errors.nombre = 'El nombre es obligatorio.'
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

    try {
      if (editing) {
        await api.put(`/modules/${editing.id}`, form)
        setNotice('Módulo actualizado correctamente.')
      } else {
        await api.post('/modules', form)
        setNotice('Módulo registrado correctamente.')
      }
      setModalOpen(false)
      await loadModules()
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
      await api.delete(`/modules/${toDelete.id}`)
      setToDelete(null)
      setNotice('Módulo eliminado correctamente.')
      await loadModules()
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
          <h1>Módulos</h1>
          <p className="page-subtitle">
            Registra, edita y elimina los módulos del instituto.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Nuevo módulo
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
        <div className="state">Cargando módulos…</div>
      ) : modules.length === 0 ? (
        <div className="empty-state">
          <p>Todavía no hay módulos registrados.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Registrar el primero
          </button>
        </div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th className="right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((module) => (
                <tr key={module.id}>
                  <td>{module.codigo}</td>
                  <td>
                    <strong>{module.nombre}</strong>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(module)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => setToDelete(module)}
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
          title={editing ? 'Editar módulo' : 'Nuevo módulo'}
          onClose={saving ? undefined : () => setModalOpen(false)}
        >
          {error && (
            <Alert type="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="codigo">Código *</label>
                <input
                  id="codigo"
                  name="codigo"
                  value={form.codigo}
                  onChange={handleChange}
                  className={fieldErrors.codigo ? 'invalid' : ''}
                />
                {fieldErrors.codigo && (
                  <span className="field-error">
                    {firstError(fieldErrors.codigo)}
                  </span>
                )}
              </div>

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
            </div>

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
                    : 'Registrar módulo'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Eliminar módulo"
          message={`¿Seguro que deseas eliminar el módulo ${toDelete.codigo} · ${toDelete.nombre}?`}
          busy={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  )
}
