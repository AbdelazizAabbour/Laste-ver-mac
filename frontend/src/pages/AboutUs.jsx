import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import video from '../assets/vd.mp4'

function Home() {
  const [counters, setCounters] = useState({ events: 0, users: 0, partners: 0, cities: 0 })
  const [isStatsVisible, setIsStatsVisible] = useState(false)
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const statsSection = document.getElementById('stats-section')
      if (statsSection) {
        const rect = statsSection.getBoundingClientRect()
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          setIsStatsVisible(true)
        }
      }
    }
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (isStatsVisible) {
      const duration = 2000
      const steps = 60
      const interval = duration / steps
      const targets = { events: 500, users: 50000, partners: 120, cities: 25 }
      let currentStep = 0

      const timer = setInterval(() => {
        currentStep++
        const progress = currentStep / steps
        setCounters({
          events: Math.floor(targets.events * progress),
          users: Math.floor(targets.users * progress),
          partners: Math.floor(targets.partners * progress),
          cities: Math.floor(targets.cities * progress)
        })
        if (currentStep >= steps) clearInterval(timer)
      }, interval)

      return () => clearInterval(timer)
    }
  }, [isStatsVisible])

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial(prev => (prev + 1) % 3)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const features = [
  { 
    icon: '/src/assets/1.png', 
    title: 'Gestion Simplifiée', 
    desc: 'Créez et gérez vos événements en quelques clics. Interface intuitive et tableau de bord complet.' 
  },
  { 
    icon: '/src/assets/2.png', 
    title: 'Billetterie Intégrée', 
    desc: 'Vendez vos billets en ligne avec paiement sécurisé. Suivez vos ventes en temps réel.' 
  },
  { 
    icon: '/src/assets/3.png', 
    title: 'Gestion des Participants', 
    desc: 'Gérez les inscriptions, envoyez des confirmations automatiques et suivez la participation.' 
  },
  { 
    icon: '/src/assets/4.png', 
    title: 'Analytics Avancés', 
    desc: 'Analysez les performances de vos événements avec des rapports détaillés et des statistiques.' 
  },
  { 
    icon: '/src/assets/5.png', 
    title: 'Communication Auto', 
    desc: 'Envoyez des emails et notifications automatiques à vos participants.' 
  },
  { 
    icon: '/src/assets/6.png', 
    title: 'Évaluations & Feedback', 
    desc: 'Collectez les avis de vos participants pour améliorer vos futurs événements.' 
  }
]
  const steps = [
    { num: '01', title: 'Créez Votre Compte', desc: 'Inscrivez-vous gratuitement en quelques secondes. Aucune carte bancaire requise.' },
    { num: '02', title: 'Créez Votre Événement', desc: 'Remplissez les détails : titre, description, date, lieu et capacité.' },
    { num: '03', title: 'Publiez et Partagez', desc: 'Publiez votre événement et partagez-le pour attirer des participants.' }
  ]

  const testimonials = [
    { content: 'MacroEvent a révolutionné notre façon d\'organiser nos conférences. La plateforme est intuitive et le support est exceptionnel !', author: 'Karim Benjelloun', role: 'Directeur Événementiel, OCP Group', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face' },
    { content: 'Grâce à MacroEvent, nous avons augmenté notre taux de participation de 40%. Les outils d\'analytics sont incroyables.', author: 'Nadia El Fassi', role: 'CEO, TechHub Morocco', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face' },
    { content: 'La meilleure plateforme d\'événements que j\'ai utilisée. L\'intégration des paiements est parfaite.', author: 'Omar Tazi', role: 'Fondateur, StartupMaroc', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=face' }
  ]

  const eventTypes = [
  { 
    icon: '/src/assets/11.png', 
    title: 'Conférences', 
    desc: 'Grandes conférences et sommets professionnels' 
  },
  { 
    icon: '/src/assets/22.png', 
    title: 'Séminaires', 
    desc: 'Formations et séminaires d\'entreprise' 
  },
  { 
    icon: '/src/assets/33.png', 
    title: 'Workshops', 
    desc: 'Ateliers pratiques et formations interactives' 
  },
  { 
    icon: '/src/assets/44.png', 
    title: 'Meetups', 
    desc: 'Rencontres communautaires et networking' 
  },
  { 
    icon: '/src/assets/55.png', 
    title: 'Galas', 
    desc: 'Soirées de gala et cérémonies' 
  },
  { 
    icon: '/src/assets/66.png', 
    title: 'Festivals', 
    desc: 'Festivals culturels et artistiques' 
  }
]

  return (
    <div className="home-page">
      <section className="home-hero">
      <div className="home-hero-content">
        <div className="home-hero-text">
        <span className="home-hero-badge">
          <span className="badge-dot"></span>
          🇲🇦 Plateforme N°1 au Maroc
        </span>
        <h1 className="home-hero-title">
          Des Événements
          <span className="title-highlight"> Extraordinaires</span>
        </h1>
        <p className="home-hero-subtitle">
          MacroEvent est la plateforme tout-en-un qui vous permet de créer, 
          gérer et promouvoir vos événements en toute simplicité. 
          Rejoignez des milliers d'organisateurs qui nous font confiance.
        </p>
        <div className="home-hero-buttons">
          <Link to="/register" className="btn-home-primary">
          <span>Commencer Gratuitement</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 8l4 4m0 0l-4 4m4-4H3"/>
          </svg>
          </Link>
          <Link to="/events" className="btn-home-secondary">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
          <span>Voir Les événements</span>
          </Link>
        </div>
        <div className="home-hero-trust">
          <div className="trust-avatars">
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face" alt="" />
          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face" alt="" />
          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face" alt="" />
          <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face" alt="" />
          <span className="trust-more">+500</span>
          </div>
          <p className="trust-text">
          <strong>+50 000</strong> organisateurs nous font confiance
          </p>
        </div>
        </div>
        <div className="home-hero-visual">
        <div className="hero-video-placeholder">
          <div className="video-placeholder-inner">
          <div className="play-button-large">
            <video 
            autoPlay 
            muted 
            loop 
            className="hero-video"
            poster="https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop"
            height={"700px"}
            >
            <source src={video} type="video/mp4" />
            Votre navigateur ne supporte pas la vidéo HTML5
            </video>
          </div>
          </div>
        </div>
        </div>
      </div>
      
      <div className="hero-decoration">
        <div className="decoration-circle circle-1"></div>
        <div className="decoration-circle circle-2"></div>
        <div className="decoration-circle circle-3"></div>
      </div>
      </section>

      <section id="stats-section" className="home-stats">
      <div className="container">
        <div className="stats-wrapper">
        <div className="stat-item-home">
          <span className="stat-number-home">{counters.events}+</span>
          <span className="stat-label-home">Événements Organisés</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item-home">
          <span className="stat-number-home">{counters.users.toLocaleString()}+</span>
          <span className="stat-label-home">Participants Satisfaits</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item-home">
          <span className="stat-number-home">{counters.partners}+</span>
          <span className="stat-label-home">Partenaires de Confiance</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item-home">
          <span className="stat-number-home">{counters.cities}+</span>
          <span className="stat-label-home">Villes Couvertes</span>
        </div>
        </div>
      </div>
      </section>

      <section className="home-features">
      <div className="container">
        <div className="section-header-home">
        <span className="section-tag">Fonctionnalités</span>
        <h2 className="section-title-home">Tout Ce Dont Vous Avez Besoin</h2>
        <p className="section-subtitle-home">
          Des fonctionnalités puissantes pour des événements réussis
        </p>
        </div>
        
        <div className="features-grid-home">
        {features.map((feature, index) => (
          <div key={index} className="feature-card-home">
          <div className="feature-icon-home">
        <img src={feature.icon} alt={feature.title} />
      </div>
          <h3 className="feature-title-home">{feature.title}</h3>
          <p className="feature-desc-home">{feature.desc}</p>
          </div>
        ))}
        </div>
      </div>
      </section>

      <section className="home-how-it-works">
      <div className="container">
        <div className="section-header-home">
        <span className="section-tag">Simple & Rapide</span>
        <h2 className="section-title-home">Comment Ça Marche ?</h2>
        <p className="section-subtitle-home">
          Trois étapes simples pour créer votre événement
        </p>
        </div>
        
        <div className="steps-grid-home">
        {steps.map((step, index) => (
          <div key={index} className="step-card-home">
          <div className="step-number-home">{step.num}</div>
          <div className="step-content-home">
            <h3 className="step-title-home">{step.title}</h3>
            <p className="step-desc-home">{step.desc}</p>
          </div>
          {index < steps.length - 1 && (
            <div className="step-connector">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 8l4 4m0 0l-4 4m4-4H3"/>
            </svg>
            </div>
          )}
          </div>
        ))}
        </div>
      </div>
      </section>

      <section className="home-event-types">
      <div className="container">
        <div className="section-header-home">
        <span className="section-tag">Polyvalent</span>
        <h2 className="section-title-home">Pour Tous Vos Événements</h2>
        <p className="section-subtitle-home">
          MacroEvent s'adapte à tous les types d'événements
        </p>
        </div>
        
        <div className="event-types-grid">
        {eventTypes.map((type, index) => (
          <div key={index} className="event-type-card">
          <div className="event-type-icon">
        <img src={type.icon} alt={type.title} />
      </div>
          <h3 className="event-type-title">{type.title}</h3>
          <p className="event-type-desc">{type.desc}</p>
          </div>
        ))}
        </div>
      </div>
      </section>

      <section className="home-testimonials">
      <div className="container">
        <div className="section-header-home">
        <span className="section-tag">Témoignages</span>
        <h2 className="section-title-home">Ce Que Disent Nos Utilisateurs</h2>
        <p className="section-subtitle-home">
          Ils nous font confiance pour leurs événements
        </p>
        </div>
        
        <div className="testimonials-slider">
        {testimonials.map((testimonial, index) => (
          <div 
          key={index} 
          className={`testimonial-slide ${index === activeTestimonial ? 'active' : ''}`}
          >
          <div className="testimonial-content-home">
            <div className="quote-icon">"</div>
            <p className="testimonial-text-home">{testimonial.content}</p>
            <div className="testimonial-author-home">
            <img src={testimonial.image} alt={testimonial.author} />
            <div className="author-info-home">
              <h4>{testimonial.author}</h4>
              <span>{testimonial.role}</span>
            </div>
            </div>
          </div>
          </div>
        ))}
        
        <div className="testimonial-dots">
          {testimonials.map((_, index) => (
          <button 
            key={index}
            className={`dot ${index === activeTestimonial ? 'active' : ''}`}
            onClick={() => setActiveTestimonial(index)}
          ></button>
          ))}
        </div>
        </div>
      </div>
      </section>

      <section className="home-cta">
      <div className="container">
        <div className="cta-wrapper">
        <div className="cta-content-home">
          <h2 className="cta-title-home">
          Prêt à Créer Votre Prochain Événement ?
          </h2>
          <p className="cta-subtitle-home">
          Rejoignez des milliers d'organisateurs qui font confiance à MacroEvent.
          Créez votre compte gratuitement et lancez votre premier événement dès aujourd'hui.
          </p>
          <div className="cta-buttons-home">
          <Link to="/register" className="btn-cta-primary">
            Créer Mon Compte Gratuit
          </Link>
          <Link to="/about" className="btn-cta-secondary">
            En Savoir Plus
          </Link>
          </div>
          <div className="cta-features-home">
          <span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Gratuit pour commencer</span>
          <span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Sans carte bancaire</span>
          <span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Support 24/7</span>
          </div>
        </div>
        </div>
      </div>
      </section>

      <section className="home-newsletter">
      <div className="container">
        <div className="newsletter-wrapper">
        <div className="newsletter-content">
          <h3 className="newsletter-title">Restez Informé</h3>
          <p className="newsletter-desc">
          Inscrivez-vous à notre newsletter pour recevoir les dernières actualités
          </p>
        </div>
        <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
          <input 
          type="email" 
          placeholder="Votre adresse email" 
          className="newsletter-input"
          />
          <button type="submit" className="newsletter-btn">
          S'inscrire
          </button>
        </form>
        </div>
      </div>
      </section>
    </div>
    )
}

export default Home