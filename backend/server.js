const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
  res.send('API Biblioteca Central Online rodando. Use /livros para acessar os dados.');
});

// Helper to read DB
const readDB = () => {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ livros: [] }));
  }
  const data = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(data);
};

// Helper to write DB
const writeDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

// [GET] /livros - List all books
app.get('/livros', (req, res) => {
  const db = readDB();
  res.json(db.livros);
});

// [GET] /livros/:id - Get specific book
app.get('/livros/:id', (req, res) => {
  const db = readDB();
  const libro = db.livros.find(l => l.id === req.params.id);
  if (libro) {
    res.json(libro);
  } else {
    res.status(404).json({ message: 'Livro não encontrado' });
  }
});

// [POST] /livros - Create book
app.post('/livros', (req, res) => {
  const { titulo, num_paginas, isbn, editora } = req.body;
  if (!titulo || !num_paginas || !isbn || !editora) {
    return res.status(400).json({ message: 'Todos os campos são obrigatórios' });
  }

  const db = readDB();
  const novoLivro = {
    id: uuidv4(),
    titulo,
    num_paginas,
    isbn,
    editora
  };
  db.livros.push(novoLivro);
  writeDB(db);
  res.status(201).json(novoLivro);
});

// [PUT] /livros/:id - Update book
app.put('/livros/:id', (req, res) => {
  const { titulo, num_paginas, isbn, editora } = req.body;
  const db = readDB();
  const index = db.livros.findIndex(l => l.id === req.params.id);

  if (index !== -1) {
    db.livros[index] = {
      ...db.livros[index],
      titulo: titulo || db.livros[index].titulo,
      num_paginas: num_paginas || db.livros[index].num_paginas,
      isbn: isbn || db.livros[index].isbn,
      editora: editora || db.livros[index].editora
    };
    writeDB(db);
    res.json(db.livros[index]);
  } else {
    res.status(404).json({ message: 'Livro não encontrado' });
  }
});

// [DELETE] /livros/:id - Delete book
app.delete('/livros/:id', (req, res) => {
  const db = readDB();
  const novaLista = db.livros.filter(l => l.id !== req.params.id);
  
  if (novaLista.length !== db.livros.length) {
    db.livros = novaLista;
    writeDB(db);
    res.json({ message: 'Livro deletado com sucesso' });
  } else {
    res.status(404).json({ message: 'Livro não encontrado' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
