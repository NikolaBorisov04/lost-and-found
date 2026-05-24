import {User} from '../models/user.model.js';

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
        res.status(201).json({ message: 'Korisnik uspešno registrovan.' });
    } catch (error) {
        res.status(500).json({ message: 'Greška prilikom registracije korisnika.', error: error.message });
    }
}

// Jedino ovde ako treba da dodamo proveru dal je vec logovan korisnik, kao da moze s vise uredjaja ili samo sa jednog, vrv je overkill
// Ako da onda mora da se izmene i login i logout

const loginUser = async(req, res) => {
    try {
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Oba polja su neophodna.'});
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik sa datim email-om nije pronadjen.'});
        }

        const matching = await user.comparePassword(password);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.'});
        }

        user.loggedIn = true;
        user.save();

        res.status(200).json({
            message: 'Korisnik upsesno ulogovan.',
            user: user
        });
    }
    catch(error) {
        res.status(500).json({ message: 'Greska prilikom logovanja korisnika.', error: error.message });
    }
}

const logoutUser = async(req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email nije prosledjen.'});
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Korisnik sa datim email-om nije pronadjen.'});
        }

        user.loggedIn = false;
        user.save();

        res.status(200).json({ message: 'Korisnik upsesno izlogovan.'});
    }
    catch(error) {
        res.status(500).json({ message: 'Greska prilikom logoutovanja korisnika.', error: error.message });
    }
}

const getUserByEmail = async (req, res) => {
    try {
        const {email} = req.body;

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

        if (newRank === 'admin') {
            const admin = await User.findOne({ rank: 'admin' });
            if (admin) {
                return res.status(400).json({ message: 'Dozvoljen je samo jedan admin.' });
            }
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: `Korisnik ${email} nije pronadjen` });
        }

        user.rank = newRank;
        user.save();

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
        const {email, password, newPassword} = req.body;

        if (!email || !password || !newPassword) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        const matching = await user.comparePassword(password);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.'});
        }

        user.password = newPassword;
        user.save();

        res.status(200).json({ message: 'Sifra uspesno promenjena.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri promeni sifre.', error: error.message });
    }
}

const changeUsername = async (req, res) => {
    try {
        const {email, newUsername} = req.body;

        if (!email, !newUsername) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        user.username = newUsername;
        user.save();

        res.status(200).json({ message: 'Username uspesno promenjen.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri promeni username-a.' });
    }
}

const deleteUser = async (req, res) => {
    try {
        const {email, password} = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Sva polja su neophodna.' });
        }

        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        const matching = await user.comparePassword(password);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.'});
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

export {registerUser, loginUser, logoutUser, getUserByEmail, getAllUsers, setUserRank, changeUserPassword, changeUsername, deleteUser, deleteUserAsAdmin};
