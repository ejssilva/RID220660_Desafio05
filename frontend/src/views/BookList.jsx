import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getLivros, deleteLivro } from '../services/bookService';

const BookList = () => {
  const [livros, setLivros] = useState([]);

  useEffect(() => {
    loadLivros();
  }, []);

  const loadLivros = async () => {
    try {
      const response = await getLivros();
      setLivros(response.data);
    } catch (error) {
      console.error('Erro ao carregar livros:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir este livro?')) {
      try {
        await deleteLivro(id);
        loadLivros();
      } catch (error) {
        console.error('Erro ao deletar livro:', error);
      }
    }
  };

  return (
    <div>
      <div className="banner">
        <h1>Biblioteca Central Online - Livros</h1>
      </div>
      
      <div className="content-wrapper">
        <div className="card-grid">
          {livros.length > 0 ? (
            livros.map((livro) => (
              <div className="book-card" key={livro.id}>
                <div className="book-info">
                  <h3>{livro.titulo}</h3>
                  <p>{livro.editora}</p>
                </div>
                <div className="book-actions">
                  <Link to={`/edicao/${livro.id}`} className="btn-edit" title="Editar">
                    ✏️
                  </Link>
                  <button onClick={() => handleDelete(livro.id)} className="btn-delete" title="Excluir">
                    🗑️
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>Nenhum livro cadastrado.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookList;
