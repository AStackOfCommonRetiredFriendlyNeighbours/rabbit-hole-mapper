import { useParams } from 'react-router'
import NodeForm from '../components/NodeForm.jsx'

export default function EditNodePage() {
  const { id } = useParams()
  // TODO: Load this node, handle missing IDs, and save edits using PATCH.
  return (
    <section>
      <h1>Edit node</h1>
      <p>Node ID: {id}. Editing is not implemented yet.</p>
      <NodeForm />
    </section>
  )
}
