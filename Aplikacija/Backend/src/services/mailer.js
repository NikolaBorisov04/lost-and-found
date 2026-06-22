import nodemailer from 'nodemailer';
import dotenv from 'dotenv';


dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'sandbox.smtp.mailtrap.io',
    port: Number(process.env.SMTP_PORT) || 2525,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

transporter.verify((error, success) => {
  if (error) {
    console.log("Greška pri konfiguraciji SMTP-a:", error);
  } else {
    console.log("Server je spreman da šalje mejlove!");
  }
});

export const sendCommentNotificationEmail = async (toEmail, postTitle, commenterName, commentContent) => {
    try {
        const mailOptions = {
            from: '"Lost & Found" <nikolaborisov@elfak.rs>',
            to: toEmail,
            subject: 'Novi komentar na Vašem oglasu!',
            html: `
                <div style="font-family: sans-serif; padding: 20px; color: #333; line-height: 1.5;">
                    <h2 style="color: #2c3e50;">Novi komentar na Vašem oglasu</h2>
                    <p>Korisnik <strong>${commenterName}</strong> je ostavio komentar na Vašem oglasu <strong>"${postTitle}"</strong>:</p>
                    <blockquote style="background: #f9f9f9; border-left: 5px solid #2980b9; margin: 1.5em 10px; padding: 10px 20px; font-style: italic;">
                        "${commentContent}"
                    </blockquote>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 0.9em; color: #7f8c8d;">Ovo je automatski generisana poruka, molimo Vas da ne odgovarate direktno na ovaj email.</p>
                    <p>Pozdrav,<br><strong>Lost & Found</strong></p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Email uspešno poslat na: ${toEmail}`);
    } catch (error) {
        console.error('Greška pri slanju email-a:', error);
    }
};
