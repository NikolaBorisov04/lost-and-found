import express from 'express';
const app = express();

app.use(express.json());

// import routes
import userRouter from './routes/user.route.js';
import facultyRouter from './routes/faculty.route.js';

// routes declaration
app.use('/api/v1/user', userRouter);
app.use('/api/v1/faculty', facultyRouter);

export default app;
