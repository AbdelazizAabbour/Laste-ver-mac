import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { register, clearError } from '../redux/actions/authActions'
import Alert from '../components/Alert'
import registerBg from '../assets/register.png'

function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [formErrors, setFormErrors] = useState({})
  const { loading, error, isAuthenticated } = useSelector(state => state.auth)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/events', { replace: true })
    }
  }, [isAuthenticated, navigate])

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

    if (!formData.username.trim()) {
      errors.username = 'Le nom d\'utilisateur est requis'
    } else if (formData.username.length < 3) {
      errors.username = 'Le nom doit contenir au moins 3 caractères'
    }

    if (!formData.email.trim()) {
      errors.email = 'L\'email est requis'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email invalide'
    }

    if (!formData.password) {
      errors.password = 'Le mot de passe est requis'
    } else if (formData.password.length < 6) {
      errors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Veuillez confirmer le mot de passe'
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Les mots de passe ne correspondent pas'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    const { confirmPassword, ...registerData } = formData
    await dispatch(register(registerData))
  }

  return (
    <div className="auth-page">
      <div 
        className="auth-image-section"
        style={{ 
          backgroundImage: `
            linear-gradient(to top, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 50%, rgba(0, 0, 0, 0.4) 100%),
            url(${registerBg})
          `
        }}
      >
        <div className="auth-image-content">
          <h2 className="auth-image-title">Rejoignez MacroEvent</h2>
          <p className="auth-image-subtitle">
            Créez, gérez et participez aux meilleurs événements du Maroc
          </p>
        </div>
      </div>

      <div className="auth-form-section">
        <div className="auth-form-container">
        
          {error && <Alert type="error" message={error} />}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="username" className="form-label">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className={`form-input ${formErrors.username ? 'error' : ''}`}
                placeholder="Votre nom"
                autoComplete="username"
              />
              {formErrors.username && (
                <span className="form-errorA">{formErrors.username}</span>
              )}
            </div>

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
                autoComplete="new-password"
              />
              {formErrors.password && (
                <span className="form-errorA">{formErrors.password}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`form-input ${formErrors.confirmPassword ? 'error' : ''}`}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              {formErrors.confirmPassword && (
                <span className="form-errorA">{formErrors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn-auth-submit"
              disabled={loading}
            >
              {loading ? (
                'Inscription en cours...'
              ) : (
                <>
                  S'inscrire
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              )}
            </button>
          </form>
          <p className="auth-switch">
            Vous avez déjà un compte ?{' '}
            <Link to="/login" className="auth-switch-link">
              Connectez-vous
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register