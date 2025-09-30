import React, { useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";

type ScanItem = { path: string; handle?: any; file?: File };
type Hit = { term: string; snippet: string };
type Result = { path: string; size: number; hits: Hit[] };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** ---------------- Encoding Utils ---------------- */
function hasBom(bytes: Uint8Array, sig: number[]): boolean {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) if (bytes[i] !== sig[i]) return false;
  return true;
}

function sniffEncoding(bytes: Uint8Array): string | null {
  // BOM checks
  if (hasBom(bytes, [0xEF, 0xBB, 0xBF])) return "utf-8";
  if (hasBom(bytes, [0xFE, 0xFF])) return "utf-16be";
  if (hasBom(bytes, [0xFF, 0xFE])) return "utf-16le";
  if (hasBom(bytes, [0x00, 0x00, 0xFE, 0xFF])) return "utf-32be";
  if (hasBom(bytes, [0xFF, 0xFE, 0x00, 0x00])) return "utf-32le";

  // XML header: <?xml version="1.0" encoding="ISO-8859-1"?>
  const headLen = Math.min(bytes.length, 4096);
  let ascii = "";
  for (let i = 0; i < headLen; i++) ascii += String.fromCharCode(bytes[i]);
  const m = ascii.match(/<\?xml[^>]*encoding\s*=\s*["']([^"']+)["']/i);
  if (m && m[1]) return m[1];
  return null;
}

function normalizeEncoding(enc: string): string {
  const e = enc.trim().toLowerCase().replace(/[_\s]/g, "-");
  if (e === "utf8" || e === "utf-8") return "utf-8";
  if (e === "utf-16" || e === "utf-16le") return "utf-16le";
  if (e === "utf-16be") return "utf-16be";
  if (e.includes("windows-1252") || e.includes("cp1252")) return "windows-1252";
  if (e.includes("latin1") || e.includes("iso-8859-1")) return "windows-1252";
  return e;
}

function safeDecode(bytes: Uint8Array, label: string): string | null {
  try {
    // @ts-ignore � TextDecoder ist global im Browser vorhanden
    const dec = new TextDecoder(label as any, { fatal: false });
    return dec.decode(bytes);
  } catch {
    return null;
  }
}

function countReplacement(text: string): number {
  let c = 0, idx = -1;
  while ((idx = text.indexOf("\uFFFD", idx + 1)) !== -1) c++;
  return c;
}

/** Beste Sch�tzung: BOM/XML-Header ? decode; sonst UTF-8 vs. CP1252 Heuristik */
function decodeBest(bytes: Uint8Array): { text: string; used: string } {
  const hinted = sniffEncoding(bytes);
  if (hinted) {
    const label = normalizeEncoding(hinted);
    const t = safeDecode(bytes, label);
    if (t != null) return { text: t, used: label };
  }
  // Kein Hint ? versuche UTF-8, sonst CP1252, nimm geringste �?�
  const utf8 = safeDecode(bytes, "utf-8");
  const cUtf8 = utf8 == null ? Infinity : countReplacement(utf8);
  const cp = safeDecode(bytes, "windows-1252");
  const cCp = cp == null ? Infinity : countReplacement(cp);
  if (cUtf8 <= cCp) return { text: utf8 ?? "", used: "utf-8" };
  return { text: cp ?? (utf8 ?? ""), used: cp ? "windows-1252" : "utf-8" };
}
/** ------------------------------------------------ */

