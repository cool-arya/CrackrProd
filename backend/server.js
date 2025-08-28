const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const routes = require('./routes/index'); 

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', routes);

const PORT = process.env.PORT;

db.getConnection()
  .then(() => {
    console.log(' Connected to the MySQL database');
    app.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error(' Failed to connect to the database:', err.message);
    process.exit(1); 
  });
