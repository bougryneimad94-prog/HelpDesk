import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Ticket, Users, Settings, LogOut, Tags, BarChartHorizontal } from 'lucide-react';
import { useAuth } from '../AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '6px' }}>
          <Ticket size={24} color="white" />
        </div>
        <span>HelpDesk</span>
      </div>
      
      <div className="nav-group">
        <div className="nav-label">Portail</div>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
      </div>

      {user.role !== 'requester' && (
        <div className="nav-group">
          <div className="nav-label">Administration</div>
          <NavLink to="/admin/categories" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Tags size={18} /> Catégories
          </NavLink>
          <NavLink to="/admin/priorities" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <BarChartHorizontal size={18} /> Priorités
          </NavLink>
          {user.role === 'admin' && (
            <NavLink to="/admin/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Users size={18} /> Utilisateurs
            </NavLink>
          )}
        </div>
      )}

      <div style={{ marginTop: 'auto', borderTop: '1px solid #1e293b', paddingTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px', marginBottom: '1rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 600, fontSize: '0.8rem' }}>
            {user.name.charAt(0)}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>{user.name}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase' }}>{user.role}</div>
          </div>
        </div>
        <button onClick={logout} className="nav-item" style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
          <LogOut size={16} /> Déconnexion
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
