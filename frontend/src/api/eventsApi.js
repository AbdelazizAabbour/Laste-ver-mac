/**
 * ============================================================================
 * MACROEVE - PLATEFORME DE GESTION D'ÉVÉNEMENTS
 * Fichier : api/eventsApi.js
 * Description : Appels API pour la gestion des événements avec images
 * ============================================================================
 */

import api from './axiosConfig'

const eventsApi = {
  /**
   * Récupère la liste des événements
   */
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams()
    
    if (params.status) queryParams.append('status', params.status)
    if (params.search) queryParams.append('search', params.search)
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    
    const queryString = queryParams.toString()
    const url = `/events/index.php${queryString ? '?' + queryString : ''}`
    
    return await api.get(url)
  },
  
  /**
   * Récupère les détails d'un événement
   */
  getOne: async (id) => {
    return await api.get(`/events/show.php?id=${id}`)
  },
  
  /**
   * Crée un nouvel événement avec image
   * @param {Object|FormData} eventData - Données de l'événement
   */
  create: async (eventData) => {
    // Si c'est déjà un FormData, l'envoyer directement
    if (eventData instanceof FormData) {
      return await api.post('/events/index.php', eventData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    }
    
    // Sinon, envoyer en JSON
    return await api.post('/events/index.php', eventData)
  },
  
  /**
   * Met à jour un événement avec image
   * @param {number} id - ID de l'événement
   * @param {Object|FormData} eventData - Données à mettre à jour
   */
  update: async (id, eventData) => {
    // Si c'est un FormData (avec image), utiliser POST avec _method=PUT
    if (eventData instanceof FormData) {
      return await api.post(`/events/show.php?id=${id}&_method=PUT`, eventData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
    }
    
    // Sinon, utiliser PUT standard
    return await api.put(`/events/show.php?id=${id}`, eventData)
  },
  
  /**
   * Supprime un événement
   */
  delete: async (id) => {
    return await api.delete(`/events/show.php?id=${id}`)
  }
}

export default eventsApi