import React, { useMemo, useRef, useState } from "react";
import JSZip from "jszip";

type ScanItem = { path: string; handle?: any; file?: File };
type Hit = { term: string; snippet: string };
type Result = { path: string; size: number; hits: Hit[]; zipContainer?: string; zipInner?: string };

export default function App() {
  const [items, setItems] = useState<ScanItem[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const [status, setStatus] = useState<{ msg: string; kind: "info" | "success" | "error" } | null>(null);
  const [picking, setPicking] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [cancel, setCancel] = useState(false);

  const [termsInput, setTermsInput] = useState("LED, Leuchte, Lampe");
  const [extInput, setExtInput] = useState(".xml,.zip");

  const [zipStatus, setZipStatus] = useState<"idle" | "preparing" | "ready" | "error">("idle");
  const [zipProgress, setZipProgress] = useState(0);
  const [zipUrl, setZipUrl] = useState<string>("");
  const [zipCount, setZipCount] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetAll() {
    setResults([]);
    setErrors([]);
    setProgress({ done: 0, total: 0 });
    if (zipUrl) URL.revokeObjectURL(zipUrl);
    setZipUrl("");
    setZipStatus("idle");
    setZipProgress(0);
    setZipCount(0);
    setCancel(false);
  }

  async function pickDirectory() {
    resetAll();
    if (!("showDirectoryPicker" in window)) {
      setStatus({ msg: "Dein Browser unterstützt die Ordnerauswahl nicht. Nutze Chrome/Edge oder den Fallback-Button.", kind: "error" });
      return;
    }
    try {
      setPicking(true);
      setStatus({ msg: "Ordnerauswahl gestartet …", kind: "info" });
      const dirHandle: any = await (window as any).showDirectoryPicker();
      const exts = parseExts(extInput);
      const gathered: ScanItem[] = [];
      let count = 0, lastUpdate = 0;
      const label = dirHandle?.name ? `„${dirHandle.name}“` : "Ordner";

      const onFile = (matched: boolean) => {
        if (matched) count++;
        const now = performance.now();
        if (matched && (now - lastUpdate > 120)) {
          setStatus({ msg: `${label}: bisher ${count} passende Datei(en) für ${extInput} gefunden …`, kind: "info" });
          lastUpdate = now;
        }
      };

      for await (const entry of (dirHandle as any).values()) {
        await traverse(entry, (entry as any).name, exts, onFile, gathered);
      }
      setItems(gathered);
      setStatus({ msg: `${label}: ${count} passende Datei(en) für ${extInput} gefunden.`, kind: "success" });
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        setErrors((x) => [...x, `Ordnerauswahl: ${e?.message || e}`]);
        setStatus({ msg: `Ordnerauswahl fehlgeschlagen: ${e?.message || e}`, kind: "error" });
      }
    } finally {
      setPicking(false);
    }
  }

  async function traverse(entry: any, relPath: string, exts: string[], onFile?: (matched: boolean) => void, bucket: ScanItem[] = []) {
    if (entry.kind === "directory") {
      for await (const child of entry.values()) {
        await traverse(child, `${relPath}/${child.name}`, exts, onFile, bucket);
      }
    } else if (entry.kind === "file") {
      const lower = (entry.name || "").toLowerCase();
      const matched = !exts.length || exts.some((e) => lower.endsWith(e));
      if (matched) bucket.push({ path: relPath, handle: entry });
      onFile?.(matched);
    }
  }

  function chooseFolderFallback() {
    resetAll();
    setStatus({ msg: "Fallback-Ordnerdialog geöffnet. Bitte Ordner auswählen …", kind: "info" });
    fileInputRef.current?.click();
  }

  function onFallbackFiles(ev: React.ChangeEvent<HTMLInputElement>) {
    resetAll();
    const files = Array.from(ev.target.files || []);
    const exts = parseExts(extInput);
    const filtered = files.filter((f) => !exts.length || exts.some((e) => f.name.toLowerCase().endsWith(e)));
    setItems(filtered.map((f) => ({ path: (f as any).webkitRelativePath || f.name, file: f })));
    setStatus({ msg: `Ordner (Fallback): ${filtered.length} passende Datei(en) für ${extInput} gefunden.`, kind: "success" });
    ev.target.value = "";
  }

  async function startScan() {
    if (!items.length) return;
    setScanning(true); setResults([]); setErrors([]);
    setProgress({ done: 0, total: items.length });
    setCancel(false);

    const exts = parseExts(extInput);
    const terms = parseTerms(termsInput);

    const acc: Result[] = [];
    let done = 0; let total = items.length;

    outer: for (const item of items) {
      if (cancel) break outer;
      try {
        let file: File;
        if (item.file) {
          file = item.file as File;
        } else {
          file = await item.handle!.getFile();
        }

        const lower = file.name.toLowerCase();

        if (lower.endsWith(".zip") && exts.includes(".zip")) {
          const buf = await file.arrayBuffer();
          const zip = await JSZip.loadAsync(buf);
          const innerExts = exts.filter((e) => e !== ".zip");
          const inner = Object.values(zip.files)
            .filter((f: any) => !f.dir && innerExts.some((e) => f.name.toLowerCase().endsWith(e)));
          total += inner.length - 1;

          for (const zf of inner) {
            if (cancel) break;
            const text = await (zf as any).async("text");
            const hits = findMatches(text, terms, 40, 20);
            if (hits.length) acc.push({ path: item.path + "!" + (zf as any).name, size: text.length, hits, zipContainer: item.path, zipInner: (zf as any).name });
            done++; setProgress({ done, total });
          }
        } else if (!exts.length || exts.some((e) => lower.endsWith(e))) {
          const text = await file.text();
          const hits = findMatches(text, terms, 40, 20);
          if (hits.length) acc.push({ path: item.path, size: file.size, hits });
          done++; setProgress({ done, total });
        } else {
          done++; setProgress({ done, total });
        }
      } catch (e: any) {
        done++; setProgress({ done, total });
        setErrors((x) => [...x, `${item.path}: ${e?.message || e}`]);
      }
    }

    setResults(acc);
    setScanning(false);
    if (cancel) {
      setStatus({ msg: "Scan abgebrochen – Zwischenergebnisse angezeigt.", kind: "info" });
    }
    prepareZip(acc);
  }

  async function prepareZip(accResults = results) {
    try {
      if (zipUrl) { URL.revokeObjectURL(zipUrl); setZipUrl(""); }

      const top = accResults.filter(
        (r) => r.path.toLowerCase().endsWith(".xml") && !r.path.includes("!")
      );
      const inner = accResults.filter(
        (r) => r.path.includes("!") && r.path.toLowerCase().endsWith(".xml")
      );

      const total = top.length + inner.length;
      setZipCount(total);
      if (!total) { setZipStatus("idle"); setZipProgress(0); return; }

      const itemMap = new Map(items.map((it) => [it.path, it] as const));
      setZipStatus("preparing"); setZipProgress(0);

      const zip = new JSZip();
      let added = 0;

      for (const r of top) {
        const it = itemMap.get(r.path);
        if (!it) continue;
        const file = it.file || (await it.handle!.getFile());
        zip.file(r.path, file);
        added++; setZipProgress(Math.round((added / total) * 100));
      }

      for (const r of inner) {
        const [containerPath, innerName] = r.path.split("!");
        const it = itemMap.get(containerPath);
        if (!it) continue;
        const containerFile = it.file || (await it.handle!.getFile());
        const buf = await containerFile.arrayBuffer();
        const z = await JSZip.loadAsync(buf);
        const entry = z.file(innerName);
        if (entry) {
          const blob = await entry.async("blob");
          const safeContainer = containerPath.replace(/\\/g, "/");
          const outPath = `${safeContainer}__zip/${innerName}`;
          zip.file(outPath, blob);
          added++; setZipProgress(Math.round((added / total) * 100));
        }
      }

      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      const url = URL.createObjectURL(blob);
      setZipUrl(url); setZipStatus("ready");
    } catch (e: any) {
      setZipStatus("error");
      setErrors((x) => [...x, `ZIP: ${e?.message || e}`]);
    }
  }

  const filesWithHits = useMemo(() => {
    return results
      .filter((r) => r.path.toLowerCase().endsWith(".xml") && !r.path.includes("!"))
      .map((r) => ({ path: r.path, hitCount: r.hits.length, terms: Array.from(new Set(r.hits.map((h) => h.term))) }))
      .sort((a, b) => b.hitCount - a.hitCount);
  }, [results]);

  const pct = progress.total ? Math.min(100, Math.round(progress.done / progress.total * 100)) : 0;

  return (
    <div className="app">
      <h1>BMEcat Finder</h1>
      <div className="subtitle">Suche in <code>.xml</code> und in ZIP-Archiven enthaltende <code>.xml</code> nach Begriffen (Standard: LED, Leuchte, Lampe).</div>

      <div className="toolbar">
        <div className="kv">
          <span className="label">Begriffe</span>
          <input className="input" value={termsInput} onChange={(e) => setTermsInput(e.target.value)} placeholder="LED, Leuchte, Lampe" />
        </div>
        <div className="kv">
          <span className="label">Endungen</span>
          <input className="input" value={extInput} onChange={(e) => setExtInput(e.target.value)} placeholder=".xml,.zip" />
        </div>

        <button className="btn" onClick={pickDirectory} disabled={picking}>Ordner wählen</button>
        <button className="btn" onClick={chooseFolderFallback}>Ordner (Fallback)</button>
        <input ref={fileInputRef} type="file" style={{display:'none'}} onChange={onFallbackFiles} webkitdirectory="" multiple />
        <button className="btn btn-primary" disabled={!items.length || picking || scanning} onClick={startScan}>
          Scannen ({items.length || 0})
        </button>
        <button className="btn btn-danger" disabled={!scanning} onClick={() => setCancel(true)}>
          Scan abbrechen
        </button>

        {status && <span className={`status ${status.kind}`}>{status.msg}</span>}
      </div>

      <div className="progress"><span style={{width: `${pct}%`}} /></div>

      <div className="card">
        <h3 style={{marginTop:0}}>XML-Dateien mit Treffern</h3>
        {filesWithHits.length === 0 ? <div className="meta">Noch keine Treffer.</div> : (
          <ul className="list">
            {filesWithHits.map(f => (
              <li key={f.path} className="card" style={{padding:'10px 12px'}}>
                <div className="path">{f.path}</div>
                <div className="meta">{f.hitCount} Treffer • {f.terms.join(", ")}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="notice">
        {zipStatus === "preparing" && <div className="meta">ZIP wird vorbereitet… {zipProgress}%</div>}
        {zipStatus === "ready" && zipUrl && (
          <a className="btn btn-accent btn-link" href={zipUrl} download={`bmecat_xml_treffer_${new Date().toISOString().slice(0,10)}.zip`}>
            ZIP herunterladen ({zipCount} Dateien)
          </a>
        )}
        {zipStatus === "error" && <div className="status error">Fehler beim ZIP-Erstellen. Details siehe unten.</div>}
      </div>

      {errors.length > 0 && (
        <div style={{marginTop:12}}>
          <strong>Fehler</strong>
          <ul>{errors.map((e,i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

function parseExts(extInput: string) {
  return extInput.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}
function parseTerms(termsInput: string) {
  return termsInput.split(",").map((s) => s.trim()).filter(Boolean);
}
function findMatches(text: string, terms: string[], L: number, max: number): { term: string; snippet: string }[] {
  const hits: { term: string; snippet: string }[] = [];
  const lower = text.toLowerCase();
  const uniq = Array.from(new Set(terms.filter(Boolean)));
  for (const t of uniq) {
    const q = t.toLowerCase();
    let pos = 0, count = 0;
    while (true) {
      const i = lower.indexOf(q, pos);
      if (i === -1) break;
      const start = Math.max(0, i - L);
      const end = Math.min(text.length, i + q.length + L);
      const snippet = text.slice(start, end).replace(/\s+/g, " ");
      hits.push({ term: t, snippet });
      pos = i + q.length;
      if (++count > max || hits.length >= max) break;
    }
    if (hits.length >= max) break;
  }
  return hits;
}
