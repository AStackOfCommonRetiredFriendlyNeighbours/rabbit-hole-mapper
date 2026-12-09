export default function NodeCard({ node, onDeleteNode, isBusy, isChoosingConnection, onReparentNode }) {
  const links = node.links.filter((link) => /^https?:\/\//i.test(link))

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
        <div>
          <h2>Description</h2>
          <p>{node.description || 'No description yet.'}</p>
        </div>
        <div>
          <h2>Notes</h2>
          <p>{node.notes || 'No notes yet.'}</p>
        </div>
        <div>
          <h2>Sources</h2>
          {links.length === 0 ? (
            <p>No sources yet.</p>
          ) : (
            <ul className="node-links">
              {links.map((link, index) => (
                <li key={`${link}-${index}`}>
                  <a href={link} target="_blank" rel="noreferrer">{link}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </details>
  )
}
