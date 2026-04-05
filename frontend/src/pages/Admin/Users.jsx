import React, { useEffect, useState } from 'react';
import api from '../../api';
import { Plus, Trash2, Edit2, Shield, User as UserIcon, CheckCircle, XCircle, Tag } from 'lucide-react';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'requester', active: true, category_id: '' });

    const fetchData = async () => {
        try {
            const [usersRes, catRes] = await Promise.all([
                api.get('/users'),
                api.get('/categories')
            ]);
            setUsers(usersRes.data);
            setCategories(catRes.data);
            setLoading(false);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Prepare data: if role is not agent, clear category
        const data = { ...formData };
        if (data.role !== 'agent') data.category_id = null;

        try {
            if (editUser) {
                await api.put(`/users/${editUser.id}`, data);
            } else {
                await api.post('/users', data);
            }
            setShowModal(false);
            setEditUser(null);
            setFormData({ name: '', email: '', password: '', role: 'requester', active: true, category_id: '' });
            fetchData();
        } catch (err) { alert('Erreur lors de l\'enregistrement'); }
    };

    const toggleStatus = async (user) => {
        try {
            await api.put(`/users/${user.id}`, { active: !user.active });
            fetchData();
        } catch (err) { alert('Erreur de mise à jour'); }
    };

    const handleDelete = async (user) => {
        if (!window.confirm(`Vous êtes sur le point de supprimer définitivement ${user.name} et toutes ses données (tickets, messages). Êtes-vous sûr ?`)) return;
        try {
            await api.delete(`/users/${user.id}`);
            fetchData();
        } catch (err) { 
            const msg = err.response?.data?.message || 'Erreur lors de la suppression';
            alert(msg);
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Chargement...</div>;

    return (
        <>
            <div className="top-bar">
                <div style={{ fontWeight: 600 }}>Administration Système</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Gestion des Utilisateurs</div>
            </div>

            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Utilisateurs</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Gérez les comptes, les rôles et les accès au helpdesk.</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditUser(null); setFormData({ name: '', email: '', password: '', role: 'requester', active: true, category_id: '' }); }}>
                    <Plus size={18} /> Nouvel Utilisateur
                </button>
            </div>

            <main className="main-content">
                <div className="card" style={{ overflow: 'hidden' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>Nom & Prénom</th>
                                <th>Email</th>
                                <th>Rôle / Spécialité</th>
                                <th>Statut</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td style={{ fontWeight: 500 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--primary)', fontWeight: 600, fontSize: '12px' }}>
                                                {u.name.charAt(0)}
                                            </div>
                                            {u.name}
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <span style={{ 
                                                width: 'fit-content',
                                                padding: '2px 8px', 
                                                borderRadius: '999px', 
                                                fontSize: '10px', 
                                                fontWeight: 700, 
                                                background: u.role === 'admin' ? '#fef2f2' : (u.role === 'agent' ? '#f0f9ff' : '#f8fafc'),
                                                color: u.role === 'admin' ? '#dc2626' : (u.role === 'agent' ? '#0369a1' : 'var(--text-secondary)'),
                                                textTransform: 'uppercase'
                                            }}>
                                                {u.role}
                                            </span>
                                            {u.category && (
                                                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '4px' }}>
                                                    <Tag size={10} /> {u.category.name}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <button 
                                            onClick={() => toggleStatus(u)} 
                                            style={{ 
                                                border: 'none', 
                                                background: 'none', 
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                fontSize: '13px',
                                                color: u.active ? '#16a34a' : '#94a3b8'
                                            }}
                                        >
                                            {u.active ? <CheckCircle size={16} /> : <XCircle size={16} />}
                                            {u.active ? 'Actif' : 'Désactivé'}
                                        </button>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                            <button className="btn" style={{ padding: '6px' }} onClick={() => { setEditUser(u); setFormData({ name: u.name, email: u.email, role: u.role, active: u.active, category_id: u.category_id || '' }); setShowModal(true); }}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="btn" style={{ padding: '6px', color: '#dc2626' }} onClick={() => handleDelete(u)}>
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
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>{editUser ? 'Modifier Utilisateur' : 'Nouvel Utilisateur'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Nom & Prénom</label>
                                <input className="input" type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Email</label>
                                <input className="input" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                            </div>
                            {!editUser && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Mot de passe</label>
                                    <input className="input" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
                                </div>
                            )}
                            <div style={{ marginBottom: formData.role === 'agent' ? '1rem' : '1.5rem' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Rôle</label>
                                <select className="input" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} required>
                                    <option value="requester">Demandeur (Client)</option>
                                    <option value="agent">Agent Support</option>
                                    <option value="admin">Administrateur</option>
                                </select>
                            </div>

                            {formData.role === 'agent' && (
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.4rem' }}>Spécialité (Catégorie)</label>
                                    <select 
                                        className="input" 
                                        value={formData.category_id} 
                                        onChange={e => setFormData({...formData, category_id: e.target.value})}
                                        required
                                    >
                                        <option value="">-- Choisir une spécialité --</option>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>L'agent verra toutes les têtes de cette catégorie.</p>
                                </div>
                            )}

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

export default Users;
