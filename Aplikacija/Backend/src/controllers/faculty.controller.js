import { Faculty } from "../models/faculty.model.js";
import { User } from "../models/user.model.js";

const registerFaculty = async (req, res) => {
    try {
        const {name, city, address, allowedDomains} = req.body;

        if (!name || !city || !address || !allowedDomains) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingFaculty = await Faculty.findOne({ name, city, address });
        
        if (existingFaculty) {
            return res.status(400).json({ message: `Fakultet ${name}, ${city} vec postoji.` });
        }

        const newFaculty = await Faculty.create({
            name,
            city,
            address,
            allowedDomains
        });
        res.status(201).json({ message: 'Fakultet uspešno registrovan.', faculty: newFaculty });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom registrovanja fakulteta. ', error: error.message });
    }
}

const addFacultyDomain = async (req, res) => {
    try {
        const {facultyId, newDomains} = req.body;

        if (!facultyId || !newDomains) {
            return res.status(400).json({ message: 'Sva polja su obavezna.' });
        }

        const faculty = await Faculty.findOne({ _id: facultyId });

        if (!faculty) {
            return res.status(400).json({ message: 'Fakultet nije pronadjen.' });
        }

        faculty.allowedDomains = faculty.allowedDomains.concat(newDomains);

        await faculty.save();

        res.status(201).json({ message: 'Domen(i) uspesno dadat(i).' , faculty: faculty });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dodavanja domena. ', error: error.message });
    }
}

const getFacultyByName = async (req, res) => {
    try {
        const {name} = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Ime fakulteta nije navedeno.' });
        }

        const faculties = await Faculty.find({ name });

        if (!faculties) {
            return res.status(400).json({ message: 'Fakultet nije pronadjen.' });
        }

        res.status(200).json({ faculties: faculties });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska prilikom dobavnjanja fakulteta. ', error: error.message });
    }
}

const getAllFaculties = async (req, res) => {
    try {
        const faculties = await Faculty.find();

        if (!faculties) {
            return res.status(400).json({ message: 'Nije pronadjen ni jedan fakultet.'});
        }

        res.status(200).json({ faculties: faculties });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri dobavljanju fakulteta.', error: error.message });
    }
}

// Da li da se obrisu svi korisnici sa tog fakulteta kad se obrise fakultet ???

const deleteFaculty = async (req, res) => {
    try {
        const {email, password, facultyId} = req.body;

        if (!email || !password || !facultyId) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const admin = await User.findOne({ email }).select('+password');

        if (admin.rank !== 'admin') {
            return res.status(400).json({ message: 'Korisnik nije admin (nema datu privilegiju).' });
        }

        const matching = await admin.comparePassword(password);
        if (!matching) {
            return res.status(400).json({ message: 'Pogresna sifra.' });
        }

        const faculty = await Faculty.findOne({ _id: facultyId });
        
        if (!faculty) {
            return res.status(400).json({ message: `Fakultet nije pronadjen.` });
        }

        const query = await Faculty.deleteOne({ _id: facultyId });
        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Greska pri brisanju fakulteta.', query: query });
        }

        res.status(200).json({ message: 'Brisanje fakulteta uspesno.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri brisanju fakulteta.', error: error.message });
    }
}

const getFacultyById = async (req, res) => {
    try {
        const {id} = req.params;

        if (!id) {
            return res.status(400).json({ message: 'ID nije dat.' });
        }

        const faculty = await Faculty.findOne({ _id: id });

        if (!faculty) {
            return res.status(400).json({ message: 'Fakultet nije pronadjen.' });
        }

        res.status(200).json({ message: 'Fakultet je pronadjen', faculty: faculty});
    }
    catch(error) {
        res.status(500).json({ message: 'Greska pri dobavljanju fakulteta.', error: error});
    }
}

export {registerFaculty, addFacultyDomain, getFacultyByName, getAllFaculties, deleteFaculty, getFacultyById};