import { Comment } from "../models/comment.model.js";

const createComment = async (req, res) => {
    try {
        const {content, userID, postID} = req.body;

        if (!content || !userID || !postID) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingComment = await Comment.findOne({ content, userID, postID }); //ovo nije bas najbolje, mora da se smisli kako da se identifikuju komentari

        if (existingComment) {
            return res.status(400).json({ message: `Komentar vec postoji.` }); //ne treba da budu zabranjena dva ista komentara realno
        }

        const newComment = await Comment.create({
            content,
            userID,
            postID
        });
        res.status(201).json({ message: 'Komentar uspešno kreiran.', comment: newComment });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom kreiranja komentara. ', error: error.message });
    }
}

const getAllComments = async (req, res) => {
    try {
        const comments = await Comment.find();

        if (!comments) {
            return res.status(400).json({ message: 'Nema komentara.' });
        }

        res.status(200).json({ message: 'Komentari', comments: comments });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavljanja komentara. ', error: error.message });
    }
}

export {createComment, getAllComments};