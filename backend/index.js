const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'sewa-setu-secret-key-change-in-prod';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const corsOptions =
  CORS_ORIGIN === '*'
    ? {}
    : {
        origin: CORS_ORIGIN.split(',').map((origin) => origin.trim()),
        credentials: true
      };

// Create uploads directory if it doesn't exist
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Setup multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    cb(null, name);
  }
});
const upload = multer({ storage });

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

// Database setup
const db = new sqlite3.Database(path.join(__dirname, 'sewa_setu.db'));

db.serialize(() => {
  // Admins table
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Articles table
  db.run(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT,
      link TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES admins(id)
    )
  `);

  // Navigation tabs table
  db.run(`
    CREATE TABLE IF NOT EXISTS navigation_tabs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES admins(id)
    )
  `);

  // Documents table
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tab_id INTEGER NOT NULL,
      admin_id INTEGER NOT NULL,
      document_name TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      document_type TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tab_id) REFERENCES navigation_tabs(id),
      FOREIGN KEY (admin_id) REFERENCES admins(id)
    )
  `);

  // About Us content table
  db.run(`
    CREATE TABLE IF NOT EXISTS about_us (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      title TEXT,
      subtitle TEXT,
      content TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES admins(id)
    )
  `);

  // Insert default admin if not exists
  db.get("SELECT * FROM admins WHERE username = 'admin'", (err, row) => {
    if (!row) {
      const hashedPassword = bcrypt.hashSync('Admin@123', 10);
      db.run(
        "INSERT INTO admins (username, email, password) VALUES (?, ?, ?)",
        ['admin', 'admin@sewasetu.gov.in', hashedPassword]
      );
    }
  });

  // Insert default navigation tabs if not exists
  db.all("SELECT COUNT(*) as count FROM navigation_tabs", (err, result) => {
    if (result && result[0].count === 0) {
      const defaultTabs = [
        { title: 'About Us', url: '/about' },
        { title: 'Success Stories', url: '/success-stories' },
        { title: 'Acts & Rules', url: '/acts-rules' },
        { title: 'Notifications', url: '/notifications' },
        { title: 'Reports', url: '/reports' },
        { title: 'User Manuals', url: '/user-manuals' },
        { title: 'Office Memorandum', url: '/office-memo' },
        { title: 'AITEC & CSD Employees', url: '/employees' }
      ];

      // Get the default admin ID
      db.get("SELECT id FROM admins WHERE username = 'admin'", (err, admin) => {
        if (admin) {
          defaultTabs.forEach(tab => {
            db.run(
              "INSERT INTO navigation_tabs (admin_id, title, url) VALUES (?, ?, ?)",
              [admin.id, tab.title, tab.url]
            );
          });
        }
      });
    }
  });
});

// Helper function to verify JWT
function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.admin = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ===== ADMIN ROUTES =====

// Admin Register
app.post('/api/admin/register', (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  if (!username || !email || !password || !confirmPassword) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    'INSERT INTO admins (username, email, password) VALUES (?, ?, ?)',
    [username, email, hashedPassword],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Username or email already exists' });
        }
        return res.status(500).json({ error: 'Registration failed' });
      }

      const token = jwt.sign(
        { id: this.lastID, username, email },
        JWT_SECRET,
        { expiresIn: '8h' }
      );

      res.status(201).json({
        ok: true,
        token,
        admin: { id: this.lastID, username, email }
      });
    }
  );
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  db.get('SELECT * FROM admins WHERE username = ?', [username], (err, admin) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = bcrypt.compareSync(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, email: admin.email },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      ok: true,
      token,
      admin: { id: admin.id, username: admin.username, email: admin.email }
    });
  });
});

// Get current admin info
app.get('/api/admin/me', verifyToken, (req, res) => {
  res.json({ ok: true, admin: req.admin });
});

// ===== ARTICLE ROUTES =====

