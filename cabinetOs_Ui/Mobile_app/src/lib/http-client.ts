import { create } from 'axios';
import { API_BASE_URL } from '@/config/api';

export const api = create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
