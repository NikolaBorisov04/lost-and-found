export const DB_NAME = 'LostAndFound';
export const JWT_SECRET = process.env.JWT_SECRET || 'tajni ahh kljuc';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'tajni ahh refresh kljuc';
// mozes ova dva key-a da stavis u .env ako oces da ga ne drzim ovde sa ili, msm da mora da nam bude isti taj djavo da bi radilo kako treba
export const JWT_EXPIRY = '15m';
export const JWT_REFRESH_EXPIRY = '7d';