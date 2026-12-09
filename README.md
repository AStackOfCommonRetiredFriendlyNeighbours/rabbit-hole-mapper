# Rabbit Hole Mapper

Follow your curiosity. Map your discoveries.

A visual workspace for mapping research journeys, connecting discoveries and organizing knowledge. Each research topic is represented by a box containing a title, description, personal notes and resource links. Connected boxes form a tree that records how a research topic develops.

The project is being developed for Swiss module M294 (Frontend mit React).

## Current status

The project currently contains a React/Vite scaffold, shared navigation, basic monochrome styling and a separate json-server with three sample nodes. The editor loads nodes from the API and displays connected topic boxes on a subtle grid. Clicking a title expands or collapses its description, notes and source links. Multiple roots and nested children are supported, with loading, error and empty states. Root headers are orange, and the transparent orange plus below each box creates a connected child topic in json-server.

Expanded child boxes have an orange trash button. Deletion opens a dark confirmation dialog with an orange Delete button and blurred backdrop. Cancel or Escape closes it without changing data. Confirming reconnects children to the parent above before removing the topic. Root boxes cannot be deleted individually.

Child topics and their entire branches can be assigned to a new parent using the two-click interaction below. Root topics stay fixed, and choices that would create a loop are rejected.

The landing page at `/` is the Rabbit Holes overview. It lists root topics, creates named research trees and deletes whole trees after confirmation. Each card opens its tree at `/editor/:rootId`. The tree title appears centred in orange in the shared top bar; clicking the Rabbit Hole Mapper wordmark returns to the overview. `/rabbit-holes` redirects to `/` for existing links.

The overview is the intended landing page after login. A separate visitor introduction can be connected when login is implemented; it is not currently used as the home page.

Titles, descriptions and notes are editable inside expanded boxes. Text changes save to json-server when a field loses focus; pressing Enter also saves the title. Sources are managed with an add-URL field and individual remove buttons, and each saved link appears only once. Empty titles and invalid resource URLs are rejected, and a failed save keeps the draft visible for retry. Root renames update the centred top-bar title and the overview after returning to it.

Login and route protection are not implemented yet. Both the overview and editor routes are currently accessible without logging in. The mock API has no authentication.

## Workspace navigation

The editor's top bar stays in place while the canvas scrolls horizontally and vertically. Use a mouse wheel, trackpad, touch scrolling or the canvas scrollbars. Drag empty canvas with the primary mouse button to pan; topic cards and controls keep their usual behaviour. Focus the canvas to scroll with the keyboard.

Diagonal scrolling moves both axes together, including small trackpad movements. Shift + wheel scrolls sideways. Reversing a drag at the canvas edge responds immediately.

Dragging does not cancel a selected connection. A single click on empty canvas still cancels selection.

Ctrl/Cmd + scrolling over the canvas zooms around the pointer from 50% to 200%; ordinary scrolling still pans. The top bar keeps its normal size, and the canvas has no zoom controls.

## Moving connections

1. Click the connection directly above a child box. That connection belongs to the child; it turns orange and the other connections become brighter.
2. Click the title of the topic that should become its new parent. The selected child and all its descendants move together. The new parent's existing children stay where they are.
3. Click empty workspace, press Escape or use Cancel to exit selection without changing anything. Choosing the current parent also cancels without saving.

The new parent can be the root or another topic in the open tree. The existing `/editor` URL still shows all trees together and allows moving branches between them. A topic cannot become its own parent or move underneath one of its descendants. Clicking another connection changes the selected child. Normal expand/collapse behaviour returns after saving or cancelling; creation and deletion are disabled during selection.

Only the selected child's `parentId` is changed, using one PATCH request. Its descendants keep their existing parent references.

## Inline editing

Expand a topic and edit its labelled fields. Titles are required; descriptions and notes can be cleared.

Sources appear once as clickable links. Enter a full HTTP/HTTPS URL and press the orange plus or Enter to add it. Use the pencil beside a source to edit its URL in place, then save with ✓ or Enter. A small hint marks an unsubmitted addition or edit. Clicking away leaves the draft open; a valid save closes the editor, and invalid or failed changes keep the draft available. Cancel with × or Escape. The separate × beside a normal link removes it. Adding and removing save immediately; leaving the URL input does not add anything. Invalid and duplicate URLs are rejected. Failed additions and edits retain the typed URL for retry, and failed removals leave the link visible. Other link changes pause while a source is being edited.

Only the field being saved is temporarily disabled, so another field can still be edited. Concurrent saves merge their own fields without replacing other saved changes. Creation, deletion and connection changes pause during saves; text editing pauses during tree mutations or connection selection. Textareas scroll independently of the canvas.

If saving fails, the typed value stays in the field with an error. Reconnect, focus the field and leave it again to retry. Drafts are held in the component, so save them successfully before navigating away or moving their branch.

## Planned functionality

- Add login/logout and protect the overview and editor; redirect successful logins to `/`.
- Connect the public introduction for visitors who are not logged in.
- Complete the school documentation and final fresh-clone verification.

Login will be a simplified frontend implementation following the course material.

## Technology

