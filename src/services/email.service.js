import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GOOGLE_USER,
    // CHANGE: OAuth2 ki 4 cheezein hata kar sirf App Password laga dia
    pass: process.env.GOOGLE_APP_PASSWORD,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log("Error found in nodemailer", error);
  } else {
    console.log("Success found in nodemailer");
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.GOOGLE_USER,
      to,
      subject,
      html,
    });
    console.log("Message sent ", info.messageId);
  } catch (err) {
    console.log("Error found in sendEmail", err);
    throw err;
  }
};

export default sendEmail;
