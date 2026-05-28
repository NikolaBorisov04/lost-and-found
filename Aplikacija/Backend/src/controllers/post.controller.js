import { Post } from '../models/post.model.js';

const createPost = async (req, res) => {
    try {
        const {title, description, userID} = req.body;
// Ovo treba da promenima kada odradimo user sa tokenom i onda ce userID da se uzima iz tokena umesto da se salje kroz body, ovako moze da se desi da drugi user stavi tudji ID u body i da kreira objavu u tudje ime

        if (!title || !description || !userID) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingPost = await Post.findOne({ title, userID });

        if (existingPost) {
            return res.status(400).json({ message: `Objavu ${title} ste već kreirali.` });
        }

        const newPost = await Post.create({
            title,
            description,
            userID
        });
        res.status(201).json({ message: 'Objava uspešno kreirana.', post: newPost });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom kreiranja objave. ', error: error.message });
    }
}