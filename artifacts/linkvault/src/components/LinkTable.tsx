import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LinkItem, Folder, getFolderPath } from "@/lib/storage";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink, ArrowUpDown, ArrowUp, ArrowDown, Pencil, Trash2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type SortKey = "title" | "domain" | "folder" | "createdAt";
type SortDir = "asc" | "desc";

interface Props {
  links: LinkItem[];
  folders: Folder[];
  onEdit: (link: LinkItem) => void;
  onDelete: (id: string) => void;
  onRowClick: (link: LinkItem) => void;
}

const PASTEL_COLORS: Record<string, string> = {};
const palette = ["rose","amber","lime","teal","sky","violet","pink","orange","emerald","indigo"];
function getColor(str: string): string {
  if (!str) return "bg-muted text-muted-foreground border-border";
  if (PASTEL_COLORS[str]) return PASTEL_COLORS[str];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) & 0xffffffff;
  const col = palette[Math.abs(hash) % palette.length];
  PASTEL_COLORS[str] = `bg-${col}-100 text-${col}-700 border-${col}-200`;
  return PASTEL_COLORS[str];
}

function SortIcon({ col, active, dir }: { col: string; active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" />;
  return dir === "asc" ? <ArrowUp className="w-3 h-3 ml-1" /> : <ArrowDown className="w-3 h-3 ml-1" />;
}

export default function LinkTable({ links, folders, onEdit, onDelete, onRowClick }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  function getDomain(url: string) {
    try { return new URL(url).hostname.replace("www.", ""); } catch { return url; }
  }

  function getFolderName(folderId: string | null): string {
    if (!folderId) return "";
    const path = getFolderPath(folderId, folders);
    return path.map(f => f.name).join(" / ");
  }

  const sorted = [...links].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "title") cmp = a.title.localeCompare(b.title);
    else if (sortKey === "domain") cmp = getDomain(a.url).localeCompare(getDomain(b.url));
    else if (sortKey === "folder") cmp = getFolderName(a.folderId).localeCompare(getFolderName(b.folderId));
    else if (sortKey === "createdAt") cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return sortDir === "asc" ? cmp : -cmp;
  });

  const Th = ({ col, label }: { col: SortKey; label: string }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors select-none"
      onClick={() => toggleSort(col)}
    >
      <span className="flex items-center">
        {label}
        <SortIcon col={col} active={sortKey === col} dir={sortDir} />
      </span>
    </th>
  );

  return (
    <div className="rounded-xl border border-border overflow-hidden shadow-sm" data-testid="link-table">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 border-b border-border">
          <tr>
            <Th col="title" label="Title" />
            <Th col="domain" label="Domain" />
            <Th col="folder" label="Folder" />
            <Th col="createdAt" label="Added" />
            <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card">
          <AnimatePresence>
            {sorted.map((link, i) => {
              const folderPath = getFolderName(link.folderId);
              const domain = getDomain(link.url);
              return (
                <motion.tr
                  key={link.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15, delay: i * 0.02 }}
                  className="group hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => onRowClick(link)}
                  data-testid={`table-row-${link.id}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground truncate max-w-[200px]" title={link.title}>{link.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 flex-shrink-0 transition-opacity" />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                      className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors max-w-[180px] truncate"
                    >
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{domain}</span>
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    {folderPath ? (
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${getColor(link.folderId ?? "")}`}>
                        {folderPath.split(" / ").slice(-1)[0]}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground/50">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {formatDistanceToNow(new Date(link.createdAt), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-foreground"
                        onClick={e => { e.stopPropagation(); onEdit(link); }}
                        data-testid={`table-edit-${link.id}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-destructive"
                        onClick={e => { e.stopPropagation(); onDelete(link.id); }}
                        data-testid={`table-delete-${link.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
      {sorted.length === 0 && (
        <div className="py-12 text-center text-muted-foreground text-sm">No links to display</div>
      )}
    </div>
  );
}
