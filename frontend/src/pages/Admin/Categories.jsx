import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Plus, Trash2, Edit2, Tag, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../../AuthContext';

const Categories = () => {
    const { user } = useAuth();
    const isAdmin = user.role === 'admin';
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(null);
    const [name, setName] = useState('');
    const [active, setActive] = useState(true);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
            setLoading(false);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchCategories(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/categories/${editMode}`, { name, active });
            } else {
                await api.post('/categories', { name, active: true });
            }
            setShowModal(false);
            setName('');
            setEditMode(null);
            fetchCategories();
        } catch (err) { alert('Erreur lors de l\'enregistrement'); }
    };

    const handleDelete = async (id, count) => {
        let msg = 'Supprimer cette catégorie définitivement ?';
        if (count > 0) {
            msg = `Attention: Cette catégorie est utilisée par ${count} tickets. Si vous la supprimez, ces tickets n'auront plus de catégorie associée. Continuer ?`;
        }
        
        if (!window.confirm(msg)) return;
        
        try {
            await api.delete(`/categories/${id}`);
            fetchCategories();
        } catch (err) { 
            alert(err.response?.data?.message || 'Erreur lors de la suppression'); 
        }
    };

    const toggleStatus = async (cat) => {
        try {
            await api.put(`/categories/${cat.id}`, { name: cat.name, active: !cat.active });
            fetchCategories();
        } catch (err) { alert('Erreur lors du changement de statut'); }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Chargement...</div>;

    return (
        <>
            <div className="top-bar">
                <div style={{ fontWeight: 600 }}>Administration Système</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Gestion des Catégories</div>
            </div>

            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Catégories</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Définissez les types de problèmes pour classer les tickets.</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditMode(null); setName(''); setActive(true); }}>
                    <Plus size={18} /> Nouvelle Catégorie
                </button>
            </div>

            <main className="main-content">
                <div className="card" style={{ maxWidth: '900px', overflow: 'hidden' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nom de la catégorie</th>
                                <th>Tickets</th>
                                <th>Statut</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map(c => (
                                <tr key={c.id}>
                                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>#{c.id}</td>
                                    <td style={{ fontWeight: 500 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Tag size={14} style={{ color: 'var(--primary)' }} />
                                            {c.name}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>{c.tickets_count} tickets</span>
                                    </td>
                                    <td>
                                        <button 
                                            onClick={() => toggleStatus(c)}
                                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: c.active ? '#16a34a' : '#94a3b8', fontSize: '13px' }}
                                        >
                                            {c.active ? <CheckCircle size={16} /> : <XCircle size={16} />}
                                            {c.active ? 'Actif' : 'Inactif'}
                                        </button>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                            <button className="btn" style={{ padding: '6px' }} onClick={() => { setEditMode(c.id); setName(c.name); setActive(c.active); setShowModal(true); }}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                className="btn" 
                                                style={{ padding: '6px', color: (c.tickets_count > 0 && !isAdmin) ? '#cbd5e1' : '#dc2626' }} 
                                                onClick={() => handleDelete(c.id, c.tickets_count)}
                                                disabled={c.tickets_count > 0 && !isAdmin}
                                                title={(c.tickets_count > 0 && !isAdmin) ? "Utilisé par des tickets (Seul l'admin peut supprimer)" : "Supprimer"}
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
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>{editMode ? 'Modifier Catégorie' : 'Nouvelle Catégorie'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Nom</label>
                                <input className="input" type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Ex: Matériel, Logiciel..." />
                            </div>
                            
                            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input type="checkbox" id="cat-active" checked={active} onChange={e => setActive(e.target.checked)} />
                                <label htmlFor="cat-active" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>Catégorie active</label>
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

export default Categories;
