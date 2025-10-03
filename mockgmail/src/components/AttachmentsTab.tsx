import React from "react";
import { useMemo, useState } from "react";
import { MOCK_ATTACHMENTS } from "../data";
import type { Attachment } from "../types";
import "./attachments.css";

function bytesLabel(sizeKB: number) {
  if (sizeKB < 1024) return `${sizeKB} KB`;
  const mb = sizeKB / 1024;
  return `${mb.toFixed(1)} MB`;
}

function fileEmoji(type: string) {
  const t = type.toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "svg", "webp"].includes(t)) return "🖼️";
  if (["pdf"].includes(t)) return "📄";
  if (["doc", "docx"].includes(t)) return "📝";
  if (["xls", "xlsx", "csv"].includes(t)) return "📊";
  if (["ppt", "pptx"].includes(t)) return "📈";
  if (["ts", "tsx", "js", "jsx", "py", "java", "c", "cpp"].includes(t)) return "💻";
  return "📎";
}

export default function AttachmentsTab() {
  const [query, setQuery] = useState("");
  const [sender, setSender] = useState("");
  const [type, setType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [view, setView] = useState<"list" | "gallery">("list");
  const [sortBy, setSortBy] = useState<"date" | "name" | "size">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const senders = useMemo(
    () => Array.from(new Set(MOCK_ATTACHMENTS.map(a => a.sender))).sort(),
    []
  );
  const types = useMemo(
    () => Array.from(new Set(MOCK_ATTACHMENTS.map(a => a.type))).sort(),
    []
  );

  const filtered: Attachment[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    let out = MOCK_ATTACHMENTS.filter(a => {
      const nameMatch = q ? a.name.toLowerCase().includes(q) : true;
      const senderMatch = sender ? a.sender === sender : true;
      const typeMatch = type ? a.type === type : true;
      const d = new Date(a.dateISO);
      const startOk = start ? d >= start : true;
      const endOk = end ? d <= end : true;
      return nameMatch && senderMatch && typeMatch && startOk && endOk;
    });

    out.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "date") {
        cmp = new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime();
      } else if (sortBy === "name") {
        cmp = a.name.localeCompare(b.name);
      } else if (sortBy === "size") {
        cmp = a.sizeKB - b.sizeKB;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return out;
  }, [query, sender, type, startDate, endDate, sortBy, sortDir]);

  return (
    <div className="wrap">
      <aside className="sidebar">
        <h2 className="h2">Mailbox</h2>
        <nav className="nav">
          <button className="nav-btn">Inbox</button>
          <button className="nav-btn">Starred</button>
          <button className="nav-btn">Sent</button>
          <button className="nav-btn">Drafts</button>
          <div className="divider" />
          <button className="nav-btn active">📎 Attachments</button>
        </nav>

        <div className="filters">
          <h3 className="h3">Filters</h3>
          <input
            placeholder="Search by name…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="input"
          />
          <select value={sender} onChange={e => setSender(e.target.value)} className="input">
            <option value="">Any sender</option>
            {senders.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={type} onChange={e => setType(e.target.value)} className="input">
            <option value="">Any type</option>
            {types.map(t => (
              <option key={t} value={t}>{t.toUpperCase()}</option>
            ))}
          </select>
          <div className="date-grid">
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="input" />
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="input" />
          </div>
          {(sender || type || startDate || endDate || query) && (
            <button
              onClick={() => { setQuery(""); setSender(""); setType(""); setStartDate(""); setEndDate(""); }}
              className="link"
            >
              Clear filters
            </button>
          )}
        </div>
      </aside>

      <main className="main">
        <div className="toolbar">
          <div>
            <h2 className="title">Attachments</h2>
            <div className="muted">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</div>
          </div>
          <div className="toolbar-right">
            <label className="muted">Sort by&nbsp;</label>
            <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="input small">
              <option value="date">Date</option>
              <option value="name">Name</option>
              <option value="size">Size</option>
            </select>
            <button onClick={() => setSortDir(d => (d === "asc" ? "desc" : "asc"))} className="btn">
              {sortDir === "asc" ? "↑" : "↓"}
            </button>
            <div className="seg">
              <button className={`seg-btn ${view === "list" ? "on" : ""}`} onClick={() => setView("list")}>List</button>
              <button className={`seg-btn ${view === "gallery" ? "on" : ""}`} onClick={() => setView("gallery")}>Gallery</button>
            </div>
          </div>
        </div>

        {view === "list" ? (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th><th>Sender</th><th>Type</th><th>Size</th><th>Date</th><th>Conversation</th><th>View Email</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>
                    <div className="namecell">
                      <span className="emoji">{fileEmoji(a.type)}</span>
                      <span className="bold">{a.name}</span>
                    </div>
                  </td>
                  <td>{a.sender}</td>
                  <td className="upper">{a.type}</td>
                  <td>{bytesLabel(a.sizeKB)}</td>
                  <td>{new Date(a.dateISO).toLocaleDateString()}</td>
                  <td className="truncate" title={a.conversationSubject}>{a.conversationSubject}</td>
                  <td><a href={a.emailLink} className="btn small">Open</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="grid">
            {filtered.map(a => (
              <div key={a.id} className="card">
                <div className="card-emoji">{fileEmoji(a.type)}</div>
                <div className="bold truncate" title={a.name}>{a.name}</div>
                <div className="muted">{a.type.toUpperCase()} • {bytesLabel(a.sizeKB)}</div>
                <div className="muted">{new Date(a.dateISO).toLocaleDateString()}</div>
                <div className="muted truncate" title={a.conversationSubject}>{a.conversationSubject}</div>
                <a href={a.emailLink} className="btn small">View email</a>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
