import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import {
  Plus, Paperclip, X, Search, Trash2, Eye,
  TicketCheck, Clock, CheckCircle2, AlertCircle,
  ChevronDown, SlidersHorizontal, UserCircle2, Inbox
} from 'lucide-react';
import { useAuth } from '../AuthContext';

const statusConfig = {
  open:        { label: 'open',    color: '#3b82f6', bg: '#eff6ff', dot: '#3b82f6' },
  in_progress: { label: 'in_progress',  color: '#f59e0b', bg: '#fffbeb', dot: '#f59e0b' },
  resolved:    { label: 'resolved',    color: '#10b981', bg: '#f0fdf4', dot: '#10b981' },
  closed:      { label: 'closed',      color: '#6b7280', bg: '#f9fafb', dot: '#9ca3af' },
};

const priorityConfig = {
  1: { label: 'Basse',   color: '#10b981', bg: '#f0fdf4' },
  2: { label: 'Normale', color: '#3b82f6', bg: '#eff6ff' },
  3: { label: 'Haute',   color: '#f59e0b', bg: '#fffbeb' },
  4: { label: 'Urgente', color: '#ef4444', bg: '#fef2f2' },
};

const StatCard = ({ icon, label, value, accent, sublabel }) => (
  <div style={{
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    transition: 'box-shadow 0.2s',
  }}
    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'}
  >
    <div style={{
      width: '52px', height: '52px',
      borderRadius: '12px',
      background: accent + '15',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {React.cloneElement(icon, { size: 24, color: accent })}
    </div>
    <div>
      <div style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1, color: '#0f172a' }}>{value}</div>
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>{label}</div>
      {sublabel && <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>{sublabel}</div>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: '', category_id: '', priority_id: '', description: '' });
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterAssignedMe, setFilterAssignedMe] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ticketsRes, catRes, prioRes] = await Promise.all([
          api.get('/tickets'),
          api.get('/categories'),
          api.get('/priorities')
        ]);
        const t = ticketsRes.data.data || ticketsRes.data;
        setTickets(t);
        setCategories(catRes.data);
        setPriorities(prioRes.data);
        if (catRes.data.length > 0) setForm(f => ({ ...f, category_id: catRes.data[0].id }));
        if (prioRes.data.length > 0) setForm(f => ({ ...f, priority_id: prioRes.data[0].id }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFileChange = (e) => setSelectedFiles([...selectedFiles, ...Array.from(e.target.files)]);
  const removeFile = (i) => setSelectedFiles(selectedFiles.filter((_, idx) => idx !== i));

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('category_id', form.category_id);
    formData.append('priority_id', form.priority_id);
    formData.append('description', form.description);
    selectedFiles.forEach(file => formData.append('attachments[]', file));
    try {
      const res = await api.post('/tickets', formData);
      setTickets([res.data, ...tickets]);
      setShowModal(false);
      setForm({ ...form, title: '', description: '' });
      setSelectedFiles([]);
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const stats = useMemo(() => ({
    total:       tickets.length,
    open:        tickets.filter(t => t.status === 'open').length,
    in_progress: tickets.filter(t => t.status === 'in_progress').length,
    resolved:    tickets.filter(t => t.status === 'resolved').length,
  }), [tickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      const matchStatus      = !filterStatus   || t.status === filterStatus;
      const matchCategory    = !filterCategory || t.category_id?.toString() === filterCategory;
      const matchPriority    = !filterPriority || t.priority_id?.toString() === filterPriority;
      const matchAssignedMe  = !filterAssignedMe || t.assignees?.some(a => a.id === user.id);
      const matchSearch      = !searchQuery    ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toString().includes(searchQuery);
      return matchStatus && matchCategory && matchPriority && matchAssignedMe && matchSearch;
    });
  }, [tickets, filterStatus, filterCategory, filterPriority, filterAssignedMe, searchQuery, user.id]);

  const activeFilters = [filterStatus, filterCategory, filterPriority, filterAssignedMe].filter(Boolean).length;

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Chargement des tickets...</div>
    </div>
  );

  return (
    <>
      {/* Top bar */}
      <div className="top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Inbox size={18} color="#6366f1" />
          <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a' }}>Helpdesk</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '13px' }}>
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ lineHeight: 1.3 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{user.name}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'capitalize' }}>{user.role}</div>
          </div>
        </div>
      </div>

      {/* Page header */}
      <div className="page-header" style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem' }}>
        <div />
        {user.role !== 'agent' && (
          <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ gap: '8px', fontWeight: 600 }}>
            <Plus size={18} /> Nouveau Ticket
          </button>
        )}
      </div>

      <main className="main-content">
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
          <StatCard icon={<TicketCheck />} label="Total Tickets"  value={stats.total}       accent="#6366f1" sublabel="tous les tickets" />
          <StatCard icon={<AlertCircle />} label="open"        value={stats.open}        accent="#3b82f6" sublabel="en attente" />
          <StatCard icon={<Clock />}       label="in_progress"       value={stats.in_progress} accent="#f59e0b" sublabel="traitement" />
          <StatCard icon={<CheckCircle2 />} label="resolved"      value={stats.resolved}    accent="#10b981" sublabel="terminés" />
        </div>

        {/* Tickets card */}
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          
          {/* Toolbar */}
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                className="input"
                placeholder="Rechercher par titre ou #ID..."
                style={{ paddingLeft: '36px', fontSize: '13px', height: '36px' }}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn"
              style={{ gap: '6px', fontSize: '13px', height: '36px', position: 'relative' }}
            >
              <SlidersHorizontal size={15} />
              Filtres
              {activeFilters > 0 && (
                <span style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', background: '#6366f1', color: '#fff', borderRadius: '50%', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  {activeFilters}
                </span>
              )}
            </button>

            <div style={{ color: '#94a3b8', fontSize: '13px', marginLeft: 'auto' }}>
              <strong style={{ color: '#0f172a' }}>{filteredTickets.length}</strong> ticket{filteredTickets.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Filters panel */}
          {showFilters && (
            <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="input" style={{ width: '150px', fontSize: '13px', height: '34px', padding: '4px 10px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="">Tous les statuts</option>
                <option value="open">open</option>
                <option value="in_progress">in_progress</option>
                <option value="resolved">resolved</option>
                <option value="closed">closed</option>
              </select>

              <select className="input" style={{ width: '160px', fontSize: '13px', height: '34px', padding: '4px 10px' }} value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                <option value="">Toutes catégories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>

              <select className="input" style={{ width: '150px', fontSize: '13px', height: '34px', padding: '4px 10px' }} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
                <option value="">Toutes priorités</option>
                {priorities.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>

              {(user.role === 'agent' || user.role === 'admin') && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', userSelect: 'none', color: '#475569' }}>
                  <input type="checkbox" checked={filterAssignedMe} onChange={e => setFilterAssignedMe(e.target.checked)} />
                  Assignés à moi
                </label>
              )}

              {activeFilters > 0 && (
                <button className="btn" style={{ fontSize: '12px', color: '#ef4444', borderColor: '#fecaca', height: '34px' }}
                  onClick={() => { setFilterStatus(''); setFilterCategory(''); setFilterPriority(''); setFilterAssignedMe(false); }}>
                  Réinitialiser
                </button>
              )}
            </div>
          )}

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['#ID', 'Titre', 'Demandeur', 'Catégorie', 'Priorité', 'Statut', 'Créé le', ''].map((h, i) => (
                    <th key={i} style={{
                      padding: '10px 16px',
                      textAlign: i === 7 ? 'right' : 'left',
                      fontSize: '11px', fontWeight: 700, color: '#64748b',
                      textTransform: 'uppercase', letterSpacing: '0.05em',
                      borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap'
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map(ticket => {
                  const st = statusConfig[ticket.status] || statusConfig.open;
                  const prioLevel = ticket.priority?.level || 2;
                  const pc = priorityConfig[prioLevel] || priorityConfig[2];
                  return (
                    <tr key={ticket.id}
                      style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s', cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      onClick={() => navigate(`/tickets/${ticket.id}`)}
                    >
                      <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: '13px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                        #{ticket.id}
                      </td>
                      <td style={{ padding: '12px 16px', maxWidth: '280px' }}>
                        <div style={{ fontWeight: 600, fontSize: '14px', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ticket.title}
                        </div>
                        {ticket.assignees?.length > 0 && (
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <UserCircle2 size={11} /> {ticket.assignees[0].name}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#6366f1', flexShrink: 0 }}>
                            {ticket.requester?.name?.charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontSize: '13px', color: '#334155', fontWeight: 500 }}>{ticket.requester?.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {ticket.category ? (
                          <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569', background: '#f1f5f9', padding: '3px 8px', borderRadius: '6px' }}>
                            {ticket.category.name}
                          </span>
                        ) : <span style={{ color: '#cbd5e1', fontSize: '12px' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {ticket.priority ? (
                          <span style={{ fontSize: '11px', fontWeight: 700, color: pc.color, background: pc.bg, padding: '3px 8px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {ticket.priority.name}
                          </span>
                        ) : <span style={{ color: '#cbd5e1' }}>—</span>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: st.dot, flexShrink: 0 }} />
                          <span style={{ fontSize: '12px', fontWeight: 600, color: st.color }}>{st.label}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#94a3b8', fontSize: '12px', whiteSpace: 'nowrap' }}>
                        {new Date(ticket.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          <button onClick={() => navigate(`/tickets/${ticket.id}`)} className="btn" style={{ padding: '5px 8px' }} title="Voir">
                            <Eye size={15} />
                          </button>
                          {user.role === 'admin' && (
                            <button
                              onClick={async () => {
                                if (window.confirm('Supprimer définitivement ce ticket ?')) {
                                  try {
                                    await api.delete(`/tickets/${ticket.id}`);
                                    setTickets(tickets.filter(t => t.id !== ticket.id));
                                  } catch { alert('Erreur'); }
                                }
                              }}
                              className="btn"
                              style={{ padding: '5px 8px', color: '#ef4444' }}
                              title="Supprimer"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredTickets.length === 0 && (
              <div style={{ padding: '5rem 2rem', textAlign: 'center' }}>
                <Inbox size={40} color="#e2e8f0" style={{ marginBottom: '1rem' }} />
                <div style={{ fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>Aucun ticket trouvé</div>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>Modifiez vos filtres ou créez un nouveau ticket.</div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create ticket modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 25px 60px rgba(0,0,0,0.2)', width: '100%', maxWidth: '520px', margin: '20px', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a' }}>Ouvrir un nouveau ticket</h2>
                <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>Décrivez votre problème en détail</p>
              </div>
              <button onClick={() => setShowModal(false)} style={{ border: 'none', background: '#f1f5f9', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={16} color="#64748b" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Titre</label>
                <input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required placeholder="Résumez votre problème..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Catégorie</label>
                  <select className="input" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Priorité</label>
                  <select className="input" value={form.priority_id} onChange={e => setForm({ ...form, priority_id: e.target.value })}>
                    {priorities.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</label>
                <textarea className="input" style={{ minHeight: '120px', resize: 'vertical' }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required placeholder="Décrivez le problème en détail..." />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#6366f1', marginBottom: '8px' }}>
                  <Paperclip size={15} /> Ajouter des fichiers
                  <input type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
                </label>
                {selectedFiles.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {selectedFiles.map((file, i) => (
                      <div key={i} style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', maxWidth: '200px' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <X size={12} style={{ cursor: 'pointer', flexShrink: 0 }} onClick={() => removeFile(i)} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn">Annuler</button>
                <button type="submit" className="btn btn-primary" style={{ fontWeight: 600 }}>Créer le ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Dashboard;