export default function App() {
  const [items, setItems] = useState<ScanItem[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const [status, setStatus] = useState<{ msg: string; kind: "info" | "success" | "error" } | null>(null);
  const [picking, setPicking] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const cancelRef = useRef(false);

  const [termsInput, setTermsInput] = useState("LED, Leuchte, Lampe");
  const [extInput, setExtInput] = useState(".xml,.zip");

  const [zipStatus, setZipStatus] = useState<"idle" | "preparing" | "ready" | "error">("idle");
  const [zipProgress, setZipProgress] = useState(0);
  const [zipUrl, setZipUrl] = useState<string>("");
  const [zipCount, setZipCount] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fileInputRef.current) (fileInputRef.current as any).setAttribute("webkitdirectory", "");
    return () => { if (zipUrl) URL.revokeObjectURL(zipUrl); };
  }, [zipUrl]);

  function resetAll() {
    setResults([]); setErrors([]); setProgress({ done: 0, total: 0 });
    cancelRef.current = false;
    if (zipUrl) URL.revokeObjectURL(zipUrl);
    setZipUrl(""); setZipStatus("idle"); setZipProgress(0); setZipCount(0);
  }

  async function pickDirectory() {
    resetAll();
    if (!("showDirectoryPicker" in window)) {
      setStatus({ msg: "Browser unterst�tzt Ordnerauswahl nicht. Bitte 'Ordner (Fallback)' nutzen.", kind: "error" });
      return;
    }
    try {
      setPicking(true);
      setStatus({ msg: "Ordnerauswahl gestartet �", kind: "info" });
      const dirHandle: any = await (window as any).showDirectoryPicker();
      const exts = parseExts(extInput);
      const gathered: ScanItem[] = [];
      let matched = 0, lastPing = 0;

      async function walkDir(handle: any, base: string) {
        for await (const entry of handle.values()) {
          if (entry.kind === "directory") {
            await walkDir(entry, `${base}/${entry.name}`);
          } else if (entry.kind === "file") {
            const lower = (entry.name || "").toLowerCase();
            const ok = exts.length === 0 || exts.some((e) => lower.endsWith(e));
            if (ok) {
              matched++;
              gathered.push({ path: `${base}/${entry.name}`, handle: entry });
              const now = performance.now();
              if (now - lastPing > 120) { setStatus({ msg: `Gefunden: ${matched} passende Datei(en)�`, kind: "info" }); lastPing = now; await sleep(0); }
            }
          }
        }
      }

      await walkDir(dirHandle, dirHandle.name || "root");
      setItems(gathered);
      setStatus({ msg: `Fertig: ${matched} Datei(en) f�r ${extInput}`, kind: "success" });
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        setErrors((xs) => [...xs, `Ordnerauswahl: ${e?.message || String(e)}`]);
        setStatus({ msg: `Ordnerauswahl fehlgeschlagen: ${e?.message || String(e)}`, kind: "error" });
      }
    } finally { setPicking(false); }
  }

  function chooseFolderFallback() {
    resetAll();
    setStatus({ msg: "Fallback-Ordnerdialog ge�ffnet. Bitte Ordner w�hlen �", kind: "info" });
    fileInputRef.current?.click();
  }

  function onFallbackFiles(ev: React.ChangeEvent<HTMLInputElement>) {
    resetAll();
    const files = Array.from(ev.target.files || []);
    const exts = parseExts(extInput);
    const filtered = files.filter((f) => exts.length === 0 || exts.some((e) => f.name.toLowerCase().endsWith(e)));
    const mapped: ScanItem[] = filtered.map((f) => ({ path: (f as any).webkitRelativePath || f.name, file: f }));
    setItems(mapped);
    setStatus({ msg: `Ordner (Fallback): ${mapped.length} passende Datei(en) f�r ${extInput}`, kind: "success" });
    ev.target.value = "";
  }

  async function startScan() {
    if (!items.length) { setStatus({ msg: "Bitte zuerst einen Ordner w�hlen.", kind: "error" }); return; }
    cancelRef.current = false;
    setScanning(true); setResults([]); setErrors([]);
    setProgress({ done: 0, total: items.length });
    setStatus({ msg: "Scan gestartet �", kind: "info" });

    const exts = parseExts(extInput);
    const terms = parseTerms(termsInput);
    const acc: Result[] = [];
    let done = 0, total = items.length;

    outer: for (const it of items) {
      if (cancelRef.current) break outer;
      try {
        const file = it.file ?? (await it.handle!.getFile());
        if (cancelRef.current) break outer;
        const lower = file.name.toLowerCase();

        if (lower.endsWith(".zip") && exts.includes(".zip")) {
          const buf = new Uint8Array(await file.arrayBuffer());
          if (cancelRef.current) break outer;
          const zip = await JSZip.loadAsync(buf);
          const innerExts = exts.filter((e) => e !== ".zip");
          const inner = Object.values(zip.files).filter((zf: any) => !zf.dir && innerExts.some((e) => zf.name.toLowerCase().endsWith(e)));
          total += inner.length - 1;

          for (const zf of inner) {
            if (cancelRef.current) break;
            const bytes: Uint8Array = await (zf as any).async("uint8array");
            if (cancelRef.current) break;
            const { text } = decodeBest(bytes);
            const hits = findMatches(text, terms, 48, 24);
            if (hits.length) acc.push({ path: `${it.path}!${(zf as any).name}`, size: text.length, hits });
            done++; setProgress({ done, total });
            if (done % 20 === 0) await sleep(0);
          }

        } else if (exts.length === 0 || exts.some((e) => lower.endsWith(e))) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const { text } = decodeBest(bytes);
          const hits = findMatches(text, terms, 48, 24);
          if (hits.length) acc.push({ path: it.path, size: file.size, hits });
          done++; setProgress({ done, total });

        } else {
          done++; setProgress({ done, total });
        }
      } catch (e: any) {
        done++; setProgress({ done, total });
        setErrors((xs) => [...xs, `${it.path}: ${e?.message || String(e)}`]);
      }
    }

    setResults(acc);
    setScanning(false);
    setStatus(cancelRef.current ? { msg: "Scan abgebrochen � Zwischenergebnisse angezeigt.", kind: "info" } : { msg: "Scan abgeschlossen.", kind: "success" });
    prepareZip(acc);
  }

  async function prepareZip(accResults = results) {
    try {
      if (zipUrl) { URL.revokeObjectURL(zipUrl); setZipUrl(""); }
      const top = accResults.filter((r) => r.path.toLowerCase().endsWith(".xml") && !r.path.includes("!"));
      const inner = accResults.filter((r) => r.path.includes("!") && r.path.toLowerCase().endsWith(".xml"));
      const total = top.length + inner.length;
      setZipCount(total);
      if (!total) { setZipStatus("idle"); setZipProgress(0); return; }

      const itemMap = new Map(items.map((i) => [i.path, i] as const));
      setZipStatus("preparing"); setZipProgress(0);
      const zip = new JSZip();
      let added = 0;

      for (const r of top) {
        if (cancelRef.current) break;
        const src = itemMap.get(r.path);
        if (!src) continue;
        const file = src.file ?? (await src.handle!.getFile());
        zip.file(r.path, file);
        added++; setZipProgress(Math.round((added / total) * 100));
        if (added % 10 === 0) await sleep(0);
      }
      for (const r of inner) {
        if (cancelRef.current) break;
        const [containerPath, innerName] = r.path.split("!");
        const src = itemMap.get(containerPath);
        if (!src) continue;
        const containerFile = src.file ?? (await src.handle!.getFile());
        const buf = await containerFile.arrayBuffer();
        const z = await JSZip.loadAsync(buf);
        const entry = z.file(innerName);
        if (entry) {
          const blob = await entry.async("blob");
          const safeContainer = containerPath.replace(/\\/g, "/");
          const outPath = `${safeContainer}__zip/${innerName}`;
          zip.file(outPath, blob);
          added++; setZipProgress(Math.round((added / total) * 100));
          if (added % 10 === 0) await sleep(0);
        }
      }
      if (cancelRef.current) { setZipStatus("idle"); return; }

      const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
      const url = URL.createObjectURL(blob);
      setZipUrl(url); setZipStatus("ready");
    } catch (e: any) {
      setZipStatus("error");
      setErrors((xs) => [...xs, `ZIP: ${e?.message || String(e)}`]);
    }
  }

  const filesWithHits = useMemo(() => {
    return results
      .filter((r) => r.path.toLowerCase().endsWith(".xml"))
      .map((r) => ({ path: r.path, hitCount: r.hits.length, terms: Array.from(new Set(r.hits.map((h) => h.term))) }))
      .sort((a, b) => b.hitCount - a.hitCount);
  }, [results]);

  const pct = progress.total ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.h1}>📁 Produktkatalog Suche</h1>
        <p style={styles.subtitle}>
          Durchsuchen Sie Ihre Produktkataloge nach spezifischen Begriffen
        </p>
      </header>

      <div style={styles.mainCard}>
        {/* Schritt 1: Suchbegriffe */}
        <div style={styles.step}>
          <div style={styles.stepHeader}>
            <span style={styles.stepNumber}>1</span>
            <h3 style={styles.stepTitle}>Was möchten Sie suchen?</h3>
          </div>
          <input 
            style={styles.searchInput} 
            value={termsInput} 
            onChange={(e) => setTermsInput(e.target.value)} 
            placeholder="z.B. LED, Leuchte, Lampe, Schalter..."
          />
          <p style={styles.hint}>Mehrere Begriffe mit Komma trennen</p>
        </div>

        {/* Schritt 2: Ordner wählen */}
        <div style={styles.step}>
          <div style={styles.stepHeader}>
            <span style={styles.stepNumber}>2</span>
            <h3 style={styles.stepTitle}>Ordner mit Katalogdateien auswählen</h3>
          </div>
          
          <div style={styles.buttonGroup}>
            <button 
              style={{ ...styles.btn, ...styles.btnPrimary }} 
              onClick={pickDirectory} 
              disabled={picking}
            >
              {picking ? "⏳ Ordner wird geladen..." : "📂 Ordner auswählen"}
            </button>
            
            {!("showDirectoryPicker" in window) && (
              <button style={styles.btn} onClick={chooseFolderFallback}>
                📁 Alternative Auswahl
              </button>
            )}
          </div>
          
          {items.length > 0 && (
            <div style={styles.selectedInfo}>
              ✅ {items.length} Dateien gefunden
            </div>
          )}
          
          <input ref={fileInputRef} type="file" style={{ display: "none" }} multiple onChange={onFallbackFiles} />
        </div>

        {/* Schritt 3: Suche starten */}
        <div style={styles.step}>
          <div style={styles.stepHeader}>
            <span style={styles.stepNumber}>3</span>
            <h3 style={styles.stepTitle}>Suche durchführen</h3>
          </div>
          
          <div style={styles.buttonGroup}>
            <button 
              style={{ ...styles.btn, ...styles.btnStart }} 
              disabled={!items.length || picking || scanning} 
              onClick={startScan}
            >
              {scanning ? "🔍 Suche läuft..." : `🚀 Suche starten${items.length ? ` (${items.length} Dateien)` : ""}`}
            </button>
            
            {scanning && (
              <button 
                style={{ ...styles.btn, ...styles.btnDanger }} 
                onClick={() => { 
                  cancelRef.current = true; 
                  setStatus({ msg: "Suche wird abgebrochen...", kind: "info" }); 
                }}
              >
                ⏹️ Stoppen
              </button>
            )}
          </div>
        </div>

        {/* Erweiterte Optionen (eingeklappt) */}
        <details style={styles.advancedOptions}>
          <summary style={styles.advancedSummary}>⚙️ Erweiterte Einstellungen</summary>
          <div style={styles.advancedContent}>
            <div style={styles.kv}>
              <span style={styles.label}>Dateitypen (für Experten)</span>
              <input 
                style={styles.input} 
                value={extInput} 
                onChange={(e) => setExtInput(e.target.value)} 
                placeholder=".xml,.zip" 
              />
              <p style={styles.hint}>Welche Dateitypen durchsucht werden sollen</p>
            </div>
          </div>
        </details>

        {/* Status und Fortschritt */}
        {(scanning || status) && (
          <div style={styles.statusSection}>
            {scanning && (
              <div style={styles.progressSection}>
                <div style={styles.progressOuter}>
                  <div style={{ ...styles.progressInner, width: `${pct}%` }} />
                </div>
                <p style={styles.progressText}>
                  {progress.done} von {progress.total} Dateien durchsucht ({pct}%)
                </p>
              </div>
            )}
            
            {status && (
              <div style={{
                ...styles.statusMessage,
                ...(status.kind === "error" ? styles.statusError : status.kind === "success" ? styles.statusSuccess : styles.statusInfo),
              }}>
                {status.msg}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Ergebnisse */}
      <div style={styles.resultsCard}>
        <div style={styles.resultsHeader}>
          <h3 style={styles.resultsTitle}>
            🎯 Suchergebnisse
            {filesWithHits.length > 0 && (
              <span style={styles.resultsBadge}>{filesWithHits.length}</span>
            )}
          </h3>
        </div>
        
        {filesWithHits.length === 0 ? (
          <div style={styles.noResults}>
            {results.length === 0 && !scanning ? (
              <div>
                <p>🔍 Noch keine Suche durchgeführt</p>
                <p style={styles.hint}>Wählen Sie einen Ordner und starten Sie die Suche</p>
              </div>
            ) : (
              <div>
                <p>😔 Keine Treffer gefunden</p>
                <p style={styles.hint}>Versuchen Sie andere Suchbegriffe oder einen anderen Ordner</p>
              </div>
            )}
          </div>
        ) : (
          <div style={styles.resultsList}>
            {filesWithHits.map((f, index) => (
              <div key={f.path} style={styles.resultItem}>
                <div style={styles.resultHeader}>
                  <span style={styles.resultNumber}>{index + 1}</span>
                  <div style={styles.resultInfo}>
                    <div style={styles.fileName}>
                      📄 {f.path.split('/').pop() || f.path}
                    </div>
                    <div style={styles.filePath}>{f.path}</div>
                  </div>
                  <div style={styles.hitCount}>
                    {f.hitCount} Treffer
                  </div>
                </div>
                <div style={styles.foundTerms}>
                  <strong>Gefundene Begriffe:</strong> {f.terms.join(", ")}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Download-Bereich */}
      {(zipStatus !== "idle" || filesWithHits.length > 0) && (
        <div style={styles.downloadCard}>
          <h3 style={styles.downloadTitle}>📦 Dateien herunterladen</h3>
          
          {zipStatus === "preparing" && (
            <div style={styles.preparingZip}>
              <div style={styles.preparingText}>
                ⏳ ZIP-Archiv wird erstellt... {zipProgress}%
              </div>
              <div style={styles.progressOuter}>
                <div style={{ ...styles.progressInner, width: `${zipProgress}%` }} />
              </div>
            </div>
          )}
          
          {zipStatus === "ready" && zipUrl && (
            <div style={styles.downloadReady}>
              <p style={styles.downloadDescription}>
                ✅ Ihr ZIP-Archiv mit allen gefundenen XML-Dateien ist bereit!
              </p>
              <a 
                style={styles.downloadButton}
                href={zipUrl}
                download={`produktkatalog_treffer_${new Date().toISOString().slice(0, 10)}.zip`}
              >
                ⬇️ ZIP herunterladen ({zipCount} Dateien)
              </a>
            </div>
          )}
          
          {zipStatus === "error" && (
            <div style={styles.downloadError}>
              ❌ Fehler beim Erstellen des ZIP-Archivs
            </div>
          )}
        </div>
      )}

      {errors.length > 0 && (
        <div style={{ marginTop: 12, color: "#fecaca" }}>
          <strong>Fehler</strong>
          <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: 24,
    color: "#e5e7eb",
    background:
      "radial-gradient(1200px 800px at 10% -10%, #0f1a33 0%, transparent 60%),radial-gradient(1000px 800px at 90% 0%, #0a1b2e 0%, transparent 55%),linear-gradient(to bottom,#0b1420,#0f172a)",
    minHeight: "100vh",
    fontFamily: 'system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif',
  },
  header: {
    textAlign: "center",
    marginBottom: 32,
  },
  h1: {
    margin: "0 0 12px",
    fontWeight: 800,
    letterSpacing: ".3px",
    background: "linear-gradient(90deg, #60a5fa, #38bdf8)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    fontSize: "clamp(24px, 4vw, 36px)",
  },
  subtitle: { 
    color: "#94a3b8", 
    fontSize: 16, 
    margin: 0,
    lineHeight: 1.5,
  },
  mainCard: {
    border: "1px solid #1f2937",
    background: "rgba(11, 20, 38, 0.8)",
    borderRadius: 20,
    padding: 32,
    marginBottom: 24,
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 32px rgba(0,0,0,.3)",
  },
  step: {
    marginBottom: 32,
    paddingBottom: 24,
    borderBottom: "1px solid #1f2937",
  },
  stepHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  stepNumber: {
    background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    color: "white",
    borderRadius: "50%",
    width: 32,
    height: 32,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: 14,
  },
  stepTitle: {
    margin: 0,
    color: "#f1f5f9",
    fontSize: 18,
    fontWeight: 600,
  },
  searchInput: {
    width: "100%",
    padding: "12px 16px",
    fontSize: 16,
    borderRadius: 12,
    border: "2px solid #1f2937",
    background: "#0b1426",
    color: "#e5e7eb",
    outline: "none",
    transition: "border-color 0.2s ease",
  },
  hint: {
    color: "#94a3b8",
    fontSize: 14,
    margin: "8px 0 0 0",
    fontStyle: "italic",
  },
  buttonGroup: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    alignItems: "center",
  },
  selectedInfo: {
    background: "rgba(34, 197, 94, 0.1)",
    border: "1px solid rgba(34, 197, 94, 0.3)",
    borderRadius: 8,
    padding: "8px 12px",
    marginTop: 12,
    color: "#bbf7d0",
    fontSize: 14,
  },
  advancedOptions: {
    marginTop: 24,
    border: "1px solid #374151",
    borderRadius: 12,
    overflow: "hidden",
  },
  advancedSummary: {
    padding: "12px 16px",
    background: "#1f2937",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    color: "#94a3b8",
  },
  advancedContent: {
    padding: 16,
    background: "rgba(15, 23, 42, 0.5)",
  },
  statusSection: {
    marginTop: 24,
    padding: 20,
    background: "rgba(15, 23, 42, 0.6)",
    borderRadius: 12,
    border: "1px solid #1f2937",
  },
  progressSection: {
    marginBottom: 16,
  },
  progressText: {
    color: "#94a3b8",
    fontSize: 14,
    margin: "8px 0 0 0",
    textAlign: "center",
  },
  statusMessage: {
    padding: "12px 16px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
  },
  resultsCard: {
    border: "1px solid #1f2937",
    background: "rgba(11, 20, 38, 0.8)",
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 32px rgba(0,0,0,.3)",
  },
  resultsHeader: {
    marginBottom: 20,
  },
  resultsTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 600,
    color: "#f1f5f9",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  resultsBadge: {
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white",
    borderRadius: "12px",
    padding: "4px 8px",
    fontSize: 12,
    fontWeight: "bold",
  },
  noResults: {
    textAlign: "center",
    padding: "40px 20px",
    color: "#94a3b8",
  },
  resultsList: {
    display: "grid",
    gap: 16,
  },
  resultItem: {
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid #374151",
    borderRadius: 12,
    padding: 16,
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  resultHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 8,
  },
  resultNumber: {
    background: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
    color: "white",
    borderRadius: "50%",
    width: 24,
    height: 24,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    fontWeight: "bold",
    flexShrink: 0,
  },
  resultInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: 500,
    color: "#f1f5f9",
    marginBottom: 4,
  },
  filePath: {
    fontSize: 12,
    color: "#64748b",
    fontFamily: "monospace",
    wordBreak: "break-all",
  },
  hitCount: {
    background: "rgba(59, 130, 246, 0.1)",
    border: "1px solid rgba(59, 130, 246, 0.3)",
    borderRadius: 8,
    padding: "4px 8px",
    fontSize: 12,
    color: "#93c5fd",
    fontWeight: 500,
  },
  foundTerms: {
    fontSize: 14,
    color: "#94a3b8",
  },
  downloadCard: {
    border: "1px solid #1f2937",
    background: "rgba(11, 20, 38, 0.8)",
    borderRadius: 20,
    padding: 24,
    backdropFilter: "blur(10px)",
    boxShadow: "0 8px 32px rgba(0,0,0,.3)",
  },
  downloadTitle: {
    margin: "0 0 16px 0",
    fontSize: 18,
    fontWeight: 600,
    color: "#f1f5f9",
  },
  preparingZip: {
    textAlign: "center",
  },
  preparingText: {
    color: "#94a3b8",
    marginBottom: 12,
    fontSize: 14,
  },
  downloadReady: {
    textAlign: "center",
  },
  downloadDescription: {
    color: "#bbf7d0",
    marginBottom: 16,
    fontSize: 14,
  },
  downloadButton: {
    display: "inline-block",
    padding: "12px 24px",
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white",
    textDecoration: "none",
    borderRadius: 12,
    fontWeight: 600,
    fontSize: 16,
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
  },
  downloadError: {
    color: "#fca5a5",
    textAlign: "center",
    padding: 16,
    background: "rgba(239, 68, 68, 0.1)",
    borderRadius: 8,
    border: "1px solid rgba(239, 68, 68, 0.3)",
    fontSize: 14,
  },
  kv: { display: "flex", flexDirection: "column", gap: 6, marginRight: 6 },
  label: { color: "#94a3b8", fontSize: 12, paddingLeft: 2 },
  input: {
    padding: "9px 12px", borderRadius: 12, border: "1px solid #1f2937",
    background: "#0b1426", color: "#e5e7eb", outline: "none", minWidth: 220,
  },
  btn: {
    padding: "12px 20px",
    borderRadius: 12,
    border: "2px solid #374151",
    background: "#1f2937",
    color: "#e5e7eb",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    transition: "all 0.2s ease",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  },
  btnPrimary: { 
    background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", 
    borderColor: "#2563eb",
    color: "white",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
  },
  btnStart: { 
    background: "linear-gradient(135deg, #10b981, #059669)", 
    borderColor: "#059669",
    color: "white",
    boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
    padding: "14px 24px",
    fontSize: 16,
    fontWeight: 600,
  },
  btnDanger: { 
    background: "linear-gradient(135deg, #ef4444, #dc2626)", 
    borderColor: "#dc2626",
    color: "white",
    boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)",
  },
  statusError: { 
    color: "#fca5a5", 
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
  },
  statusSuccess: { 
    color: "#bbf7d0", 
    background: "rgba(34, 197, 94, 0.1)",
    border: "1px solid rgba(34, 197, 94, 0.3)",
  },
  statusInfo: { 
    color: "#bfdbfe", 
    background: "rgba(59, 130, 246, 0.1)",
    border: "1px solid rgba(59, 130, 246, 0.3)",
  },
  progressOuter: {
    height: 12,
    background: "#0b1426",
    border: "1px solid #1f2937",
    borderRadius: 999,
    overflow: "hidden",
    boxShadow: "inset 0 2px 4px rgba(0,0,0,0.1)",
  },
  progressInner: {
    display: "block", 
    height: "100%", 
    width: "0%",
    background: "linear-gradient(90deg, #10b981, #059669)", 
    transition: "width .3s ease",
    borderRadius: 999,
  },
  meta: { color: "#94a3b8", fontSize: 12 },
};

/** ----------------- Helpers ----------------- */
function parseExts(extInput: string) {
  return extInput.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}
function parseTerms(termsInput: string) {
  return termsInput.split(",").map((s) => s.trim()).filter(Boolean);
}
function findMatches(text: string, terms: string[], L: number, maxPerTerm: number): Hit[] {
  const hits: Hit[] = [];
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
      pos = i + q.length; count++;
      if (count >= maxPerTerm) break;
      if (hits.length >= 2000) break;
    }
    if (hits.length >= 2000) break;
  }
  return hits;
}
