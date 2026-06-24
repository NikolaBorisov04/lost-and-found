import { Comment } from "../models/comment.model.js";
import { Post } from "../models/post.model.js";
import { User } from "../models/user.model.js";
import { sendCommentNotificationEmail, sendDeleteCommentNotificationEmail } from "../services/mailer.js";

const createComment = async (req, res) => {
    try {
        const {content, postID} = req.body;
        const userID = req.user._id;

        if (!content || !postID) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const post = await Post.findById(postID);
        if (!post) {
            return res.status(404).json({ message: 'Post ne postoji.' });
        }

        if (post.itemFound) {
            return res.status(400).json({ message: 'Nije moguće komentarisati objavu jer je predmet pronađen.' });
        }

        const newComment = await Comment.create({
            content,
            userID,
            postID
        });

        // Pronalazak vlasnika posta i komentatora radi slanja mejla
        try {
            const postOwner = await User.findById(post.userID);
            const commenter = await User.findById(userID);

            // Šaljemo email samo ako vlasnik posta nije sam komentator
            if (postOwner && postOwner.email && postOwner._id.toString() !== userID.toString()) {
                const commenterName = commenter ? commenter.username : 'Neko';
                await sendCommentNotificationEmail(postOwner.email, post.title, commenterName, content);
            }
        } catch (mailError) {
            console.error('Greška tokom pripreme i slanja email obaveštenja:', mailError);
        }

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

const deleteComment = async (req, res) => {
    try {
        const {commentID} = req.body;
        const userID = req.user._id;

        if (!commentID) {
            return res.status(400).json({ message: 'Nije specificiran commentID.' });
        }

        const comment = await Comment.findOne({ _id: commentID }); 
        const commentContent = comment.content;
        const postID = comment.postID;
        const author = await User.findById(comment.userID);
        const admin = await User.findById(userID);

        if (!comment) {
            return res.status(400).json({ message: `Komentar ne postoji.` });
        }

        if (comment.userID.toString() !== userID.toString() && admin.rank !== 'admin') {
            return res.status(403).json({ message: 'Možeš samo brisati svoje komentare.' });
        }

        const query = await Comment.deleteOne({ _id: commentID });

        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Greska prilikom brisanja komentara.' });
        }

        if (author.rank !== 'admin') {
            try {
                const post = await Post.findById(postID);

                if (admin.email && post.title) {
                    await sendDeleteCommentNotificationEmail(author.email, commentContent, admin.username, post.title);
                }
            }
            catch (mailError) {
                console.error('Greška tokom pripreme i slanja email obaveštenja:', mailError);
            }
        }

        res.status(200).json({ message: 'Uspesno obrisan komentar.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom brisanja komentara. ', error: error.message });
    }
}

const getPostComments = async (req, res) => {
    try {
        const {postID} = req.params;

        if (!postID) {
            return res.status(400).json({ message: 'Nije specificiran postID.' });
        }

        const comments = await Comment.find({ postID });

        if (!comments) {
            return res.status(400).json({ message: 'Nema komentara za trazeni post.' });
        }

        res.status(200).json({ message: 'Komentari', comments: comments });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavljanja komentara. ', error: error.message });
    }
}

const getUserComments = async (req, res) => {
    try {
        const {userID} = req.params;

        if (!userID) {
            return res.status(400).json({ message: 'Nije specificiran userID.' });
        }

        const comments = await Comment.find({ userID });

        if (!comments) {
            return res.status(400).json({ message: 'Nema komentara za trazeni post.' });
        }

        res.status(200).json({ message: 'Komentari', comments: comments });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavljanja komentara. ', error: error.message });
    }
}

const deletePostComments = async (req, res) => {
    try {
        const {postID} = req.body;

        if (!postID) {
            return res.status(400).json({ message: 'Nije specificiran postID.' });
        }

        const comments = await Comment.find({ postID });

        if (!comments) {
            return res.status(400).json({ message: 'Nema komentara za trazeni post.' });
        }

        const query = await Comment.deleteMany({ postID });

        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Greska prilikom brisanja komentara.' });
        }

        res.status(200).json({ message: 'Uspesno brisanje svih komentara' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom brisanja komentara. ', error: error.message });
    }
}

const deleteUserComments = async (req, res) => {
    try {
        const {userID} = req.body;

        const comments = await Comment.find({ userID });

        if (!comments || comments.length === 0) {
            return res.status(400).json({ message: 'Nema komentara za brisanje.' });
        }

        const query = await Comment.deleteMany({ userID });

        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Greska prilikom brisanja komentara.' });
        }

        res.status(200).json({ message: 'Uspesno brisanje svih komentara' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom brisanja komentara. ', error: error.message });
    }
}

const editComment = async (req, res) => {
    try {
        const {commentID, newContent} = req.body;
        const userID = req.user._id;

        if (!commentID || !newContent) {
            return res.status(400).json({ message: 'Sva polja su obavezna.' });
        }

        const comment = await Comment.findOne({ _id: commentID });

        if (!comment) {
            return res.status(400).json({ message: `Komentar ne postoji.` });
        }

        const post = await Post.findById(comment.postID);
        if (post && post.itemFound) {
            return res.status(400).json({ message: 'Nije moguće menjati komentare na objavi jer je predmet pronađen.' });
        }

        if (comment.userID.toString() !== userID.toString()) {
            return res.status(403).json({ message: 'Možeš samo menjati svoje komentare.' });
        }

        comment.content = newContent;
        await comment.save();

        res.status(200).json({ message: 'Uspesno izmenjen komentar.', comment: comment });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom izmene komentara. ', error: error.message });
    }
}

export {createComment, getAllComments, deleteComment, getPostComments, getUserComments, deletePostComments, deleteUserComments, editComment};
