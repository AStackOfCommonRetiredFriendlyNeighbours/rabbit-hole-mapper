import { useState, useEffect } from 'react'
import NodeTree from '../components/NodeTree.jsx'
import DeleteNodeDialog from '../components/DeleteNodeDialog.jsx'

export default function EditorPage() {
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creatingParentId, setCreatingParentId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [deletingNodeId, setDeletingNodeId] = useState(null)
  const [nodeToDelete, setNodeToDelete] = useState(null)
  const [selectedConnectionId, setSelectedConnectionId] = useState(null)
  const [movingNodeId, setMovingNodeId] = useState(null)
  const isBusy = creatingParentId !== null || deletingNodeId !== null || movingNodeId !== null
  const connectionChild = nodes.find((node) => node.id === selectedConnectionId)
  const connectionParent = nodes.find((node) => node.id === connectionChild?.parentId)

  useEffect(() => {
    const controller = new AbortController()

    async function loadNodes() {
      try {
        const response = await fetch('http://localhost:3000/nodes', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`)
        }

        const data = await response.json()
        setNodes(data)
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load nodes. Check that json-server is running on port 3000.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadNodes()

    return () => controller.abort()
  }, [])

  async function updateParent(nodeId, parentId) {
    const response = await fetch(`http://localhost:3000/nodes/${encodeURIComponent(nodeId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId }),
    })

    if (!response.ok) throw new Error(`Server returned ${response.status}`)

    return response.json()
  }

  function selectConnection(nodeId) {
    if (isBusy) return
    setActionError(null)
    setSelectedConnectionId((currentId) => currentId === nodeId ? null : nodeId)
  }

  function cancelConnection() {
    if (isBusy) return
    setSelectedConnectionId(null)
    setActionError(null)
  }

  async function reparentNode(newParent) {
    if (isBusy || !connectionChild || connectionChild.parentId === null) return

    if (newParent.id === connectionChild.parentId) {
      cancelConnection()
      return
    }

    let ancestor = newParent
    const visited = new Set()

    while (ancestor) {
      if (ancestor.id === connectionChild.id || visited.has(ancestor.id)) {
        setActionError('A topic cannot become its own parent or move below one of its children.')
        return
      }
      visited.add(ancestor.id)
      ancestor = nodes.find((node) => node.id === ancestor.parentId)
    }

    setMovingNodeId(connectionChild.id)
    setActionError(null)

    try {
      const movedChild = await updateParent(connectionChild.id, newParent.id)
      setNodes((currentNodes) => currentNodes.map((node) => (
        node.id === movedChild.id ? movedChild : node
      )))
      setSelectedConnectionId(null)
    } catch {
      try {
        const response = await fetch('http://localhost:3000/nodes')
        if (!response.ok) throw new Error(`Server returned ${response.status}`)

        const savedNodes = await response.json()
        setNodes(savedNodes)
        const savedChild = savedNodes.find((node) => node.id === connectionChild.id)

        if (savedChild?.parentId === newParent.id) {
          setSelectedConnectionId(null)
          return
        }

        setActionError('Could not move the topic. Please try again.')
      } catch {
        setSelectedConnectionId(null)
        setActionError('Connection update interrupted. Reconnect and reload to check the saved tree.')
      }
    } finally {
      setMovingNodeId(null)
    }
  }

  async function addChild(parentId) {
    if (isBusy) return

    setCreatingParentId(parentId)
    setActionError(null)

    try {
      const response = await fetch('http://localhost:3000/nodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          parentId,
          title: 'New topic',
          description: '',
          notes: '',
          links: [],
          createdAt: new Date().toISOString().slice(0, 10),
        }),
      })

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`)
      }

      const createdNode = await response.json()
      setNodes((currentNodes) => [...currentNodes, createdNode])
    } catch {
      setActionError('Could not add the topic. Check that json-server is running and try again.')
    } finally {
      setCreatingParentId(null)
    }
  }

  async function deleteNode(node) {
    if (node.parentId === null || isBusy) return

    setDeletingNodeId(node.id)
    setActionError(null)

    try {
      const children = nodes.filter((child) => child.parentId === node.id)

      for (const child of children) {
        const updatedChild = await updateParent(child.id, node.parentId)
        setNodes((currentNodes) => currentNodes.map((currentNode) => (
          currentNode.id === updatedChild.id ? updatedChild : currentNode
        )))
      }

      const response = await fetch(`http://localhost:3000/nodes/${encodeURIComponent(node.id)}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`)
      }

      setNodes((currentNodes) => currentNodes.filter((currentNode) => currentNode.id !== node.id))
    } catch {
      setActionError('Could not finish deleting the topic. Check that json-server is running and try again.')

      try {
        const response = await fetch('http://localhost:3000/nodes')
        if (response.ok) setNodes(await response.json())
      } catch {
        setActionError('Connection lost while deleting. Reconnect and reload to check the saved topics.')
      }
    } finally {
      setDeletingNodeId(null)
    }
  }

  return (
    <section
      className="editor"
      aria-labelledby="editor-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selectedConnectionId !== null) cancelConnection()
      }}
    >
      <header className="editor-toolbar">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1 id="editor-title">Research map</h1>
        </div>
      </header>
      {creatingParentId !== null && <p className="editor-notice" role="status">Adding topic…</p>}
      {deletingNodeId !== null && <p className="editor-notice" role="status">Deleting topic…</p>}
      {connectionChild && connectionParent && (
        <div className="connection-notice">
          <p role="status">
            {movingNodeId !== null
              ? 'Updating connection…'
              : `Choose a new parent for ${connectionChild.title}.`}
          </p>
          <button type="button" onClick={cancelConnection} disabled={isBusy}>Cancel</button>
        </div>
      )}
      {actionError && <p className="editor-notice" role="alert">{actionError}</p>}
      <div
        className="graph-workspace"
        role="region"
        aria-label="Research tree"
        tabIndex={0}
        onClick={(event) => {
          if (!event.target.closest('.node-card, .add-child, .connection-button')) cancelConnection()
        }}
      >
        {loading && <p className="workspace-message" role="status">Loading nodes…</p>}
        {error && <p className="workspace-message" role="alert">{error}</p>}
        {!loading && !error && (
          nodes.length === 0 ? (
            <p className="workspace-message">No research nodes yet.</p>
          ) : (
            <NodeTree
              nodes={nodes}
              onAddChild={addChild}
              onDeleteNode={setNodeToDelete}
              creatingParentId={creatingParentId}
              isBusy={isBusy}
              selectedConnectionId={selectedConnectionId}
              onSelectConnection={selectConnection}
              onReparentNode={reparentNode}
            />
          )
        )}
      </div>
      {nodeToDelete && (
        <DeleteNodeDialog
          node={nodeToDelete}
          onCancel={() => setNodeToDelete(null)}
          onConfirm={() => {
            setNodeToDelete(null)
            deleteNode(nodeToDelete)
          }}
        />
      )}
    </section>
  )
}
