import { useState, useEffect, useRef, useCallback } from 'react'
import { DOC_DATA } from './data.js'
import { exportDocx, exportPDF } from './export.js'

const LS_KEY = 'mpc_doc_v2'
const load = () => { try { const s = localStorage.getItem(LS_KEY); return s ? JSON.parse(s) : null } catch { return null } }
const save = (d) => { try { localStorage.setItem(LS_KEY, JSON.stringify(d)) } catch {} }
function deepClone(o) { return JSON.parse(JSON.stringify(o)) }

// ── Editable ──────────────────────────────────────────────────────────────────
function Editable({ value, onChange, editing, mono, multiline, style }) {
  if (!editing) return (
    <span style={{ fontFamily: mono ? 'JetBrains Mono, monospace' : undefined, ...style }}>{value}</span>
  )
  if (multiline) return (
    <textarea
      defaultValue={value}
      onBlur={e => onChange(e.target.value)}
      rows={2}
      style={{ fontFamily: mono ? 'JetBrains Mono, monospace' : undefined, resize: 'vertical', ...style }}
    />
  )
  return (
    <input
      defaultValue={value}
      onBlur={e => onChange(e.target.value)}
      onKeyDown={e => e.key === 'Enter' && e.target.blur()}
      style={{ fontFamily: mono ? 'JetBrains Mono, monospace' : undefined, ...style }}
    />
  )
}

