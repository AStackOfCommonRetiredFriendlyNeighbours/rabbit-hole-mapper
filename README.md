# Rabbit Hole Mapper

Follow your curiosity. Map your discoveries.

A visual workspace for mapping research journeys, connecting discoveries and organizing knowledge.
Research often branches into related questions. This project aims to keep those paths, personal notes and sources together.

## Status

Initial scaffold for Swiss module M294 (Frontend mit React). The app currently renders four placeholder routes with shared navigation and base styles. A separate json-server serves three sample nodes.

**Fetching, CRUD, login, route protection and tree visualization are not implemented.** Editor routes are currently public; `ProtectedRoute` is only a pass-through placeholder. The mock API has no authentication. Use example data only.

Planned features: load nodes with loading/error states, create and edit notes and URLs, confirm deletion, prevent orphaned children and cycles, add course-style frontend login, and display selectable recursive research trees. Build working CRUD before advanced visualization.

## Technology

React, Vite, JavaScript/JSX, `react-router`, json-server, native CSS and the native Fetch API (planned). npm manages dependencies. The generated Vite template uses Oxlint for linting. No graph, UI or state-management libraries are included.

## Start locally

Prerequisites: Node.js 22.12 or newer (a supported LTS release recommended), npm and Git. These instructions assume a local clone of this repository.

```bash
cd rabbit-hole-mapper
npm install
```

Terminal 1, in the project directory:

```bash
npm run api
```

Terminal 2, in the same directory:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3000
- Sample nodes: http://localhost:3000/nodes

Both processes run independently. Stop each with Ctrl+C. Vite uses a strict port so it fails clearly if 5173 is occupied. If the API port is occupied, stop the conflicting process before restarting.

```bash
npm run lint
npm run build
npm run preview
```

The last command serves the production build locally; it does not start the API. Production hosting will need an SPA fallback to `index.html` for direct route navigation.

## Routes

| Path | Page | Current access |
| --- | --- | --- |
| `/` | HomePage | Public |
| `/login` | LoginPage | Public placeholder |
| `/editor` | EditorPage | Public placeholder; protection planned |
| `/nodes/:id` | EditNodePage | Public placeholder; protection planned |

## Mock API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/nodes` | Read all nodes |
| GET | `/nodes/:id` | Read one node |
| POST | `/nodes` | Create a node |
| PATCH | `/nodes/:id` | Edit a node |
| DELETE | `/nodes/:id` | Delete a node |

json-server provides these endpoints; the UI does not call them yet. Mutations change `db.json`. The mock API does not enforce parent references, prevent cycles, or protect child nodes from deletion. Those checks remain application TODOs.

Nodes use string IDs and a flat `parentId` reference; `null` denotes a root. Multiple roots and arbitrary nesting are supported by the proposed model. `createdAt` is the application's creation date, not a Wikipedia revision timestamp.

Wikipedia's MediaWiki REST API is a **proposed** model inspiration, pending teacher approval. API field availability and custom fields are documented in [the project plan](docs/my-project.md). Sample text is locally authored; no Wikipedia article content is bundled.

## Project structure

```text
rabbit-hole-mapper/
├── docs/
│   ├── assets/
│   ├── private/                    # Local only, ignored by Git
│   ├── my-project.md
│   └── verification.md
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── NodeTree.jsx
│   │   ├── NodeCard.jsx
│   │   ├── NodeDetails.jsx
│   │   └── NodeForm.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── EditorPage.jsx
│   │   └── EditNodePage.jsx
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
├── README.md
└── vite.config.js
```

## Documentation and next steps

School planning is in Swiss Standard German in [docs/my-project.md](docs/my-project.md). See [verification notes](docs/verification.md) for checks actually performed and their limits.

An unchanged copy of the existing editable Word document and its original sketch is kept in Git-ignored `docs/private/`. The originals remain untouched. Review personal information, embedded metadata and redistribution rights before sharing these files. Supporting public diagrams can go in `docs/assets/` after review. The final school document is maintained in Writer/Word and must eventually be exported to `docs/documentation.pdf`; the current planning draft is exported as [docs/documentation.pdf](docs/documentation.pdf). It still needs to be completed after implementation.

Next: fetch `/nodes` inside `useEffect` in `EditorPage`, handle loading/errors, and first display a simple list. Continue with create, edit, confirmed delete, login/protection, then recursive trees. The full roadmap and planned tests are in the project plan.

Repository publication is pending explicit owner approval and teacher clarification: the school originally requires a private repository. Intended GitHub settings: `rabbit-hole-mapper`, public visibility, default branch `main`. Suggested topics: `react`, `vite`, `knowledge-graph`, `research-tool`, `node-editor`, `json-server`, `open-source`. No remote or public repository is configured by this scaffold.

## License

Project code and newly authored documentation are licensed under the [MIT License](LICENSE), copyright 2026 Elias Brecheis. Third-party dependencies retain their own licenses. Existing private school documents and the original storyboard are excluded from this licensing statement; redistribution rights must be reviewed separately. Imported Wikipedia content would also require its own applicable attribution and licensing.
