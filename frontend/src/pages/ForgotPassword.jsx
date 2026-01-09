import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import forgotBg from '../assets/login.png'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [emailSent, setEmailSent] = useState(false)
  const [resetLink, setResetLink] = useState('') 

  const validateEmail = (email) => {
    return /\S+@\S+\.\S+/.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!email.trim()) {
      setMessage({ type: 'error', text: 'Veuillez entrer votre adresse email' })
      return
    }
    
    if (!validateEmail(email)) {
      setMessage({ type: 'error', text: 'Adresse email invalide' })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const response = await fetch('http://localhost:8000/api/auth/forgot-password.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      })

      console.log('Response status:', response.status)  //  Debug
      
      const data = await response.json()
      console.log('Data:', data)  //  Debug

      if (data.success) {
        setEmailSent(true)
        setMessage({ type: 'success', text: data.message })
        
        //  Mode DEV : Afficher le lien de réinitialisation
        if (data.reset_link) {
          setResetLink(data.reset_link)
          console.log('🔗 Reset Link:', data.reset_link)
        }
      } else {
        setMessage({ type: 'error', text: data.error || 'Une erreur s\'est produite' })
      }
    } catch (error) {
      console.log('Error:', error)  //  Debug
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
            url(${forgotBg})
          `
        }}
      >
        <div className="auth-image-content">
          <h2 className="auth-image-title">Mot de Passe Oublié ?</h2>
          <p className="auth-image-subtitle">
            Pas de panique ! Nous allons vous aider à récupérer votre compte.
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

          {!emailSent ? (
            <>
              <h1 className="auth-title">Réinitialiser le Mot de Passe</h1>
              <p className="auth-subtitle">
                Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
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
                  <label htmlFor="email" className="form-label">
                    Adresse Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    placeholder="votre@email.com"
                    autoComplete="email"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-auth-submit"
                  disabled={loading}
                >
                  {loading ? (
                    'Envoi en cours...'
                  ) : (
                    <>
                      Envoyer le Lien
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                      </svg>
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="email-sent-container">
              <div className="email-sent-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
              </div>
              <h1 className="auth-title">Email Envoyé !</h1>
              <p className="auth-subtitle">
                Nous avons envoyé un lien de réinitialisation à <strong>{email}</strong>. 
                Vérifiez votre boîte de réception et suivez les instructions.
              </p>
              
              <div className="email-sent-info">
                <p> Vérifiez aussi vos spams</p>
                <p> Le lien expire dans 1 heure</p>
              </div>

              {/*  MODE DEV : Afficher le lien directement */}
              {resetLink && (
                <div className="dev-reset-link" style={{
                  marginTop: '20px',
                  padding: '15px',
                  background: '#fff3cd',
                  border: '1px solid #ffc107',
                  borderRadius: '10px',
                  wordBreak: 'break-all'
                }}>
                  <p style={{ fontWeight: 'bold', marginBottom: '10px', color: '#856404' }}>
                     MODE DÉVELOPPEMENT
                  </p>
                  <p style={{ fontSize: '12px', color: '#856404' }}>
                    Cliquez sur ce lien pour réinitialiser :
                  </p>
                  <a 
                    href={resetLink} 
                    style={{ 
                      color: '#1B8B3D', 
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}
                  >
                    {resetLink}
                  </a>
                </div>
              )}

              <button
                className="btn-auth-submit btn-outline"
                onClick={() => {
                  setEmailSent(false)
                  setEmail('')
                  setResetLink('')
                  setMessage({ type: '', text: '' })
                }}
                style={{ marginTop: '20px' }}
              >
                Renvoyer l'Email
              </button>
            </div>
          )}

          <p className="auth-switch">
            Vous vous souvenez de votre mot de passe ?{' '}
            <Link to="/login" className="auth-switch-link">
              Se Connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword