import { useState, useEffect, useRef, useCallback } from 'react'
import { useOutletContext, useParams } from 'react-router'
import NodeTree from '../components/NodeTree.jsx'
import DeleteNodeDialog from '../components/DeleteNodeDialog.jsx'

export default function EditorPage() {
  const { rootId } = useParams()
  const { setWorkspaceTitle } = useOutletContext()
  const workspaceRef = useRef(null)
  const panRef = useRef(null)
  const suppressClickRef = useRef(false)
  const zoomRef = useRef(1)
  const wheelRemainderRef = useRef({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [isPanning, setIsPanning] = useState(false)
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creatingParentId, setCreatingParentId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [deletingNodeId, setDeletingNodeId] = useState(null)
  const [nodeToDelete, setNodeToDelete] = useState(null)
  const [selectedConnectionId, setSelectedConnectionId] = useState(null)
  const [movingNodeId, setMovingNodeId] = useState(null)
  const [pendingSaves, setPendingSaves] = useState(0)
  const editingDisabled = creatingParentId !== null || deletingNodeId !== null || movingNodeId !== null || selectedConnectionId !== null
  const isBusy = creatingParentId !== null || deletingNodeId !== null || movingNodeId !== null || pendingSaves > 0
  const activeRoot = nodes.find((node) => node.id === rootId && node.parentId === null)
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

  useEffect(() => {
    setWorkspaceTitle(activeRoot?.title ?? 'Research map')
    return () => setWorkspaceTitle('')
  }, [activeRoot?.title, setWorkspaceTitle])

  useEffect(() => {
    if (loading || error) return
    const workspace = workspaceRef.current
    if (!workspace?.querySelector('.graph-content')) return
    workspace.scrollLeft = (workspace.scrollWidth - workspace.clientWidth) / 2
    workspace.scrollTop = workspace.clientHeight + 160
  }, [loading, error, rootId])

  const changeZoom = useCallback((requestedZoom, clientX, clientY) => {
    const workspace = workspaceRef.current
    const content = workspace?.querySelector('.graph-content')
    if (!content || panRef.current) return

    const nextZoom = Math.min(2, Math.max(0.5, Math.round(requestedZoom * 1000) / 1000))
    const bounds = workspace.getBoundingClientRect()
    const anchorX = clientX === undefined ? workspace.clientWidth / 2 : clientX - bounds.left
    const anchorY = clientY === undefined ? workspace.clientHeight / 2 : clientY - bounds.top
    const worldX = (workspace.scrollLeft + anchorX) / zoomRef.current
    const worldY = (workspace.scrollTop + anchorY) / zoomRef.current

    content.style.zoom = nextZoom
    workspace.scrollTo({
      left: worldX * nextZoom - anchorX,
      top: worldY * nextZoom - anchorY,
      behavior: 'instant',
    })
    zoomRef.current = nextZoom
    setZoom(nextZoom)
  }, [])

  useEffect(() => {
    const workspace = workspaceRef.current

    function updateCanvasSize() {
      workspace.style.setProperty('--canvas-width', `${workspace.clientWidth}px`)
      workspace.style.setProperty('--canvas-height', `${workspace.clientHeight}px`)
    }

    function handleWheel(event) {
      if (!event.ctrlKey && !event.metaKey && event.target.closest('input, textarea, select')) return
      event.preventDefault()
      if (panRef.current) return

      const deltaX = event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? workspace.clientWidth : 1)
      const deltaY = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? workspace.clientHeight : 1)

      if (event.ctrlKey || event.metaKey) {
        wheelRemainderRef.current = { x: 0, y: 0 }
        changeZoom(zoomRef.current * Math.exp(-deltaY * 0.002), event.clientX, event.clientY)
        return
      }

      const horizontal = event.shiftKey && deltaX === 0 ? deltaY : deltaX
      const vertical = event.shiftKey && deltaX === 0 ? 0 : deltaY
      const totalX = horizontal + wheelRemainderRef.current.x
      const totalY = vertical + wheelRemainderRef.current.y
      const stepX = Math.trunc(totalX)
      const stepY = Math.trunc(totalY)
      wheelRemainderRef.current = { x: totalX - stepX, y: totalY - stepY }

      workspace.scrollBy({ left: stepX, top: stepY, behavior: 'instant' })

      if (workspace.scrollLeft === 0 || workspace.scrollLeft >= workspace.scrollWidth - workspace.clientWidth) {
        wheelRemainderRef.current.x = 0
      }
      if (workspace.scrollTop === 0 || workspace.scrollTop >= workspace.scrollHeight - workspace.clientHeight) {
        wheelRemainderRef.current.y = 0
      }
    }

    updateCanvasSize()
    const observer = new ResizeObserver(updateCanvasSize)
    observer.observe(workspace)
    workspace.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      observer.disconnect()
      workspace.removeEventListener('wheel', handleWheel)
    }
  }, [changeZoom])

  function startPanning(event) {
    if (event.button !== 0 || event.pointerType === 'touch') return
    if (event.target.closest('.node-card, button, a, input, textarea, select')) return

    const workspace = event.currentTarget
    suppressClickRef.current = false
    wheelRemainderRef.current = { x: 0, y: 0 }
    panRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      moved: false,
    }
    workspace.setPointerCapture(event.pointerId)
  }

  function panWorkspace(event) {
    const pan = panRef.current
    if (!pan || pan.pointerId !== event.pointerId) return

    const deltaX = event.clientX - pan.startX
    const deltaY = event.clientY - pan.startY

    if (!pan.moved && Math.hypot(deltaX, deltaY) > 4) {
      pan.moved = true
      setIsPanning(true)
    }

    if (pan.moved) {
      event.currentTarget.scrollBy({
        left: pan.lastX - event.clientX,
        top: pan.lastY - event.clientY,
        behavior: 'instant',
      })
      pan.lastX = event.clientX
      pan.lastY = event.clientY
    }
  }

  function stopPanning(event) {
    const pan = panRef.current
    if (!pan || pan.pointerId !== event.pointerId) return
    suppressClickRef.current = pan.moved
    panRef.current = null
    setIsPanning(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  async function updateParent(nodeId, parentId) {
    const response = await fetch(`http://localhost:3000/nodes/${encodeURIComponent(nodeId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentId }),
    })

    if (!response.ok) throw new Error(`Server returned ${response.status}`)

    return response.json()
  }

  async function saveNode(nodeId, changes) {
    setPendingSaves((count) => count + 1)

    try {
      const response = await fetch(`http://localhost:3000/nodes/${encodeURIComponent(nodeId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      })
      if (!response.ok) throw new Error(`Server returned ${response.status}`)

      const updatedNode = await response.json()
      const savedChanges = Object.fromEntries(Object.keys(changes).map((field) => [field, updatedNode[field]]))
      setNodes((currentNodes) => currentNodes.map((node) => (
        node.id === nodeId ? { ...node, ...savedChanges } : node
      )))
    } finally {
      setPendingSaves((count) => count - 1)
    }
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
      aria-label={activeRoot?.title ?? 'Research map'}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && selectedConnectionId !== null) cancelConnection()
      }}
    >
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
        ref={workspaceRef}
        className={`graph-workspace${isPanning ? ' is-panning' : ''}`}
        style={{ backgroundSize: `${24 * zoom}px ${24 * zoom}px` }}
        role="region"
        aria-label="Research tree"
        tabIndex={0}
        onPointerDown={startPanning}
        onPointerMove={panWorkspace}
        onPointerUp={stopPanning}
        onPointerCancel={stopPanning}
        onLostPointerCapture={stopPanning}
        onClick={(event) => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false
            return
          }
          if (!event.target.closest('.node-card, .add-child, .connection-button')) cancelConnection()
        }}
      >
        {loading && <p className="workspace-message" role="status">Loading nodes…</p>}
        {error && <p className="workspace-message" role="alert">{error}</p>}
        {!loading && !error && (
          rootId && !activeRoot ? (
            <p className="workspace-message">Rabbit Hole not found.</p>
          ) : nodes.length === 0 ? (
            <p className="workspace-message">No research nodes yet.</p>
          ) : (
            <div className="graph-content" style={{ zoom }}>
              <NodeTree
                nodes={nodes}
                rootId={rootId}
                onAddChild={addChild}
                onDeleteNode={setNodeToDelete}
                creatingParentId={creatingParentId}
                isBusy={isBusy}
                selectedConnectionId={selectedConnectionId}
                onSelectConnection={selectConnection}
                onReparentNode={reparentNode}
                onUpdateNode={saveNode}
                editingDisabled={editingDisabled}
              />
            </div>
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
