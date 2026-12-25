import { files } from "virtual:assets";

export interface Folder {
  /** Path below public/, for example "models/Tiles_T/Roads_T". Empty for the start page. */
  path: string;
  name: string;
  folders: Folder[];
  /** Models directly in this folder. */
  files: string[];
  /** Models in this folder and in all folders below it. */
  total: number;
}

const byName = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

/** "Tile-buildings_T" is shown as "Tile buildings". */
export const folderName = (path: string) =>
  path.split("/").pop()!.replace(/_T$/, "").replace(/[-_]/g, " ").replace(/^./, (c) => c.toUpperCase());

export const modelName = (file: string) => file.split("/").pop()!.replace(/\.glb$/i, "");

const folders = new Map<string, Folder>();

function folderAt(path: string): Folder {
  let folder = folders.get(path);
  if (!folder) {
    folder = { path, name: path ? folderName(path) : "", folders: [], files: [], total: 0 };
    folders.set(path, folder);
    // public/models is only a container: its folders are the cards of the start page
    if (path) folderAt(parentOf(path)).folders.push(folder);
  }
  return folder;
}

export function parentOf(path: string): string {
  const parent = path.split("/").slice(0, -1).join("/");
  return parent === "models" ? "" : parent;
}

folderAt("");
for (const file of [...files].sort(byName)) {
  const path = parentOf(file);
  folderAt(path).files.push(file);
  for (let p = path; ; p = parentOf(p)) {
    folderAt(p).total++;
    if (!p) break;
  }
}
for (const folder of folders.values()) folder.folders.sort((a, b) => byName(a.name, b.name));

export const getFolder = (path: string) => folders.get(path);

/** The first model of a folder, for its card. */
export const coverOf = (folder: Folder): string => folder.files[0] ?? coverOf(folder.folders[0]);

/** All folders that hold models, each one followed by its subfolders. */
export const foldersInOrder = (folder: Folder = folders.get("")!): Folder[] => [
  ...(folder.files.length ? [folder] : []),
  ...folder.folders.flatMap(foldersInOrder),
];

export function search(text: string): string[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return files.filter((file) => words.every((word) => file.toLowerCase().includes(word))).sort(byName);
}
