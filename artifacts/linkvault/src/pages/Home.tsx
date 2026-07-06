import { useState, useEffect, useMemo } from "react";
import { LinkItem, Folder, getLinks, addLink, updateLink, deleteLink, getFolders, getDescendantFolderIds } from "@/lib/storage";
import AddEditModal from "@/components/AddEditModal";
import LinkCard from "@/components/LinkCard";
import LinkTable from "@/components/LinkTable";
import LinkDetail from "@/components/LinkDetail";
import SearchBar from "@/components/SearchBar";
import FolderTree from "@/components/FolderTree";
import ExportImport from "@/components/ExportImport";
import EmptyState from "@/components/EmptyState";
import WelcomeTour from "@/components/WelcomeTour";
import AppHeader from "@/components/AppHeader";
import AppFooter from "@/components/AppFooter";
import Fuse from "fuse.js";
import { Plus, HelpCircle, LayoutGrid, List, PanelLeftClose, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

type ViewMode = "card" | "table";

// Header = h-14 (3.5rem = 56px), toolbar ~3.75rem (60px) → sidebar sticky offset
const TOOLBAR_OFFSET = "7.375rem"; // header + toolbar combined

export default function Home() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState<string | "all" | "uncategorized">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [detailLink, setDetailLink] = useState<LinkItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [tourKey, setTourKey] = useState(0);

  const refresh = () => {
    setLinks(getLinks());
    setFolders(getFolders());
  };

  useEffect(() => { refresh(); }, []);

  const handleSave = (link: Omit<LinkItem, "id" | "createdAt" | "updatedAt">) => {
    if (editingLink) updateLink(editingLink.id, link);
    else addLink(link);
    refresh();
    setIsModalOpen(false);
    setEditingLink(null);
  };

  const handleDelete = (id: string) => {
    deleteLink(id);
    refresh();
    if (detailLink?.id === id) setDetailOpen(false);
  };

  const openEdit = (link: LinkItem) => { setEditingLink(link); setIsModalOpen(true); };
  const openDetail = (link: LinkItem) => { setDetailLink(link); setDetailOpen(true); };
  const openAdd = () => { setEditingLink(null); setIsModalOpen(true); };

  const linkCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    links.forEach(l => {
      if (l.folderId) counts[l.folderId] = (counts[l.folderId] ?? 0) + 1;
    });
    return counts;
  }, [links]);

  const filteredLinks = useMemo(() => {
    let result = links;
    if (selectedFolderId === "uncategorized") {
      result = result.filter(l => !l.folderId);
    } else if (selectedFolderId !== "all") {
      const descendantIds = new Set([selectedFolderId, ...getDescendantFolderIds(selectedFolderId, folders)]);
      result = result.filter(l => l.folderId && descendantIds.has(l.folderId));
    }
    if (searchQuery.trim()) {
      const fuse = new Fuse(result, { keys: ["title"], threshold: 0.3 });
      result = fuse.search(searchQuery).map(r => r.item);
    }
    return result;
  }, [links, folders, selectedFolderId, searchQuery]);

  const uncategorizedCount = useMemo(() => links.filter(l => !l.folderId).length, [links]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <WelcomeTour key={tourKey} />

      {/* Global header — sticky at top */}
      <AppHeader />

      {/* Toolbar — sticky just below the header */}
      <div
        className="sticky top-14 z-30 bg-background/95 backdrop-blur-sm border-b border-border"
        data-tour="search-bar"
      >
        <div className="flex items-center gap-2 px-4 py-3 max-w-none">
          {/* Sidebar toggle — desktop */}
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:flex shrink-0 text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(o => !o)}
            title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            data-testid="button-toggle-sidebar"
          >
            {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
          </Button>

          {/* Mobile folder drawer trigger */}
          <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden shrink-0 text-muted-foreground"
                data-testid="button-mobile-folders"
              >
                <PanelLeft className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 pt-4">
              <FolderTree
                folders={folders}
                selectedFolderId={selectedFolderId}
                onSelect={id => { setSelectedFolderId(id); setMobileSidebarOpen(false); }}
                onFoldersChange={refresh}
                linkCounts={linkCounts}
                totalCount={links.length}
                uncategorizedCount={uncategorizedCount}
              />
            </SheetContent>
          </Sheet>

          {/* Search */}
          <div className="flex-1 min-w-0">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1 shrink-0" data-tour="export-import">
            <ExportImport links={links} folders={folders} onImport={refresh} />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { localStorage.removeItem("mylinks_tour_done"); setTourKey(k => k + 1); }}
              className="text-muted-foreground"
              title="Replay tour"
              data-testid="button-replay-tour"
            >
              <HelpCircle className="w-4 h-4" />
            </Button>
            {/* Card / Table toggle */}
            <div className="flex rounded-lg border border-border overflow-hidden" data-testid="view-toggle">
              <button
                onClick={() => setViewMode("card")}
                className={`px-2.5 py-1.5 transition-colors ${viewMode === "card" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                title="Card view"
                data-testid="button-card-view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`px-2.5 py-1.5 transition-colors ${viewMode === "table" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                title="Table view"
                data-testid="button-table-view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <Button
              data-tour="add-link-btn"
              onClick={openAdd}
              className="hidden md:flex gap-2 shadow-sm"
              data-testid="button-add-link"
            >
              <Plus className="w-4 h-4" /> Add Link
            </Button>
          </div>
        </div>
      </div>

      {/* Body: sidebar + main — both scroll with the page */}
      <div className="flex flex-1 min-h-0">
        {/* Desktop sidebar — sticky, scrolls independently */}
        {sidebarOpen && (
          <aside
            className="hidden lg:block w-56 shrink-0 border-r border-border bg-card/40"
            data-tour="category-filter"
          >
            <div
              className="sticky overflow-y-auto pt-4"
              style={{ top: TOOLBAR_OFFSET, height: `calc(100vh - ${TOOLBAR_OFFSET})` }}
            >
              <FolderTree
                folders={folders}
                selectedFolderId={selectedFolderId}
                onSelect={setSelectedFolderId}
                onFoldersChange={refresh}
                linkCounts={linkCounts}
                totalCount={links.length}
                uncategorizedCount={uncategorizedCount}
              />
            </div>
          </aside>
        )}

        {/* Main content — scrolls with the page */}
        <main className="flex-1 min-w-0 pb-24 md:pb-8">
          {/* Horizontal folder chips bar — shown when folders exist */}
          {(folders.length > 0 || uncategorizedCount > 0) && (
            <div
              className="border-b border-border bg-card/30 px-4 py-2.5"
              data-testid="folder-chips-bar"
            >
              <div
                className="flex items-center gap-2 overflow-x-auto no-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {/* All chip */}
                <button
                  onClick={() => setSelectedFolderId("all")}
                  className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-all whitespace-nowrap ${
                    selectedFolderId === "all"
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                  }`}
                  data-testid="chip-all"
                >
                  All · {links.length}
                </button>

                {/* All folders flat — ordered by name */}
                {[...folders]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map(folder => {
                    const count = linkCounts[folder.id] ?? 0;
                    const isSelected = selectedFolderId === folder.id;
                    return (
                      <button
                        key={folder.id}
                        onClick={() => setSelectedFolderId(folder.id)}
                        className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                        }`}
                        data-testid={`chip-folder-${folder.id}`}
                      >
                        <span>{folder.name}</span>
                        {count > 0 && (
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                            isSelected ? "bg-primary-foreground/20" : "bg-muted"
                          }`}>
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}

                {/* Uncategorized chip */}
                {uncategorizedCount > 0 && (
                  <button
                    onClick={() => setSelectedFolderId("uncategorized")}
                    className={`flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      selectedFolderId === "uncategorized"
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                    }`}
                    data-testid="chip-uncategorized"
                  >
                    <span>Uncategorized</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      selectedFolderId === "uncategorized" ? "bg-primary-foreground/20" : "bg-muted"
                    }`}>
                      {uncategorizedCount}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="px-4 py-6">
            <div className="max-w-5xl mx-auto">
              {links.length === 0 ? (
                <EmptyState onAdd={openAdd} isSearch={false} />
              ) : filteredLinks.length === 0 ? (
                <EmptyState onAdd={() => {}} isSearch={true} query={searchQuery} />
              ) : viewMode === "table" ? (
                <LinkTable
                  links={filteredLinks}
                  folders={folders}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onRowClick={openDetail}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredLinks.map((link, i) => (
                    <LinkCard
                      key={link.id}
                      link={link}
                      folders={folders}
                      onEdit={() => openEdit(link)}
                      onDelete={() => handleDelete(link.id)}
                      onDetails={() => openDetail(link)}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Footer — always visible */}
      <AppFooter />

      {/* Mobile FAB */}
      <Button
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-20"
        onClick={openAdd}
        data-testid="button-add-link-fab"
      >
        <Plus className="w-6 h-6" />
      </Button>

      <AddEditModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingLink(null); }}
        onSave={handleSave}
        initialData={editingLink}
        folders={folders}
        allLinks={links}
      />

      <LinkDetail
        link={detailLink}
        folders={folders}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onEdit={openEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
