import { API_ORIGIN } from "../config";
import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } }
}
const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }
}

const BASE = `${API_ORIGIN}/api`
const headers = (token) => ({ Authorization: `Token ${token}`, "Content-Type": "application/json" })

const CATEGORIES = [
  { value: "all",       label: "All" },
  { value: "glassware",  label: "Glassware" },
  { value: "tableware",  label: "Tableware" },
  { value: "furniture",  label: "Furniture" },
  { value: "linen",      label: "Linen" },
  { value: "equipment",  label: "Equipment" },
  { value: "other",      label: "Other" },
]

const CATEGORY_EMOJI = {
  glassware: "🥂",
  tableware: "🍽️",
  furniture: "🪑",
  linen: "🛏️",
  equipment: "⚙️",
  other: "📦",
}

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700&display=swap');

  .vi-root { font-family: 'DM Sans', sans-serif; min-height: 100vh; background: #0d0d0d; color: #e0e0e0; padding-top: 88px; }
  .vi-inner { max-width: 1200px; margin: 0 auto; padding: 32px 24px 80px; }

  .vi-header { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 16px; }
  .vi-title { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 700; color: #fff; letter-spacing: -0.02em; }
  .vi-subtitle { font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 4px; }

  .vi-filters { display: flex; gap: 4px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 4px; flex-wrap: wrap; margin-bottom: 24px; }
  .vi-filter-btn { padding: 6px 14px; border-radius: 6px; border: none; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 500; cursor: pointer; transition: all .2s; color: rgba(255,255,255,0.4); background: transparent; }
  .vi-filter-btn.active { background: #2E75B6; color: #fff; }

  .btn-primary { display:flex; align-items:center; gap:6px; padding:9px 18px; background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.15); border-radius:8px; color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; cursor:pointer; transition:background .2s; }
  .btn-primary:hover { background:rgba(255,255,255,0.2); }
  .btn-secondary { padding: 9px 18px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.1); background: transparent; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; }

  .vi-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:10px; padding:16px; transition:border-color .2s, box-shadow .2s; position:relative; }
  .vi-card:hover { border-color:rgba(255,255,255,0.2); box-shadow:0 4px 20px rgba(0,0,0,0.3); }
  .vi-card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
  .vi-card-name { font-size:15px; font-weight:500; color:#f0f0f0; margin-bottom:2px; }
  .vi-card-sub { font-size:12px; color:rgba(255,255,255,0.35); margin-bottom:8px; }
  .vi-card-location { font-size: 11px; color: rgba(255,255,255,0.3); margin-top: 6px; display: flex; align-items: center; gap: 4px; }
  .vi-card-qty { font-size:13px; color:#c0c0c0; margin-top: 6px; }
  .vi-logo { width:52px; height:52px; display:flex; align-items:center; justify-content:center; border-radius:10px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.06); overflow:hidden; flex-shrink:0; font-size: 22px; }
  .vi-logo img { width:100%; height:100%; object-fit:contain; padding:4px; }

  .low-badge { font-size:10px; background:rgba(239,68,68,0.15); color:#fca5a5; padding:2px 8px; border-radius:20px; border:1px solid rgba(239,68,68,0.25); }
  .stock-badge { font-size:10px; background:rgba(74,222,128,0.12); color:#86efac; padding:2px 8px; border-radius:20px; border:1px solid rgba(74,222,128,0.25); }
  .damaged-badge { font-size:10px; background:rgba(239,68,68,0.15); color:#fca5a5; padding:2px 8px; border-radius:20px; border:1px solid rgba(239,68,68,0.25); margin-left: 6px; }
  .vi-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }

  .vi-actions { display:flex; gap:6px; margin-top:12px; }
  .btn-edit { padding:5px 12px; border-radius:5px; border:1px solid rgba(255,255,255,0.15); background:transparent; color:rgba(255,255,255,0.6); font-family:'DM Sans',sans-serif; font-size:12px; cursor:pointer; transition:all .2s; }
  .btn-edit:hover { background:rgba(255,255,255,0.1); color:#fff; }
  .btn-delete { padding:5px 12px; border-radius:5px; border:1px solid rgba(239,68,68,0.2); background:transparent; color:#f87171; font-family:'DM Sans',sans-serif; font-size:12px; cursor:pointer; transition:all .2s; }
  .btn-delete:hover { background:rgba(239,68,68,0.1); }

  .vi-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; gap: 14px; color: rgba(255,255,255,0.2); }
  .vi-empty-icon { font-size: 48px; }
  .vi-empty-text { font-size: 14px; }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.75); backdrop-filter: blur(4px); z-index: 200; display: flex; align-items: center; justify-content: center; animation: fadeIn .2s ease; }
  .modal-box { background:#111117; border:1px solid rgba(255,255,255,0.08); border-radius:14px; padding:28px; width:480px; max-width:95vw; max-height: 85vh; overflow-y: auto; animation:slideUp .25s cubic-bezier(0.34,1.56,0.64,1); }
  .modal-title { font-size:17px; font-weight:500; color:#f0f0f0; margin-bottom:20px; }
  .modal-field { margin-bottom:14px; }
  .modal-label { display:block; font-size:11px; color:rgba(255,255,255,0.35); letter-spacing:.1em; text-transform:uppercase; margin-bottom:6px; }
  .modal-input, .modal-select, .modal-textarea { width:100%; padding:10px 12px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); border-radius:7px; color:#e0e0e0; font-family:'DM Sans',sans-serif; font-size:14px; outline:none; transition:border-color .2s; box-sizing:border-box; }
  .modal-input:focus, .modal-select:focus, .modal-textarea:focus { border-color:rgba(255,255,255,0.3); }
  .modal-textarea { resize: vertical; min-height: 60px; }
  .modal-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
  .modal-actions { display:flex; gap:8px; justify-content:flex-end; margin-top:20px; }

  :root.light .vi-root { background: #f4f4f8 !important; color: #1a1a2e; }
  :root.light .vi-title { color: #1a1a2e; }
  :root.light .vi-card { background: #fff; border-color: rgba(0,0,0,0.08); }
  :root.light .vi-card:hover { border-color: rgba(0,0,0,0.2); box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  :root.light .vi-card-name { color: #1a1a2e; }
  :root.light .vi-card-sub { color: rgba(0,0,0,0.4); }
  :root.light .vi-card-qty { color: #444; }
  :root.light .vi-filters { background: #fff; border-color: rgba(0,0,0,0.1); }
  :root.light .vi-filter-btn { color: rgba(0,0,0,0.4); }
  :root.light .vi-filter-btn.active { color: #fff; }
  :root.light .btn-edit { border-color: rgba(0,0,0,0.15); color: rgba(0,0,0,0.6); }
  :root.light .modal-box { background: #fff; border-color: rgba(0,0,0,0.08); }
  :root.light .modal-title { color: #1a1a2e; }
  :root.light .modal-input, :root.light .modal-select, :root.light .modal-textarea { background: #f8f8fc; border-color: rgba(0,0,0,0.1); color: #1a1a2e; }

  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  @keyframes slideUp { from{opacity:0;transform:translateY(16px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
`

const EMPTY_FORM = {
  name: "", category: "other", subcategory: "",
  total_quantity: 0, available_quantity: 0, in_use_quantity: 0, damaged_quantity: 0,
  location: "", unit: "pieces", min_stock: 0, notes: "", image_url: "",
}

function ItemModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || EMPTY_FORM)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const isEdit = !!initial

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h2 className="modal-title">{isEdit ? "Edit Item" : "Add Item"}</h2>

        <div className="modal-field">
          <label className="modal-label">Name *</label>
          <input className="modal-input" placeholder="e.g. Wine Glasses" value={form.name} onChange={e => set("name", e.target.value)} />
        </div>

        <div className="modal-row">
          <div className="modal-field">
            <label className="modal-label">Category</label>
            <select className="modal-select" value={form.category} onChange={e => set("category", e.target.value)}>
              {CATEGORIES.filter(c => c.value !== "all").map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="modal-field">
            <label className="modal-label">Subcategory</label>
            <input className="modal-input" placeholder="e.g. Wine Glasses" value={form.subcategory} onChange={e => set("subcategory", e.target.value)} />
          </div>
        </div>

        <div className="modal-row">
          <div className="modal-field">
            <label className="modal-label">Location</label>
            <input className="modal-input" placeholder="e.g. Bar, Storage Room A" value={form.location} onChange={e => set("location", e.target.value)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">Unit</label>
            <input className="modal-input" placeholder="pieces, sets, cases..." value={form.unit} onChange={e => set("unit", e.target.value)} />
          </div>
        </div>

        <div className="modal-row">
          <div className="modal-field">
            <label className="modal-label">Total Quantity</label>
            <input className="modal-input" type="number" min="0" value={form.total_quantity} onChange={e => set("total_quantity", parseInt(e.target.value) || 0)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">Available Quantity</label>
            <input className="modal-input" type="number" min="0" value={form.available_quantity} onChange={e => set("available_quantity", parseInt(e.target.value) || 0)} />
          </div>
        </div>

        <div className="modal-row">
          <div className="modal-field">
            <label className="modal-label">In Use Quantity</label>
            <input className="modal-input" type="number" min="0" value={form.in_use_quantity} onChange={e => set("in_use_quantity", parseInt(e.target.value) || 0)} />
          </div>
          <div className="modal-field">
            <label className="modal-label">Damaged Quantity</label>
            <input className="modal-input" type="number" min="0" value={form.damaged_quantity} onChange={e => set("damaged_quantity", parseInt(e.target.value) || 0)} />
          </div>
        </div>

        <div className="modal-field">
          <label className="modal-label">Min Stock</label>
          <input className="modal-input" type="number" min="0" value={form.min_stock} onChange={e => set("min_stock", parseInt(e.target.value) || 0)} />
        </div>

        <div className="modal-field">
          <label className="modal-label">Image URL</label>
          <input className="modal-input" placeholder="https://..." value={form.image_url} onChange={e => set("image_url", e.target.value)} />
        </div>

        <div className="modal-field">
          <label className="modal-label">Notes</label>
          <textarea className="modal-textarea" value={form.notes} onChange={e => set("notes", e.target.value)} />
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { if (form.name.trim()) { onSave(form); onClose() } }}>
            {isEdit ? "Save Changes" : "Add Item"}
          </button>
        </div>
      </div>
    </div>
  )
}

function ItemCard({ item, onEdit, onDelete, canEdit }) {
  const [imgError, setImgError] = useState(false)
  const isLow = item.available_quantity <= item.min_stock
  const hasDamaged = item.damaged_quantity > 0
  const toAbsolute = (url) => url?.startsWith('/media/') ? `${API_ORIGIN}${url}` : url
  const displayImg = toAbsolute(item.image_url)

  return (
    <motion.div className="vi-card" variants={cardVariants} whileHover={{ y: -3, boxShadow: "0 8px 28px rgba(0,0,0,0.4)", transition: { duration: 0.2 } }}>
      <div className="vi-card-top">
        <div>
          <div className="vi-card-name">{item.name}</div>
          {item.subcategory && <div className="vi-card-sub">{item.subcategory}</div>}
        </div>
        <div className="vi-logo">
          {displayImg && !imgError ? (
            <img src={displayImg} alt={item.name} onError={() => setImgError(true)} />
          ) : (
            <span>{CATEGORY_EMOJI[item.category] || "📦"}</span>
          )}
        </div>
      </div>

      {item.location && <div className="vi-card-location">📍 {item.location}</div>}
      <div className="vi-card-qty">{item.available_quantity} / {item.total_quantity} {item.unit}</div>

      <div className="vi-badges">
        {isLow ? <span className="low-badge">Low Stock</span> : <span className="stock-badge">In Stock</span>}
        {hasDamaged && <span className="damaged-badge">{item.damaged_quantity} damaged</span>}
      </div>

      {canEdit && (
        <div className="vi-actions">
          <button className="btn-edit" onClick={() => onEdit(item)}>Edit</button>
          <button className="btn-delete" onClick={() => onDelete(item.id)}>Delete</button>
        </div>
      )}
    </motion.div>
  )
}

export default function Items({ token, role }) {
  const [items, setItems] = useState([])
  const [category, setCategory] = useState("all")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [loading, setLoading] = useState(false)

  const h = headers(token)
  const canEdit = ['admin', 'beverage_manager', 'chef'].includes(role)

  const fetchItems = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BASE}/items/`, { headers: h })
      const data = await res.json()
      setItems(Array.isArray(data) ? data : [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { if (token) fetchItems() }, [token])

  const createItem = async (data) => {
    const res = await fetch(`${BASE}/items/`, { method: "POST", headers: h, body: JSON.stringify(data) })
    const item = await res.json()
    if (item?.id) setItems(prev => [...prev, item])
  }

  const updateItem = async (id, data) => {
    const res = await fetch(`${BASE}/items/${id}/`, { method: "PUT", headers: h, body: JSON.stringify(data) })
    const item = await res.json()
    if (item?.id) setItems(prev => prev.map(i => i.id === id ? item : i))
  }

  const deleteItem = async (id) => {
    await fetch(`${BASE}/items/${id}/`, { method: "DELETE", headers: h })
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const filteredItems = category === "all" ? items : items.filter(i => i.category === category)

  return (
    <div className="vi-root">
      <style>{STYLES}</style>
      <div className="vi-inner">
        <div className="vi-header">
          <div>
            <div className="vi-title">📦 Items</div>
            <div className="vi-subtitle">Glassware, tableware, furniture, linen & equipment inventory</div>
          </div>
          {canEdit && (
            <button className="btn-primary" onClick={() => { setEditingItem(null); setModalOpen(true) }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Item
            </button>
          )}
        </div>

        <div className="vi-filters">
          {CATEGORIES.map(c => (
            <button key={c.value} className={`vi-filter-btn ${category === c.value ? "active" : ""}`} onClick={() => setCategory(c.value)}>
              {c.label}
            </button>
          ))}
        </div>

        {loading && <p style={{ color: "rgba(255,255,255,0.3)", textAlign: "center", padding: "40px" }}>Loading...</p>}

        {!loading && filteredItems.length > 0 && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filteredItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                canEdit={canEdit}
                onEdit={(i) => { setEditingItem(i); setModalOpen(true) }}
                onDelete={deleteItem}
              />
            ))}
          </motion.div>
        )}

        {!loading && filteredItems.length === 0 && (
          <div className="vi-empty">
            <div className="vi-empty-icon">📦</div>
            <div className="vi-empty-text">No items found.</div>
          </div>
        )}
      </div>

      {modalOpen && (
        <ItemModal
          initial={editingItem}
          onClose={() => setModalOpen(false)}
          onSave={(data) => editingItem ? updateItem(editingItem.id, data) : createItem(data)}
        />
      )}
    </div>
  )
}
