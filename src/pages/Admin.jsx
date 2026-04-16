import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { translations } from '../i18n/translations';
import { productImages } from '../assets/productImages.js';
import {
  Users, ShoppingBag, Package, Image, Pencil, Trash2,
  Plus, X, Check, LogOut, Archive, TrendingUp, Eye,
  Clock, CheckCircle, XCircle, ChevronDown, ChevronUp,
} from 'lucide-react';

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin2024';

function useT() {
  const { lang } = useStore();
  return translations[lang];
}

/* ── stat card ── */
function StatCard({ icon, label, value, color }) {
  return (
    <div style={{
      background: 'var(--card)', borderRadius: 16, padding: '20px 24px',
      border: '1px solid var(--border)', boxShadow: 'var(--card-shadow)',
      display: 'flex', alignItems: 'center', gap: 16,
      animation: 'adminIn 0.4s ease both',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 14, background: color + '22',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <span style={{ color, fontSize: 22 }}>{icon}</span>
      </div>
      <div>
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 2 }}>{label}</div>
        <div style={{ fontSize: 26, fontWeight: 800 }}>{value}</div>
      </div>
    </div>
  );
}

/* ── status badge ── */
function StatusBadge({ status, t }) {
  const ta = t.admin;
  const map = {
    pending:   { label: ta.status_pending,   bg: 'rgba(255,149,0,.15)',  color: '#ff9500', icon: <Clock size={10}/> },
    done:      { label: ta.status_done,       bg: 'rgba(52,199,89,.15)',  color: '#34c759', icon: <CheckCircle size={10}/> },
    cancelled: { label: ta.status_cancelled,  bg: 'rgba(255,59,48,.15)', color: '#ff3b30', icon: <XCircle size={10}/> },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 980, fontSize: 11, fontWeight: 700,
      color: s.color, background: s.bg,
    }}>{s.icon}{s.label}</span>
  );
}

/* ── generic edit modal ── */
function EditModal({ title, fields, data, onSave, onClose }) {
  const [form, setForm] = useState(data || {});
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <button className="icon-btn" style={{ position: 'absolute', top: 16, right: 16 }} onClick={onClose}><X size={18}/></button>
        <h2 style={{ fontSize: 22 }}>{title}</h2>
        {fields.map(f => (
          <div className="form-group" key={f.key}>
            <label className="form-label">{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea className="contact-textarea" style={{ minHeight: 80 }} value={form[f.key] || ''} onChange={e => setForm({...form, [f.key]: e.target.value})} />
            ) : f.type === 'select' ? (
              <select className="form-input" value={form[f.key] || ''} onChange={e => setForm({...form, [f.key]: e.target.value})}>
                {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : f.type === 'checkbox' ? (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={!!form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.checked})} />
                <span style={{ fontSize: 14 }}>{f.checkLabel}</span>
              </label>
            ) : (
              <input className="form-input" type={f.type || 'text'} value={form[f.key] || ''} onChange={e => setForm({...form, [f.key]: e.target.value})} />
            )}
          </div>
        ))}
        <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => { onSave(form); onClose(); }}>
          Сохранить
        </button>
      </div>
    </div>
  );
}

