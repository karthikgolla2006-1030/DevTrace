import express from "express";
import authRoutes from './routes/authRoutes.js';
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use('/api/v1/auth',authRoutes);

app.get('/', (req, res) => {
  res.send('Welcome to DevTrace mawaaa')
})
export default app;