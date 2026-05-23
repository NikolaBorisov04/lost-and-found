import { Faculty } from "../models/faculty.model.js";

const registerFaculty = async (req, res) => {
    try {
        const {name, city, address, allowedDomains} = req.body;

        if (!name || !city || !address || !allowedDomains) {
            return res.status(400).json({ message: 'Sva polja su obavezna. '});
        }

        const existingFaculty = await Faculty.findOne({ name, city });
        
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
        const {name, city, newDomains} = req.body;

        if (!name || !city || !newDomains) {
            return res.status(400).json({ message: 'Sva polja su obavezna.' });
        }

        const faculty = await Faculty.findOne({ name, city });

        if (!faculty) {
            return res.status(400).json({ message: 'Fakultet nije pronadjen.' });
        }

        faculty.allowedDomains = faculty.allowedDomains.concat(newDomains);

        faculty.save();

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

export {registerFaculty, addFacultyDomain, getFacultyByName, getAllFaculties}