/* ── order detail modal ── */
function OrderDetailModal({ order, onClose, onUpdate, t }) {
  const ta = t.admin;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 560, maxWidth: '96vw', maxHeight: '90vh', overflowY: 'auto' }}>
        <button className="icon-btn" style={{ position: 'absolute', top: 16, right: 16 }} onClick={onClose}><X size={18}/></button>
        <h2 style={{ fontSize: 20, marginBottom: 4 }}>#{String(order.id).slice(-6)}</h2>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 20 }}>
          {new Date(order.createdAt).toLocaleString()}
        </p>

        <StatusBadge status={order.status} t={t} />

        {/* Customer info */}
        <div style={{ background: 'var(--bg2)', borderRadius: 12, padding: '14px 16px', margin: '16px 0', fontSize: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>👤 {order.customer?.name}</div>
          <div style={{ color: 'var(--text2)' }}>📱 {order.customer?.phone}</div>
          <div style={{ color: 'var(--text2)' }}>📍 {order.customer?.address}</div>
        </div>

        {/* Items */}
        <div style={{ marginBottom: 16 }}>
          {order.items?.map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
              borderBottom: '1px solid var(--border)',
            }}>
              <img src={item.image || ''} alt={item.name} style={{
                width: 44, height: 44, objectFit: 'contain', borderRadius: 8, background: 'var(--bg2)',
              }} onError={e => e.target.style.display='none'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)' }}>× {item.qty}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--accent)' }}>${item.price * item.qty}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18, marginBottom: 20 }}>
          <span>{ta.total}:</span>
          <span style={{ color: 'var(--accent)' }}>${order.total}</span>
        </div>

        {/* Status changer */}
        <div style={{ display: 'flex', gap: 8 }}>
          {['pending','done','cancelled'].map(s => (
            <button key={s}
              onClick={() => { onUpdate(order.id, { status: s }); onClose(); }}
              style={{
                flex: 1, padding: '10px 8px', borderRadius: 10, border: 'none',
                fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all .2s',
                background: order.status === s ? 'var(--accent)' : 'var(--bg2)',
                color: order.status === s ? '#fff' : 'var(--text2)',
              }}>
              { s === 'pending' ? ta.status_pending : s === 'done' ? ta.status_done : ta.status_cancelled }
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Users Tab ── */
function UsersTab() {
  const { users, updateUser, deleteUser, register } = useStore();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const t = useT();

  return (
    <div>
      <div className="admin-header">
        <div className="admin-title">{t.admin.users} ({users.length})</div>
        <button className="btn-primary" style={{ width:'auto', display:'flex', alignItems:'center', gap:6, padding:'8px 16px' }} onClick={() => setAdding(true)}>
          <Plus size={14}/> {t.admin.add}
        </button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead><tr><th>ID</th><th>{t.auth.name}</th><th>Email</th><th>Role</th><th>{t.admin.date}</th><th>{t.admin.actions}</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ animation: 'adminIn 0.3s ease both' }}>
                <td style={{ color:'var(--text3)', fontSize:12 }}>{u.id}</td>
                <td style={{ fontWeight:600 }}>{u.name}</td>
                <td style={{ color:'var(--text2)' }}>{u.email}</td>
                <td><span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>{u.role}</span></td>
                <td style={{ color:'var(--text3)', fontSize:12 }}>{u.createdAt}</td>
                <td>
                  <button className="icon-btn" onClick={() => setEditing(u)}><Pencil size={14}/></button>
                  <button className="icon-btn danger" onClick={() => { if(confirm('Delete?')) deleteUser(u.id); }}><Trash2 size={14}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <EditModal title={t.admin.edit} data={editing}
        fields={[{key:'name',label:t.auth.name},{key:'email',label:'Email',type:'email'},{key:'password',label:t.auth.password,type:'password'},{key:'role',label:'Role',type:'select',options:[{value:'user',label:'User'},{value:'admin',label:'Admin'}]}]}
        onSave={d => updateUser(editing.id, d)} onClose={() => setEditing(null)} />}
      {adding && <EditModal title={t.admin.add} data={{ name:'', email:'', password:'', role:'user' }}
        fields={[{key:'name',label:t.auth.name},{key:'email',label:'Email',type:'email'},{key:'password',label:t.auth.password,type:'password'},{key:'role',label:'Role',type:'select',options:[{value:'user',label:'User'},{value:'admin',label:'Admin'}]}]}
        onSave={d => register(d.name, d.email, d.password)} onClose={() => setAdding(false)} />}
    </div>
  );
}

