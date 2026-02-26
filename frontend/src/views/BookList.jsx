import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getLivros, deleteLivro } from '../services/bookService';

const BookList = () => {
  const [livros, setLivros] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadLivros();
  }, []);

  const loadLivros = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getLivros();
      setLivros(data);
    } catch (err) {
      setError(err.message || 'Erro ao carregar livros');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir este livro?')) {
      try {
        await deleteLivro(id);
        loadLivros();
      } catch (err) {
        alert(err.message || 'Erro ao deletar livro');
      }
    }
  };

  return (
    <div>
      <div className="banner">
        <h1>Biblioteca Central Online - Livros</h1>
      </div>
      
      <div className="content-wrapper">
        {loading && <p>Carregando...</p>}
        {error && (
          <div>
            <p>Erro: {error}</p>
            <button onClick={loadLivros}>Tentar novamente</button>
          </div>
        )}
        {!loading && !error && (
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
        )}
      </div>
    </div>
  );
};

export default BookList;
