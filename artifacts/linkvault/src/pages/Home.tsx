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
import { toast } from "sonner";

type ViewMode = "card" | "table";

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
  const totalCount = links.length;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <WelcomeTour key={tourKey} />
      <AppHeader />

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        {sidebarOpen && (
          <aside className="hidden lg:flex flex-col w-56 shrink-0 border-r bg-card/50 pt-4 overflow-hidden">
            <FolderTree
              folders={folders}
              selectedFolderId={selectedFolderId}
              onSelect={setSelectedFolderId}
              onFoldersChange={refresh}
              linkCounts={linkCounts}
              totalCount={totalCount}
              uncategorizedCount={uncategorizedCount}
            />
          </aside>
        )}

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top bar */}
          <div className="sticky top-14 z-30 bg-background/90 backdrop-blur border-b px-4 py-3">
            <div className="flex items-center gap-2 max-w-5xl mx-auto">
              <Button
                variant="ghost"
                size="icon"
                className="hidden lg:flex text-muted-foreground hover:text-foreground flex-shrink-0"
                onClick={() => setSidebarOpen(o => !o)}
                title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
                data-testid="button-toggle-sidebar"
              >
                {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
              </Button>

              {/* Mobile folder button */}
              <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden text-muted-foreground flex-shrink-0" data-testid="button-mobile-folders">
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
                    totalCount={totalCount}
                    uncategorizedCount={uncategorizedCount}
                  />
                </SheetContent>
              </Sheet>

              <div className="flex-1 min-w-0" data-tour="search-bar">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <ExportImport links={links} folders={folders} onImport={refresh} />
                <Button variant="ghost" size="icon" onClick={() => { localStorage.removeItem("mylinks_tour_done"); setTourKey(k => k + 1); }} className="text-muted-foreground" title="Replay Tour" data-testid="button-replay-tour">
                  <HelpCircle className="w-4 h-4" />
                </Button>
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
                  className="hidden md:flex gap-2 shadow-sm hover:shadow-md transition-all"
                  data-testid="button-add-link"
                >
                  <Plus className="w-4 h-4" /> Add Link
                </Button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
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

      {/* Mobile FAB */}
      <Button
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-20"
        onClick={openAdd}
        data-testid="button-add-link-fab"
      >
        <Plus className="w-6 h-6" />
      </Button>

      <div className="hidden lg:block">
        <AppFooter />
      </div>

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