/* ── Orders Tab ── */
function OrdersTab({ filterStatus }) {
  const { orders, updateOrder, deleteOrder } = useStore();
  const [detail, setDetail] = useState(null);
  const t = useT();
  const ta = t.admin;

  const shown = filterStatus
    ? orders.filter(o => o.status === filterStatus)
    : orders.filter(o => o.status === 'pending' || !o.status);

  return (
    <div>
      <div className="admin-header">
        <div className="admin-title">
          {filterStatus === 'done' ? ta.delivered : filterStatus === 'cancelled' ? ta.archived : ta.orders}
          <span style={{ fontSize: 16, color: 'var(--text2)', marginLeft: 8 }}>({shown.length})</span>
        </div>
      </div>
      {shown.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text2)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
          <p>{ta.no_orders}</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead><tr>
              <th>{ta.order_id}</th><th>{ta.customer}</th><th>{ta.phone}</th>
              <th>{ta.address}</th><th>{ta.items}</th><th>{ta.total}</th>
              <th>{ta.status}</th><th>{ta.date}</th><th>{ta.actions}</th>
            </tr></thead>
            <tbody>
              {shown.map((o, i) => (
                <tr key={o.id} style={{ animation: `adminIn 0.3s ease ${i*0.04}s both` }}>
                  <td style={{ fontSize:12, color:'var(--text3)', fontWeight:600 }}>#{String(o.id).slice(-6)}</td>
                  <td style={{ fontWeight:600 }}>{o.customer?.name}</td>
                  <td style={{ color:'var(--text2)' }}>{o.customer?.phone}</td>
                  <td style={{ color:'var(--text2)', maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{o.customer?.address}</td>
                  <td style={{ color:'var(--text2)', fontSize:12 }}>{o.items?.map(i => `${i.name} ×${i.qty}`).join(', ').slice(0,60)}</td>
                  <td style={{ fontWeight:800, color:'var(--accent)' }}>${o.total}</td>
                  <td><StatusBadge status={o.status} t={t}/></td>
                  <td style={{ fontSize:12, color:'var(--text3)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td style={{ display:'flex', gap:4 }}>
                    <button className="icon-btn" onClick={() => setDetail(o)} title="Details"><Eye size={14}/></button>
                    <button className="icon-btn danger" onClick={() => { if(confirm('Delete?')) deleteOrder(o.id); }}><Trash2 size={14}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {detail && <OrderDetailModal order={detail} onClose={() => setDetail(null)} onUpdate={updateOrder} t={t} />}
    </div>
  );
}

/* ── Products Tab ── */
function ProductEditorModal({ initial, onSave, onClose }) {
  const isNew = !initial?.id;
  const [tab, setTab] = useState('info');
  const [imgTab, setImgTab] = useState('url');
  const [dragging, setDragging] = useState(false);
  const [imgPreview, setImgPreview] = useState(initial?.image || '');
  const [imgOk, setImgOk] = useState(true);
  const [urlInput, setUrlInput] = useState(initial?.image || '');
  const fileRef = useRef();

  const [form, setForm] = useState({ name:'', price:0, category:'iPhone', description:'', image:'', stock:0, featured:false, ...(initial||{}) });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleFile = file => {
    if (!file?.type.startsWith('image/')) return;
    const r = new FileReader();
    r.onload = e => { const src=e.target.result; setImgPreview(src); setUrlInput(src); set('image',src); setImgOk(true); };
    r.readAsDataURL(file);
  };
  const applyUrl = () => { set('image',urlInput); setImgPreview(urlInput); setImgOk(true); };

  const SVG_OPTIONS = [
    {key:'iphone-16-pro-max',label:'iPhone 16 Pro Max',emoji:'📱'},{key:'iphone-16-pro',label:'iPhone 16 Pro',emoji:'📱'},
    {key:'iphone-generic',label:'iPhone',emoji:'📱'},{key:'macbook-pro',label:'MacBook Pro',emoji:'💻'},
    {key:'macbook-air',label:'MacBook Air',emoji:'💻'},{key:'mac-mini',label:'Mac mini',emoji:'🖥'},
    {key:'imac',label:'iMac',emoji:'🖥'},{key:'ipad-pro',label:'iPad',emoji:'📲'},
    {key:'watch-ultra',label:'Watch Ultra',emoji:'⌚'},{key:'watch-series',label:'Watch Series',emoji:'⌚'},
    {key:'airpods-pro',label:'AirPods Pro',emoji:'🎧'},{key:'airpods-max',label:'AirPods Max',emoji:'🎧'},
    {key:'airpods-4',label:'AirPods 4',emoji:'🎧'},{key:'pencil',label:'Pencil Pro',emoji:'✏️'},
    {key:'keyboard',label:'Keyboard',emoji:'⌨️'},{key:'magsafe',label:'MagSafe',emoji:'🔌'},
    {key:'appletv',label:'Apple TV',emoji:'📺'},{key:'homepod',label:'HomePod mini',emoji:'🔊'},
  ];

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{ width:620, maxWidth:'96vw', maxHeight:'92vh', overflowY:'auto', padding:0, borderRadius:20 }}>
        <div style={{ padding:'24px 28px 0', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <h2 style={{ fontSize:20, fontWeight:700, marginBottom:2 }}>{isNew ? '➕ Добавить товар' : '✏️ Редактировать товар'}</h2>
            {!isNew && <p style={{ fontSize:13, color:'var(--text2)' }}>{initial.name}</p>}
          </div>
          <button className="icon-btn" onClick={onClose}><X size={18}/></button>
        </div>
        <div style={{ display:'flex', gap:4, margin:'16px 28px 0', background:'var(--bg2)', borderRadius:10, padding:4 }}>
          {[{id:'info',label:'📋 Информация'},{id:'image',label:'🖼 Изображение'}].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex:1, padding:'9px 8px', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer',
              background:tab===t.id?'var(--card)':'transparent', color:tab===t.id?'var(--text)':'var(--text3)',
              transition:'all .2s', boxShadow:tab===t.id?'var(--card-shadow)':'none',
            }}>{t.label}</button>
          ))}
        </div>
        <div style={{ padding:'20px 28px 28px' }}>
          {tab === 'info' && (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div className="form-group" style={{ margin:0 }}>
                <label className="form-label">Название</label>
                <input className="form-input" value={form.name} onChange={e=>set('name',e.target.value)} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="form-label">Цена ($)</label>
                  <input className="form-input" type="number" value={form.price} onChange={e=>set('price',e.target.value)} />
                </div>
                <div className="form-group" style={{ margin:0 }}>
                  <label className="form-label">В наличии (шт.)</label>
                  <input className="form-input" type="number" value={form.stock} onChange={e=>set('stock',e.target.value)} />
                </div>
              </div>
              <div className="form-group" style={{ margin:0 }}>
                <label className="form-label">Категория</label>
                <select className="form-input" value={form.category} onChange={e=>set('category',e.target.value)}>
                  {['iPhone','Mac','iPad','Watch','AirPods','TV','Аксессуары'].map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ margin:0 }}>
                <label className="form-label">Описание</label>
                <textarea className="contact-textarea" style={{ minHeight:80 }} value={form.description} onChange={e=>set('description',e.target.value)} />
              </div>
              <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', padding:'12px 14px', background:'var(--bg2)', borderRadius:12 }}>
                <input type="checkbox" checked={!!form.featured} onChange={e=>set('featured',e.target.checked)} style={{ width:16, height:16 }} />
                <div>
                  <div style={{ fontWeight:600, fontSize:14 }}>⭐ Рекомендуемый товар</div>
                  <div style={{ fontSize:12, color:'var(--text3)' }}>Показывать на главной</div>
                </div>
              </label>
            </div>
          )}
          {tab === 'image' && (
            <div>
              <div style={{ width:'100%', height:180, background:'var(--bg2)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16, overflow:'hidden', border:'2px dashed var(--border)' }}>
                {imgPreview ? <img src={imgPreview} alt="preview" style={{ maxHeight:160, maxWidth:'90%', objectFit:'contain', borderRadius:8 }} onLoad={()=>setImgOk(true)} onError={()=>setImgOk(false)} /> :
                  <div style={{ textAlign:'center', color:'var(--text3)' }}><span style={{ fontSize:48, display:'block' }}>🖼</span><span style={{ fontSize:13 }}>Предпросмотр</span></div>}
              </div>
              <div style={{ display:'flex', gap:4, marginBottom:16, background:'var(--bg2)', borderRadius:10, padding:4 }}>
                {[{id:'url',label:'🔗 URL'},{id:'upload',label:'📁 Файл'},{id:'svg',label:'🎨 SVG'}].map(t=>(
                  <button key={t.id} onClick={()=>setImgTab(t.id)} style={{
                    flex:1, padding:'8px 4px', border:'none', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer',
                    background:imgTab===t.id?'var(--card)':'transparent', color:imgTab===t.id?'var(--text)':'var(--text3)',
                  }}>{t.label}</button>
                ))}
              </div>
              {imgTab==='url' && (
                <div>
                  <label className="form-label">URL изображения</label>
                  <div style={{ display:'flex', gap:8 }}>
                    <input className="form-input" style={{ flex:1 }} value={urlInput} placeholder="https://..." onChange={e=>setUrlInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&applyUrl()} />
                    <button className="btn-primary" style={{ width:'auto', padding:'10px 16px' }} onClick={applyUrl}>OK</button>
                  </div>
                </div>
              )}
              {imgTab==='upload' && (
                <div>
                  <div style={{ border:`2px dashed ${dragging?'var(--accent)':'var(--border)'}`, borderRadius:16, padding:'28px 20px', textAlign:'center', cursor:'pointer', background:dragging?'rgba(0,113,227,.06)':'var(--bg2)' }}
                    onClick={()=>fileRef.current.click()}
                    onDragOver={e=>{e.preventDefault();setDragging(true);}}
                    onDragLeave={()=>setDragging(false)}
                    onDrop={e=>{e.preventDefault();setDragging(false);handleFile(e.dataTransfer.files[0]);}}>
                    <span style={{ fontSize:44, display:'block', marginBottom:10 }}>📂</span>
                    <p style={{ fontWeight:600 }}>Перетащите или нажмите</p>
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={e=>handleFile(e.target.files[0])} />
                </div>
              )}
              {imgTab==='svg' && (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(90px,1fr))', gap:8 }}>
                  {SVG_OPTIONS.map(opt=>{
                    const src=productImages?.[opt.key]||'';
                    return (
                      <button key={opt.key} onClick={()=>{setImgPreview(src);setUrlInput(src);set('image',src);setImgOk(true);}} style={{
                        border:`2px solid ${imgPreview===src?'var(--accent)':'var(--border)'}`,
                        borderRadius:12, padding:'8px 4px', background:imgPreview===src?'rgba(0,113,227,.08)':'var(--bg2)',
                        cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:4,
                      }}>
                        <span style={{ fontSize:24 }}>{opt.emoji}</span>
                        <span style={{ fontSize:10, color:'var(--text2)', textAlign:'center', lineHeight:1.2 }}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          <div style={{ display:'flex', gap:10, marginTop:24 }}>
            <button className="btn-primary" style={{ flex:1 }} onClick={() => { onSave({...form,price:Number(form.price),stock:Number(form.stock)}); onClose(); }}>
              {isNew ? '➕ Добавить' : '✅ Сохранить'}
            </button>
            <button className="btn-secondary" style={{ flex:1, margin:0 }} onClick={onClose}>Отмена</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductsTab() {
  const { products, updateProduct, deleteProduct, addProduct } = useStore();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');
  const t = useT();

  const shown = products.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="admin-header">
        <div className="admin-title">{t.admin.products} ({products.length})</div>
        <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
          <input className="search-input" style={{ margin:0, maxWidth:200, padding:'8px 14px' }} placeholder={t.store.search} value={search} onChange={e=>setSearch(e.target.value)} />
          <button className="btn-primary" style={{ width:'auto', display:'flex', alignItems:'center', gap:6, padding:'8px 16px' }} onClick={()=>setAdding(true)}>
            <Plus size={14}/> {t.admin.add}
          </button>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))', gap:14, marginTop:8 }}>
        {shown.map((p,i) => (
          <div key={p.id} style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:16, overflow:'hidden', display:'flex', flexDirection:'column', animation:`adminIn 0.3s ease ${i*0.03}s both` }}>
            <div style={{ height:150, background:'var(--bg2)', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden', cursor:'pointer' }}
              onClick={()=>setEditing({...p,_startTab:'image'})}>
              <img src={p.image||''} alt={p.name} style={{ maxHeight:130, maxWidth:'90%', objectFit:'contain', transition:'transform .3s' }}
                onError={e=>{e.target.style.display='none';}} />
            </div>
            <div style={{ padding:'10px 12px', flex:1, display:'flex', flexDirection:'column', gap:3 }}>
              <span style={{ fontSize:10, fontWeight:700, color:'var(--accent)', textTransform:'uppercase', letterSpacing:1 }}>{p.category}</span>
              <span style={{ fontWeight:700, fontSize:13, lineHeight:1.3 }}>{p.name}</span>
              <span style={{ fontWeight:700, color:'var(--accent)', fontSize:15 }}>${p.price.toLocaleString()}</span>
              <span style={{ fontSize:11, color:p.stock<5?'#ff3b30':'var(--text2)' }}>{p.stock < 5 ? '⚠️ ' : ''}{p.stock} шт.</span>
              {p.featured && <span style={{ fontSize:11, color:'#ffd60a' }}>⭐ На главной</span>}
            </div>
            <div style={{ display:'flex', borderTop:'1px solid var(--border)' }}>
              <button className="icon-btn" style={{ flex:1, borderRadius:0, padding:'9px', justifyContent:'center', gap:4, fontSize:11, fontWeight:600, color:'var(--accent)' }}
                onClick={()=>setEditing({...p,_startTab:'info'})}><Pencil size={13}/></button>
              <div style={{ width:1, background:'var(--border)' }}/>
              <button className="icon-btn danger" style={{ borderRadius:0, padding:'9px 12px' }}
                onClick={()=>{if(confirm('Delete?'))deleteProduct(p.id)}}><Trash2 size={13}/></button>
            </div>
          </div>
        ))}
      </div>
      {editing && <ProductEditorModal initial={{...editing,_startTab:undefined}} onSave={d=>updateProduct(editing.id,d)} onClose={()=>setEditing(null)} key={editing.id+(editing._startTab||'')} />}
      {adding && <ProductEditorModal initial={null} onSave={d=>addProduct(d)} onClose={()=>setAdding(false)} />}
    </div>
  );
}

/* ── Carousel Tab ── */
function CarouselTab() {
  const { slides, updateSlide, deleteSlide, addSlide } = useStore();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const t = useT();
  const fields = [
    {key:'title',label:'Заголовок'},{key:'subtitle',label:'Подзаголовок'},
    {key:'image',label:'URL фото'},{key:'link',label:'Ссылка'},
  ];
  return (
    <div>
      <div className="admin-header">
        <div className="admin-title">{t.admin.carousel} ({slides.length})</div>
        <button className="btn-primary" style={{ width:'auto', display:'flex', alignItems:'center', gap:6, padding:'8px 16px' }} onClick={()=>setAdding(true)}>
          <Plus size={14}/> {t.admin.add}
        </button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:16, marginTop:8 }}>
        {slides.map((s,i) => (
          <div key={s.id} style={{ background:'var(--card)', borderRadius:16, overflow:'hidden', border:'1px solid var(--border)', animation:`adminIn 0.3s ease ${i*0.05}s both` }}>
            <div style={{ height:130, position:'relative', overflow:'hidden', background:'#000' }}>
              <img src={s.image} alt={s.title} style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.7 }} onError={e=>e.target.style.display='none'} />
              <div style={{ position:'absolute', bottom:10, left:12, color:'#fff' }}>
                <div style={{ fontWeight:700, fontSize:15 }}>{s.title}</div>
                <div style={{ fontSize:12, opacity:0.8 }}>{s.subtitle}</div>
              </div>
            </div>
            <div style={{ padding:12, display:'flex', gap:8 }}>
              <button className="btn-secondary" style={{ flex:1, margin:0, display:'flex', alignItems:'center', gap:4, justifyContent:'center', padding:'8px' }} onClick={()=>setEditing(s)}>
                <Pencil size={13}/> {t.admin.edit}
              </button>
              <button className="icon-btn danger" onClick={()=>{if(confirm('Delete?'))deleteSlide(s.id)}}><Trash2 size={15}/></button>
            </div>
          </div>
        ))}
      </div>
      {editing && <EditModal title="Edit Slide" data={editing} fields={fields} onSave={d=>updateSlide(editing.id,d)} onClose={()=>setEditing(null)} />}
      {adding && <EditModal title="Add Slide" data={{title:'',subtitle:'',image:'',link:'/store'}} fields={fields} onSave={d=>addSlide(d)} onClose={()=>setAdding(false)} />}
    </div>
  );
}

/* ── Main Admin ── */
export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [loginForm, setLoginForm] = useState({ user:'', pass:'' });
  const [loginErr, setLoginErr] = useState('');
  const [tab, setTab] = useState('dashboard');
  const navigate = useNavigate();
  const { orders, products, users, lang } = useStore();
  const t = translations[lang];
  const ta = t.admin;

  const totalRevenue = orders.filter(o => o.status === 'done').reduce((s, o) => s + (o.total || 0), 0);

  if (!authed) {
    return (
      <div className="page-wrapper">
        <div className="admin-login-page">
          <div className="admin-login-card" style={{ animation: 'adminIn 0.4s ease both' }}>
            <div style={{ textAlign:'center', marginBottom:28 }}>
              <svg width="36" height="36" viewBox="0 0 814 1000" fill="var(--accent)" style={{ marginBottom:12 }}>
                <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105.3-57.8-155.5-127c-58.5-81.2-108.4-209.3-108.4-331.2 0-194.3 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
              </svg>
              <h2 style={{ fontSize:24, fontWeight:700 }}>{ta.title}</h2>
              <p style={{ color:'var(--text2)', marginTop:4, fontSize:14 }}>{ta.login}</p>
            </div>
            <div className="form-group">
              <label className="form-label">{ta.username}</label>
              <input className="form-input" value={loginForm.user} onChange={e=>setLoginForm({...loginForm,user:e.target.value})} placeholder="admin" />
            </div>
            <div className="form-group">
              <label className="form-label">{ta.password}</label>
              <input className="form-input" type="password" value={loginForm.pass} onChange={e=>setLoginForm({...loginForm,pass:e.target.value})}
                placeholder="••••••••"
                onKeyDown={e=>{if(e.key==='Enter'){if(loginForm.user===ADMIN_USER&&loginForm.pass===ADMIN_PASS)setAuthed(true);else setLoginErr('Invalid credentials');}}} />
            </div>
            {loginErr && <div className="form-error">{loginErr}</div>}
            <button className="btn-primary" style={{ marginTop:20 }} onClick={()=>{
              if(loginForm.user===ADMIN_USER&&loginForm.pass===ADMIN_PASS)setAuthed(true);
              else setLoginErr(`Invalid. Use: admin / admin2024`);
            }}>→ {ta.login}</button>
            <p style={{ fontSize:11, color:'var(--text3)', marginTop:12, textAlign:'center' }}>admin / admin2024</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id:'dashboard', label:'Dashboard', icon:'📊' },
    { id:'orders',    label:ta.orders,   icon:'🛍️' },
    { id:'delivered', label:ta.delivered, icon:'✅' },
    { id:'archive',   label:ta.archive,  icon:'🗃️' },
    { id:'products',  label:ta.products, icon:'📦' },
    { id:'users',     label:ta.users,    icon:'👤' },
    { id:'carousel',  label:ta.carousel, icon:'🖼️' },
  ];

  return (
    <div className="page-wrapper">
      <style>{`
        @keyframes adminIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .img-edit-overlay { opacity: 0; }
        .product-card:hover .img-edit-overlay { opacity: 1; }
      `}</style>
      <div className="admin-layout">
        <div className="admin-sidebar">
          <div style={{ marginBottom:24 }}>
            <div style={{ fontWeight:700, fontSize:16, marginBottom:4 }}>🍎 Admin</div>
            <div style={{ fontSize:12, color:'var(--text3)' }}>Apple Store UZ</div>
          </div>
          {tabs.map(tb => (
            <button key={tb.id} className={`admin-sidebar-btn${tab===tb.id?' active':''}`} onClick={()=>setTab(tb.id)}>
              <span>{tb.icon}</span>{tb.label}
            </button>
          ))}
          <div style={{ marginTop:'auto', paddingTop:24 }}>
            <button className="admin-sidebar-btn" onClick={()=>navigate('/')} style={{ color:'var(--text3)' }}>← {lang==='uz' ? 'Saytga' : lang==='en' ? 'Back' : 'На сайт'}</button>
            <button className="admin-sidebar-btn" onClick={()=>setAuthed(false)} style={{ color:'#ff3b30' }}>
              <LogOut size={15}/> {lang==='uz'?'Chiqish':lang==='en'?'Logout':'Выйти'}
            </button>
          </div>
        </div>
        <div className="admin-content">
          {tab === 'dashboard' && (
            <div>
              <div className="admin-header">
                <div className="admin-title">Dashboard</div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:16, marginBottom:32 }}>
                <StatCard icon="🛍️" label={ta.stats_orders} value={orders.length} color="var(--accent)" />
                <StatCard icon="💰" label={ta.stats_revenue} value={`$${totalRevenue.toLocaleString()}`} color="#34c759" />
                <StatCard icon="👤" label={ta.stats_users}   value={users.length}   color="#ff9500" />
                <StatCard icon="📦" label={ta.stats_products} value={products.length} color="#bf5af2" />
              </div>
              {/* Recent orders */}
              <div style={{ background:'var(--card)', borderRadius:16, border:'1px solid var(--border)', padding:24 }}>
                <div style={{ fontWeight:700, fontSize:18, marginBottom:16 }}>{ta.orders}</div>
                {orders.slice(0,5).map((o,i) => (
                  <div key={o.id} style={{
                    display:'flex', alignItems:'center', gap:14, padding:'12px 0',
                    borderBottom:i<4?'1px solid var(--border)':'none',
                    animation:`adminIn 0.3s ease ${i*0.06}s both`,
                  }}>
                    <div style={{ width:40, height:40, borderRadius:10, background:'var(--bg2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Package size={18} color="var(--accent)" />
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:14 }}>{o.customer?.name}</div>
                      <div style={{ fontSize:12, color:'var(--text2)' }}>{o.items?.length} items · {new Date(o.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontWeight:700, color:'var(--accent)' }}>${o.total}</div>
                      <StatusBadge status={o.status} t={t} />
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p style={{ color:'var(--text2)', textAlign:'center', padding:'20px 0' }}>{ta.no_orders}</p>}
              </div>
            </div>
          )}
          {tab === 'orders'    && <OrdersTab filterStatus={null} />}
          {tab === 'delivered' && <OrdersTab filterStatus="done" />}
          {tab === 'archive'   && <OrdersTab filterStatus="cancelled" />}
          {tab === 'products'  && <ProductsTab />}
          {tab === 'users'     && <UsersTab />}
          {tab === 'carousel'  && <CarouselTab />}
        </div>
      </div>
    </div>
  );
}
