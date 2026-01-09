import React, { useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { createEvent } from '../redux/actions/eventsActions'
import Alert from '../components/Alert'

function CreateEvent() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    location: '',
    max_capacity: 50
  })
  
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  
  const { loading } = useSelector(state => state.events)
  
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }
  
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    
    if (file) {
      // Vérifier le type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        setMessage({ type: 'error', text: 'Type de fichier non autorisé. Utilisez JPG, PNG, GIF ou WebP.' })
        return
      }
      
      // Vérifier la taille (5 Mo max)
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'L\'image ne doit pas dépasser 5 Mo.' })
        return
      }
      
      setImageFile(file)
      
      // Créer la prévisualisation
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }
  
  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }
  
  const validateForm = () => {
    const errors = {}
    
    if (!formData.title.trim()) {
      errors.title = 'Le titre est requis'
    } else if (formData.title.length < 3) {
      errors.title = 'Le titre doit contenir au moins 3 caractères'
    }
    
    if (!formData.event_date) {
      errors.event_date = 'La date est requise'
    }
    
    if (!formData.event_time) {
      errors.event_time = 'L\'heure est requise'
    }
    
    if (formData.event_date && formData.event_time) {
      const eventDateTime = new Date(`${formData.event_date}T${formData.event_time}`)
      if (eventDateTime <= new Date()) {
        errors.event_date = 'La date doit être dans le futur'
      }
    }
    
    if (!formData.location.trim()) {
      errors.location = 'Le lieu est requis'
    }
    
    if (!formData.max_capacity || formData.max_capacity < 1) {
      errors.max_capacity = 'La capacité doit être d\'au moins 1'
    } else if (formData.max_capacity > 10000) {
      errors.max_capacity = 'La capacité ne peut pas dépasser 10000'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    // Créer FormData pour l'upload
    const submitData = new FormData()
    submitData.append('title', formData.title.trim())
    submitData.append('description', formData.description.trim())
    submitData.append('event_date', `${formData.event_date} ${formData.event_time}:00`)
    submitData.append('location', formData.location.trim())
    submitData.append('max_capacity', formData.max_capacity)
    
    if (imageFile) {
      submitData.append('image', imageFile)
    }
    
    const result = await dispatch(createEvent(submitData))
    
    if (result.success) {
      setMessage({ type: 'success', text: 'Événement créé avec succès !' })
      
      setTimeout(() => {
        navigate(`/events/${result.event.id}`)
      }, 1500)
    } else {
      setMessage({ type: 'error', text: result.error })
    }
  }
  
  const getMinDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }
  
  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Créer un événement</h1>
        <p className="dashboard-subtitle">
          Remplissez le formulaire pour créer un nouvel événement
        </p>
      </div>
      
      <div className="card">
        <div className="card-body">
          {message.text && (
            <Alert 
              type={message.type} 
              message={message.text} 
              onClose={() => setMessage({ type: '', text: '' })}
            />
          )}
          
          <form onSubmit={handleSubmit}>
            {/* Image de l'événement */}
            <div className="form-group">
              <label className="form-label">Image de l'événement</label>
              
              {imagePreview ? (
                <div style={{ marginBottom: 16 }}>
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: 400,
                    borderRadius: 12,
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}>
                    <img 
                      src={imagePreview} 
                      alt="Prévisualisation" 
                      style={{
                        width: '100%',
                        height: 200,
                        objectFit: 'cover'
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: 'rgba(220, 38, 38, 0.9)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: 32,
                        height: 32,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18
                      }}
                    >
                      ×
                    </button>
                  </div>
                  <p style={{ 
                    marginTop: 8, 
                    fontSize: '0.875rem', 
                    color: 'var(--gray-500)' 
                  }}>
                    {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} Mo)
                  </p>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    border: '2px dashed var(--primary-color)',
                    borderRadius: 12,
                    padding: 40,
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: 'var(--primary-light)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 24 24" 
                    fill="currentColor"
                    style={{ 
                      width: 48, 
                      height: 48, 
                      color: 'var(--primary-color)',
                      marginBottom: 12 
                    }}
                  >
                    <path d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z"/>
                  </svg>
                  <p style={{ 
                    color: 'var(--primary-color)', 
                    fontWeight: 600,
                    marginBottom: 4
                  }}>
                    Cliquez pour ajouter une image
                  </p>
                  <p style={{ 
                    fontSize: '0.875rem', 
                    color: 'var(--gray-500)' 
                  }}>
                    JPG, PNG, GIF ou WebP (max 5 Mo)
                  </p>
                </div>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
            </div>
            
            {/* Titre */}
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                Titre de l'événement *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`form-input ${formErrors.title ? 'error' : ''}`}
                placeholder="Ex: Conférence Tech 2025"
                maxLength={200}
              />
              {formErrors.title && (
                <span className="form-error">{formErrors.title}</span>
              )}
            </div>
            
            {/* Description */}
            <div className="form-group">
              <label htmlFor="description" className="form-label">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Décrivez votre événement..."
                rows={4}
              />
            </div>
            
            {/* Date et heure */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label htmlFor="event_date" className="form-label">
                  Date *
                </label>
                <input
                  type="date"
                  id="event_date"
                  name="event_date"
                  value={formData.event_date}
                  onChange={handleChange}
                  className={`form-input ${formErrors.event_date ? 'error' : ''}`}
                  min={getMinDate()}
                />
                {formErrors.event_date && (
                  <span className="form-error">{formErrors.event_date}</span>
                )}
              </div>
              
              <div className="form-group">
                <label htmlFor="event_time" className="form-label">
                  Heure *
                </label>
                <input
                  type="time"
                  id="event_time"
                  name="event_time"
                  value={formData.event_time}
                  onChange={handleChange}
                  className={`form-input ${formErrors.event_time ? 'error' : ''}`}
                />
                {formErrors.event_time && (
                  <span className="form-error">{formErrors.event_time}</span>
                )}
              </div>
            </div>
            
            {/* Lieu */}
            <div className="form-group">
              <label htmlFor="location" className="form-label">
                Lieu *
              </label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className={`form-input ${formErrors.location ? 'error' : ''}`}
                placeholder="Ex: Paris Convention Center"
              />
              {formErrors.location && (
                <span className="form-error">{formErrors.location}</span>
              )}
            </div>
            
            {/* Capacité */}
            <div className="form-group">
              <label htmlFor="max_capacity" className="form-label">
                Capacité maximale *
              </label>
              <input
                type="number"
                id="max_capacity"
                name="max_capacity"
                value={formData.max_capacity}
                onChange={handleChange}
                className={`form-input ${formErrors.max_capacity ? 'error' : ''}`}
                min={1}
                max={10000}
              />
              {formErrors.max_capacity && (
                <span className="form-error">{formErrors.max_capacity}</span>
              )}
            </div>
            
            {/* Boutons */}
            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button 
                type="submit" 
                className="btn btn-primary btn-lg"
                disabled={loading}
              >
                {loading ? 'Création...' : 'Créer l\'événement'}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => navigate('/events')}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateEvent