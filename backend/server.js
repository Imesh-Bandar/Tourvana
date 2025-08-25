 import express from 'express';

const app = express();
app.get('/', (req, res) => {
    res.send('Welcome to the Tourvana backend API!');
});


app.listen(8085, () => {
  console.log('Tourvana backend server is running at http://localhost:8085');
});