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

app.get('/', (req, res) => {
  res.send('API Biblioteca Central Online rodando. Use /livros para acessar os dados.');
});

const readDB = () => {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ livros: [] }));
  }
  const data = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(data);
};

const writeDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

const isPositiveInt = (v) => Number.isInteger(v) && v > 0;
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isValidIsbn = (v) => typeof v === 'string' && /^[0-9\-]{9,20}$/.test(v.trim());

const validateCreatePayload = (body) => {
  const errors = [];
  if (!isNonEmptyString(body.titulo)) errors.push('titulo inválido');
  if (!isPositiveInt(body.num_paginas)) errors.push('num_paginas deve ser inteiro positivo');
  if (!isValidIsbn(body.isbn)) errors.push('isbn inválido');
  if (!isNonEmptyString(body.editora)) errors.push('editora inválida');
  return errors;
};

const validateUpdatePayload = (body) => {
  const errors = [];
  if ('titulo' in body && !isNonEmptyString(body.titulo)) errors.push('titulo inválido');
  if ('num_paginas' in body && !isPositiveInt(body.num_paginas)) errors.push('num_paginas deve ser inteiro positivo');
  if ('isbn' in body && !isValidIsbn(body.isbn)) errors.push('isbn inválido');
  if ('editora' in body && !isNonEmptyString(body.editora)) errors.push('editora inválida');
  return errors;
};

app.get('/livros', (req, res, next) => {
  try {
    const db = readDB();
    res.json(db.livros);
  } catch (e) {
    next(e);
  }
});

app.get('/livros/:id', (req, res, next) => {
  try {
    const db = readDB();
    const libro = db.livros.find(l => l.id === req.params.id);
    if (libro) {
      res.json(libro);
    } else {
      res.status(404).json({ message: 'Livro não encontrado' });
    }
  } catch (e) {
    next(e);
  }
});

app.post('/livros', (req, res, next) => {
  try {
    const { titulo, num_paginas, isbn, editora } = req.body;
    const errors = validateCreatePayload({ titulo, num_paginas, isbn, editora });
    if (errors.length) {
      return res.status(400).json({ message: 'Validação falhou', errors });
    }
    const db = readDB();
    const existsIsbn = db.livros.some(l => String(l.isbn).trim().toLowerCase() === String(isbn).trim().toLowerCase());
    if (existsIsbn) {
      return res.status(409).json({ message: 'ISBN já cadastrado' });
    }
    const novoLivro = {
      id: uuidv4(),
      titulo: titulo.trim(),
      num_paginas,
      isbn: String(isbn).trim(),
      editora: editora.trim()
    };
    db.livros.push(novoLivro);
    writeDB(db);
    res.status(201).json(novoLivro);
  } catch (e) {
    next(e);
  }
});

app.put('/livros/:id', (req, res, next) => {
  try {
    const { titulo, num_paginas, isbn, editora } = req.body;
    const errors = validateUpdatePayload({ titulo, num_paginas, isbn, editora });
    if (errors.length) {
      return res.status(400).json({ message: 'Validação falhou', errors });
    }
    const db = readDB();
    const index = db.livros.findIndex(l => l.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ message: 'Livro não encontrado' });
    }
    if (isbn && String(isbn).trim().toLowerCase() !== String(db.livros[index].isbn).trim().toLowerCase()) {
      const conflict = db.livros.some(l => String(l.isbn).trim().toLowerCase() === String(isbn).trim().toLowerCase());
      if (conflict) {
        return res.status(409).json({ message: 'ISBN já cadastrado' });
      }
    }
    db.livros[index] = {
      ...db.livros[index],
      ...(titulo !== undefined ? { titulo: titulo.trim() } : {}),
      ...(num_paginas !== undefined ? { num_paginas } : {}),
      ...(isbn !== undefined ? { isbn: String(isbn).trim() } : {}),
      ...(editora !== undefined ? { editora: editora.trim() } : {})
    };
    writeDB(db);
    res.json(db.livros[index]);
  } catch (e) {
    next(e);
  }
});

app.delete('/livros/:id', (req, res, next) => {
  try {
    const db = readDB();
    const novaLista = db.livros.filter(l => l.id !== req.params.id);
    if (novaLista.length !== db.livros.length) {
      db.livros = novaLista;
      writeDB(db);
      res.json({ message: 'Livro deletado com sucesso' });
    } else {
      res.status(404).json({ message: 'Livro não encontrado' });
    }
  } catch (e) {
    next(e);
  }
});

app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
  res.status(500).json({ message: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