// Create Article
app.post('/api/articles', verifyToken, upload.single('image'), (req, res) => {
  const { title, description, link } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  db.run(
    'INSERT INTO articles (admin_id, title, description, image_url, link) VALUES (?, ?, ?, ?, ?)',
    [req.admin.id, title, description, imageUrl, link || '#'],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create article' });
      }

      res.status(201).json({
        ok: true,
        article: {
          id: this.lastID,
          admin_id: req.admin.id,
          title,
          description,
          image_url: imageUrl,
          link: link || '#'
        }
      });
    }
  );
});

// Get all articles
app.get('/api/articles', (req, res) => {
  db.all(
    'SELECT * FROM articles ORDER BY created_at DESC',
    (err, articles) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch articles' });
      }
      res.json({ ok: true, articles });
    }
  );
});

// Get single article
app.get('/api/articles/:id', (req, res) => {
  db.get(
    'SELECT * FROM articles WHERE id = ?',
    [req.params.id],
    (err, article) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch article' });
      }
      if (!article) {
        return res.status(404).json({ error: 'Article not found' });
      }
      res.json({ ok: true, article });
    }
  );
});

// Update article
app.put('/api/articles/:id', verifyToken, upload.single('image'), (req, res) => {
  const { title, description, link } = req.body;
  
  db.get(
    'SELECT * FROM articles WHERE id = ? AND admin_id = ?',
    [req.params.id, req.admin.id],
    (err, article) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!article) {
        return res.status(404).json({ error: 'Article not found or not authorized' });
      }

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : article.image_url;

      db.run(
        'UPDATE articles SET title = ?, description = ?, image_url = ?, link = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [title || article.title, description || article.description, imageUrl, link || article.link, req.params.id],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update article' });
          }
          res.json({
            ok: true,
            article: {
              id: parseInt(req.params.id),
              title: title || article.title,
              description: description || article.description,
              image_url: imageUrl,
              link: link || article.link
            }
          });
        }
      );
    }
  );
});

// Delete article
app.delete('/api/articles/:id', verifyToken, (req, res) => {
  db.get(
    'SELECT * FROM articles WHERE id = ? AND admin_id = ?',
    [req.params.id, req.admin.id],
    (err, article) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!article) {
        return res.status(404).json({ error: 'Article not found or not authorized' });
      }

      db.run('DELETE FROM articles WHERE id = ?', [req.params.id], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to delete article' });
        }
        res.json({ ok: true, message: 'Article deleted' });
      });
    }
  );
});

// ===== NAVIGATION ROUTES =====

// Get navigation tabs
app.get('/api/navigation', (req, res) => {
  db.all(
    'SELECT * FROM navigation_tabs ORDER BY created_at ASC',
    (err, tabs) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch navigation' });
      }
      res.json({ ok: true, tabs });
    }
  );
});

// Add navigation tab
app.post('/api/navigation', verifyToken, (req, res) => {
  const { title, url } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: 'Title and URL are required' });
  }

  db.run(
    'INSERT INTO navigation_tabs (admin_id, title, url) VALUES (?, ?, ?)',
    [req.admin.id, title, url],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to add navigation tab' });
      }
      res.status(201).json({
        ok: true,
        tab: {
          id: this.lastID,
          title,
          url
        }
      });
    }
  );
});

// Delete navigation tab
app.delete('/api/navigation/:id', verifyToken, (req, res) => {
  db.run(
    'DELETE FROM navigation_tabs WHERE id = ? AND admin_id = ?',
    [req.params.id, req.admin.id],
    function (err) {
      if (err || this.changes === 0) {
        return res.status(404).json({ error: 'Tab not found or not authorized' });
      }
      res.json({ ok: true, message: 'Tab deleted' });
    }
  );
});

// ===== DOCUMENT ROUTES =====

