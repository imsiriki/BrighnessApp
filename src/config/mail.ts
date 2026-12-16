
// import nodemailer from "nodemailer";

// const transporter = nodemailer.createTransport({
//     host: process.env.SMTP_HOST,
//     port: Number(process.env.SMTP_PORT || 587),
//     secure: false,
//     auth: {
//         user: process.env.SMTP_USER,
//         pass: process.env.SMTP_PASS
//     }
// });

// export async function sendOtpEmail(
//     email: string,
//     code: string,
//     purpose: string
// ) {
//     await transporter.sendMail({
//         from: process.env.SMTP_FROM,
//         to: email,
//         subject: "Brightness Institute - Verification OTP",
//         html: `
//       <h2>Brightness Institute</h2>
//       <p>Your verification code is:</p>
//       <h1>${code}</h1>
//       <p>This OTP expires in 5 minutes.</p>
//       <p>Purpose: ${purpose}</p>
//     `
//     });
// }


import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

export async function sendOtpEmail(
    email: string,
    otp: string,
    purpose: string
) {
    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: `${purpose} OTP Verification`,
        html: `
            <h2>Your OTP Verification</h2>
            <p>Your OTP is: <strong>${otp}</strong></p>
            <p>This OTP expires in 5 minutes.</p>
        `
    });
}