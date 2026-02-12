import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './views/Home';
import BookList from './views/BookList';
import BookForm from './views/BookForm';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/livros" element={<BookList />} />
          <Route path="/cadastro" element={<BookForm />} />
          <Route path="/edicao/:id" element={<BookForm />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
