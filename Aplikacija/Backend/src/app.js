import express from 'express';
const app = express();

app.use(express.json());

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
