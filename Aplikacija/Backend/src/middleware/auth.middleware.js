import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/constants.js';

export const verifyToken = (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: 'Token nije pronađen. Pristup odbijen.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token je istekao.' });
    }
    return res.status(401).json({ message: 'Token nije validan.', error: error.message });
  }
};

export const verifyAdmin = (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: 'Token nije pronađen. Pristup odbijen.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.rank !== 'admin') {
      return res.status(403).json({ message: 'Samo admin može pristupiti ovom resursu.' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token je istekao.' });
    }
    return res.status(401).json({ message: 'Token nije validan.', error: error.message });
  }
};

export const verifyModerator = (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: 'Token nije pronađen. Pristup odbijen.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.rank !== 'moderator' && decoded.rank !== 'admin') {
      return res.status(403).json({ message: 'Potreban je moderator ili admin pristup.' });
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token je istekao.' });
    }
    return res.status(401).json({ message: 'Token nije validan.', error: error.message });
  }
};

// Morao sam ovako da ih odvojim da bi mogao u rute da ih stavim pojedinacno ne znam dal moze nekako bolje da nema ponavljanje koda