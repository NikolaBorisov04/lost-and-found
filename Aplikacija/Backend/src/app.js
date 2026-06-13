import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
const app = express();

app.use(cors({
    origin: 'http://localhost:4200',
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// import routes
import userRouter from './routes/user.route.js';
import facultyRouter from './routes/faculty.route.js';
import timeoutRouter from './routes/timeout.route.js';
import postRouter from './routes/post.route.js';
import commentRouter from './routes/comment.route.js';

// routes declaration
app.use('/api/v1/user', userRouter);
app.use('/api/v1/faculty', facultyRouter);
app.use('/api/v1/timeout', timeoutRouter);
app.use('/api/v1/post', postRouter);
app.use('/api/v1/comment', commentRouter);

export default app;
