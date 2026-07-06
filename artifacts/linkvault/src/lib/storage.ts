export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

const LINKS_KEY = "mylinks_data";
const FOLDERS_KEY = "mylinks_folders";
const OLD_KEY = "linkvault_data";

function genId(): string {
  return (crypto as any).randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function migrateFromOld() {
  const oldRaw = localStorage.getItem(OLD_KEY);
  if (!oldRaw) return;
  try {
    const oldLinks = JSON.parse(oldRaw) as Array<{
      id: string; title: string; url: string;
      category?: string | null; createdAt: string; updatedAt: string;
    }>;
    const categories = [...new Set(oldLinks.map(l => l.category).filter(Boolean))] as string[];
    const catToId: Record<string, string> = {};
    const folders: Folder[] = categories.map(cat => {
      const f: Folder = { id: genId(), name: cat, parentId: null, createdAt: new Date().toISOString() };
      catToId[cat] = f.id;
      return f;
    });
    const newLinks: LinkItem[] = oldLinks.map(l => ({
      id: l.id, title: l.title, url: l.url,
      folderId: l.category ? (catToId[l.category] ?? null) : null,
      createdAt: l.createdAt, updatedAt: l.updatedAt,
    }));
    localStorage.setItem(LINKS_KEY, JSON.stringify(newLinks));
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
    localStorage.removeItem(OLD_KEY);
  } catch {
    localStorage.removeItem(OLD_KEY);
  }
}

migrateFromOld();

export function getLinks(): LinkItem[] {
  try {
    const d = localStorage.getItem(LINKS_KEY);
    return d ? JSON.parse(d) : [];
  } catch { return []; }
}

export function saveLinks(links: LinkItem[]): void {
  localStorage.setItem(LINKS_KEY, JSON.stringify(links));
}

export function addLink(link: Omit<LinkItem, "id" | "createdAt" | "updatedAt">): LinkItem {
  const links = getLinks();
  const newLink: LinkItem = { ...link, id: genId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  saveLinks([newLink, ...links]);
  return newLink;
}

export function updateLink(id: string, updates: Partial<Omit<LinkItem, "id" | "createdAt">>): LinkItem | null {
  const links = getLinks();
  const i = links.findIndex(l => l.id === id);
  if (i === -1) return null;
  links[i] = { ...links[i], ...updates, updatedAt: new Date().toISOString() };
  saveLinks(links);
  return links[i];
}

export function deleteLink(id: string): void {
  saveLinks(getLinks().filter(l => l.id !== id));
}

export function getFolders(): Folder[] {
  try {
    const d = localStorage.getItem(FOLDERS_KEY);
    return d ? JSON.parse(d) : [];
  } catch { return []; }
}

export function saveFolders(folders: Folder[]): void {
  localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
}

export function addFolder(name: string, parentId: string | null): Folder {
  const folders = getFolders();
  const f: Folder = { id: genId(), name, parentId, createdAt: new Date().toISOString() };
  saveFolders([...folders, f]);
  return f;
}

export function renameFolder(id: string, name: string): void {
  const folders = getFolders();
  const i = folders.findIndex(f => f.id === id);
  if (i !== -1) { folders[i] = { ...folders[i], name }; saveFolders(folders); }
}

export function deleteFolder(id: string): void {
  const folders = getFolders();
  const descendantIds = getDescendantFolderIds(id, folders);
  const toDelete = new Set([id, ...descendantIds]);

  const parentId = folders.find(f => f.id === id)?.parentId ?? null;
  saveFolders(folders.filter(f => !toDelete.has(f.id)));

  const links = getLinks();
  saveLinks(links.map(l => toDelete.has(l.folderId ?? "") ? { ...l, folderId: parentId, updatedAt: new Date().toISOString() } : l));
}

export function getDescendantFolderIds(folderId: string, folders: Folder[]): string[] {
  const children = folders.filter(f => f.parentId === folderId);
  return children.flatMap(c => [c.id, ...getDescendantFolderIds(c.id, folders)]);
}

export function getFolderPath(folderId: string | null, folders: Folder[]): Folder[] {
  if (!folderId) return [];
  const folder = folders.find(f => f.id === folderId);
  if (!folder) return [];
  return [...getFolderPath(folder.parentId, folders), folder];
}
