import { useEffect, useRef } from 'react'

export default function DeleteNodeDialog({ node, title, onCancel, onConfirm }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement
    dialog.showModal()

    return () => {
      dialog.close()
      previousFocus?.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="delete-dialog"
      aria-labelledby="delete-dialog-title"
      onCancel={onCancel}
    >
      <h2 id="delete-dialog-title">{title ?? `Delete "${node.title}"?`}</h2>
      <div className="dialog-actions">
        <button className="dialog-cancel" type="button" onClick={onCancel}>Cancel</button>
        <button className="dialog-delete" type="button" onClick={onConfirm}>Delete</button>
      </div>
    </dialog>
  )
}
