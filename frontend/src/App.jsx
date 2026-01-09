import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'


import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'


import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'   
import ResetPassword from './pages/ResetPassword'     
import Events from './pages/Events'
import EventDetails from './pages/EventDetails'
import Dashboard from './pages/Dashboard'
import CreateEvent from './pages/CreateEvent'
import AboutUs from './pages/AboutUs'

import { checkAuth } from './redux/actions/authActions'

function App() {
  const dispatch = useDispatch()
  const location = useLocation()
  const { isAuthenticated, loading } = useSelector(state => state.auth)

  useEffect(() => {
    dispatch(checkAuth())
  }, [dispatch])

  const noNavbarPages = ['/login', '/register', '/forgot-password', '/reset-password']
  const hideNavbar = noNavbarPages.includes(location.pathname)
  const noPaddingPages = ['/login', '/register', '/forgot-password', '/reset-password', '/', '/about']
  const noPadding = noPaddingPages.includes(location.pathname)

  if (loading) {
    return (
      <div className="app">
        <div className="loading" style={{ height: '100vh' }}>
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      {!hideNavbar && <Navbar />}
      
      <main className={`main-content ${noPadding ? 'no-padding' : ''}`}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/AboutUs" element={<AboutUs />} />
          
          <Route 
            path="/login" 
            element={isAuthenticated ? <Navigate to="/events" /> : <Login />} 
          />
          <Route 
            path="/register" 
            element={isAuthenticated ? <Navigate to="/events" /> : <Register />} 
          />
          
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          <Route 
            path="/events" 
            element={
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/events/:id" 
            element={
              <ProtectedRoute>
                <EventDetails />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/events/create" 
            element={
              <ProtectedRoute adminOnly>
                <CreateEvent />
              </ProtectedRoute>
            } 
          />
          
          {/* Page 404 */}
          <Route 
            path="*" 
            element={
              <div className="empty-state">
                <h2 className="empty-state-title">Page non trouvée</h2>
                <p>Hahahahahahahahahahahahaahahahahaha !</p>
                <br /><br /><br />
                <img src="/src/assets/th.webp" alt="hahaha" style={{ margin: "auto", height: "300px" }} />
              </div>
            } 
          />
        </Routes>
      </main>
    </div>
  )
}

export default App