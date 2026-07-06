import { useState, useRef } from "react";
import { Folder, getFolders, addFolder, renameFolder, deleteFolder, getLinks } from "@/lib/storage";
import { ChevronRight, Folder as FolderIcon, FolderOpen, Plus, MoreVertical, Pencil, Trash2, FolderPlus, Link2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  folders: Folder[];
  selectedFolderId: string | "all" | "uncategorized";
  onSelect: (id: string | "all" | "uncategorized") => void;
  onFoldersChange: () => void;
  linkCounts: Record<string, number>;
  totalCount: number;
  uncategorizedCount: number;
}

interface NodeProps {
  folder: Folder;
  allFolders: Folder[];
  selectedFolderId: string | "all" | "uncategorized";
  onSelect: (id: string | "all" | "uncategorized") => void;
  onFoldersChange: () => void;
  linkCounts: Record<string, number>;
  depth: number;
}

function FolderNode({ folder, allFolders, selectedFolderId, onSelect, onFoldersChange, linkCounts, depth }: NodeProps) {
  const children = allFolders.filter(f => f.parentId === folder.id);
  const [open, setOpen] = useState(true);
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState(folder.name);
  const [addingChild, setAddingChild] = useState(false);
  const [newChildName, setNewChildName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const childInputRef = useRef<HTMLInputElement>(null);

  const isSelected = selectedFolderId === folder.id;
  const count = linkCounts[folder.id] ?? 0;

  const handleRename = () => {
    if (renameVal.trim()) {
      renameFolder(folder.id, renameVal.trim());
      onFoldersChange();
    }
    setRenaming(false);
  };

  const handleAddChild = () => {
    if (newChildName.trim()) {
      addFolder(newChildName.trim(), folder.id);
      onFoldersChange();
      setOpen(true);
    }
    setAddingChild(false);
    setNewChildName("");
  };

  const handleDelete = () => {
    deleteFolder(folder.id);
    if (isSelected) onSelect("all");
    onFoldersChange();
  };

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-1 rounded-lg px-2 py-1.5 cursor-pointer transition-colors text-sm",
          isSelected ? "bg-primary text-primary-foreground" : "hover:bg-muted text-foreground"
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => !renaming && onSelect(folder.id)}
        data-testid={`folder-${folder.id}`}
      >
        <button
          className={cn("flex-shrink-0 p-0.5 rounded transition-transform", children.length > 0 ? "visible" : "invisible")}
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        >
          <ChevronRight className={cn("w-3 h-3 transition-transform", open && children.length > 0 ? "rotate-90" : "")} />
        </button>

        {open && children.length > 0
          ? <FolderOpen className="w-4 h-4 flex-shrink-0 opacity-70" />
          : <FolderIcon className="w-4 h-4 flex-shrink-0 opacity-70" />}

        {renaming ? (
          <Input
            ref={inputRef}
            value={renameVal}
            onChange={e => setRenameVal(e.target.value)}
            onBlur={handleRename}
            onKeyDown={e => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setRenaming(false); }}
            autoFocus
            className="h-5 text-xs py-0 px-1 flex-1 min-w-0"
            onClick={e => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 truncate font-medium text-xs">{folder.name}</span>
        )}

        {count > 0 && !renaming && (
          <span className={cn("text-xs px-1.5 py-0.5 rounded-full flex-shrink-0",
            isSelected ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
          )}>{count}</span>
        )}

        {!renaming && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded hover:bg-black/10 transition-all"
                onClick={e => e.stopPropagation()}
                data-testid={`folder-menu-${folder.id}`}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44">
              <DropdownMenuItem onClick={e => { e.stopPropagation(); setAddingChild(true); setOpen(true); }}>
                <FolderPlus className="w-3.5 h-3.5 mr-2" /> Add Subfolder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={e => { e.stopPropagation(); setRenaming(true); setRenameVal(folder.name); }}>
                <Pencil className="w-3.5 h-3.5 mr-2" /> Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={e => { e.stopPropagation(); handleDelete(); }}>
                <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {addingChild && (
        <div className="flex items-center gap-1 mt-0.5" style={{ paddingLeft: `${(depth + 1) * 12 + 8}px` }}>
          <FolderIcon className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
          <Input
            ref={childInputRef}
            value={newChildName}
            onChange={e => setNewChildName(e.target.value)}
            onBlur={handleAddChild}
            onKeyDown={e => { if (e.key === "Enter") handleAddChild(); if (e.key === "Escape") { setAddingChild(false); setNewChildName(""); } }}
            placeholder="Folder name..."
            autoFocus
            className="h-6 text-xs py-0 px-2"
          />
        </div>
      )}

      {open && children.map(child => (
        <FolderNode
          key={child.id}
          folder={child}
          allFolders={allFolders}
          selectedFolderId={selectedFolderId}
          onSelect={onSelect}
          onFoldersChange={onFoldersChange}
          linkCounts={linkCounts}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export default function FolderTree({ folders, selectedFolderId, onSelect, onFoldersChange, linkCounts, totalCount, uncategorizedCount }: Props) {
  const [addingRoot, setAddingRoot] = useState(false);
  const [newRootName, setNewRootName] = useState("");

  const rootFolders = folders.filter(f => f.parentId === null);

  const handleAddRoot = () => {
    if (newRootName.trim()) {
      addFolder(newRootName.trim(), null);
      onFoldersChange();
    }
    setAddingRoot(false);
    setNewRootName("");
  };

  return (
    <div className="flex flex-col h-full" data-testid="folder-tree">
      <div className="flex items-center justify-between px-3 py-2 mb-1">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Folders</span>
        <Button
          variant="ghost"
          size="icon"
          className="w-6 h-6 text-muted-foreground hover:text-foreground"
          onClick={() => setAddingRoot(true)}
          data-testid="button-new-folder"
          title="New Folder"
        >
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="space-y-0.5 flex-1 overflow-y-auto px-1">
        <button
          className={cn(
            "w-full flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
            selectedFolderId === "all" ? "bg-primary text-primary-foreground" : "hover:bg-muted text-foreground"
          )}
          onClick={() => onSelect("all")}
          data-testid="folder-all"
        >
          <Link2 className="w-4 h-4 flex-shrink-0 opacity-70" />
          <span className="flex-1 text-left text-xs font-medium">All Links</span>
          {totalCount > 0 && (
            <span className={cn("text-xs px-1.5 py-0.5 rounded-full",
              selectedFolderId === "all" ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
            )}>{totalCount}</span>
          )}
        </button>

        {rootFolders.map(folder => (
          <FolderNode
            key={folder.id}
            folder={folder}
            allFolders={folders}
            selectedFolderId={selectedFolderId}
            onSelect={onSelect}
            onFoldersChange={onFoldersChange}
            linkCounts={linkCounts}
            depth={0}
          />
        ))}

        {uncategorizedCount > 0 && (
          <button
            className={cn(
              "w-full flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              selectedFolderId === "uncategorized" ? "bg-primary text-primary-foreground" : "hover:bg-muted text-foreground"
            )}
            onClick={() => onSelect("uncategorized")}
            data-testid="folder-uncategorized"
          >
            <FolderIcon className="w-4 h-4 flex-shrink-0 opacity-70" />
            <span className="flex-1 text-left text-xs font-medium">Uncategorized</span>
            <span className={cn("text-xs px-1.5 py-0.5 rounded-full",
              selectedFolderId === "uncategorized" ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
            )}>{uncategorizedCount}</span>
          </button>
        )}

        {addingRoot && (
          <div className="flex items-center gap-1.5 px-2 py-1">
            <FolderIcon className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
            <Input
              value={newRootName}
              onChange={e => setNewRootName(e.target.value)}
              onBlur={handleAddRoot}
              onKeyDown={e => { if (e.key === "Enter") handleAddRoot(); if (e.key === "Escape") { setAddingRoot(false); setNewRootName(""); } }}
              placeholder="Folder name..."
              autoFocus
              className="h-6 text-xs py-0 px-2"
            />
          </div>
        )}
      </div>
    </div>
  );
}
