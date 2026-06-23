import {User} from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import { JWT_REFRESH_SECRET } from '../config/constants.js';
import { uploadToCloudinary } from '../middleware/upload.middleware.js';

const registerUser = async (req, res) => {
    try {
        const {username, email, password} = req.body;

        if(!username || !email || !password) {
            return res.status(400).json({message: 'Sva polja su obavezna.'});
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({message: 'Korisnik sa tim emailom već postoji.'});
        }

        const newUser = await User.create({
            username,
            email,
            password
        });

        const accessToken = newUser.generateAccessToken();
        const refreshToken = newUser.generateRefreshToken();

        newUser.refreshToken = [refreshToken];
        await newUser.save();

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // stavi kod sebe u .env da je NODE_ENV = development npr, da bi bio http a ne https nece radi na localhost ako je secure true
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(201).json({
            message: 'Korisnik uspešno registrovan.',
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                rank: newUser.rank,
                profilePicture: newUser.profilePicture,
                isBanned: newUser.isBanned,
                timeoutExpires: newUser.timeoutExpires,
                timeoutReason: newUser.timeoutReason
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Greška prilikom registracije korisnika.', error: error.message });
    }
}

const loginUser = async(req, res) => {
    try {
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Oba polja su neophodna.'});
        }

        const user = await User.findOne({ email }).select('+password +refreshToken');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik sa datim email-om nije pronadjen.'});
        }

        const matching = await user.comparePassword(password);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.'});
        }

        if (user.isBanned) {
            return res.status(403).json({ message: 'Your account has been permanently banned by an administrator.' });
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken.push(refreshToken);
        await user.save();

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: 'Korisnik upsesno ulogovan.',
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                rank: user.rank,
                profilePicture: user.profilePicture,
                isBanned: user.isBanned,
                timeoutExpires: user.timeoutExpires,
                timeoutReason: user.timeoutReason
            }
        });
    }
    catch(error) {
        res.status(500).json({ message: 'Greska prilikom logovanja korisnika.', error: error.message });
    }
}

const logoutUser = async(req, res) => {
    try {
        const userID = req.user._id;
        const refreshToken = req.cookies.refreshToken;

        const user = await User.findById(userID).select('+refreshToken');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.'});
        }

        user.refreshToken = user.refreshToken.filter(token => token !== refreshToken);
        await user.save();

        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');

        res.status(200).json({ message: 'Korisnik upsesno izlogovan.'});
    }
    catch(error) {
        res.status(500).json({ message: 'Greska prilikom logoutovanja korisnika.', error: error.message });
    }
}

const getUserByEmail = async (req, res) => {
    try {
        const {email} = req.params;

        if (!email) {
            return res.status(400).json({ message: 'Email nije naveden.' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        res.status(200).json({ user: user });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavnjanja korisnika. ', error: error.message });
    }
}

const getUserById = async (req, res) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({ message: 'ID nije naveden.' });
        }

        const user = await User.findOne({ _id: id });

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        res.status(200).json({ user: user });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavnjanja korisnika. ', error: error.message });
    }
}

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();

        if (!users) {
            return res.status(400).json({ message: 'Nije pronadjen ni jedan korisnik.' });
        }

        res.status(200).json({ users: users });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri dobavljanju korisnika.', error: error.message });
    }
}

const setUserRank = async (req, res) => {
    try {
        const {email, newRank} = req.body;

        if (!email || !newRank) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        /*if (newRank === 'admin') {
            const admin = await User.findOne({ rank: 'admin' });
            if (admin) {
                return res.status(400).json({ message: 'Dozvoljen je samo jedan admin.' });
            }
        }*/

        // Stavio sam ti ovo pod komentar ovo mzd i nije lose da ipak ima vise admina
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: `Korisnik ${email} nije pronadjen` });
        }

        user.rank = newRank;
        await user.save();

        res.status(200).json({ message: `Korisnik ${user.username} je sada ${newRank}.`, user: user });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri postavljanju ranka.', error: error.message });
    }
}

