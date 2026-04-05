import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Plus, Trash2, Edit2, ShieldAlert, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../AuthContext';

const Priorities = () => {
    const { user } = useAuth();
    const isAdmin = user.role === 'admin';
    const [priorities, setPriorities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(null);
    const [name, setName] = useState('');
    const [level, setLevel] = useState(1);
    const [active, setActive] = useState(true);

    const fetchPriorities = async () => {
        try {
            const res = await api.get('/priorities');
            setPriorities(res.data);
            setLoading(false);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchPriorities(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = { name, level, active };
            if (editMode) {
                await api.put(`/priorities/${editMode}`, data);
            } else {
                await api.post('/priorities', data);
            }
            setShowModal(false);
            setName('');
            setLevel(1);
            setEditMode(null);
            fetchPriorities();
        } catch (err) { alert('Erreur lors de l\'enregistrement'); }
    };

    const handleDelete = async (id, count) => {
        let msg = 'Supprimer définitivement cette priorité ?';
        if (count > 0) {
            msg = `Attention: Cette priorité est associée à ${count} tickets. Si vous la supprimez, ces tickets n'auront plus de niveau de priorité. Continuer ?`;
        }
        
        if (!window.confirm(msg)) return;
        
        try {
            await api.delete(`/priorities/${id}`);
            fetchPriorities();
        } catch (err) { 
            alert(err.response?.data?.message || 'Erreur lors de la suppression'); 
        }
    };

    const toggleStatus = async (prio) => {
        try {
            await api.put(`/priorities/${prio.id}`, { ...prio, active: !prio.active });
            fetchPriorities();
        } catch (err) { alert('Erreur lors du changement de statut'); }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Chargement...</div>;

    return (
        <>
            <div className="top-bar">
                <div style={{ fontWeight: 600 }}>Administration Système</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Gestion des Priorités</div>
            </div>

            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Priorités</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Gérez les niveaux d'urgence pour le traitement des tickets.</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditMode(null); setName(''); setLevel(1); setActive(true); }}>
                    <Plus size={18} /> Nouvelle Priorité
                </button>
            </div>

            <main className="main-content">
                <div className="card" style={{ maxWidth: '900px', overflow: 'hidden' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Niveau</th>
                                <th>Nom de la priorité</th>
                                <th>Tickets</th>
                                <th>Statut</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {priorities.map(p => (
                                <tr key={p.id}>
                                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{p.level}</td>
                                    <td style={{ fontWeight: 500 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <ShieldAlert size={14} style={{ color: p.level >= 3 ? '#dc2626' : 'var(--primary)' }} />
                                            {p.name}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>{p.tickets_count} association(s)</span>
                                    </td>
                                    <td>
                                        <button 
                                            onClick={() => toggleStatus(p)}
                                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: p.active ? '#16a34a' : '#94a3b8', fontSize: '13px' }}
                                        >
                                            {p.active ? <CheckCircle size={16} /> : <XCircle size={16} />}
                                            {p.active ? 'Actif' : 'Inactif'}
                                        </button>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                            <button className="btn" style={{ padding: '6px' }} onClick={() => { setEditMode(p.id); setName(p.name); setLevel(p.level); setActive(p.active); setShowModal(true); }}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                className="btn" 
                                                style={{ padding: '6px', color: (p.tickets_count > 0 && !isAdmin) ? '#cbd5e1' : '#dc2626' }} 
                                                onClick={() => handleDelete(p.id, p.tickets_count)}
                                                disabled={p.tickets_count > 0 && !isAdmin}
                                                title={(p.tickets_count > 0 && !isAdmin) ? "Utilisé (Seul l'admin peut supprimer)" : "Supprimer"}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </main>

            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>{editMode ? 'Modifier Priorité' : 'Nouvelle Priorité'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Nom</label>
                                <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Ex: Basse, Haute, Urgent..." />
                            </div>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Niveau (numérique)</label>
                                <input className="input" type="number" value={level} onChange={e => setLevel(e.target.value)} required />
                            </div>
                            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input type="checkbox" id="prio-active" checked={active} onChange={e => setActive(e.target.checked)} />
                                <label htmlFor="prio-active" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>Priorité active</label>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button type="button" onClick={() => setShowModal(false)} className="btn">Annuler</button>
                                <button type="submit" className="btn btn-primary">Enregistrer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default Priorities;
