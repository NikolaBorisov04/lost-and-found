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

const changeDescription = async (req, res) => {
    try {
        const {title, userID, newDescription} = req.body;

        if (!title || !userID || !newDescription) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingPost = await Post.findOne({ title, userID });

        if (!existingPost) {
            return res.status(400).json({ message: `Objava ${title} ne postoji.` });
        }

        existingPost.description = newDescription;
        existingPost.save();

        res.status(201).json({ message: 'Uspesno promenjena deskripcija.', post: existingPost});
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom menjanja deskripcije. ', error: error.message });
    }
}

const deletePost = async (req, res) => {
    try {
        const {title, userID} = req.body;

        if (!title || !userID) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingPost = await Post.findOne({ title, userID });

        if (!existingPost) {
            return res.status(400).json({ message: `Objava ${title} ne postoji.` });
        }

        const query = await Post.deleteOne({ title, userID });

        if (!query.acknowledged) {
            return res.status(400).json({ message: 'Neuspesno brisanje posta.' });
        }

        res.status(200).json({ message: 'Post uspesno obrisan.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom brisanja objave. ', error: error.message });
    }
}

export {createPost, changeDescription, deletePost};