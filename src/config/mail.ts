
// // import nodemailer from "nodemailer";

// // const transporter = nodemailer.createTransport({
// //     host: process.env.SMTP_HOST,
// //     port: Number(process.env.SMTP_PORT || 587),
// //     secure: false,
// //     auth: {
// //         user: process.env.SMTP_USER,
// //         pass: process.env.SMTP_PASS
// //     }
// // });

// // export async function sendOtpEmail(
// //     email: string,
// //     code: string,
// //     purpose: string
// // ) {
// //     await transporter.sendMail({
// //         from: process.env.SMTP_FROM,
// //         to: email,
// //         subject: "Brightness Institute - Verification OTP",
// //         html: `
// //       <h2>Brightness Institute</h2>
// //       <p>Your verification code is:</p>
// //       <h1>${code}</h1>
// //       <p>This OTP expires in 5 minutes.</p>
// //       <p>Purpose: ${purpose}</p>
// //     `
// //     });
// // }


// import nodemailer from "nodemailer";

// function createTransporter() {
//     const host = process.env.SMTP_HOST;
//     const port = Number(process.env.SMTP_PORT || 587);
//     const user = process.env.SMTP_USER;
//     const pass = process.env.SMTP_PASS;

//     if (!host || !user || !pass) {
//         throw new Error(
//             "SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured"
//         );
//     }

//     if (!Number.isInteger(port) || port < 1 || port > 65535) {
//         throw new Error("SMTP_PORT must be a valid port number");
//     }

//     return nodemailer.createTransport({
//         host,
//         port,
//         secure: port === 465,
//         auth: { user, pass }
//     });
// }

// export async function sendOtpEmail(
//     email: string,
//     otp: string,
//     purpose: string
// ) {
//     const transporter = createTransporter();

//     await transporter.sendMail({
//         from: process.env.SMTP_FROM || process.env.SMTP_USER,
//         to: email,
//         subject: `${purpose} OTP Verification`,
//         html: `
//             <h2>Your OTP Verification</h2>
//             <p>Your OTP is: <strong>${otp}</strong></p>
//             <p>This OTP expires in 5 minutes.</p>
//         `
//     });
// }


const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

interface BrevoResponse {
    messageId?: string;
}

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

export async function sendOtpEmail(
    email: string,
    otp: string,
    purpose: string
): Promise<void> {

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName =
        process.env.BREVO_SENDER_NAME || "Brightness Institute";

    if (!apiKey) {
        throw new Error("BREVO_API_KEY is missing");
    }

    if (!senderEmail) {
        throw new Error("BREVO_SENDER_EMAIL is missing");
    }

    const safeOtp = escapeHtml(otp);
    const safePurpose = escapeHtml(purpose);
    const safeSenderName = escapeHtml(senderName);

    const payload = {
        sender: {
            name: senderName,
            email: senderEmail
        },
        to: [
            {
                email
            }
        ],
        subject: `Brightness Institute - ${purpose} OTP`,
        textContent:
            `Your OTP is ${otp}. ` +
            `It expires in 5 minutes. Do not share it with anyone.`,
        htmlContent: `
            <!DOCTYPE html>
            <html>
            <body style="font-family:Arial,sans-serif;padding:20px;">
                <div style="max-width:500px;margin:auto;">
                    <h2>${safeSenderName}</h2>
                    <h3>${safePurpose} Verification</h3>

                    <p>Your verification OTP is:</p>

                    <h1 style="
                        color:#2563eb;
                        letter-spacing:8px;
                        font-size:32px;
                    ">
                        ${safeOtp}
                    </h1>

                    <p>This OTP is valid for 5 minutes.</p>

                    <p>Please do not share this OTP with anyone.</p>
                </div>
            </body>
            </html>
        `
    };

    const response = await fetch(BREVO_API_URL, {
        method: "POST",
        headers: {
            "accept": "application/json",
            "api-key": apiKey,
            "content-type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)
    });

    const responseText = await response.text();

    if (!response.ok) {
        console.error(
            "Brevo email API failed:",
            response.status,
            responseText
        );

        throw new Error(
            `Email delivery failed. Brevo returned HTTP ${response.status}`
        );
    }

    const result = responseText
        ? JSON.parse(responseText) as BrevoResponse
        : {};

    console.log(
        "OTP email accepted by Brevo:",
        result.messageId || "Message accepted"
    );
}
