const express = require('express');
const router = express.Router();
const Book = require('../models/book');

router.get('/', async (req, res, next) => {
  try {
    const { search, status } = req.query;

    const query = {};

    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { author: regex }];
    }

    if (status && status.trim() !== '') {
      query.status = status;
    }

    const books = await Book.find(query).sort({ createdAt: -1 });

    res.render('books/list', {
      title: 'My Book Collection',
      books,
      search,
      selectedStatus: status,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/new', (req, res) => {
  res.render('books/new', {
    title: 'Add New Book',
  });
});

router.post('/', async (req, res, next) => {
  try {
    const { title, author, genre, status, year, pages } = req.body;

    await Book.create({
      title,
      author,
      genre,
      status,
      year: year ? Number(year) : undefined,
      pages: pages ? Number(pages) : undefined,
    });

    res.redirect('/books');
  } catch (err) {
    next(err);
  }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.redirect('/books');

    res.render('books/edit', {
      title: 'Edit Book',
      book,
      isOwned: book.status === 'Owned',
      isWishlist: book.status === 'Wishlist',
      isReading: book.status === 'Reading',
      isFinished: book.status === 'Finished'
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/update', async (req, res, next) => {
  try {
    const { title, author, genre, status, year, pages } = req.body;

    await Book.findByIdAndUpdate(req.params.id, {
      title,
      author,
      genre,
      status,
      year: year ? Number(year) : undefined,
      pages: pages ? Number(pages) : undefined,
    });

    res.redirect('/books');
  } catch (err) {
    next(err);
  }
});

router.post('/:id/delete', async (req, res, next) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.redirect('/books');
  } catch (err) {
    next(err);
  }
});

router.get('/export/json', async (req, res, next) => {
  try {
    const books = await Book.find().lean();
    res.setHeader('Content-Disposition', 'attachment; filename="books.json"');
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(books, null, 2));
  } catch (err) {
    next(err);
  }
});

router.post('/import', async (req, res, next) => {
  try {
    const { jsonData } = req.body;
    if (!jsonData || jsonData.trim() === '') {
      return res.redirect('/books');
    }

    let data;
    try {
      data = JSON.parse(jsonData);
    } catch (parseErr) {
      console.error('Import parse error:', parseErr.message);
      return res.redirect('/books');
    }

    if (!Array.isArray(data)) {
      console.error('Import data is not an array');
      return res.redirect('/books');
    }

    await Book.insertMany(data);
    res.redirect('/books');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
