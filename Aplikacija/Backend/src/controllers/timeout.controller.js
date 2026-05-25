import { Timeout } from "../models/timeout.model.js";
import { User } from "../models/user.model.js";

const createTimeout = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Nedostaje email.' });
        }

        const user = await User.findOne({ email });

        if (!user) {
            res.status(400).json({ message: 'Korisnik nije pronadjen.' });
        }

        const timeout = await Timeout.create({
            email: email
        });

        res.status(200).json({ message: 'Tajmaut uspesno kreiran.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri kreiranju tajmauta.', error: error.message });
    }
}

const setTimeout = async (req, res) => {
    try {
        const {email, span} = req.body;

        if (!email || !span) {
            return res.status(400).json({ message: 'Sva poslja su neophodna.' });
        }

        const timeout = await Timeout.findOne({ email });

        if (!timeout) {
            return res.status(400).json({ message: `Stavka za korisnika ${email} nije pronadjena.` });
        }

        timeout.span += span;
        timeout.save();

        res.status(200).json({ message: `Timeout uspesno postavljen, sada na vrednost: ${timeout.span}.` });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri postavljanju timeout-a.', error: error.message });
    }
}

const resetTimeout = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Neophodan email.' });
        }

        const timeout = await Timeout.findOne({ email });

        if (!timeout) {
            return res.status(400).json({ message: 'Stavka nije pronadjena.' });
        }

        timeout.span = 0;
        timeout.save();

        res.status(200).json({ message: `Timeout resetovan na ${timeout.span}.` });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri resetovanju timeout-a.', error: error.message });
    }
}

// mozda ovde da se doda provera admina, ako se poziva sa frontenda, a ne iz funkcije deleteUser (ako uopste moze iz deleteUser)

const deleteTimeout = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Neophodan email.' });
        }

        const query = await Timeout.deleteOne({ email });
    
        if (!query.acknowledged) {
            return res.status(500).json({ message: 'Greska pri brisanju.' });
        }

        res.status(200).json({ message: 'Uspesno obrisana stavka.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri brisanju stavke.', error: error.message });
    }
}

const getAllTimeouts = async (req, res) => {
    try {    
        const timeouts = await Timeout.find();

        if (!timeouts) {
            return res.status(400).json({ message: 'Rezultati nisu pronadjeni.' });
        }

        res.status(200).json({ message: 'Pronadjene stavke.', timeouts: timeouts });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri dobavljanju stavki.', error: error.message });
    }
}

const getTimeout = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Neophodan email.' });
        }

        const timeout = await Timeout.findOne({ email });

        if (!timeout) {
            return res.status(400).json({ message: 'Stavka nije pronadjena.' });
        }

        res.status(200).json({ message: 'Stavka pronadjena.', timeout: timeout });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri dobavljanju stavke.', error: error.message });
    }
}

const banUser = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Neophodan email.' });
        }

        const timeout = await Timeout.findOne({ email });

        if (!timeout) {
            return res.status(400).json({ message: 'Stavka nije pronadjena.' });
        }

        if (timeout.banned) {
            return res.status(200).json({ message: 'Korisnik je vec banovan.' });
        }

        timeout.banned = true;
        timeout.save();

        res.status(200).json({ message: 'Korisnik uspesno banovan.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri banovanju korisnika.', error: error.message });
    }
}

const unbanUser = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Neophodan email.' });
        }

        const timeout = await Timeout.findOne({ email });

        if (!timeout) {
            return res.status(400).json({ message: 'Stavka nije pronadjena.' });
        }

        if (!timeout.banned) {
            return res.status(200).json({ message: 'Korisnik nije banovan.' });
        }

        timeout.banned = false;
        timeout.save();

        res.status(200).json({ message: 'Uspesno uklonjen ban.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Greska pri uklanjanju bana.', error: error.message });
    }
}

export {createTimeout, setTimeout, resetTimeout, deleteTimeout, getAllTimeouts, getTimeout, banUser, unbanUser};