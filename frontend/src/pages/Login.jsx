import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { login, clearError } from '../redux/actions/authActions'
import Alert from '../components/Alert'
import loginBg from '../assets/login.png'

function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [formErrors, setFormErrors] = useState({})
  const { loading, error, isAuthenticated } = useSelector(state => state.auth)

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/events'
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, location])

  useEffect(() => {
    return () => {
      dispatch(clearError())
    }
  }, [dispatch])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const errors = {}
    if (!formData.email.trim()) {
      errors.email = 'L\'email est requis'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email invalide'
    }
    if (!formData.password) {
      errors.password = 'Le mot de passe est requis'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    await dispatch(login(formData))
  }

  return (
    <div className="auth-page">
      <div 
        className="auth-image-section"
        style={{ 
          backgroundImage: `
            linear-gradient(to top, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 50%, rgba(0, 0, 0, 0.4) 100%),
            url(${loginBg})
          `
        }}
      >
        <div className="auth-image-content">
          <h2 className="auth-image-title">Bienvenue sur MacroEvent</h2>
          <p className="auth-image-subtitle">
            Votre plateforme de gestion d'événements au Maroc
          </p>
        </div>
      </div>

      <div className="auth-form-section">
        <div className="auth-form-container">
          <div className="auth-logo">
            <img src="/src/assets/logo.png" alt="MacroEvent" />
            <span className="auth-logo-text">
              <span className="text-green">Macro</span>Event
            </span>
          </div>

          <h1 className="auth-title">Bon Retour !</h1>
          <p className="auth-subtitle">Connectez-vous à votre compte</p>

          {error && <Alert type="error" message={error} />}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Adresse Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`form-input ${formErrors.email ? 'error' : ''}`}
                placeholder="votre@email.com"
                autoComplete="email"
              />
              {formErrors.email && (
                <span className="form-errorA">{formErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Mot de passe
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`form-input ${formErrors.password ? 'error' : ''}`}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {formErrors.password && (
                <span className="form-errorA">{formErrors.password}</span>
              )}
            </div>

            <div className="auth-forgot">
              <Link to="/forgot-password" className="forgot-link">
                Mot de passe oublié ?
              </Link>
            </div>

            <button
              type="submit"
              className="btn-auth-submit"
              disabled={loading}
            >
              {loading ? (
                'Connexion en cours...'
              ) : (
                <>
                  Se Connecter
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </form>
          <p className="auth-switch">
            Vous n'avez pas de compte ?{' '}
            <Link to="/register" className="auth-switch-link">
              Inscrivez-vous
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login