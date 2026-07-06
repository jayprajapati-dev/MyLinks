# MyLinks

A privacy-first personal link manager that lives entirely in your browser. No accounts, no servers, no tracking — just your links, organized the way you want them.

---

## Features

- **Unlimited nested folders** — organize links into folders and subfolders with no depth limit
- **Card & Table views** — switch between a visual card grid and a compact sortable table
- **Fuzzy search** — instantly find any link by title or URL using Fuse.js
- **Folder chips bar** — one-tap horizontal filter bar showing all your folders at a glance
- **Link detail panel** — side slide-over with full link metadata and a direct open button
- **Export / Import** — back up everything as JSON; restore with merge or replace options
- **Welcome tour** — interactive 5-step spotlight tour for new users
- **Mobile friendly** — responsive layout with floating action button on small screens
- **Privacy first** — all data stored in `localStorage`; nothing ever leaves your device

---

## Pages

| Path | Description |
|---|---|
| `/` | Main dashboard — link library, search, folders, card/table view |
| `/about` | About MyLinks |
| `/how-to-use` | Step-by-step usage guide |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS v4 |
| UI components | shadcn/ui (Radix UI primitives) |
| Icons | Lucide React |
| Routing | Wouter |
| Search | Fuse.js |
| Animations | Framer Motion |
| Toasts | Sonner |
| Slide-over panel | Vaul |
| Persistence | `localStorage` |

---

## Project Structure

```
artifacts/linkvault/
├── src/
│   ├── components/
│   │   ├── AddEditModal.tsx      # Add / edit link form with folder picker
│   │   ├── AppFooter.tsx         # Site-wide footer with page links
│   │   ├── AppHeader.tsx         # Sticky dark nav with mobile hamburger
│   │   ├── EmptyState.tsx        # Empty vault + no-results illustrations
│   │   ├── ExportImport.tsx      # JSON export and import with merge/replace
│   │   ├── FolderTree.tsx        # Recursive folder tree with drag-rename-delete
│   │   ├── LinkCard.tsx          # Card view tile with favicon, tags, actions
│   │   ├── LinkDetail.tsx        # Slide-over detail panel (Vaul Sheet)
│   │   ├── LinkTable.tsx         # Table view with sortable columns
│   │   ├── SearchBar.tsx         # Fuzzy search input (Fuse.js)
│   │   └── WelcomeTour.tsx       # 5-step spotlight onboarding tour
│   ├── lib/
│   │   └── storage.ts            # localStorage read/write helpers + migration
│   ├── pages/
│   │   ├── Home.tsx              # Main dashboard layout
│   │   ├── About.tsx
│   │   ├── HowToUse.tsx
│   │   ├── Privacy.tsx
│   │   ├── Terms.tsx
│   │   └── not-found.tsx
│   └── App.tsx                   # Wouter router + global providers
```

---

## Local Storage Keys

| Key | Contents |
|---|---|
| `mylinks_data` | Array of saved link objects |
| `mylinks_folders` | Array of folder objects (tree structure) |
| `mylinks_tour_done` | `"1"` after the welcome tour is dismissed |

On first load the app migrates any existing data from the old `linkvault_data` key automatically.

---

## Getting Started (development)

> Requires [Node.js 20+](https://nodejs.org) and [pnpm](https://pnpm.io).

```bash
# Install dependencies
pnpm install

# Start the frontend dev server
pnpm --filter @workspace/linkvault run dev
```

The app will be available at `http://localhost:23588` (or through the Replit preview pane at `/`).

### Other useful commands

```bash
# Type-check the whole workspace
pnpm run typecheck

# Build for production
pnpm --filter @workspace/linkvault run build

# Start the (optional) API server
pnpm --filter @workspace/api-server run dev
```

---

## Data Format

### Link object

```json
{
  "id": "abc123",
  "title": "My Favorite Article",
  "url": "https://example.com/article",
  "description": "Optional note about this link",
  "folderId": "folder-id-or-null",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### Folder object

```json
{
  "id": "folder-abc",
  "name": "Design Resources",
  "parentId": null,
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

`parentId: null` means the folder lives at the root level. Nested folders point to their parent's `id`.

---

## License

MIT
