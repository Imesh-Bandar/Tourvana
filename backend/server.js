const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;


//create simple routes for testing purpose
app.get('/', (req, res) => {
    res.send('Server is running!');
});

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
//server.js-implement the server

