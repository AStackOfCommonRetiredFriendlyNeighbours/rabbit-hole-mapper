import { useId, useRef, useState } from 'react'

export default function NodeCard({ node, onDeleteNode, isBusy, editingDisabled, isChoosingConnection, onReparentNode, onUpdateNode }) {
  const fieldId = useId()
  const savingLinksRef = useRef(false)
  const [draft, setDraft] = useState({
    title: node.title,
    description: node.description,
    notes: node.notes,
  })
  const [newLink, setNewLink] = useState('')
  const [editingLinkIndex, setEditingLinkIndex] = useState(null)
  const [editedLink, setEditedLink] = useState('')
  const [savingFields, setSavingFields] = useState({})
  const [fieldErrors, setFieldErrors] = useState({})
  const isSaving = Object.values(savingFields).some(Boolean)

  function changeField(field, value) {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }))
    setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: null }))
  }

  async function saveField(field) {
    if (editingDisabled || savingFields[field]) return
    let value = draft[field]

    if (field === 'title') {
      value = value.trim()
      if (!value) {
        setFieldErrors((currentErrors) => ({ ...currentErrors, title: 'Enter a title.' }))
        return
      }
    }

    if (value === node[field]) return

    setSavingFields((currentFields) => ({ ...currentFields, [field]: true }))
    setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: null }))

    try {
      await onUpdateNode(node.id, { [field]: value })
      setDraft((currentDraft) => ({ ...currentDraft, [field]: value }))
    } catch {
      setFieldErrors((currentErrors) => ({ ...currentErrors, [field]: 'Not saved. Check the connection, then leave this field again to retry.' }))
    } finally {
      setSavingFields((currentFields) => ({ ...currentFields, [field]: false }))
    }
  }

  function isValidLink(link) {
    try {
      return ['http:', 'https:'].includes(new URL(link).protocol)
    } catch {
      return false
    }
  }

  function validateLink(link, excludedIndex = -1) {
    if (!isValidLink(link)) return 'Enter a full http:// or https:// URL.'
    if (node.links.some((existing, index) => index !== excludedIndex && existing === link)) {
      return 'That source is already listed.'
    }
    return null
  }

  function startEditingLink(index) {
    if (editingDisabled || savingFields.links || editingLinkIndex !== null) return
    setEditedLink(node.links[index])
    setEditingLinkIndex(index)
    setFieldErrors((currentErrors) => ({ ...currentErrors, links: null }))
  }

  function cancelEditingLink() {
    setEditingLinkIndex(null)
    setEditedLink('')
    setFieldErrors((currentErrors) => ({ ...currentErrors, links: null }))
  }

  async function saveEditedLink(event) {
    event?.preventDefault()
    if (editingDisabled || savingLinksRef.current || editingLinkIndex === null) return
    const link = editedLink.trim()
    const error = validateLink(link, editingLinkIndex)

    if (error) {
      setFieldErrors((currentErrors) => ({ ...currentErrors, links: error }))
      return
    }
    if (link === node.links[editingLinkIndex]) {
      cancelEditingLink()
      return
    }

    const links = node.links.map((existing, index) => index === editingLinkIndex ? link : existing)
    if (await saveLinks(links)) cancelEditingLink()
  }

  async function saveLinks(links) {
    if (savingLinksRef.current) return false
    savingLinksRef.current = true
    setSavingFields((currentFields) => ({ ...currentFields, links: true }))
    setFieldErrors((currentErrors) => ({ ...currentErrors, links: null }))

    try {
      await onUpdateNode(node.id, { links })
      return true
    } catch {
      setFieldErrors((currentErrors) => ({ ...currentErrors, links: 'Could not save sources. Check the connection and try again.' }))
      return false
    } finally {
      savingLinksRef.current = false
      setSavingFields((currentFields) => ({ ...currentFields, links: false }))
    }
  }

  async function addLink(event) {
    event.preventDefault()
    if (editingDisabled || savingFields.links || editingLinkIndex !== null) return
    const link = newLink.trim()

    const error = validateLink(link)
    if (error) {
      setFieldErrors((currentErrors) => ({ ...currentErrors, links: error }))
      return
    }

    if (await saveLinks([...node.links, link])) setNewLink('')
  }

  async function removeLink(index) {
    if (editingDisabled || savingFields.links || editingLinkIndex !== null) return
    await saveLinks(node.links.filter((_, linkIndex) => linkIndex !== index))
  }

  return (
    <details className={node.parentId === null ? 'node-card node-card--root' : 'node-card'}>
      <summary
        className={`node-title${isChoosingConnection ? ' node-title--choosing' : ''}`}
        onClick={(event) => {
          if (isChoosingConnection) {
            event.preventDefault()
            onReparentNode(node)
          }
        }}
      >
        <span>{node.title}</span>
      </summary>
      <div className="node-content">
        {node.parentId !== null && (
          <div className="node-actions">
            <button
              className="delete-node"
              type="button"
              aria-label={`Delete ${node.title}`}
              title="Delete topic"
              disabled={isBusy}
              onClick={() => onDeleteNode(node)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6" />
              </svg>
            </button>
          </div>
        )}
        <div className="node-field">
          <label htmlFor={`${fieldId}-title`}>Title</label>
          <input
            id={`${fieldId}-title`}
            value={draft.title}
            maxLength={120}
            disabled={editingDisabled || savingFields.title}
            onChange={(event) => changeField('title', event.target.value)}
            onBlur={() => saveField('title')}
            onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? `${fieldId}-title-error` : undefined}
          />
          {fieldErrors.title && <p id={`${fieldId}-title-error`} role="alert">{fieldErrors.title}</p>}
        </div>
        <div className="node-field">
          <label htmlFor={`${fieldId}-description`}>Description</label>
          <textarea
            id={`${fieldId}-description`}
            value={draft.description}
            rows={3}
            placeholder="What is this topic about?"
            disabled={editingDisabled || savingFields.description}
            onChange={(event) => changeField('description', event.target.value)}
            onBlur={() => saveField('description')}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? `${fieldId}-description-error` : undefined}
          />
          {fieldErrors.description && <p id={`${fieldId}-description-error`} role="alert">{fieldErrors.description}</p>}
        </div>
        <div className="node-field">
          <label htmlFor={`${fieldId}-notes`}>Notes</label>
          <textarea
            id={`${fieldId}-notes`}
            value={draft.notes}
            rows={4}
            placeholder="Keep your discoveries here."
            disabled={editingDisabled || savingFields.notes}
            onChange={(event) => changeField('notes', event.target.value)}
            onBlur={() => saveField('notes')}
            aria-invalid={Boolean(fieldErrors.notes)}
            aria-describedby={fieldErrors.notes ? `${fieldId}-notes-error` : undefined}
          />
          {fieldErrors.notes && <p id={`${fieldId}-notes-error`} role="alert">{fieldErrors.notes}</p>}
        </div>
        <div className="node-field">
          <label htmlFor={`${fieldId}-links`}>Sources</label>
          {node.links.length > 0 && (
            <ul className="source-list">
              {node.links.map((link, index) => (
                <li key={index}>
                  {editingLinkIndex === index ? (
                    <form
                      className="source-edit-form"
                      onSubmit={saveEditedLink}
                      noValidate
                    >
                      <input
                        type="url"
                        inputMode="url"
                        aria-label="Edit source URL"
                        value={editedLink}
                        autoFocus
                        autoComplete="off"
                        spellCheck={false}
                        disabled={editingDisabled || savingFields.links}
                        onFocus={(event) => event.target.select()}
                        onChange={(event) => {
                          setEditedLink(event.target.value)
                          setFieldErrors((currentErrors) => ({ ...currentErrors, links: null }))
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape' && !savingFields.links) {
                            event.stopPropagation()
                            cancelEditingLink()
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.links)}
                        aria-describedby={fieldErrors.links ? `${fieldId}-links-hint ${fieldId}-links-error` : `${fieldId}-links-hint`}
                      />
                      <button className="source-edit" type="submit" aria-label="Save source changes" title="Save source" disabled={editingDisabled || savingFields.links}>✓</button>
                      <button className="source-remove" type="button" aria-label="Cancel source edit" title="Cancel edit" disabled={savingFields.links} onClick={cancelEditingLink}>×</button>
                    </form>
                  ) : (
                    <>
                      {isValidLink(link) ? (
                        <a className="source-address" href={link} title={link} target="_blank" rel="noreferrer">{link}</a>
                      ) : (
                        <span className="source-address" title={link}>{link}</span>
                      )}
                      <button
                        className="source-edit"
                        type="button"
                        aria-label={`Edit source ${link}`}
                        title="Edit source"
                        disabled={editingDisabled || savingFields.links || editingLinkIndex !== null}
                        onClick={() => startEditingLink(index)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z" />
                        </svg>
                      </button>
                      <button
                        className="source-remove"
                        type="button"
                        aria-label={`Remove source ${link}`}
                        title="Remove source"
                        disabled={editingDisabled || savingFields.links || editingLinkIndex !== null}
                        onClick={() => removeLink(index)}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          <form className="source-form" onSubmit={addLink} noValidate>
            <input
              id={`${fieldId}-links`}
              type="url"
              inputMode="url"
              value={newLink}
              placeholder="https://…"
              autoComplete="off"
              spellCheck={false}
              disabled={editingDisabled || savingFields.links || editingLinkIndex !== null}
              onChange={(event) => {
                setNewLink(event.target.value)
                setFieldErrors((currentErrors) => ({ ...currentErrors, links: null }))
              }}
              aria-invalid={Boolean(fieldErrors.links)}
              aria-describedby={fieldErrors.links ? `${fieldId}-links-error` : undefined}
            />
            <button
              className="source-add"
              type="submit"
              aria-label="Add source"
              title="Add source"
              disabled={editingDisabled || savingFields.links || editingLinkIndex !== null}
            >
              <span aria-hidden="true">+</span>
            </button>
          </form>
          {(editingLinkIndex !== null || newLink.trim()) && (
            <p id={`${fieldId}-links-hint`} className="source-hint">
              {editingLinkIndex !== null ? 'Press Enter to save · Esc to cancel' : 'Press Enter to add'}
            </p>
          )}
          {fieldErrors.links && <p id={`${fieldId}-links-error`} role="alert">{fieldErrors.links}</p>}
        </div>
        <p className="node-save-status" role="status">{isSaving ? 'Saving…' : ''}</p>
      </div>
    </details>
  )
}
