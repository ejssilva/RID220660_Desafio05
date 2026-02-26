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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      (async () => {
        try {
          const data = await getLivroById(id);
          setLivro({
            id: data.id,
            titulo: data.titulo,
            num_paginas: String(data.num_paginas),
            isbn: data.isbn,
            editora: data.editora
          });
        } catch (err) {
          setError(err.message || 'Erro ao carregar livro');
        }
      })();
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLivro({ ...livro, [name]: value });
  };

  const validate = () => {
    if (!livro.titulo.trim()) return 'Informe o título';
    const paginas = Number(livro.num_paginas);
    if (!Number.isInteger(paginas) || paginas <= 0) return 'Número de páginas deve ser inteiro positivo';
    if (!livro.isbn.trim()) return 'Informe o ISBN';
    if (!livro.editora.trim()) return 'Informe a editora';
    return '';
    };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    setSaving(true);
    try {
      if (id) {
        const payload = {
          titulo: livro.titulo.trim(),
          num_paginas: Number(livro.num_paginas),
          isbn: livro.isbn.trim(),
          editora: livro.editora.trim()
        };
        await updateLivro(id, payload);
      } else {
        const payload = {
          titulo: livro.titulo.trim(),
          num_paginas: Number(livro.num_paginas),
          isbn: livro.isbn.trim(),
          editora: livro.editora.trim()
        };
        await createLivro(payload);
      }
      navigate('/livros');
    } catch (err) {
      const msg = err.details && Array.isArray(err.details) ? err.details.join(', ') : err.message;
      setError(msg || 'Erro ao salvar livro');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="content-wrapper">
      <div className="form-container">
        <h1>{id ? 'Edição de Livros' : 'Cadastro de Livros'}</h1>
      {error && <p style={{ color: 'red' }}>Erro: {error}</p>}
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
          {saving ? 'SALVANDO...' : id ? 'ATUALIZAR LIVRO' : 'CADASTRAR LIVRO'}
        </button>
      </form>
    </div>
  </div>
);
};

export default BookForm;