// Profilna bi se onda cuvala kao Uint8Array

// const setUserPfp = (req, res) => {
//     try {
//         const {email, image} = req.body;

//         if (!email || !image) {
//             return res.status(400).json({ message: 'Sva polja su neophodna.' });
//         }

//         const user = await User.findOne({ email });

//         if (!user) {
//             return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
//         }

//         user.profilePicture = Uint8Array(image);
//         user.save();

//         res.status(200).json({ message: 'Profilna slika uspesno postavljena.' });
//     }
//     catch (error) {
//         res.status(500).json({ message: 'Greska pri postavljanju slike.', error: error.message });
//     }
// }

const changeUserPassword = async (req, res) => {
    try {
        const {oldPassword, newPassword} = req.body;

        const id = req.user._id;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const user = await User.findOne({ _id: id }).select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        const matching = await user.comparePassword(oldPassword);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.'});
        }

        user.password = newPassword;
        await user.save();

        const {password, ...jsonReadyUser} = user.toObject();

        res.status(200).json({ message: 'Sifra uspesno promenjena.', user: jsonReadyUser });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri promeni sifre.', error: error.message });
    }
}

const changeUsername = async (req, res) => {
    try {
        const {newUsername} = req.body;
        const id = req.user._id;

        if (!newUsername) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const user = await User.findOne({ _id: id });

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        user.username = newUsername;
        user.save();

        res.status(200).json({ message: 'Username uspesno promenjen.', user: user });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri promeni username-a.' });
    }
}

const deleteUser = async (req, res) => {
    try {
        const {password} = req.body;
        const id = req.user._id;

        if (!password) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const user = await User.findOne({ _id: id }).select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        const matching = await user.comparePassword(password);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.'});
        }

        const query = await User.deleteOne({ _id: id });

        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Neuspesno brisanje korisnika.', query: query });
        }

        res.status(200).json({ message: 'Korisnik uspesno obrisan.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pro brisanju korisnika.', error: error.message });
    }
}

const deleteUserAsAdmin = async (req, res) => {
    try {
        const {adminEmail, adminPassword, email} = req.body;

        if (!adminEmail || !adminPassword || !email) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const admin = await User.findOne({ email: adminEmail }).select('+password');

        if (!admin) {
            return res.status(400).json({ message: 'Admin nije pronadjen.' });
        }

        if (admin.rank !== 'admin') {
            return res.status(400).json({ message: 'Admin nije admin (nema datu privilegiju).' });
        }

        const matching = await admin.comparePassword(adminPassword);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna admin sifra.' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        const query = await User.deleteOne({ email });

        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Neuspesno brisanje korisnika.', query: query });
        }

        res.status(200).json({ message: 'Korisnik uspesno obrisan.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pro brisanju korisnika.', error: error.message });
    }
}

const refreshUserToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ message: 'Refresh token nije pronađen.' });
        }

        // Verifikacija tokena (da li je istekao ili je nevalidan)
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        } catch (err) {
            return res.status(401).json({ message: 'Refresh token nije validan ili je istekao.' });
        }

        const user = await User.findById(decoded._id).select('+refreshToken');

        if (!user || !user.refreshToken.includes(refreshToken)) {
            return res.status(401).json({ message: 'Refresh token nije validan.' });
        }

        const newAccessToken = user.generateAccessToken();
        const newRefreshToken = user.generateRefreshToken();

        // Zameni stari refresh token novim (rotacija)
        user.refreshToken = user.refreshToken.map(token => token === refreshToken ? newRefreshToken : token);
        await user.save();

        res.cookie('accessToken', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000
        });

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            message: 'Token uspešno osvežen.',
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                rank: user.rank,
                profilePicture: user.profilePicture,
                isBanned: user.isBanned,
                timeoutExpires: user.timeoutExpires,
                timeoutReason: user.timeoutReason
            }
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Greška pri osvežavanju tokena.', error: error.message });
    }
}

const updateProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Molimo pošaljite sliku.' });
        }

        const userId = req.user._id;

        // Koristimo fiksni public_id baziran na ID-u korisnika
        // Cloudinary će automatski uraditi overwrite jer sam to podesio u preset-u
        // Tako da uvek postoji samo jedna profilna za jednog user-a
        const result = await uploadToCloudinary(req.file.buffer, {
            public_id: `profile_${userId}`,
            folder: 'profiles',
            upload_preset: 'user_setup',
            overwrite: true,
            transformation: [
                { width: 400, height: 400, crop: 'fill', gravity: 'face', fetch_format: 'auto', quality: 'auto' }
            ]
        });

        const user = await User.findByIdAndUpdate(
            userId,
            { profilePicture: result.secure_url },
            { new: true }
        );

        res.status(200).json({
            message: 'Profilna slika je uspešno ažurirana.',
            user: user
        });
    } catch (error) {
        res.status(500).json({ message: 'Greška pri ažuriranju profilne slike.', error: error.message });
    }
}

const timeoutUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { durationInHours, reason } = req.body;

        if (!id) {
            return res.status(400).json({ message: 'ID korisnika je obavezan.' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Korisnik nije pronađen.' });
        }

        const expiresAt = new Date(Date.now() + durationInHours * 60 * 60 * 1000);
        user.timeoutExpires = expiresAt;
        user.timeoutReason = reason || 'Nije naveden razlog';
        await user.save();

        res.status(200).json({
            message: `Korisnik ${user.username} je utišan na ${durationInHours} sati.`,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                rank: user.rank,
                profilePicture: user.profilePicture,
                isBanned: user.isBanned,
                timeoutExpires: user.timeoutExpires,
                timeoutReason: user.timeoutReason
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Greška pri postavljanju vremenskog ograničenja.', error: error.message });
    }
}

const untimeoutUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: 'ID korisnika je obavezan.' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Korisnik nije pronađen.' });
        }

        user.timeoutExpires = null;
        user.timeoutReason = null;
        await user.save();

        res.status(200).json({
            message: `Korisnik ${user.username} više nije utišan.`,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                rank: user.rank,
                profilePicture: user.profilePicture,
                isBanned: user.isBanned,
                timeoutExpires: user.timeoutExpires,
                timeoutReason: user.timeoutReason
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Greška pri uklanjanju vremenskog ograničenja.', error: error.message });
    }
}

const banUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: 'ID korisnika je obavezan.' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Korisnik nije pronađen.' });
        }

        user.isBanned = true;
        await user.save();

        res.status(200).json({
            message: `Korisnik ${user.username} je banovan.`,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                rank: user.rank,
                profilePicture: user.profilePicture,
                isBanned: user.isBanned,
                timeoutExpires: user.timeoutExpires,
                timeoutReason: user.timeoutReason
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Greška pri banovanju korisnika.', error: error.message });
    }
}

const unbanUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: 'ID korisnika je obavezan.' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'Korisnik nije pronađen.' });
        }

        user.isBanned = false;
        await user.save();

        res.status(200).json({
            message: `Korisnik ${user.username} je odbanovan.`,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                rank: user.rank,
                profilePicture: user.profilePicture,
                isBanned: user.isBanned,
                timeoutExpires: user.timeoutExpires,
                timeoutReason: user.timeoutReason
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Greška pri odbanovanju korisnika.', error: error.message });
    }
}

export {registerUser, loginUser, logoutUser, getUserByEmail, getUserById, getAllUsers, setUserRank, changeUserPassword, changeUsername, deleteUser, deleteUserAsAdmin, refreshUserToken, updateProfilePicture, timeoutUser, untimeoutUser, banUser, unbanUser};
