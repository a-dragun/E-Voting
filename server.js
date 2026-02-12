const express = require('express');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const session = require('express-session');
const voteRoutes = require('./routes/voteRoutes');
const adminRoutes = require('./routes/adminRoutes');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'tajni_kljuc',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

app.use('/', voteRoutes);
app.use('/admin', adminRoutes);

app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
