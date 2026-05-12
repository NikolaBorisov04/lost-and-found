import dotenv from 'dotenv';
import { connect } from 'mongoose';
import connectDB from './config/database.js';
import path from 'path';
import app from './app.js';

dotenv.config({
    path: path.resolve(process.cwd(), '.env')
});

const startServer = async () => {
    try {
        await connectDB();
        app.on('error', (error) => {
            console.error('Server error:', error);
        });
        app.listen(process.env.PORT || 8000, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
    }
}

startServer();