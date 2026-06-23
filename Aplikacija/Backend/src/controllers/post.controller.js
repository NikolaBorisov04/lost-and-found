import { Post } from '../models/post.model.js';
import { User } from '../models/user.model.js';
import { Comment } from '../models/comment.model.js';
import { uploadToCloudinary } from '../middleware/upload.middleware.js';
import { sendDeletePostNotificationEmail } from '../services/mailer.js';

const createPost = async (req, res) => {
    try {
        const {title, description} = req.body;
        const userID = req.user._id;

        if (!title || !description) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingPost = await Post.findOne({ title, userID });

        if (existingPost) {
            return res.status(400).json({ message: `Objavu ${title} ste već kreirali.` });
        }

        let imageUrl = '';
        if (req.file) {
            try {
                const uploadResult = await uploadToCloudinary(req.file.buffer, {
                    folder: 'posts',
                    width: 800,
                    height: 600,
                    crop: 'fill',
                    gravity: 'auto',
                    fetch_format: 'auto',
                    quality: 'auto'
                });
                imageUrl = uploadResult.secure_url;
            } catch (uploadError) {
                return res.status(500).json({ message: 'Greška prilikom otpremanja slike na Cloudinary.', error: uploadError.message });
            }
        }

        const newPost = await Post.create({
            title,
            description,
            userID,
            imageUrl
        });
        res.status(201).json({ message: 'Objava uspešno kreirana.', post: newPost });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom kreiranja objave. ', error: error.message });
    }
}

// ova realno da se promeni samo u editPost da bude jedna fja za title description i imageUrl, umesto da ima tri zasebne fje

const editPost = async (req, res) => {
    try {
        const {postID, title, description} = req.body;

        if (!postID || !description || !title) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const currentPost = await Post.findById(postID);
        if (!currentPost) {
            return res.status(400).json({ message: 'Objava ne postoji.' });
        }

        let imageUrl = currentPost.imageUrl;

        if (req.file) {
            try {
                const uploadResult = await uploadToCloudinary(req.file.buffer, {
                    folder: 'posts',
                    width: 800,
                    height: 600,
                    crop: 'fill',
                    gravity: 'auto',
                    fetch_format: 'auto',
                    quality: 'auto'
                });
                imageUrl = uploadResult.secure_url;
            } catch (uploadError) {
                return res.status(500).json({ message: 'Greška prilikom otpremanja slike na Cloudinary.', error: uploadError.message });
            }
        }
        
        const post = await Post.findByIdAndUpdate(
            postID,
            { imageUrl: imageUrl, title: title, description: description },
            { new: true }
        );

        res.status(201).json({ message: 'Uspesno promenjena deskripcija.', post: post});
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom menjanja deskripcije. ', error: error.message });
    }
}

const deletePost = async (req, res) => {
    try {
        const {postID, targetUserID} = req.body;
        const userID = req.user._id;
        const userRank = req.user.rank;

        if (!postID) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        let searchQuery = { _id: postID, userID };
        if (targetUserID && userRank === 'admin') {
            searchQuery = { _id: postID, userID: targetUserID };
        }

        const existingPost = await Post.findOne(searchQuery);
        const postTitle = existingPost.title;

        if (!existingPost) {
            return res.status(400).json({ message: `Objava ne postoji.` });
        }

        if (existingPost.userID.toString() !== userID.toString() && userRank !== 'admin') {
            return res.status(403).json({ message: 'Možeš samo brisati svoje postove.' });
        }

        const query = await Post.deleteOne(searchQuery);

        if (!query.acknowledged) {
            return res.status(400).json({ message: 'Neuspesno brisanje posta.' });
        }

        await Comment.deleteMany({ postID });

        if (userID !== targetUserID && userRank === 'admin') {
            try {
                const admin = await User.findById(userID);
                const toUser = await User.findById(targetUserID);

                if (admin.username && toUser.email) {
                    await sendDeletePostNotificationEmail(toUser.email, postTitle, admin.username);
                }
            }
            catch (mailError) {
                console.error('Greška tokom pripreme i slanja email obaveštenja:', mailError);
            }
        }

        res.status(200).json({ message: 'Post uspesno obrisan.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom brisanja objave. ', error: error.message });
    }
}

const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find();

        if (!posts) {
            return res.status(400).json({ message: 'Nema postova.' });
        }

        res.status(200).json({ message: 'Postovi:', posts: posts });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavljanja postova. ', error: error.message });
    }
}

const getUserPosts = async (req, res) => {
    try {
        const {userID} = req.params;

        if (!userID) {
            res.status(400).json({ message: 'Id korisnika je nepohodan.' });
        }

        const posts = await Post.find({ userID });

        if (!posts) {
            return res.status(400).json({ message: 'Nema postova.' });
        }

        res.status(200).json({ message: 'Postovi:', posts: posts });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavljanja postova. ', error: error.message });
    }
}

const toggleItemFound = async (req, res) => {
    try {
        const {postID, targetUserID} = req.body;
        const userID = req.user._id;
        const userRank = req.user.rank;

        if (!postID) {
            return res.status(400).json({ message: 'Sva polja su nepohodna.' });
        }

        let searchQuery = { _id: postID, userID };
        if (targetUserID && userRank === 'admin') {
            searchQuery = { _id: postID, userID: targetUserID };
        }

        const post = await Post.findOne(searchQuery);

        if (!post) {
            return res.status(400).json({ message: `Post ne postoji.` });
        }

        if (post.userID.toString() !== userID.toString() && userRank !== 'admin') {
            return res.status(403).json({ message: 'Možeš samo označiti svoje postove kao pronađene.' });
        }

        post.itemFound = !post.itemFound;
        await post.save();

        res.status(200).json({ message: 'Postavljena vrednost "found".', post: post });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom postavljanja vrednosti "found". ', error: error.message });
    }
}

export {createPost, editPost, deletePost, getAllPosts, toggleItemFound, getUserPosts};