// Upload document for a tab
app.post('/api/documents/upload/:tabId', verifyToken, upload.single('document'), (req, res) => {
  const { documentName, documentType } = req.body;
  const tabId = req.params.tabId;

  if (!documentName || !req.file) {
    return res.status(400).json({ error: 'Document name and file are required' });
  }

  db.get(
    'SELECT * FROM navigation_tabs WHERE id = ?',
    [tabId],
    (err, tab) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!tab) {
        return res.status(404).json({ error: 'Tab not found' });
      }

      db.run(
        'INSERT INTO documents (tab_id, admin_id, document_name, file_name, file_path, document_type) VALUES (?, ?, ?, ?, ?, ?)',
        [tabId, req.admin.id, documentName, req.file.filename, `/uploads/${req.file.filename}`, documentType || 'document'],
        function (err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to upload document' });
          }

          res.status(201).json({
            ok: true,
            document: {
              id: this.lastID,
              tab_id: tabId,
              document_name: documentName,
              file_name: req.file.filename,
              file_path: `/uploads/${req.file.filename}`,
              document_type: documentType || 'document',
              created_at: new Date().toISOString()
            }
          });
        }
      );
    }
  );
});

// Get documents for a tab
app.get('/api/documents/:tabId', (req, res) => {
  const tabId = req.params.tabId;

  db.all(
    'SELECT * FROM documents WHERE tab_id = ? ORDER BY created_at DESC',
    [tabId],
    (err, documents) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch documents' });
      }
      res.json({ ok: true, documents });
    }
  );
});

// Get all documents
app.get('/api/documents', (req, res) => {
  db.all(
    'SELECT * FROM documents ORDER BY created_at DESC',
    (err, documents) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch documents' });
      }
      res.json({ ok: true, documents });
    }
  );
});

// Delete document
app.delete('/api/documents/:id', verifyToken, (req, res) => {
  db.get(
    'SELECT * FROM documents WHERE id = ? AND admin_id = ?',
    [req.params.id, req.admin.id],
    (err, document) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!document) {
        return res.status(404).json({ error: 'Document not found or not authorized' });
      }

      db.run('DELETE FROM documents WHERE id = ?', [req.params.id], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to delete document' });
        }
        res.json({ ok: true, message: 'Document deleted' });
      });
    }
  );
});

// ===== ABOUT US ROUTES =====

// Get About Us content
app.get('/api/about', (req, res) => {
  db.get(
    'SELECT * FROM about_us ORDER BY updated_at DESC LIMIT 1',
    (err, about) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch About Us content' });
      }
      res.json({ ok: true, about: about || null });
    }
  );
});

// Create or update About Us content
app.post('/api/about', verifyToken, upload.single('image'), (req, res) => {
  const { title, subtitle, content } = req.body;

  db.get('SELECT * FROM about_us ORDER BY updated_at DESC LIMIT 1', (err, about) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : (about ? about.image_url : null);

    if (about) {
      db.run(
        'UPDATE about_us SET title = ?, subtitle = ?, content = ?, image_url = ?, admin_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [title || about.title, subtitle || about.subtitle, content || about.content, imageUrl, req.admin.id, about.id],
        (updateErr) => {
          if (updateErr) {
            return res.status(500).json({ error: 'Failed to update About Us content' });
          }
          res.json({
            ok: true,
            about: {
              id: about.id,
              title: title || about.title,
              subtitle: subtitle || about.subtitle,
              content: content || about.content,
              image_url: imageUrl
            }
          });
        }
      );
    } else {
      db.run(
        'INSERT INTO about_us (admin_id, title, subtitle, content, image_url) VALUES (?, ?, ?, ?, ?)',
        [req.admin.id, title || '', subtitle || '', content || '', imageUrl],
        function (insertErr) {
          if (insertErr) {
            return res.status(500).json({ error: 'Failed to create About Us content' });
          }
          res.status(201).json({
            ok: true,
            about: {
              id: this.lastID,
              title: title || '',
              subtitle: subtitle || '',
              content: content || '',
              image_url: imageUrl
            }
          });
        }
      );
    }
  });
});

// ===== HEALTH CHECK =====
app.get('/', (req, res) => {
  res.json({ message: 'Sewa Setu CMS Backend Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
