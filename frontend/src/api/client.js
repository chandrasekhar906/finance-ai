import axios from 'axios';

export const apiClient = axios.create({
  // Swapping out the numbers to match the standard browser naming format
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});