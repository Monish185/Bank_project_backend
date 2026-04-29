const nodemailer = require('nodemailer');
const { google } = require('googleapis');

const OAuth2 = google.auth.OAuth2;

const createTransporter = async () => {
    const oauth2Client = new OAuth2(
        process.env.CLIENT_ID,
        process.env.CLIENT_SECRET,
        "https://developers.google.com/oauthplayground"
    );

    oauth2Client.setCredentials({
        refresh_token: process.env.REFRESH_TOKEN
    });

    const accessToken = await oauth2Client.getAccessToken();

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            type: 'OAuth2',
            user: process.env.EMAIL_USER,
            clientId: process.env.CLIENT_ID,
            clientSecret: process.env.CLIENT_SECRET,
            refreshToken: process.env.REFRESH_TOKEN,
            accessToken: accessToken.token   
        }
    });

    return transporter; 
};

const sendEmail = async (to, subject, text, html) => {
    try {
        const transporter = await createTransporter();

        const info = await transporter.sendMail({
            from: `"Bank" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html
        });

        console.log("Email sent successfully");
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

const sendRegisterEmail = async (userEmail, username) => {
    const subject = "Welcome to Bank!";
    const text = `Hi ${username},\n\nThank you for registering with Bank.`;
    const html = `<p>Hi ${username},</p><p>Thank you for registering with Bank.</p>`;

    await sendEmail(userEmail, subject, text, html);
};

const sendLoginEmail = async (userEmail, username) => {
    const subject = "Login Successful!";
    const text = `Hi ${username},\n\nYou have successfully logged in to your Bank account.`;
    const html = `<p>Hi ${username},</p><p>You have successfully logged in to your Bank account.</p>`;

    await sendEmail(userEmail, subject, text, html);
};

const sendTransactionFailedEmail = async (userEmail, username, amount, toAccount) => {
    const subject = "Transaction Failed!";
    const text = `Hi ${username},\n\nYour transaction of $${amount} to account ${toAccount} has been Failed.`;
    const html = `<p>Hi ${username},</p><p>Your transaction of $${amount} to account ${toAccount} has been Failed.</p>`;

    await sendEmail(userEmail, subject, text, html);
};

const sendTransactionEmail = async (userEmail, username, amount, toAccount) => {
    const subject = "Transaction Completed!";
    const text = `Hi ${username},\n\nYour transaction of $${amount} to account ${toAccount} has been completed successfully.`;
    const html = `<p>Hi ${username},</p><p>Your transaction of $${amount} to account ${toAccount} has been completed successfully.</p>`;

    await sendEmail(userEmail, subject, text, html);
};

module.exports = {
    sendRegisterEmail,
    sendLoginEmail,
    sendTransactionEmail,
    sendTransactionFailedEmail
};