import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import DeleteNodeDialog from '../components/DeleteNodeDialog.jsx'

export default function RabbitHolesPage() {
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [title, setTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [holeToDelete, setHoleToDelete] = useState(null)
  const [actionError, setActionError] = useState(null)
  const isBusy = creating || deletingId !== null
  const roots = nodes.filter((node) => node.parentId === null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadNodes() {
      try {
        const response = await fetch('http://localhost:3000/nodes', { signal: controller.signal })
        if (!response.ok) throw new Error(`Server returned ${response.status}`)
        setNodes(await response.json())
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load Rabbit Holes. Check that json-server is running on port 3000.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadNodes()
    return () => controller.abort()
  }, [])

  async function createHole(event) {
    event.preventDefault()
    if (isBusy) return

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setActionError('Give your Rabbit Hole a title.')
      return
    }

    setCreating(true)
    setActionError(null)

    try {
      const response = await fetch('http://localhost:3000/nodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          parentId: null,
          title: trimmedTitle,
          description: '',
          notes: '',
          links: [],
          createdAt: new Date().toISOString().slice(0, 10),
        }),
      })
      if (!response.ok) throw new Error(`Server returned ${response.status}`)

      const createdNode = await response.json()
      setNodes((currentNodes) => [...currentNodes, createdNode])
      setTitle('')
    } catch {
      setActionError('Could not create the Rabbit Hole. Check the connection and try again.')
    } finally {
      setCreating(false)
    }
  }

  async function deleteHole(root) {
    if (isBusy || root.parentId !== null) return
    setDeletingId(root.id)
    setActionError(null)

    function collectBranch(nodeId) {
      const children = nodes.filter((node) => node.parentId === nodeId)
      return [...children.flatMap((child) => collectBranch(child.id)), nodeId]
    }

    try {
      for (const nodeId of collectBranch(root.id)) {
        const response = await fetch(`http://localhost:3000/nodes/${encodeURIComponent(nodeId)}`, {
          method: 'DELETE',
        })
        if (!response.ok) throw new Error(`Server returned ${response.status}`)
        setNodes((currentNodes) => currentNodes.filter((node) => node.id !== nodeId))
      }
    } catch {
      setActionError('Could not finish deleting this Rabbit Hole. Topics already deleted stay deleted. Check the connection and try again.')
      try {
        const response = await fetch('http://localhost:3000/nodes')
        if (!response.ok) throw new Error(`Server returned ${response.status}`)
        setNodes(await response.json())
      } catch {
        setActionError('Connection lost while deleting. Reconnect and reload to check the saved Rabbit Holes.')
      }
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="overview" aria-labelledby="overview-title">
      <header className="overview-header">
        <div>
          <p className="eyebrow">Your workspace</p>
          <h1 id="overview-title">Rabbit Holes</h1>
        </div>
        <form className="create-hole-form" onSubmit={createHole}>
          <label className="visually-hidden" htmlFor="hole-title">Rabbit Hole title</label>
          <input
            id="hole-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Name a new Rabbit Hole"
            maxLength={120}
            required
            disabled={loading || Boolean(error) || isBusy}
          />
          <button type="submit" className="accent-action" disabled={loading || Boolean(error) || isBusy}>
            <span aria-hidden="true">+</span> Create
          </button>
        </form>
      </header>
      {loading && <p role="status">Loading Rabbit Holes…</p>}
      {error && <p role="alert">{error}</p>}
      {creating && <p role="status">Creating Rabbit Hole…</p>}
      {deletingId !== null && <p role="status">Deleting Rabbit Hole…</p>}
      {actionError && <p role="alert">{actionError}</p>}
      {!loading && !error && (
        roots.length === 0 ? (
          <div className="overview-empty">
            <h2>Where does your curiosity lead?</h2>
            <p>Create your first Rabbit Hole to start a research map.</p>
          </div>
        ) : (
          <div className="hole-grid">
            {roots.map((root) => (
              <article className="hole-card" key={root.id}>
                <Link className="hole-card-link" to={`/editor/${encodeURIComponent(root.id)}`} aria-label={`Open ${root.title}`}>
                  <svg className="hole-symbol" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
                    <path d="M14 8v7M6 21v-6h16v6" />
                    <circle cx="14" cy="5" r="3" />
                    <circle cx="6" cy="23" r="2" />
                    <circle cx="22" cy="23" r="2" />
                  </svg>
                  <h2>{root.title}</h2>
                  {root.description && <p>{root.description}</p>}
                  <span className="hole-open">Open map <span aria-hidden="true">→</span></span>
                </Link>
                <button
                  className="delete-node hole-delete"
                  type="button"
                  aria-label={`Delete Rabbit Hole ${root.title}`}
                  title="Delete entire Rabbit Hole"
                  disabled={isBusy}
                  onClick={() => setHoleToDelete(root)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 6h18M9 6V4h6v2M5 6l1 14h12l1-14M10 10v6M14 10v6" />
                  </svg>
                </button>
              </article>
            ))}
          </div>
        )
      )}
      {holeToDelete && (
        <DeleteNodeDialog
          node={holeToDelete}
          title={`Delete Rabbit Hole "${holeToDelete.title}"?`}
          onCancel={() => setHoleToDelete(null)}
          onConfirm={() => {
            setHoleToDelete(null)
            deleteHole(holeToDelete)
          }}
        />
      )}
    </section>
  )
}
