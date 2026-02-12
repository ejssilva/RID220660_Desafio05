import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createLivro, getLivroById, updateLivro } from '../services/bookService';

const BookForm = () => {
  const [livro, setLivro] = useState({
    id: '',
    titulo: '',
    num_paginas: '',
    isbn: '',
    editora: ''
  });
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadLivro();
    } else {
      setLivro({
        id: '',
        titulo: '',
        num_paginas: '',
        isbn: '',
        editora: ''
      });
    }
  }, [id]);

  const loadLivro = async () => {
    try {
      const response = await getLivroById(id);
      setLivro(response.data);
    } catch (error) {
      console.error('Erro ao carregar livro:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLivro({ ...livro, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await updateLivro(id, livro);
      } else {
        await createLivro(livro);
      }
      navigate('/');
    } catch (error) {
      console.error('Erro ao salvar livro:', error);
      alert('Erro ao salvar livro. Verifique os campos.');
    }
  };

  return (
    <div className="content-wrapper">
      <div className="form-container">
        <h1>{id ? 'Edição de Livros' : 'Cadastro de Livros'}</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="id">Id</label>
          <input
            type="text"
            id="id"
            name="id"
            value={livro.id}
            onChange={handleChange}
            disabled={!!id}
            placeholder="Gerado automaticamente"
          />
        </div>

        <div className="form-group">
          <label htmlFor="titulo">Titulo</label>
          <input
            type="text"
            id="titulo"
            name="titulo"
            value={livro.titulo}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="num_paginas">Número de Páginas</label>
          <input
            type="number"
            id="num_paginas"
            name="num_paginas"
            value={livro.num_paginas}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="isbn">ISBN</label>
          <input
            type="text"
            id="isbn"
            name="isbn"
            value={livro.isbn}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="editora">Editora</label>
          <input
            type="text"
            id="editora"
            name="editora"
            value={livro.editora}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn-submit">
          {id ? 'ATUALIZAR LIVRO' : 'CADASTRAR LIVRO'}
        </button>
      </form>
    </div>
  </div>
);
};

export default BookForm;
