import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchEvent, clearCurrentEvent } from '../redux/actions/eventsActions'
import { registerToEvent, cancelParticipation } from '../redux/actions/participationsActions'
import { createEvaluation } from '../redux/actions/evaluationsActions'
import StarRating from '../components/StarRating'
import Alert from '../components/Alert'

function EventDetails() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  const [message, setMessage] = useState({ type: '', text: '' })
  const [evaluationForm, setEvaluationForm] = useState({ rating: 0, comment: '' })
  
  const { user } = useSelector(state => state.auth)
  const { currentEvent: event, participants, evaluations, userParticipation, userEvaluation, loading, error } = useSelector(state => state.events)
  const { loading: participationLoading } = useSelector(state => state.participations)
  const { loading: evaluationLoading } = useSelector(state => state.evaluations)
  
  useEffect(() => {
    dispatch(fetchEvent(id))
    return () => dispatch(clearCurrentEvent())
  }, [dispatch, id])
  

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    })
  }

 
  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  }
  
  
  const getStatusInfo = (status) => {
    const statusMap = {
      'open': { label: 'Disponible', class: 'status-available', icon: '✓' },
      'full': { label: 'Complet', class: 'status-full', icon: '✕' },
      'cancelled': { label: 'Annulé', class: 'status-cancelled', icon: '⊘' },
      'completed': { label: 'Terminé', class: 'status-past', icon: '✓' }
    }
    return statusMap[status] || statusMap['open']
  }
  
  
  const handleRegister = async () => {
    const result = await dispatch(registerToEvent(event.id))
    if (result.success) {
      setMessage({ type: 'success', text: result.message })
      dispatch(fetchEvent(id))
    } else {
      setMessage({ type: 'error', text: result.error })
    }
  }
  
  const handleCancelParticipation = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler votre participation ?')) return
    const result = await dispatch(cancelParticipation(event.id))
    if (result.success) {
      setMessage({ type: 'success', text: result.message })
      dispatch(fetchEvent(id))
    } else {
      setMessage({ type: 'error', text: result.error })
    }
  }
  
  const handleSubmitEvaluation = async (e) => {
    e.preventDefault()
    if (evaluationForm.rating === 0) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner une note' })
      return
    }
    const result = await dispatch(createEvaluation({ 
      event_id: event.id, 
      rating: evaluationForm.rating, 
      comment: evaluationForm.comment 
    }))
    if (result.success) {
      setMessage({ type: 'success', text: result.message })
      setEvaluationForm({ rating: 0, comment: '' })
      dispatch(fetchEvent(id))
    } else {
      setMessage({ type: 'error', text: result.error })
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href)
    setMessage({ type: 'success', text: 'Lien copié !' })
    setTimeout(() => setMessage({ type: '', text: '' }), 2000)
  }
  

  if (loading) {
    return (
      <div className="ed-page">
        <div className="ed-loading">
          <div className="spinner"></div>
          <p>Chargement de l'événement...</p>
        </div>
      </div>
    )
  }
  

  if (error) {
    return (
      <div className="ed-page">
        <div className="ed-error">
          <div className="ed-error-icon"></div>
          <h2>Erreur</h2>
          <p>{error}</p>
          <button className="ed-btn-back" onClick={() => navigate('/events')}>
            ← Retour aux événements
          </button>
        </div>
      </div>
    )
  }
  
 
  if (!event) {
    return (
      <div className="ed-page">
        <div className="ed-error">
          <div className="ed-error-icon"> </div>
          <h2>Événement non trouvé</h2>
          <p>Cet événement n'existe pas ou a été supprimé.</p>
          <button className="ed-btn-back" onClick={() => navigate('/events')}>
            ← Retour aux événements
          </button>
        </div>
      </div>
    )
  }
  
  const isRegistered = userParticipation?.status === 'registered'
  const hasEvaluated = !!userEvaluation
  const canRegister = event.status === 'open' && !event.is_full && !isRegistered
  const canEvaluate = isRegistered && !hasEvaluated
  const statusInfo = getStatusInfo(event.status)

  return (
    <div className="ed-page">
      {/* ==================== HERO ==================== */}
      <div className="ed-hero">
        <div className="ed-hero-image">
          {event.image ? (
            <img 
              src={event.image}
              alt={event.title}
              onError={(e) => {
                e.target.onerror = null
                e.target.style.display = 'none'
                e.target.parentElement.classList.add('ed-hero-placeholder')
              }}
            />
          ) : (
            <div className="ed-hero-placeholder">
              <span></span>
            </div>
          )}
          <div className="ed-hero-overlay"></div>
        </div>

        {/* Breadcrumb */}
        <div className="ed-breadcrumb">
          <span onClick={() => navigate('/events')}>Événements</span>
          <span className="ed-breadcrumb-sep">/</span>
          <span className="ed-breadcrumb-current">{event.title}</span>
        </div>

        {/* Status Badge */}
        <span className={`ed-status ${statusInfo.class}`}>
          {statusInfo.label}
        </span>
      </div>

      {/* ==================== CONTENT ==================== */}
      <div className="ed-content">
        {/* Main */}
        <div className="ed-main">
          {/* Title Section */}
          <div className="ed-title-section">
            <h1 className="ed-title">{event.title}</h1>
            
            <div className="ed-quick-info">
              <div className="ed-info-item">
                <div className="ed-info-text">
                  <span className="ed-info-label">Date</span>
                  <span className="ed-info-value">{formatDate(event.event_date)}</span>
                </div>
              </div>

              <div className="ed-info-item">
                <div className="ed-info-text">
                  <span className="ed-info-label">Heure</span>
                  <span className="ed-info-value">{formatTime(event.event_date)}</span>
                </div>
              </div>

              <div className="ed-info-item">
                <div className="ed-info-text">
                  <span className="ed-info-label">Lieu</span>
                  <span className="ed-info-value">{event.location || 'À confirmer'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Alert */}
          {message.text && (
            <Alert 
              type={message.type} 
              message={message.text} 
              onClose={() => setMessage({ type: '', text: '' })} 
            />
          )}

          {/* Description */}
          <div className="ed-section">
            <h2 className="ed-section-title"> Description</h2>
            <p className="ed-description">
              {event.description || 'Aucune description disponible.'}
            </p>
          </div>

          {/* Stats */}
          <div className="ed-section">
            <h2 className="ed-section-title"> Informations</h2>
            <div className="ed-stats">
              <div className="ed-stat">
                <span className="ed-stat-value">{event.current_participants || 0}</span>
                <span className="ed-stat-label">Participants</span>
              </div>
              <div className="ed-stat">
                <span className="ed-stat-value">{event.available_spots || 0}</span>
                <span className="ed-stat-label">Places dispo</span>
              </div>
              <div className="ed-stat">
                <span className="ed-stat-value">{event.max_capacity || 0}</span>
                <span className="ed-stat-label">Capacité</span>
              </div>
              <div className="ed-stat">
                <span className="ed-stat-value">
                  {event.average_rating > 0 ? event.average_rating.toFixed(1) : '-'}
                </span>
                <span className="ed-stat-label">{event.total_ratings || 0} avis</span>
              </div>
            </div>
          </div>

          {/* Participants */}
          {participants && participants.length > 0 && (
            <div className="ed-section">
              <h2 className="ed-section-title"> Participants ({participants.length})</h2>
              <div className="ed-participants">
                {participants.map(p => (
                  <div key={p.id} className="ed-participant">
                    <span className="ed-participant-avatar">
                      {p.username.charAt(0).toUpperCase()}
                    </span>
                    <span className="ed-participant-name">{p.username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Evaluation Form */}
          {canEvaluate && (
            <div className="ed-section">
              <h2 className="ed-section-title"> Évaluer cet événement</h2>
              <div className="ed-eval-form">
                <form onSubmit={handleSubmitEvaluation}>
                  <div className="ed-form-group">
                    <label className="ed-form-label">Votre note</label>
                    <StarRating 
                      rating={evaluationForm.rating} 
                      onRatingChange={(r) => setEvaluationForm(prev => ({ ...prev, rating: r }))} 
                      size="large" 
                    />
                  </div>
                  <div className="ed-form-group">
                    <label className="ed-form-label">Votre commentaire (optionnel)</label>
                    <textarea 
                      value={evaluationForm.comment} 
                      onChange={(e) => setEvaluationForm(prev => ({ ...prev, comment: e.target.value }))} 
                      className="ed-textarea" 
                      placeholder="Partagez votre expérience..." 
                      rows="4"
                    />
                  </div>
                  <button type="submit" className="ed-btn-submit" disabled={evaluationLoading}>
                    {evaluationLoading ? 'Envoi...' : 'Envoyer mon évaluation'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Evaluations */}
          {evaluations && evaluations.length > 0 && (
            <div className="ed-section">
              <h2 className="ed-section-title"> Évaluations ({evaluations.length})</h2>
              <div className="ed-evaluations">
                {evaluations.map(ev => (
                  <div key={ev.id} className="ed-evaluation">
                    <div className="ed-eval-header">
                      <div className="ed-eval-user">
                        <span className="ed-eval-avatar">
                          {ev.username.charAt(0).toUpperCase()}
                        </span>
                        <div className="ed-eval-info">
                          <span className="ed-eval-name">{ev.username}</span>
                          <StarRating rating={ev.rating} readonly size="small" />
                        </div>
                      </div>
                      <span className="ed-eval-date">
                        {new Date(ev.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    {ev.comment && (
                      <p className="ed-eval-comment">{ev.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Share */}
          <div className="ed-section">
            <h2 className="ed-section-title"> Partager</h2>
            <div className="ed-share">
              <button 
                className="ed-share-btn facebook"
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`, '_blank')}
              >
                Facebook
              </button>
              <button 
                className="ed-share-btn whatsapp"
                onClick={() => window.open(`https://wa.me/?text=${event.title} - ${window.location.href}`, '_blank')}
              >
                WhatsApp
              </button>
              <button className="ed-share-btn copy" onClick={copyToClipboard}>
                 Copier
              </button>
            </div>
          </div>

          {/* Back Button */}
          <button className="ed-back" onClick={() => navigate('/events')}>
            ← Retour aux événements
          </button>
        </div>

        {/* ==================== SIDEBAR ==================== */}
        <div className="ed-sidebar">
          {/* Ticket Card */}
          <div className="ed-ticket">
            <div className="ed-ticket-header">
              <span className="ed-ticket-label">Prix d'entrée</span>
              <span className="ed-ticket-price">
                {event.price && event.price > 0 ? `${event.price} DH` : 'Gratuit'}
              </span>
            </div>

            <div className="ed-ticket-stats">
              <div className="ed-ticket-stat">
                <span></span>
                <span><strong>{event.available_spots || 0}</strong> places disponibles</span>
              </div>
              <div className="ed-ticket-stat">
                <span></span>
                <span>Capacité : <strong>{event.max_capacity || 0}</strong></span>
              </div>
            </div>

            {/* Progress Bar */}
            {event.max_capacity > 0 && (
              <div className="ed-ticket-progress">
                <div className="ed-progress-bar">
                  <div 
                    className="ed-progress-fill"
                    style={{ 
                      width: `${((event.current_participants || 0) / event.max_capacity) * 100}%` 
                    }}
                  ></div>
                </div>
                <span className="ed-progress-text">
                  {event.current_participants || 0} / {event.max_capacity} inscrits
                </span>
              </div>
            )}

            {/* Action Button */}
            <div className="ed-ticket-action">
              {isRegistered ? (
                <div className="ed-registered">
                  <div className="ed-registered-badge">
                    ✓ Vous êtes inscrit
                  </div>
                  <button 
                    className="ed-btn-cancel"
                    onClick={handleCancelParticipation}
                    disabled={participationLoading}
                  >
                    {participationLoading ? 'Annulation...' : 'Annuler ma participation'}
                  </button>
                </div>
              ) : canRegister ? (
                <button 
                  className="ed-btn-register"
                  onClick={handleRegister}
                  disabled={participationLoading}
                >
                  {participationLoading ? 'Inscription...' : 'S\'inscrire maintenant'}
                </button>
              ) : (
                <div className="ed-unavailable">
                  {event.status === 'cancelled' ? '⊘ Événement annulé' :
                   event.status === 'completed' ? '✓ Événement terminé' :
                   event.is_full ? '✕ Complet' : 'Non disponible'}
                </div>
              )}
            </div>

            {canRegister && (
              <p className="ed-ticket-note">✓ Inscription instantanée</p>
            )}
          </div>

          {/* Map */}
          {event.location && (
            <div className="ed-map">
              <h3 className="ed-map-title"> Localisation</h3>
              <div className="ed-map-frame">
                <iframe
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(event.location)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                  width="100%"
                  height="180"
                  style={{ border: 0, borderRadius: '12px' }}
                  allowFullScreen=""
                  loading="lazy"
                ></iframe>
              </div>
              <p className="ed-map-address">{event.location}</p>
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ed-map-link"
              >
                Ouvrir dans Google Maps →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default EventDetails