// ── Tag ───────────────────────────────────────────────────────────────────────
function Tag({ v }) {
  const map = {
    text:   ['#EEF2FF','#60A5FA'],
    date:   ['rgba(232,93,38,0.15)','#E85D26'],
    number: ['rgba(34,197,94,0.12)','#22C55E'],
    select: ['rgba(255,255,255,0.07)','#8B90A7'],
  }
  const [bg, color] = map[v] || map.select
  return <span style={{ background: bg, color, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>{v}</span>
}

// ── InfoCard ──────────────────────────────────────────────────────────────────
function InfoCard({ label, value, mono, editing, onChange, full }) {
  return (
    <div style={{
      background: 'var(--card)', borderRadius: 8,
      borderLeft: '3px solid var(--orange)', padding: '10px 14px',
      gridColumn: full ? '1 / -1' : undefined,
    }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 5 }}>{label}</div>
      <Editable value={value} mono={mono} editing={editing} onChange={onChange}
        style={{ fontSize: 12, color: 'var(--text)', wordBreak: 'break-all', display: 'block', fontFamily: mono ? 'JetBrains Mono, monospace' : undefined }} />
    </div>
  )
}

// ── DataTable ─────────────────────────────────────────────────────────────────
function DataTable({ headers, rows, editing, onCell }) {
  const typeCol = headers.length <= 3 && (headers[1] === 'Tipo' || headers[1] === 'tipo')
  return (
    <div style={{ overflowX: 'auto', borderRadius: 8, border: '1px solid var(--border2)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: 'var(--surface)' }}>
            {headers.map((h, i) => (
              <th key={i} style={{ padding: '9px 12px', textAlign: 'left', color: 'var(--text2)', fontWeight: 600, fontSize: 11, letterSpacing: '0.5px', whiteSpace: 'nowrap', borderBottom: '1px solid var(--border2)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
              {row.map((cell, ci) => (
                <td key={ci} style={{ padding: '8px 12px', color: 'var(--text)', verticalAlign: 'top' }}>
                  {(ci === 1 && typeCol && ['text','date','number','select'].includes(cell)) ? (
                    <Tag v={cell} />
                  ) : (
                    <Editable value={cell} editing={editing} onChange={v => onCell(ri, ci, v)}
                      mono={cell.startsWith('http') || (cell.length > 20 && cell.includes('_'))}
                      style={{ fontSize: 13, color: cell.startsWith('http') || cell.includes('/') ? 'var(--orange)' : 'var(--text)' }} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── WorkflowCard ──────────────────────────────────────────────────────────────
function WorkflowCard({ name, path, desc, editing, onChange }) {
  return (
    <div style={{ background: 'var(--card)', borderRadius: 8, padding: '14px 16px', borderLeft: '3px solid var(--orange)', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
        <div style={{ fontWeight: 700, color: 'var(--white)', fontSize: 13, paddingRight: 80, flex: 1 }}>
          <Editable value={name} editing={editing} onChange={v => onChange('name', v)} style={{ fontWeight: 700, color: 'var(--white)', fontSize: 13 }} />
        </div>
        <span style={{ background: 'var(--green2)', color: 'var(--green)', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap', flexShrink: 0 }}>● Publicado</span>
      </div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'var(--orange)', marginBottom: 6 }}>
        <Editable value={path} editing={editing} mono onChange={v => onChange('path', v)} style={{ fontSize: 11, color: 'var(--orange)', fontFamily: 'JetBrains Mono, monospace' }} />
      </div>
      <Editable value={desc} editing={editing} onChange={v => onChange('desc', v)} multiline
        style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }} />
    </div>
  )
}

// ── FlowStep ──────────────────────────────────────────────────────────────────
function FlowStep({ text, note, indent, color, editing, onChange }) {
  const dot = color === 'green' ? 'var(--green)' : color === 'muted' ? 'var(--text3)' : 'var(--orange)'
  return (
    <div style={{ display: 'flex', gap: 10, paddingLeft: indent ? 28 : 0, marginBottom: 8, alignItems: 'flex-start' }}>
      <div style={{ width: 7, height: 7, minWidth: 7, borderRadius: '50%', background: dot, marginTop: 7 }} />
      <div style={{ flex: 1 }}>
        <Editable value={text} editing={editing} onChange={onChange} style={{ fontSize: 13, color: 'var(--text)', display: 'block' }} />
        {note && <span style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginTop: 2 }}>{note}</span>}
      </div>
    </div>
  )
}

// ── PendingItem ───────────────────────────────────────────────────────────────
function PendingItem({ text, done, editing, onChange, onToggle }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
      <div onClick={onToggle} style={{
        width: 18, height: 18, minWidth: 18, marginTop: 2, cursor: 'pointer',
        border: `2px solid ${done ? 'var(--green)' : 'var(--orange)'}`,
        borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: done ? 'var(--green)' : 'transparent', transition: 'all 0.2s',
      }}>
        {done && <span style={{ color: '#fff', fontSize: 11 }}>✓</span>}
      </div>
      <Editable value={text} editing={editing} onChange={onChange}
        style={{ fontSize: 13, color: done ? 'var(--text3)' : 'var(--text)', textDecoration: done ? 'line-through' : 'none' }} />
    </div>
  )
}

// ── ObsBox ────────────────────────────────────────────────────────────────────
function ObsBox({ title, text, editing, onT, onV }) {
  return (
    <div style={{ background: 'rgba(232,93,38,0.06)', border: '1px solid rgba(232,93,38,0.2)', borderRadius: 8, padding: '12px 14px' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--orange)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 6 }}>
        <Editable value={title} editing={editing} onChange={onT} style={{ fontSize: 10 }} />
      </div>
      <Editable value={text} editing={editing} mono onChange={onV} multiline
        style={{ fontSize: 12, color: 'rgba(255,200,160,0.9)', lineHeight: 1.5, fontFamily: 'JetBrains Mono, monospace' }} />
    </div>
  )
}

// ── AddRowButton ──────────────────────────────────────────────────────────────
function AddRowButton({ onClick }) {
  return (
    <button onClick={onClick} style={{
      marginTop: 6, padding: '4px 12px', background: 'transparent',
      border: '1px dashed var(--border2)', borderRadius: 6, color: 'var(--text3)',
      fontSize: 11, cursor: 'pointer', width: '100%',
    }}>+ Adicionar linha</button>
  )
}

// ── SectionCard ───────────────────────────────────────────────────────────────
function SectionCard({ section, editing, onUpdate, onAddContent }) {
  const upd = (path, val) => onUpdate(section.id, path, val)

  return (
    <div id={`sec-${section.id}`} className="section-card" style={{
      background: 'var(--surface)', borderRadius: 12, padding: '28px 32px',
      border: '1px solid var(--border)', marginBottom: 20,
    }}>
      {/* header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 32, height: 32, background: 'var(--orange)', color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
          {section.num}
        </div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--white)' }}>{section.title}</h2>
      </div>

      {section.subsections.map((sub, si) => (
        <div key={si} style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--orange)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
            {sub.title}
          </div>

          {/* Cards */}
          {sub.cards && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
              {sub.cards.map((c, ci) => (
                <InfoCard key={ci} {...c} editing={editing} onChange={v => upd([si, 'cards', ci, 'value'], v)} />
              ))}
            </div>
          )}

          {/* Table */}
          {sub.table && (
            <>
              <DataTable
                headers={sub.table.headers} rows={sub.table.rows} editing={editing}
                onCell={(ri, ci, v) => upd([si, 'table', 'rows', ri, ci], v)}
              />
              {editing && (
                <AddRowButton onClick={() => {
                  const newRow = sub.table.headers.map(() => 'Novo valor')
                  const newRows = [...sub.table.rows, newRow]
                  upd([si, 'table', 'rows'], newRows)
                }} />
              )}
            </>
          )}

          {/* Flow */}
          {sub.flow && (
            <div style={{ background: 'var(--card)', borderRadius: 8, padding: '16px 20px' }}>
              {sub.flow.map((step, fi) => (
                <FlowStep key={fi} {...step} editing={editing} onChange={v => upd([si, 'flow', fi, 'text'], v)} />
              ))}
              {editing && (
                <button onClick={() => upd([si, 'flow'], [...sub.flow, { text: 'Novo passo', indent: false }])}
                  style={{ marginTop: 8, padding: '3px 10px', background: 'transparent', border: '1px dashed var(--border2)', borderRadius: 5, color: 'var(--text3)', fontSize: 11, cursor: 'pointer' }}>
                  + Adicionar passo
                </button>
              )}
            </div>
          )}

          {/* Workflows */}
          {sub.workflows && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {sub.workflows.map((w, wi) => (
                <WorkflowCard key={wi} {...w} editing={editing} onChange={(f, v) => upd([si, 'workflows', wi, f], v)} />
              ))}
              {editing && (
                <button onClick={() => upd([si, 'workflows'], [...sub.workflows, { name: 'Novo Workflow', path: '/webhook/novo', desc: 'Descrição do workflow.' }])}
                  style={{ padding: '6px 12px', background: 'transparent', border: '1px dashed var(--border2)', borderRadius: 8, color: 'var(--text3)', fontSize: 12, cursor: 'pointer' }}>
                  + Adicionar workflow
                </button>
              )}
            </div>
          )}

          {/* Pending */}
          {sub.pending && (
            <div>
              {sub.pending.map((p, pi) => {
                const text = typeof p === 'object' ? p.text : p
                const done = typeof p === 'object' ? !!p.done : false
                return (
                  <PendingItem key={pi} text={text} done={done} editing={editing}
                    onChange={v => upd([si, 'pending', pi, typeof p === 'object' ? 'text' : 0], v)}
                    onToggle={() => upd([si, 'pending', pi], { text, done: !done })} />
                )
              })}
              {editing && (
                <button onClick={() => upd([si, 'pending'], [...sub.pending, { text: 'Novo item pendente', done: false }])}
                  style={{ marginTop: 8, padding: '4px 12px', background: 'transparent', border: '1px dashed var(--border2)', borderRadius: 6, color: 'var(--text3)', fontSize: 11, cursor: 'pointer', width: '100%' }}>
                  + Adicionar item
                </button>
              )}
            </div>
          )}

          {/* Obs */}
          {sub.obs && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {sub.obs.map((o, oi) => (
                <ObsBox key={oi} {...o} editing={editing}
                  onT={v => upd([si, 'obs', oi, 'title'], v)}
                  onV={v => upd([si, 'obs', oi, 'text'], v)} />
              ))}
              {editing && (
                <button onClick={() => upd([si, 'obs'], [...sub.obs, { title: 'Nova observação', text: 'Conteúdo da observação.' }])}
                  style={{ padding: '4px 12px', background: 'transparent', border: '1px dashed var(--border2)', borderRadius: 6, color: 'var(--text3)', fontSize: 11, cursor: 'pointer' }}>
                  + Adicionar observação
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [doc, setDoc] = useState(() => load() || deepClone(DOC_DATA))
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [exporting, setExporting] = useState(null)
  const [activeSection, setActiveSection] = useState(doc.sections[0]?.id)

  useEffect(() => { save(doc) }, [doc])

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id.replace('sec-', '')) })
    }, { rootMargin: '-10% 0px -70% 0px' })
    doc.sections.forEach(s => { const el = document.getElementById(`sec-${s.id}`); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [doc.sections])

  const handleSave = () => { save(doc); setSaved(true); setTimeout(() => setSaved(false), 2000) }
  const handleReset = () => { if (confirm('Restaurar conteúdo original?')) { const f = deepClone(DOC_DATA); setDoc(f); save(f) } }

  const handleExportDocx = async () => {
    setExporting('docx')
    try { await exportDocx(doc) } finally { setExporting(null) }
  }

  const handleUpdate = useCallback((sectionId, path, value) => {
    setDoc(prev => {
      const next = deepClone(prev)
      const si = next.sections.findIndex(s => s.id === sectionId)
      if (si === -1) return prev
      let cur = next.sections[si].subsections
      const parts = Array.isArray(path) ? path : [path]
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]]
      cur[parts[parts.length - 1]] = value
      return next
    })
  }, [])

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── SIDEBAR ── */}
      <nav className="no-print sidebar" style={{
        width: 'var(--sidebar-w)', flexShrink: 0, position: 'fixed', top: 0, left: 0,
        height: '100vh', overflowY: 'auto', background: 'var(--surface)',
        borderRight: '1px solid var(--border)', padding: '20px 0', zIndex: 50,
      }}>
        {/* Brand */}
        <div style={{ padding: '0 16px 20px', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontWeight: 900, fontSize: 18, color: '#fff', letterSpacing: '-0.5px' }}>
              r<span style={{ color: 'var(--orange)' }}>v</span>ops
            </span>
            <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>Docs</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text2)' }}>
            <span style={{ color: 'var(--orange)', fontWeight: 600 }}>Maria Pia Casa</span>
            <span style={{ color: 'var(--text3)' }}> · Template</span>
          </div>
        </div>

        {/* Status */}
        <div style={{ padding: '0 16px 16px', marginBottom: 8, borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 9, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 6 }}>Status</div>
          <span style={{ background: 'var(--orange2)', color: 'var(--orange)', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>{doc.meta.status}</span>
        </div>

        {/* Nav */}
        <div style={{ padding: '4px 0' }}>
          <div style={{ fontSize: 9, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '1px', padding: '0 16px', marginBottom: 6 }}>Seções</div>
          {doc.sections.map(s => {
            const active = activeSection === s.id
            return (
              <button key={s.id} onClick={() => document.getElementById(`sec-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '8px 16px', background: active ? 'rgba(232,93,38,0.1)' : 'transparent',
                  border: 'none', borderRight: active ? '3px solid var(--orange)' : '3px solid transparent',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s',
                }}>
                <span style={{ fontSize: 11, color: active ? 'var(--text3)' : 'var(--text3)', fontWeight: 600, minWidth: 20 }}>{String(s.num).padStart(2, '0')}</span>
                <span style={{ fontSize: 12, color: active ? 'var(--orange)' : 'var(--text2)', fontWeight: active ? 700 : 400 }}>{s.title}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* ── MAIN ── */}
      <main className="main-wrap" style={{ marginLeft: 'var(--sidebar-w)', flex: 1, padding: '40px 40px 80px', maxWidth: '100%' }}>

        {/* Cover */}
        <div className="section-card cover-card" style={{
          background: 'var(--surface)', borderRadius: 12, padding: '48px 56px',
          marginBottom: 24, border: '1px solid var(--border)', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, background: 'radial-gradient(circle, rgba(232,93,38,0.12) 0%, transparent 65%)', borderRadius: '50%', pointerEvents: 'none' }} />
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(232,93,38,0.1)', border: '1px solid rgba(232,93,38,0.2)', borderRadius: 20, padding: '4px 12px', marginBottom: 24 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--orange)' }} />
            <span style={{ fontSize: 11, color: 'var(--orange)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>{doc.meta.platform} · Template</span>
          </div>
          <h1 style={{ fontSize: 40, fontWeight: 900, color: 'var(--white)', lineHeight: 1.1, marginBottom: 8 }}>
            Documentação<br /><span style={{ color: 'var(--orange)' }}>Técnica</span>
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text2)', maxWidth: 480, lineHeight: 1.7, marginBottom: 32 }}>
            Configurações e Integrações Rvops para o cliente {doc.meta.project}.
          </p>

          <div style={{ background: 'var(--card)', borderRadius: 8, border: '1px solid var(--border)', padding: '14px 20px' }}>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 10 }}>Identificação do projeto</div>
            <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
              {[['Nome do projeto', doc.meta.project], ['Plataforma', doc.meta.platform], ['Responsável técnico', doc.meta.responsible], ['Data', doc.meta.date]].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 9, color: 'var(--text3)', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 3 }}>{k}</div>
                  <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sections */}
        {doc.sections.map(section => (
          <SectionCard key={section.id} section={section} editing={editing} onUpdate={handleUpdate} />
        ))}

        <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--text3)', fontSize: 11 }}>
          Rvops · Documentação Técnica · {doc.meta.project} · {doc.meta.date}
        </div>
      </main>

      {/* ── FLOATING ACTIONS ── */}
      <div className="no-print" style={{
        position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 200,
      }}>
        {/* Editar */}
        <button onClick={() => setEditing(e => !e)} style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
          background: editing ? 'var(--orange)' : 'var(--card2)',
          border: `1px solid ${editing ? 'var(--orange)' : 'var(--border2)'}`,
          borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)', transition: 'all 0.2s',
        }}>
          <span>{editing ? '✏️' : '✏️'}</span>
          <span>{editing ? 'Editando' : 'Editar'}</span>
        </button>

        {editing && (
          <button onClick={handleSave} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
            background: saved ? 'rgba(34,197,94,0.2)' : 'var(--card2)',
            border: `1px solid ${saved ? 'var(--green)' : 'var(--border2)'}`,
            borderRadius: 8, color: saved ? 'var(--green)' : '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          }}>
            <span>💾</span><span>{saved ? 'Salvo!' : 'Salvar'}</span>
          </button>
        )}

        {/* PDF */}
        <button onClick={exportPDF} style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
          background: 'var(--card2)', border: '1px solid var(--border2)',
          borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}>
          <span>📄</span><span>Salvar PDF</span>
        </button>

        {/* DOCX */}
        <button onClick={handleExportDocx} disabled={exporting === 'docx'} style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
          background: 'var(--card2)', border: '1px solid var(--border2)',
          borderRadius: 8, color: exporting === 'docx' ? 'var(--text3)' : '#fff', fontSize: 13, fontWeight: 600,
          cursor: exporting ? 'wait' : 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}>
          <span>📝</span><span>{exporting === 'docx' ? 'Gerando...' : 'Baixar DOCX'}</span>
        </button>

        {/* Reset */}
        <button onClick={handleReset} style={{
          padding: '8px 14px', background: 'transparent',
          border: '1px solid var(--border)', borderRadius: 8,
          color: 'var(--text3)', fontSize: 11, cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}>↺ Reset</button>
      </div>
    </div>
  )
}
