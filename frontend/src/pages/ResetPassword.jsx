import React, { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'


import resetBg from '../assets/login.png'

function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [resetSuccess, setResetSuccess] = useState(false)
  const [tokenValid, setTokenValid] = useState(true)

  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      setTokenValid(false)
      setMessage({ type: 'error', text: 'Lien invalide ou expiré' })
    }
  }, [token])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const validateForm = () => {
    if (!formData.password) {
      setMessage({ type: 'error', text: 'Le mot de passe est requis' })
      return false
    }
    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères' })
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas' })
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const response = await fetch('http://localhost:8000/api/auth/reset-password.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          token,
          password: formData.password 
        })
      })

      const data = await response.json()

      if (data.success) {
        setResetSuccess(true)
        setMessage({ type: 'success', text: data.message })
        setTimeout(() => {
          navigate('/login')
        }, 3000)
      } else {
        setMessage({ type: 'error', text: data.error || 'Une erreur s\'est produite' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Erreur de connexion au serveur' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      {/* PARTIE GAUCHE - IMAGE */}
      <div 
        className="auth-image-section"
        style={{ 
          backgroundImage: `
            linear-gradient(to top, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 50%, rgba(0, 0, 0, 0.4) 100%),
            url(${resetBg})
          `
        }}
      >
        <div className="auth-image-content">
          <h2 className="auth-image-title">Nouveau Mot de Passe</h2>
          <p className="auth-image-subtitle">
            Créez un nouveau mot de passe sécurisé pour votre compte.
          </p>
        </div>
      </div>

      {/* PARTIE DROITE - FORMULAIRE */}
      <div className="auth-form-section">
        <div className="auth-form-container">
          {/* Logo */}
          <div className="auth-logo">
            <img src="/src/assets/logo.png" alt="MacroEvent" />
            <span className="auth-logo-text">
              <span className="text-green">Macro</span>Event
            </span>
          </div>

          {!tokenValid ? (
            <div className="email-sent-container">
              <div className="email-sent-icon error">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </div>
              <h1 className="auth-title">Lien Invalide</h1>
              <p className="auth-subtitle">
                Ce lien de réinitialisation est invalide ou a expiré. 
                Veuillez demander un nouveau lien.
              </p>
              <Link to="/forgot-password" className="btn-auth-submit">
                Demander un Nouveau Lien
              </Link>
            </div>
          ) : resetSuccess ? (
            <div className="email-sent-container">
              <div className="email-sent-icon success">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 13l4 4L19 7"/>
                </svg>
              </div>
              <h1 className="auth-title">Mot de Passe Modifié !</h1>
              <p className="auth-subtitle">
                Votre mot de passe a été réinitialisé avec succès. 
                Vous allez être redirigé vers la page de connexion...
              </p>
              <Link to="/login" className="btn-auth-submit">
                Se Connecter Maintenant
              </Link>
            </div>
          ) : (
            <>
              <h1 className="auth-title">Nouveau Mot de Passe</h1>
              <p className="auth-subtitle">
                Créez un nouveau mot de passe pour votre compte
              </p>

              {message.text && (
                <Alert 
                  type={message.type} 
                  message={message.text} 
                  onClose={() => setMessage({ type: '', text: '' })}
                />
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    Nouveau Mot de Passe
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirmer le Mot de Passe
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                </div>

                <div className="password-strength">
                  <p>Le mot de passe doit contenir :</p>
                  <ul>
                    <li className={formData.password.length >= 6 ? 'valid' : ''}>
                      {formData.password.length >= 6 ? '✓' : '○'} Au moins 6 caractères
                    </li>
                  </ul>
                </div>

                <button
                  type="submit"
                  className="btn-auth-submit"
                  disabled={loading}
                >
                  {loading ? (
                    'Réinitialisation...'
                  ) : (
                    <>
                      Réinitialiser le Mot de Passe
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          <p className="auth-switch">
            Retour à la{' '}
            <Link to="/login" className="auth-switch-link">
              Connexion
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword