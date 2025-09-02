 import express from 'express';
import tourGuideRoutes from "./routes/tourGuideRoutes.js";

const app = express();
app.use(express.json());
app.get('/', (req, res) => {
    res.send('Welcome to the Tourvana backend API!');
});

//Tour Guide CRUD routes
app.use("/api/tourguides", tourGuideRoutes);

app.listen(8085, () => {
  console.log('Tourvana backend server is running at http://localhost:8085');
});


