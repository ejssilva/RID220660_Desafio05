import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 8000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || 'Erro na requisição';
      const details = error.response.data?.errors || null;
      const err = new Error(message);
      err.status = status;
      err.details = details;
      throw err;
    }
    if (error.request) {
      const err = new Error('Sem resposta do servidor');
      err.status = 0;
      throw err;
    }
    const err = new Error('Falha ao enviar requisição');
    err.status = -1;
    throw err;
  }
);

export const getLivros = () => api.get('/livros').then(r => r.data);
export const getLivroById = (id) => api.get(`/livros/${id}`).then(r => r.data);
export const createLivro = (data) => api.post('/livros', data).then(r => r.data);
export const updateLivro = (id, data) => api.put(`/livros/${id}`, data).then(r => r.data);
export const deleteLivro = (id) => api.delete(`/livros/${id}`).then(r => r.data);

export default api;
