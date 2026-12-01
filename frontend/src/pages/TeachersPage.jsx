import { useEffect, useState } from 'react'
import api, {
  getErrorMessage,
  getFieldErrors,
  uploadTeacherImage,
} from '../api'
import Alert from '../components/Alert'
import ConfirmDialog from '../components/ConfirmDialog'
import Modal from '../components/Modal'
import { firstError, fullName } from '../utils'

const EMPTY_FORM = {
  nombre: '',
  apellido: '',
  telefono: '',
  cedula: '',
}

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [imagenFile, setImagenFile] = useState(null)
  const [imageInputKey, setImageInputKey] = useState(0)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [imageError, setImageError] = useState('')

  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function loadTeachers() {
    setLoading(true)
    try {
      const { data } = await api.get('/teachers')
      setTeachers(data)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTeachers()
  }, [])

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFieldErrors({})
    setImageError('')
    setImagenFile(null)
    setImageInputKey((key) => key + 1)
    setError('')
    setNotice('')
    setModalOpen(true)
  }

  function openEdit(teacher) {
    setEditing(teacher)
    setForm({
      nombre: teacher.nombre,
      apellido: teacher.apellido,
      telefono: teacher.telefono,
      cedula: teacher.cedula,
    })
    setFieldErrors({})
    setImageError('')
    setImagenFile(null)
    setImageInputKey((key) => key + 1)
    setError('')
    setNotice('')
    setModalOpen(true)
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0] || null
    setImageError('')

    if (!file) {
      setImagenFile(null)
      return
    }
    if (!file.type.startsWith('image/')) {
      setImageError('Selecciona un archivo de imagen.')
      setImagenFile(null)
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setImageError('La imagen debe pesar menos de 2 MB.')
      setImagenFile(null)
      return
    }

    setImagenFile(file)
  }

  async function uploadImageFor(id) {
    setUploadingImage(true)
    setImageError('')
    setError('')

    try {
      const { data } = await uploadTeacherImage(id, imagenFile)
      setEditing(data)
      setTeachers((previous) =>
        previous.map((teacher) => (teacher.id === data.id ? data : teacher)),
      )
      setImagenFile(null)
      setImageInputKey((key) => key + 1)
      return data
    } catch (err) {
      const message = getErrorMessage(err)
      setImageError(message)
      setError(message)
      throw err
    } finally {
      setUploadingImage(false)
    }
  }

  async function handleImageUpload() {
    if (!editing || !imagenFile) return
    try {
      await uploadImageFor(editing.id)
      setNotice('Foto del docente actualizada.')
    } catch {
      // El error ya se mostró en uploadImageFor.
    }
  }

  function validate() {
    const errors = {}
    if (!form.nombre.trim()) errors.nombre = 'El nombre es obligatorio.'
    if (!form.apellido.trim()) errors.apellido = 'El apellido es obligatorio.'
    if (!form.telefono.trim()) errors.telefono = 'El teléfono es obligatorio.'
    if (!form.cedula.trim()) errors.cedula = 'La cédula es obligatoria.'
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
      let saved
      if (editing) {
        const { data } = await api.put(`/teachers/${editing.id}`, form)
        saved = data
        setNotice('Docente actualizado correctamente.')
      } else {
        const { data } = await api.post('/teachers', form)
        saved = data
        setNotice('Docente registrado correctamente.')
      }

      if (imagenFile) {
        try {
          await uploadImageFor(saved.id)
          setNotice(
            editing
              ? 'Docente y foto actualizados correctamente.'
              : 'Docente registrado con foto correctamente.',
          )
        } catch {
          setEditing(saved)
          return
        }
      }

      setModalOpen(false)
      await loadTeachers()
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
      await api.delete(`/teachers/${toDelete.id}`)
      setToDelete(null)
      setNotice('Docente eliminado correctamente.')
      await loadTeachers()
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
          <h1>Docentes</h1>
          <p className="page-subtitle">
            Registra, edita y elimina los docentes del instituto.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Nuevo docente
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
        <div className="state">Cargando docentes…</div>
      ) : teachers.length === 0 ? (
        <div className="empty-state">
          <p>Todavía no hay docentes registrados.</p>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Registrar el primero
          </button>
        </div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Foto</th>
                <th>Docente</th>
                <th>Teléfono</th>
                <th>Cédula</th>
                <th className="right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td>
                    {teacher.imagen_url ? (
                      <img
                        className="teacher-photo"
                        src={teacher.imagen_url}
                        alt={`Foto de ${fullName(teacher)}`}
                      />
                    ) : (
                      <span className="hint">—</span>
                    )}
                  </td>
                  <td>
                    <strong>{fullName(teacher)}</strong>
                  </td>
                  <td>{teacher.telefono}</td>
                  <td>{teacher.cedula}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEdit(teacher)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => setToDelete(teacher)}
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
          title={editing ? 'Editar docente' : 'Nuevo docente'}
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
                <label htmlFor="apellido">Apellido *</label>
                <input
                  id="apellido"
                  name="apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  className={fieldErrors.apellido ? 'invalid' : ''}
                />
                {fieldErrors.apellido && (
                  <span className="field-error">
                    {firstError(fieldErrors.apellido)}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="telefono">Teléfono *</label>
                <input
                  id="telefono"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                  className={fieldErrors.telefono ? 'invalid' : ''}
                />
                {fieldErrors.telefono && (
                  <span className="field-error">
                    {firstError(fieldErrors.telefono)}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="cedula">Cédula *</label>
                <input
                  id="cedula"
                  name="cedula"
                  value={form.cedula}
                  onChange={handleChange}
                  className={fieldErrors.cedula ? 'invalid' : ''}
                />
                {fieldErrors.cedula && (
                  <span className="field-error">
                    {firstError(fieldErrors.cedula)}
                  </span>
                )}
              </div>
            </div>

            <div className="photo-upload">
              <div className="field">
                <label htmlFor="imagen">Foto del docente</label>
                {editing?.imagen_url && (
                  <img
                    className="teacher-photo preview"
                    src={editing.imagen_url}
                    alt={`Foto de ${fullName(editing)}`}
                  />
                )}
                <input
                  key={imageInputKey}
                  id="imagen"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <span className="hint">
                  JPG, PNG o WebP · máximo 2 MB.{' '}
                  {editing
                    ? 'Pulsa “Subir foto” o guarda el docente para aplicarla.'
                    : 'Se subirá automáticamente al guardar el docente.'}
                </span>
                {imageError && (
                  <span className="field-error">{imageError}</span>
                )}
                {editing && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleImageUpload}
                    disabled={!imagenFile || uploadingImage}
                  >
                    {uploadingImage ? 'Subiendo…' : 'Subir foto'}
                  </button>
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
                    : 'Registrar docente'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Eliminar docente"
          message={`¿Seguro que deseas eliminar a ${fullName(toDelete)}? Esta acción no se puede deshacer.`}
          busy={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  )
}