- React with JavaScript and JSX
- Vite
- React Router (`react-router`)
- json-server
- Native CSS
- Native Fetch API for server requests
- npm and Oxlint

The design uses black, white and grey with small burnt orange accents for interaction, selection and focus.

## Getting started

Prerequisites: Node.js 22.12 or newer, npm and Git.

```sh
git clone https://github.com/AStackOfCommonRetiredFriendlyNeighbours/rabbit-hole-mapper.git
cd rabbit-hole-mapper
npm install
```

Start json-server in one terminal:

```sh
npm run api
```

Start the frontend in another terminal, from the same project directory:

```sh
npm run dev
```

| Service | Local address |
| --- | --- |
| Frontend | http://localhost:5173 |
| Mock API | http://localhost:3000 |
| Sample nodes | http://localhost:3000/nodes |

The servers run independently. Stop each with Ctrl+C. Vite is configured to use port 5173 and will fail if it is occupied. Make sure port 3000 is available for json-server.

## Development commands

```sh
npm run lint      # Check source code
npm run build     # Create the production build in dist/
npm run preview   # Preview the production build locally
```

The preview command requires a build and does not start json-server. Production hosting needs an SPA fallback to `index.html` for direct route navigation.

## Current routes

| Path | Component | Current behaviour |
| --- | --- | --- |
| `/` | RabbitHolesPage | Landing page with tree creation and deletion; currently public |
| `/login` | LoginPage | Login placeholder |
| `/rabbit-holes` | Redirect | Redirects to `/` |
| `/editor/:rootId` | EditorPage | Opens one root and its descendants; currently public |
| `/editor` | EditorPage | Existing combined view of all trees; currently public |
| `/nodes/:id` | EditNodePage | Edit placeholder; currently public |

`ProtectedRoute` currently passes all visitors through. The separate `/nodes/:id` route remains an unused scaffold placeholder; node editing takes place inline in the editor.

## Mock API and data model

`db.json` contains a flat `nodes` collection. Each node has `id`, `parentId`, `title`, `description`, `notes`, `links` and `createdAt`. IDs are strings. A node with `parentId: null` is a root; other nodes reference their parent's ID. This allows multiple research trees without a separate collection.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/nodes` | Read all nodes |
| GET | `/nodes/:id` | Read one node |
| POST | `/nodes` | Create a node |
| PATCH | `/nodes/:id` | Update a node |
| DELETE | `/nodes/:id` | Delete a node |

json-server provides these endpoints. The frontend uses GET `/nodes` to load topics, POST `/nodes` to create children, PATCH `/nodes/:id` to save inline fields, reconnect children before deletion or assign a new parent to a topic, and DELETE `/nodes/:id` to remove a topic. Saved responses update the displayed tree; failures during deletion trigger a reload of the server data when possible. Mutations persist in `db.json`. Reparenting prevents self-references and cycles. Root creation also uses POST with `parentId: null`. Whole-tree deletion removes descendants before their ancestors, leaving other research trees untouched. Title and source URL validation are implemented for inline editing. Broader validation of externally modified database contents remains future work.

Deletion moves each direct child before deleting its parent. These requests are sequential because json-server does not provide transactions. If a request fails, the parent is retained and children already moved remain with their saved parent; the editor reports the failure.

Wikipedia's MediaWiki REST API is a proposed inspiration for the data model, pending teacher approval. The example data is locally authored; no Wikipedia article content is included. Parent relationships, personal notes and the node creation date are custom application fields.

If a move request fails, the editor reloads the server data when possible. This also handles a successful save whose response was lost, without sending extra parent changes.

Whole-tree deletion also uses sequential requests, starting at the deepest topics and deleting the root last. If a request fails, deletion stops and the overview reloads the saved data when possible. Completed deletions are not rolled back; deleting descendants first avoids leaving orphaned children.

## Project structure

```text
rabbit-hole-mapper/
├── docs/
│   ├── assets/
│   └── Rabbit_Hole_Mapper_Dokumentation.pdf
├── public/
├── src/
│   ├── assets/
│   ├── components/       # Layout, navigation, route and node placeholders
│   ├── pages/            # Home, login, editor and edit-node pages
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .gitignore
├── .oxlintrc.json
├── db.json
├── index.html
├── LICENSE
├── package.json
├── package-lock.json
└── vite.config.js
```

## Documentation

The school documentation is written in Swiss Standard German and available as [Rabbit_Hole_Mapper_Dokumentation.pdf](docs/Rabbit_Hole_Mapper_Dokumentation.pdf). It contains the project idea, user stories, storyboard, component plan and test plan. It is a work in progress; the test plan does not represent completed tests, and some chapters still need to be aligned with the revised user stories.

The editable source is maintained in Word or LibreOffice Writer. Local working documents in `docs/private/` are ignored by Git. The required final submission filename is `docs/documentation.pdf`; the current PDF still uses the filename linked above.

## Next implementation step

Implement login/logout and protect the overview and editor, using `/` as the destination after login. Then update the school documentation and verify the complete application from a fresh clone.

## License

Project code is licensed under the [MIT License](LICENSE), copyright 2026 Elias Brecheis. Third-party dependencies retain their own licenses. The existing school document and original storyboard are not relicensed by this README.
