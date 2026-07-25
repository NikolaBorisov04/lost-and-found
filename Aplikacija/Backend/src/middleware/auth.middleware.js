import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/constants.js';
import { User } from '../models/user.model.js';

export const checkTimeout = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Niste autorizovani.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'Korisnik nije pronađen.' });
    }

    if (user.isBanned) {
      return res.status(403).json({ message: 'Vaš nalog je trajno suspendovan od strane administratora.' });
    }

    if (user.timeoutExpires && user.timeoutExpires > new Date()) {
      return res.status(403).json({
        message: 'Vaš nalog je pod vremenskim ograničenjem.',
        timeoutExpires: user.timeoutExpires,
        timeoutReason: user.timeoutReason || 'Nema obrazloženja.'
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Greška pri proveri restrikcija.', error: error.message });
  }
};

export const verifyToken = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: 'Token nije pronađen. Pristup odbijen.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded._id).select('isBanned timeoutExpires timeoutReason');
    if (!user || user.isBanned) {
      return res.status(403).json({ message: 'Vaš nalog je suspendovan ili ne postoji.' });
    }

    if (user.timeoutExpires && user.timeoutExpires > new Date()) {
      if (req.method !== 'GET') {
        return res.status(403).json({
          message: 'Vaš nalog je pod vremenskim ograničenjem.',
          timeoutExpires: user.timeoutExpires,
          timeoutReason: user.timeoutReason || 'Nema obrazloženja.'
        });
      }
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

export const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: 'Token nije pronađen. Pristup odbijen.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.rank !== 'admin') {
      return res.status(403).json({ message: 'Samo admin može pristupiti ovom resursu.' });
    }

    const user = await User.findById(decoded._id).select('isBanned');
    if (!user || user.isBanned) {
      return res.status(403).json({ message: 'Vaš nalog je suspendovan ili ne postoji.' });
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

export const verifyModerator = async (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      return res.status(401).json({ message: 'Token nije pronađen. Pristup odbijen.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.rank !== 'moderator' && decoded.rank !== 'admin') {
      return res.status(403).json({ message: 'Potreban je moderator ili admin pristup.' });
    }

    const user = await User.findById(decoded._id).select('isBanned');
    if (!user || user.isBanned) {
      return res.status(403).json({ message: 'Vaš nalog je suspendovan ili ne postoji.' });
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
