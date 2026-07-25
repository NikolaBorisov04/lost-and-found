import mongoose from 'mongoose';
import { Post } from '../models/post.model.js';
import { User } from '../models/user.model.js';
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

        const postId = new mongoose.Types.ObjectId();
        let imageUrl = '';
        if (req.file) {
            try {
                const uploadResult = await uploadToCloudinary(req.file.buffer, {
                    public_id: `post_${postId}`,
                    folder: 'posts',
                    overwrite: true,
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
            _id: postId,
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

const editPost = async (req, res) => {
    try {
        const {postID, title, description} = req.body;
        const userID = req.user._id;

        const requestingUser = await User.findById(userID);
        if (requestingUser && requestingUser.timeoutExpires && requestingUser.timeoutExpires > new Date()) {
            return res.status(403).json({ message: 'Nemate pravo na ovu akciju jer vam je nalog privremeno utišan.' });
        }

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
                    public_id: `post_${postID}`,
                    folder: 'posts',
                    overwrite: true,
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

        const requestingUser = await User.findById(userID);
        if (requestingUser && requestingUser.timeoutExpires && requestingUser.timeoutExpires > new Date()) {
            return res.status(403).json({ message: 'Nemate pravo na ovu akciju jer vam je nalog privremeno utišan.' });
        }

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

        await existingPost.deleteOne();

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
        const { page = 1, limit = 10, search = '', sort = 'newest', hideFound = 'false' } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const currentUser = await User.findById(req.user._id);
        if (!currentUser) {
            return res.status(404).json({ message: 'Korisnik nije pronađen.' });
        }

        let query = {};

        if (currentUser.rank !== 'admin') {
            const matchingUsers = await User.find({ facultyID: currentUser.facultyID }).select('_id');
            const matchingUserIds = matchingUsers.map(u => u._id);
            query.userID = { $in: matchingUserIds };
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (hideFound === 'true') {
            query.itemFound = false;
        }

        let sortOptions = {};
        if (sort === 'A-Z') {
            sortOptions = { title: 1 };
        } else if (sort === 'Z-A') {
            sortOptions = { title: -1 };
        } else if (sort === 'oldest') {
            sortOptions = { createdAt: 1 };
        } else if (sort === 'newest') {
            sortOptions = { itemFound: 1, createdAt: -1 };
        }

        const posts = await Post.find(query)
            .populate('userID')
            .sort(sortOptions)
            .skip(skip)
            .limit(parseInt(limit));

        const totalPosts = await Post.countDocuments(query);
        const hasMore = skip + posts.length < totalPosts;

        res.status(200).json({
            message: 'Postovi uspešno dobavljeni.',
            posts: posts,
            hasMore: hasMore
        });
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

        const requestingUser = await User.findById(userID);
        if (requestingUser && requestingUser.timeoutExpires && requestingUser.timeoutExpires > new Date()) {
            return res.status(403).json({ message: 'Nemate pravo na ovu akciju jer vam je nalog privremeno utišan.' });
        }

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
        res.status(500).json({ message: 'Greska prilikom postavljana vrednosti "found". ', error: error.message });
    }
}

export {createPost, editPost, deletePost, getAllPosts, toggleItemFound, getUserPosts};
