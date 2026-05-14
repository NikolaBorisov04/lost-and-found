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
        res.status(500).json({ message: 'Greška prilikom registracije korisnika.', error });
    }
}

export {registerUser};
