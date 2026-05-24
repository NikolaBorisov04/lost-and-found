import { Timeout } from "../models/timeout.model.js";
import { User } from "../models/user.model.js";

const createTimeout = async (req, res) => {
    try {
        const {email} = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Nedostaje email.' });
        }

        const user = await User.findOne({ email });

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

export {createTimeout, setTimeout, resetTimeout, deleteTimeout};