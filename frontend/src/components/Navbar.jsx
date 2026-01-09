import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { logout } from '../redux/actions/authActions'

function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const { isAuthenticated, user } = useSelector(state => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  if (!isAuthenticated) return null

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">

          {/* LOGO */}
          <Link to="/AboutUs" className="brand">
            <img src="/src/assets/logo.png" alt="MacroEvent" />
            <span>MacroEvent</span>
          </Link>

          {/* BURGER */}
          <div
            className={`burger ${open ? 'open' : ''}`}
            onClick={() => setOpen(!open)}
          >
            <span></span>
            <span></span>
            <span></span>
          </div>

          {/* LINKS */}
          <ul className={`nav-links ${open ? 'show' : ''}`}>
            <li><NavLink to="/AboutUs">À propos de nous</NavLink></li>
            <li><NavLink to="/events">Événements</NavLink></li>
            <li><NavLink to="/dashboard">Dashboard</NavLink></li>

            {user?.role === 'admin' && (
              <li><NavLink to="/events/create">Créer un événement</NavLink></li>
            )}

            {/* MOBILE USER */}
            <li className="mobile-user">
              <span>{user?.username}</span>
            </li>
          </ul>

          {/* DESKTOP USER */}
          <div className="user-desktop">
            <div className="avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <button onClick={handleLogout}>Déconnexion</button>
          </div>

        </div>
      </nav>

      {/* ===== CSS ===== */}
      <style>{`
        /* RESET TOTAL */
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          margin: 0;
        }

        :root {
          --green: #1B8B3D;
          --light: #E8F5EC;
          --gold: #C5A028;
        }

        /* NAVBAR */
        .navbar {
          height: 64px;
          background: var(--green);
          width: 100%;
          display: flex;
          align-items: center;
          position: relative;
        }

        .navbar-inner {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        /* BRAND */
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #fff;
          font-weight: 700;
          font-size: 18px;
          line-height: 1;
        }

        .brand img {
          height: 40px;
          width: auto;
          display: block; /* مهم */
        }

        /* LINKS DESKTOP */
        .nav-links {
          list-style: none;
          display: flex;
          align-items: center;
          gap: 26px;
        }

        .nav-links a {
          color: #E8F5EC;
          text-decoration: none;
          font-weight: 500;
          line-height: 1;
          position: relative;
        }

        .nav-links a.active {
          color: #ffffffff;
        }

        /* USER DESKTOP */
        .user-desktop {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .avatar {
          width: 36px;
          height: 36px;
          background: #C5A028;
          color: #1B8B3D;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          line-height: 1;
        }

        .user-desktop button {
          background: #E8F5EC;
          border: none;
          color: #1B8B3D;
          padding: 6px 14px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
        }

        /* BURGER */
        .burger {
          display: none;
          flex-direction: column;
          gap: 5px;
          cursor: pointer;
        }

        .burger span {
          width: 24px;
          height: 3px;
          background: #fff;
          display: block;
        }

        /* MOBILE */
        @media (max-width: 768px) {
          .burger {
            display: flex;
          }

          .nav-links {
            position: absolute;
            top: 64px; 
            left: 0;
            width: 100%;
            background: var(--green);
            flex-direction: column;
            gap: 18px;
            padding: 20px 0;
            transform: translateY(-150%);
            transition: 0.3s ease;
            z-index: 999;
          }

          .nav-links.show {
            transform: translateY(0);
          }

          .user-desktop {
            display: none;
          }

          .mobile-user {
            display: flex;
            flex-direction: column;
            gap: 10px;
            color: #ffffffff;
          }

          .mobile-user button {
            background: #C5A028;
            border: none;
            padding: 6px 14px;
            border-radius: 6px;
            color: #1B8B3D;
            font-weight: 600;
          }
        }
      `}</style>
    </>
  )
}

export default Navbar
