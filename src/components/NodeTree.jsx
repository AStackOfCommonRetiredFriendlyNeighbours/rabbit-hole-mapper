import NodeCard from './NodeCard.jsx'

export default function NodeTree({
  nodes,
  parentId = null,
  rootId,
  onAddChild,
  onDeleteNode,
  creatingParentId,
  isBusy,
  selectedConnectionId,
  onSelectConnection,
  onReparentNode,
  onUpdateNode,
  editingDisabled,
}) {
  const children = nodes.filter((node) => (
    node.parentId === parentId && (parentId !== null || !rootId || node.id === rootId)
  ))
  const isChoosingConnection = selectedConnectionId !== null

  if (children.length === 0) return null

  return (
    <ul className={parentId === null ? `tree-roots${isChoosingConnection ? ' tree-roots--choosing' : ''}` : 'tree-children'}>
      {children.map((node) => (
        <li className="tree-branch" key={node.id}>
          {node.parentId !== null && (
            <button
              className="connection-button"
              type="button"
              aria-label={`Select connection above ${node.title}`}
              aria-pressed={selectedConnectionId === node.id}
              title="Choose a new parent for this topic"
              disabled={isBusy}
              onClick={() => onSelectConnection(node.id)}
            />
          )}
          <NodeCard
            node={node}
            onDeleteNode={onDeleteNode}
            isBusy={isBusy || isChoosingConnection}
            isChoosingConnection={isChoosingConnection}
            onReparentNode={onReparentNode}
            onUpdateNode={onUpdateNode}
            editingDisabled={editingDisabled}
          />
          <button
            className="add-child"
            type="button"
            aria-label={`Add child to ${node.title}`}
            aria-busy={creatingParentId === node.id}
            disabled={isBusy || isChoosingConnection}
            onClick={() => onAddChild(node.id)}
          >
            <span aria-hidden="true">+</span>
          </button>
          <NodeTree
            nodes={nodes}
            parentId={node.id}
            onAddChild={onAddChild}
            creatingParentId={creatingParentId}
            onDeleteNode={onDeleteNode}
            isBusy={isBusy}
            selectedConnectionId={selectedConnectionId}
            onSelectConnection={onSelectConnection}
            onReparentNode={onReparentNode}
            onUpdateNode={onUpdateNode}
            editingDisabled={editingDisabled}
          />
        </li>
      ))}
    </ul>
  )
}
