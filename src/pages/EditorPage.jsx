import NodeTree from '../components/NodeTree.jsx'
import NodeDetails from '../components/NodeDetails.jsx'
import NodeForm from '../components/NodeForm.jsx'

export default function EditorPage() {
  // TODO: Fetch nodes inside useEffect with loading/error states, then add CRUD.
  // TODO: Synchronize data after mutations before implementing the recursive tree.
  return (
    <section>
      <h1>Editor</h1>
      <p>Scaffold only. Data loading, editing and authentication are not implemented.</p>
      <NodeTree />
      <NodeDetails />
      <NodeForm />
    </section>
  )
}
