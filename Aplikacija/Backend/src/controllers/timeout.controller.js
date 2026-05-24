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

export {createTimeout};