import { diskRoot, files } from "virtual:assets";
import { useEffect, useMemo, useState } from "react";
import ModelView from "./browser/ModelView";
import { coverOf, folderName, foldersInOrder, getFolder, modelName, parentOf, search, type Folder } from "./browser/tree";
import "./App.css";

type PathStyle = "web" | "disk";

const pathOf = (file: string, style: PathStyle) => {
  if (style === "web") return `/${file}`;
  const slash = diskRoot.includes("\\") ? "\\" : "/";
  return [diskRoot, ...file.split("/")].join(slash);
};

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch { // the modern way needs https or localhost
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    if (!done) throw new Error("copy refused");
  }
}

/** The open folder is in the address, so Back, reload and bookmarks work. */
function useHash() {
  const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const changed = () => { setHash(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  return hash;
}

const ALL = "all"; // the address of the page with every model
const everything = foldersInOrder();

function trail(path: string): Folder[] {
  const list: Folder[] = [];
  for (let p = path; p; p = parentOf(p)) list.unshift(getFolder(p)!);
  return list;
}

const count = (n: number) => `${n.toLocaleString("en-US")} model${n === 1 ? "" : "s"}`;

function FolderCard({ folder }: { folder: Folder }) {
  return (
    <a className="card folder" href={`#/${folder.path}`}>
      <ModelView file={coverOf(folder)} label={`A model from ${folder.name}`} />
      <div className="text">
        <h2>{folder.name}</h2>
        <p>{count(folder.total)}{folder.folders.length > 0 && `, ${folder.folders.length} subfolder${folder.folders.length === 1 ? "" : "s"}`}</p>
      </div>
    </a>
  );
}

function ModelCard({ file, style, showFolder, onFolder }: { file: string; style: PathStyle; showFolder: boolean; onFolder: () => void }) {
  const [result, setResult] = useState<"" | "Copied" | "Not copied">("");
  const path = pathOf(file, style), name = modelName(file);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(""), 1600);
    return () => clearTimeout(timer);
  }, [result]);
  return (
    <article className="card model">
      <ModelView file={file} label={name} />
      <div className="text">
        <h2 title={name}>{name}</h2>
        {showFolder && <a href={`#/${parentOf(file)}`} onClick={onFolder}>{folderName(parentOf(file))}</a>}
        <button className={result === "Copied" ? "done" : ""} title={path} aria-label={`Copy the path of ${name}`} onClick={() => copy(path).then(() => setResult("Copied"), () => setResult("Not copied"))}>
          <span aria-live="polite">{result || "Copy path"}</span>
        </button>
      </div>
    </article>
  );
}

function App() {
  const hash = useHash();
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState<PathStyle>(() => (diskRoot && localStorage.getItem("path-style") === "disk" ? "disk" : "web"));
  useEffect(() => localStorage.setItem("path-style", style), [style]);
  useEffect(() => setQuery(""), [hash]);

  const found = useMemo(() => (query.trim() ? search(query) : null), [query]);
  const folder = getFolder(hash);
  const all = hash === ALL, parents = folder ? trail(hash) : [];
  const shown = found ?? folder?.files ?? [];

  return (
    <>
      <header>
        <nav aria-label="Folders">
          {hash ? <a href="#/">All folders</a> : <h1>3D assets</h1>}
          {parents.map((p) => (p.path === hash ? <h1 key={p.path}>{p.name}</h1> : <a key={p.path} href={`#/${p.path}`}>{p.name}</a>))}
          {all && <h1>Everything</h1>}
        </nav>
        {!all && <a className="all" href={`#/${ALL}`}>Show all</a>}
        <input type="search" placeholder={`Search ${count(files.length)}`} aria-label="Search all models" value={query} onChange={(e) => setQuery(e.target.value)} />
        {diskRoot && (
          <label>
            Copy as
            <select value={style} onChange={(e) => setStyle(e.target.value as PathStyle)}>
              <option value="web">/models/… (for code)</option>
              <option value="disk">Full path on this PC</option>
            </select>
          </label>
        )}
      </header>
      <main>
        {found && <p className="note">{found.length ? `${count(found.length)} found for “${query.trim()}”` : `Nothing found for “${query.trim()}”. Try a shorter word.`}</p>}
        {!found && !folder && !all && <p className="note">This folder does not exist (any more). <a href="#/">See all folders</a></p>}
        {!found && folder && folder.folders.length > 0 && (
          <section className="grid folders">{folder.folders.map((f) => <FolderCard key={f.path} folder={f} />)}</section>
        )}
        {!found && all && everything.map((group) => (
          <section key={group.path} className="group">
            <h2>
              <a href={`#/${group.path}`}>{trail(group.path).map((f) => f.name).join(" / ")}</a> <span>{count(group.files.length)}</span>
            </h2>
            <div className="grid">{group.files.map((file) => <ModelCard key={file} file={file} style={style} showFolder={false} onFolder={() => {}} />)}</div>
          </section>
        ))}
        {shown.length > 0 && (
          <section className="grid">{shown.map((file) => <ModelCard key={file} file={file} style={style} showFolder={!!found} onFolder={() => setQuery("")} />)}</section>
        )}
      </main>
    </>
  );
}

export default App;
