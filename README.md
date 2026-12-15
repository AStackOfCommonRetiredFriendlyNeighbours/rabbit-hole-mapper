# Rabbit Hole Mapper

Follow your curiosity. Map your discoveries.

Map research topics as connected trees, with notes and sources attached to each topic. Built with React, Vite, React Router, native CSS and json-server for module M294.

## Run locally

Requires Node.js 22.12 or newer, npm and Git.

```sh
git clone https://github.com/AStackOfCommonRetiredFriendlyNeighbours/rabbit-hole-mapper.git
cd rabbit-hole-mapper
npm install
```

Start the API:

```sh
npm run api
```

In a second terminal, start the frontend:

```sh
npm run dev
```

Open **http://localhost:5173** and sign in with:

- Username: `demo`
- Password: `rabbit-hole`

The API runs at **http://localhost:3000/nodes**. Keep both terminals running; stop them with Ctrl+C. Ports 5173 and 3000 must be available.

The demo login protects frontend routes. json-server itself has no authentication, and all demo users share the same data.

## Using the app

- Create a Rabbit Hole from the overview, then open its map.
- Click a topic title to expand its details. Text changes save when you leave a field.
- Use **+** below a topic to add a child.
- Add sources with **+** or Enter. Use the pencil to edit, **✓** or Enter to save, and **×** to remove. Escape cancels a source edit.
- To move a branch, select its connection and click its new parent. Click empty canvas or press Escape to cancel.
- Delete a topic after confirmation; its children reconnect to its parent. Delete a whole Rabbit Hole from the overview.
- Drag empty canvas to pan. **Ctrl/Cmd + scroll** zooms; **Shift + wheel** scrolls sideways.

Click the wordmark to return to the overview. The session survives a refresh in the same tab; the exit icon signs out.

## Development

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite |
| `npm run api` | Start json-server |
| `npm run lint` | Run Oxlint |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the production build locally |

Run `npm run build` before `npm run preview`. The API must still run separately.

## Data and files

Changes are saved in `db.json`. Nodes use a flat `nodes` collection with string IDs; `parentId: null` marks a root and other values identify the parent topic.

API endpoints: `GET /nodes`, `GET /nodes/:id`, `POST /nodes`, `PATCH /nodes/:id` and `DELETE /nodes/:id`.

```text
src/components/   Shared layout and topic controls
src/pages/        Login, overview and editor
src/assets/       Logo and application assets
public/           Favicon and static files
docs/             School documentation
db.json           Local research data
```

The school documentation is in [docs/](docs/).

## License

Project code is licensed under the [MIT License](LICENSE).
