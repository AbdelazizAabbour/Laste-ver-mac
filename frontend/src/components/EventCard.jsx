import React from 'react'
import { Link } from 'react-router-dom'
import StarRating from './StarRating'

function EventCard({ event }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  const getStatusBadgeClass = (status) => {
    const classes = {
      'open': 'badge-open',
      'full': 'badge-full',
      'cancelled': 'badge-cancelled',
      'completed': 'badge-completed'
    }
    return `badge ${classes[status] || 'badge-open'}`
  }
  
  const getStatusLabel = (status) => {
    const labels = {
      'open': 'Ouvert',
      'full': 'Complet',
      'cancelled': 'Annulé',
      'completed': 'Terminé'
    }
    return labels[status] || status
  }
  
  // Image par défaut si pas d'image
  const defaultImage = 'data:image/svg+xml,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#1B8B3D"/>
          <stop offset="50%" style="stop-color:#0F5C28"/>
          <stop offset="100%" style="stop-color:#156B2F"/>
        </linearGradient>
      </defs>
      <rect fill="url(#grad)" width="400" height="200"/>
      <text x="200" y="100" text-anchor="middle" dy=".3em" fill="rgba(255,255,255,0.3)" font-size="60" font-family="Arial">📅</text>
    </svg>
  `)
  
  return (
    <div className="event-card">
      {/* Image de l'événement */}
      <div style={{
        width: '100%',
        height: 180,
        overflow: 'hidden',
        position: 'relative'
      }}>
        <img 
          src={event.image || defaultImage}
          alt={event.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.3s ease'
          }}
          onError={(e) => {
            e.target.src = defaultImage
          }}
        />
        {/* Badge de statut sur l'image */}
        <div style={{
          position: 'absolute',
          top: 12,
          right: 12
        }}>
          <span className={getStatusBadgeClass(event.status)}>
            {getStatusLabel(event.status)}
          </span>
        </div>
      </div>
      
      {/* Corps de la carte */}
      <div className="event-card-body">
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: 700, 
          color: 'var(--primary-dark)',
          marginBottom: 8
        }}>
          {event.title}
        </h3>
        
        <p style={{
          fontSize: '0.875rem',
          color: 'var(--gray-500)',
          marginBottom: 12
        }}>
          {formatDate(event.event_date)}
        </p>
        
        {event.description && (
          <p className="event-card-description">{event.description}</p>
        )}
        
        <div className="event-card-info">
          {/* Lieu */}
          <div className="event-info-item">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            {event.location}
          </div>
          
          {/* Participants */}
          <div className="event-info-item">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
            </svg>
            {event.current_participants} / {event.max_capacity} participants
          </div>
          
          {/* Note moyenne */}
          {event.total_ratings > 0 && (
            <div className="event-info-item">
              <StarRating rating={event.average_rating} readonly size="small" />
              <span className="rating-value">
                ({event.average_rating.toFixed(1)}) - {event.total_ratings} avis
              </span>
            </div>
          )}
        </div>
      </div>
      
      {/* Pied de carte */}
      <div className="event-card-footer">
        <div style={{ 
          fontSize: '0.875rem', 
          color: 'var(--gray-500)' 
        }}>
          {event.available_spots} places disponibles
        </div>
        
        <Link to={`/events/${event.id}`} className="btn btn-primary btn-sm">
          Voir les détails
        </Link>
      </div>
    </div>
  )
}

export default EventCard