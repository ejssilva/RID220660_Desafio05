import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <header className="header">
      <Link to="/" className="logo">
        dnc
      </Link>
      <nav>
        <Link to="/livros">Listar livros</Link>
        <Link to="/cadastro">Cadastrar livros</Link>
      </nav>
    </header>
  );
};

export default Navbar;
