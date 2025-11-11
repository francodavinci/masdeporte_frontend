// src/services/contactService.js
import { api } from '../utils/api';

export const contactService = {
  async createContactForm(contactData) {
    try {
      const response = await api.post('/api/contact', contactData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
