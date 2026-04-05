import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Send, ArrowLeft, Tag, ShieldAlert, User, Paperclip, X, Download, FileText, UserMinus, Activity } from 'lucide-react';

const TicketDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [ticket, setTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [priorities, setPriorities] = useState([]);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchTicketData = async () => {
        try {
            const [ticketRes, messagesRes, catRes, prioRes] = await Promise.all([
                api.get(`/tickets/${id}`),
                api.get(`/tickets/${id}/messages`),
                api.get('/categories'),
                api.get('/priorities')
            ]);
            setTicket(ticketRes.data);
            setMessages(messagesRes.data);
            setCategories(catRes.data);
            setPriorities(prioRes.data);
        } catch (err) {
            console.error(err);
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTicketData();
    }, [id]);

    useEffect(scrollToBottom, [messages]);

    const handleFileChange = (e) => {
        setSelectedFiles([...selectedFiles, ...Array.from(e.target.files)]);
    };

    const removeSelectedFile = (index) => {
        setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() && selectedFiles.length === 0) return;

        const formData = new FormData();
        formData.append('body', newMessage);
        selectedFiles.forEach(file => {
            formData.append('attachments[]', file);
        });

        try {
            const res = await api.post(`/tickets/${id}/messages`, formData);
            setMessages([...messages, res.data]);
            setNewMessage('');
            setSelectedFiles([]);
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de l\'envoi');
        }
    };

    const handleTicketUpdate = async (params) => {
        try {
            await api.patch(`/tickets/${id}`, params);
            fetchTicketData();
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur lors de la mise à jour');
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Chargement...</div>;

    const isClosed = ticket.status === 'closed';
    const isAgent = user.role === 'agent' || user.role === 'admin';

    const getFileUrl = (path) => `http://127.0.0.1:8000/storage/${path}`;

    return (
        <>
            <div className="top-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate(-1)} className="btn" style={{ padding: '6px' }}>
                        <ArrowLeft size={16} />
                    </button>
                </div>
                <div className={`badge badge-${ticket.status}`}>
                    {ticket.status.replace('_', ' ')}
                </div>
            </div>

            <div className="page-header">
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{ticket.title}</h1>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.8rem', alignItems: 'center' }}>
                        <span>
                            {new Date(ticket.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                        <span style={{ color: '#cbd5e1' }}>·</span>
                        <span>
                            {new Date(ticket.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                </div>
            </div>

            <main className="main-content" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Ticket Description */}
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <div style={{ fontSize: '15px', color: '#334155', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>
                            {ticket.description}
                        </div>
                    </div>

                    {/* Conversation Area */}
                    <div className="card" style={{ overflow: 'hidden' }}>
                        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', background: '#f8fafc' }}>
                            <h3 className="section-title" style={{ margin: 0 }}>Conversation</h3>
                        </div>
                        
                        <div style={{ minHeight: '400px', maxHeight: '600px', overflowY: 'auto' }}>
                            <div className="chat-container">
                                {messages.map((msg, i) => (
                                    <div key={i} className="message" style={{ background: msg.user_id === null ? '#f8fafc' : 'transparent', borderBottom: '1px solid var(--border)' }}>
                                        {msg.author && (
                                            <div className="message-avatar">
                                                {msg.author?.name.charAt(0)}
                                            </div>
                                        )}
                                        <div className="message-content">
                                            {msg.author ? (
                                                <div className="message-header">
                                                    <span className="message-author">{msg.author?.name}</span>
                                                    <span className="message-time">{new Date(msg.created_at).toLocaleString()}</span>
                                                </div>
                                            ) : (
                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 600 }}>SYSTEM LOG</div>
                                            )}
                                            <div className="message-body" style={{ fontStyle: !msg.author ? 'italic' : 'normal', color: !msg.author ? 'var(--text-secondary)' : 'inherit', whiteSpace: 'pre-wrap' }}>
                                                {msg.body}
                                            </div>
                                            
                                            {msg.attachments?.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                                                    {msg.attachments.map(att => (
                                                        <a 
                                                            key={att.id} 
                                                            href={getFileUrl(att.path)} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            style={{ textDecoration: 'none', color: 'var(--primary)', background: '#f1f5f9', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border)' }}
                                                        >
                                                            <FileText size={14} />
                                                            <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{att.original_name}</span>
                                                            <Download size={14} />
                                                        </a>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                        </div>

                        {!isClosed || user.role === 'admin' ? (
                            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
                                <form onSubmit={handleSendMessage}>
                                    <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
                                        <textarea
                                            className="input"
                                            placeholder="Répondre..."
                                            rows="3"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            style={{ resize: 'none' }}
                                        ></textarea>
                                        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '12px' }}>
                                            <Send size={20} />
                                        </button>
                                    </div>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', color: 'var(--primary)', fontWeight: 500 }}>
                                            <Paperclip size={16} /> Ajouter des fichiers
                                            <input type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
                                        </label>
                                        
                                        {selectedFiles.map((file, i) => (
                                            <div key={i} style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                {file.name}
                                                <X size={12} style={{ cursor: 'pointer' }} onClick={() => removeSelectedFile(i)} />
                                            </div>
                                        ))}
                                    </div>
                                </form>
                            </div>
                        ) : (
                            <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                Ce ticket est clos.
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="card" style={{ padding: '1.5rem' }}>
                        <h3 className="section-title" style={{ fontSize: '14px' }}>Détails de la demande</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.25rem' }}>
                            
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <Activity size={16} style={{ color: 'var(--text-secondary)', marginTop: '2px' }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '4px' }}>STATUT</div>
                                    {isAgent ? (
                                        <select 
                                            className="input" 
                                            style={{ fontSize: '13px', padding: '4px 8px', textTransform: 'lowercase' }}
                                            value={ticket.status}
                                            onChange={(e) => handleTicketUpdate({ status: e.target.value })}
                                        >
                                            <option value="open">open</option>
                                            <option value="in_progress">in_progress</option>
                                            <option value="resolved">resolved</option>
                                            <option value="closed">closed</option>
                                        </select>
                                    ) : (
                                        <div style={{ fontSize: '14px', textTransform: 'capitalize' }}>{ticket.status.replace('_', ' ')}</div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <Tag size={16} style={{ color: 'var(--text-secondary)', marginTop: '2px' }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '4px' }}>CATÉGORIE</div>
                                    {isAgent && !isClosed ? (
                                        <select 
                                            className="input" 
                                            style={{ fontSize: '13px', padding: '4px 8px' }}
                                            value={ticket.category_id}
                                            onChange={(e) => handleTicketUpdate({ category_id: e.target.value })}
                                        >
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    ) : (
                                        <div style={{ fontSize: '14px' }}>{ticket.category?.name}</div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <ShieldAlert size={16} style={{ color: 'var(--text-secondary)', marginTop: '2px' }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '4px' }}>PRIORITÉ</div>
                                    {isAgent && !isClosed ? (
                                        <select 
                                            className="input" 
                                            style={{ fontSize: '13px', padding: '4px 8px' }}
                                            value={ticket.priority_id}
                                            onChange={(e) => handleTicketUpdate({ priority_id: e.target.value })}
                                        >
                                            {priorities.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    ) : (
                                        <div style={{ fontSize: '14px', fontWeight: 600, color: ticket.priority?.id === 3 ? '#dc2626' : 'inherit' }}>
                                            {ticket.priority?.name}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '12px' }}>
                                <User size={16} style={{ color: 'var(--text-secondary)', marginTop: '2px' }} />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '4px' }}>RESPONSABLE</div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ fontSize: '14px' }}>
                                            {ticket.assignees?.length > 0 ? ticket.assignees[0].name : 'Non assigné'}
                                        </div>
                                        {user.role === 'admin' && ticket.assignees?.length > 0 && !isClosed && (
                                            <button 
                                                onClick={() => handleTicketUpdate({ unassign: true })} 
                                                style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer' }}
                                            >
                                                <UserMinus size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {(!isClosed && ((isAgent && ticket.assignees?.length === 0) || (user.role === 'requester' && ticket.requester_id === user.id) || user.role === 'admin')) && (
                        <div className="card" style={{ padding: '1.5rem' }}>
                            <h3 className="section-title" style={{ fontSize: '14px' }}>Actions rapides</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '1rem' }}>

                                {/* AGENT / ADMIN actions */}
                                {isAgent && ticket.assignees?.length === 0 && (
                                    <button onClick={() => handleTicketUpdate({ agent_ids: [user.id] })} className="btn btn-primary" style={{ width: '100%' }}>
                                        S'assigner
                                    </button>
                                )}

                                {/* REQUESTER: can only close */}
                                {user.role === 'requester' && ticket.requester_id === user.id && (
                                    <button onClick={() => handleTicketUpdate({ status: 'closed' })} className="btn" style={{ width: '100%' }}>
                                        Clore le ticket (closed)
                                    </button>
                                )}

                                {/* ADMIN: delete */}
                                {user.role === 'admin' && (
                                    <button
                                        onClick={async () => {
                                            if (window.confirm('Voulez-vous vraiment supprimer définitivement ce ticket ?')) {
                                                try {
                                                    await api.delete(`/tickets/${id}`);
                                                    navigate('/dashboard');
                                                } catch (err) { alert('Erreur lors de la suppression'); }
                                            }
                                        }}
                                        className="btn"
                                        style={{ width: '100%', color: '#dc2626', borderColor: '#fee2e2', background: '#fef2f2', marginTop: '10px' }}
                                    >
                                        Supprimer le ticket
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
};

export default TicketDetail;
