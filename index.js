const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app = express();
const Path = require('path');

const methodOverride = require('method-override');

app.use(methodOverride('_method'));

app.use(express.static('public'));

app.set('view engine', 'ejs');
app.set('views', Path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '324887sn',
  database: 'delta_app'
});
 

app.get('/', (req, res) => {
  let q = "select count(*) from users";
  try {connection.query(q, (err, results) => {
    if (err) throw err;
    let count = results[0]['count(*)'];
    res.render("home.ejs", { count });

  });}
  catch (err) {
    res.status(500).send('Database query failed');
  }
});

app.get('/user',(req, res) => {
  const q = "SELECT * FROM users";

  connection.query(q, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Database query failed");
    }     
    res.render("showuser.ejs", { users: results, count: results.length });
  });
});

app.get('/user/:id/edit', (req, res) => {
  const userId = req.params.id;
  const q = "SELECT * FROM users WHERE id = ?";

  connection.query(q, [userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Database query failed");
    }

    let user = results[0];
    res.render("edituser.ejs", { user: user });
  });
});

app.patch('/user/:id', (req, res) => {
  const userId = req.params.id;
  const { username } = req.body;

  const q = `
    UPDATE users
    SET username = ?
    WHERE id = ?
  `;

  connection.query(q, [username, userId], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Database query failed");
    }

    res.redirect('/user');
  });
});

app.get('/user/new', (req, res) => {
  res.render("new.ejs");
});

app.post('/user', (req, res) => {
  const { username, email, password_hash } = req.body;

  const q = `
    INSERT INTO users (id, username, email, password_hash)
    VALUES (?, ?, ?, ?)
  `;

  const values = [
    faker.string.uuid(), 
    username,
    email,
    password_hash
  ];

  connection.query(q, values, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Database query failed");
    }

    res.redirect('/user');
  });
})

app.get('/user/delete', (req, res) => {
  res.render("delete.ejs");
});

app.delete('/user', (req, res) => {
  const { username } = req.body;

  const q = `
    DELETE FROM users
    WHERE username = ?
  `;
  connection.query(q, [username], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Database query failed");
    } 
    res.redirect('/user');
  }
  );
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});