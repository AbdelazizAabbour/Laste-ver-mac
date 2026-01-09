import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchParticipations } from '../redux/actions/participationsActions'
import Alert from '../components/Alert'
import api from '../api/axiosConfig'


function Dashboard() {
  const dispatch = useDispatch()
  
  const { user, stats } = useSelector(state => state.auth)
  const { participations, loading, error } = useSelector(state => state.participations)
  
  // ========== États pour la gestion des utilisateurs ==========
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState('')
  const [usersSuccess, setUsersSuccess] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [showUserModal, setShowUserModal] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [selectedUser, setSelectedUser] = useState(null)
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user'
  })
  
  useEffect(() => {
    dispatch(fetchParticipations())
  }, [dispatch])
  
  // Charger les utilisateurs si admin
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers()
    }
  }, [user, searchTerm, roleFilter])
  
  const fetchUsers = async () => {
    setUsersLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      if (roleFilter) params.append('role', roleFilter)
      
      const response = await api.get(`/users/index.php?${params.toString()}`)
      if (response.success) {
        setUsers(response.data || [])
      }
    } catch (err) {
      setUsersError('Erreur lors du chargement des utilisateurs')
    }
    setUsersLoading(false)
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  const formatDateShort = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }
  
  const getStatusBadgeClass = (status) => {
    const classes = {
      'ouvrir': 'badge-open',
      'complète': 'badge-full',
      'annulé': 'badge-cancelled',
      'complété': 'badge-completed'
    }
    return `badge ${classes[status] || 'badge-open'}`
  }
  
  // ========== Fonctions pour la gestion des utilisateurs ==========
  const handleAddUser = () => {
    setModalMode('add')
    setFormData({ username: '', email: '', password: '', role: 'user' })
    setSelectedUser(null)
    setShowUserModal(true)
  }

  const handleEditUser = (u) => {
    setModalMode('edit')
    setFormData({
      username: u.username,
      email: u.email,
      password: '',
      role: u.role
    })
    setSelectedUser(u)
    setShowUserModal(true)
  }

  const handleSubmitUser = async (e) => {
    e.preventDefault()
    setUsersError('')
    setUsersSuccess('')
    
    try {
      if (modalMode === 'add') {
        const response = await api.post('/users/index.php', formData)
        if (response.success) {
          setUsersSuccess('Utilisateur créé avec succès')
          fetchUsers()
          setShowUserModal(false)
        } else {
          setUsersError(response.error)
        }
      } else {
        const dataToSend = { ...formData }
        if (!dataToSend.password) delete dataToSend.password
        
        const response = await api.put(`/users/index.php?id=${selectedUser.id}`, dataToSend)
        if (response.success) {
          setUsersSuccess('Utilisateur modifié avec succès')
          fetchUsers()
          setShowUserModal(false)
        } else {
          setUsersError(response.error)
        }
      }
    } catch (err) {
      setUsersError(err.response?.data?.error || 'Une erreur est survenue')
    }
  }

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ${u.username} ?`)) return
    
    setUsersError('')
    setUsersSuccess('')
    
    try {
      const response = await api.delete(`/users/index.php?id=${u.id}`)
      if (response.success) {
        setUsersSuccess('Utilisateur supprimé avec succès')
        fetchUsers()
      } else {
        setUsersError(response.error)
      }
    } catch (err) {
      setUsersError(err.response?.data?.error || 'Erreur lors de la suppression')
    }
  }

  const handleToggleRole = async (u) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin'
    
    try {
      const response = await api.put(`/users/index.php?id=${u.id}`, { role: newRole })
      if (response.success) {
        setUsersSuccess(`Rôle changé en ${newRole}`)
        fetchUsers()
      } else {
        setUsersError(response.error)
      }
    } catch (err) {
      setUsersError(err.response?.data?.error || 'Erreur lors du changement de rôle')
    }
  }
  
  const now = new Date()
  const upcomingEvents = participations.filter(p => new Date(p.event_date) >= now)
  const pastEvents = participations.filter(p => new Date(p.event_date) < now)
  
  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-title">
          Bonjour, {user?.username} ! 
          {user?.role === 'admin' && <span className="badge badge-admin" style={{ marginLeft: 12 }}>Admin</span>}
        </h1>
        <p className="dashboard-subtitle">
          Bienvenue sur votre tableau de bord
        </p>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats?.participations || 0}</div>
          <div className="stat-label">Événements inscrits</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats?.evaluations || 0}</div>
          <div className="stat-label">Évaluations données</div>
        </div>
        {user?.role === 'admin' && (
          <>
            <div className="stat-card">
              <div className="stat-value">{stats?.events_created || 0}</div>
              <div className="stat-label">Événements créés</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats?.total_users || 0}</div>
              <div className="stat-label">Utilisateurs total</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats?.total_events || 0}</div>
              <div className="stat-label">Événements total</div>
            </div>
          </>
        )}
      </div>
      
      {error && <Alert type="error" message={error} />}
      
      {loading && (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      )}
      
      {!loading && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <h2 className="card-title">Mes événements à venir ({upcomingEvents.length})</h2>
          </div>
          <div className="card-body">
            {upcomingEvents.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {upcomingEvents.map(participation => (
                  <div 
                    key={participation.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 16,
                      background: 'var(--gray-50)',
                      borderRadius: 'var(--border-radius)',
                      flexWrap: 'wrap',
                      gap: 12
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, marginBottom: 4, fontSize: '1rem' }}>
                        {participation.event_title}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                        {formatDate(participation.event_date)} • {participation.location}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={getStatusBadgeClass(participation.event_status)}>
                        {participation.event_status}
                      </span>
                      <Link 
                        to={`/events/${participation.event_id}`}
                        className="btn btn-primary btn-sm"
                      >
                        Voir
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: 32 }}>
                <p>Vous n'êtes inscrit à aucun événement à venir.</p>
                <Link to="/events" className="btn btn-primary">
                  Découvrir les événements
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
      
      {!loading && pastEvents.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Événements passés ({pastEvents.length})</h2>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {pastEvents.slice(0, 5).map(participation => (
                <div 
                  key={participation.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 16,
                    background: 'var(--gray-50)',
                    borderRadius: 'var(--border-radius)',
                    opacity: 0.8,
                    flexWrap: 'wrap',
                    gap: 12
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, marginBottom: 4, fontSize: '1rem' }}>
                      {participation.event_title}
                    </h3>
                    <p style={{ margin: 0, color: 'var(--gray-500)', fontSize: '0.875rem' }}>
                      {formatDate(participation.event_date)}
                    </p>
                  </div>
                  <Link 
                    to={`/events/${participation.event_id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Voir / Évaluer
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {user?.role === 'admin' && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <h2 className="card-title">Actions administrateur</h2>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/events/create" className="btn btn-primary">
                Créer un événement
              </Link>
              <Link to="/events" className="btn btn-secondary">
                Gérer les événements
              </Link>
            </div>
          </div>
        </div>
      )}
      
    
      {user?.role === 'admin' && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <h2 className="card-title"> Gestion des Utilisateurs ({users.length})</h2>
            <button
              onClick={handleAddUser}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              + Ajouter un utilisateur
            </button>
          </div>
          <div className="card-body">
            {/* Messages */}
            {usersError && (
              <div style={{
                background: '#FFEBEE',
                color: '#C62828',
                padding: '12px 16px',
                borderRadius: 8,
                marginBottom: 16,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                {usersError}
                <span onClick={() => setUsersError('')} style={{ cursor: 'pointer', fontWeight: 'bold' }}>×</span>
              </div>
            )}
            
            {usersSuccess && (
              <div style={{
                background: '#E8F5E9',
                color: '#2E7D32',
                padding: '12px 16px',
                borderRadius: 8,
                marginBottom: 16,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                {usersSuccess}
                <span onClick={() => setUsersSuccess('')} style={{ cursor: 'pointer', fontWeight: 'bold' }}>×</span>
              </div>
            )}
            
            {/* Filtres */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control"
                style={{ flex: 1, minWidth: 200 }}
              />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="form-control"
                style={{ minWidth: 150 }}
              >
                <option value="">Tous les rôles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
            
            {/* Table des utilisateurs */}
            {usersLoading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : users.length === 0 ? (
              <div className="empty-state" style={{ padding: 32 }}>
                <p>Aucun utilisateur trouvé</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--gray-50)' }}>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, borderBottom: '1px solid var(--gray-200)' }}>Utilisateur</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, borderBottom: '1px solid var(--gray-200)' }}>Email</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, borderBottom: '1px solid var(--gray-200)' }}>Rôle</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, borderBottom: '1px solid var(--gray-200)' }}>Participations</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, borderBottom: '1px solid var(--gray-200)' }}>Inscrit le</th>
                      <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, borderBottom: '1px solid var(--gray-200)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, index) => (
                      <tr 
                        key={u.id}
                        style={{ background: index % 2 === 0 ? 'white' : 'var(--gray-50)' }}
                      >
                        <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 36,
                              height: 36,
                              borderRadius: '50%',
                              background: u.role === 'admin' 
                                ? 'linear-gradient(135deg, var(--secondary) 0%, #9A7B1E 100%)' 
                                : 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontWeight: 700,
                              fontSize: 14
                            }}>
                              {u.username ? u.username.charAt(0).toUpperCase() : '?'}
                            </div>
                            <span style={{ fontWeight: 500 }}>{u.username}</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)', color: 'var(--gray-600)' }}>
                          {u.email}
                        </td>
                        <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)', textAlign: 'center' }}>
                          <span
                            onClick={() => handleToggleRole(u)}
                            style={{
                              display: 'inline-block',
                              padding: '4px 12px',
                              borderRadius: 20,
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: 'pointer',
                              background: u.role === 'admin' ? '#FFF8E1' : '#E8F5EC',
                              color: u.role === 'admin' ? 'var(--secondary)' : 'var(--primary)',
                              border: `1px solid ${u.role === 'admin' ? 'var(--secondary)' : 'var(--primary)'}`
                            }}
                            title="Cliquer pour changer le rôle"
                          >
                            {u.role === 'admin' ? ' Admin' : ' User'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)', textAlign: 'center', color: 'var(--gray-600)' }}>
                          {u.total_participations || 0}
                        </td>
                        <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)', textAlign: 'center', color: 'var(--gray-600)', fontSize: 13 }}>
                          {formatDateShort(u.created_at)}
                        </td>
                        <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)', textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                              onClick={() => handleEditUser(u)}
                              className="btn btn-sm"
                              style={{
                                background: '#E3F2FD',
                                color: '#1565C0',
                                border: 'none',
                                padding: '6px 10px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                fontSize: 12
                              }}
                            >
                               Modifier
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u)}
                              className="btn btn-sm"
                              style={{
                                background: '#FFEBEE',
                                color: '#C62828',
                                border: 'none',
                                padding: '6px 10px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                fontSize: 12
                              }}
                            >
                               Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
 
      {showUserModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: 20
        }}>
          <div style={{
            background: 'white',
            borderRadius: 16,
            padding: 32,
            width: '100%',
            maxWidth: 480,
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)', margin: 0 }}>
                {modalMode === 'add' ? 'Ajouter un utilisateur' : ' Modifier l\'utilisateur'}
              </h3>
              <button
                onClick={() => setShowUserModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 24,
                  cursor: 'pointer',
                  color: 'var(--gray-500)'
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitUser}>
              <div className="form-group">
                <label className="form-label">Nom d'utilisateur *</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  className="form-control"
                  placeholder="Entrez le nom d'utilisateur"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="form-control"
                  placeholder="Entrez l'email"
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  Mot de passe {modalMode === 'edit' ? '(laisser vide pour ne pas changer)' : '*'}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={modalMode === 'add'}
                  className="form-control"
                  placeholder={modalMode === 'edit' ? 'Nouveau mot de passe (optionnel)' : 'Entrez le mot de passe'}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Rôle</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="form-control"
                >
                  <option value="user"> Utilisateur</option>
                  <option value="admin"> Administrateur</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {modalMode === 'add' ? 'Créer l\'utilisateur' : 'Enregistrer'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="btn btn-secondary"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard