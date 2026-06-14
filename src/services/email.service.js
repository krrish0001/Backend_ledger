require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});


// Function to send email
const sendEmail = async (to, subject, text, html) => {
    try {
      const info = await transporter.sendMail({
        from: `"Backend-ledger" <${process.env.EMAIL_USER}>`, // sender address
        to, // list of receivers
        subject, // Subject line
        text, // plain text body
        html, // html body
      });
  
      console.log('Message sent: %s', info.messageId);
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    } catch (error) {
      console.error('Error sending email:', error);
    }
  };


  

 



async function sendRegistrationEmail(userEmail, name) {
    const subject = 'Welcome to Backend Ledger';

    const text = `Hello ${name},

Thank you for registering with Backend Ledger.

Your account has been created successfully, and you can now start managing your financial records, transactions, and ledger entries securely.

If you have any questions, feel free to contact our support team.

Best regards,
Backend Ledger Team`;

    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Welcome to Backend Ledger!</h2>

            <p>Hello <strong>${name}</strong>,</p>

            <p>
                Thank you for registering with Backend Ledger.
            </p>

            <p>
                Your account has been created successfully, and you can now
                manage your financial records, transactions, and ledger entries
                securely from one place.
            </p>

            <p>
                If you have any questions, feel free to contact our support team.
            </p>

            <p>
                Best regards,<br>
                <strong>Backend Ledger Team</strong>
            </p>
        </div>
    `;

    await sendEmail(userEmail, subject, text, html);
}


async function sendTransactionCompletedEmail(
    userEmail,
    name,
    toAccount,
    amount
) {
    const subject = "Transaction Completed Successfully";

    const text = `Hello ${name},

Your transaction has been completed successfully.

Transaction Details:
- Transaction ID: ${transactionId}
- Amount: ${amount}

Thank you for using Backend Ledger.

Best regards,
Backend Ledger Team`;

    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2 style="color: #28a745;">Transaction Completed</h2>

            <p>Hello <strong>${name}</strong>,</p>

            <p>
                We are pleased to inform you that your transaction has been completed successfully.
            </p>

            <div style="background: #f4f4f4; padding: 15px; border-radius: 5px;">
                <p><strong>Transaction ID:</strong> ${transactionId}</p>
                <p><strong>Amount:</strong> ${amount}</p>
            </div>

            <p>
                Thank you for using Backend Ledger.
            </p>

            <p>
                Best regards,<br>
                <strong>Backend Ledger Team</strong>
            </p>
        </div>
    `;

    await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailedEmail(
    userEmail,
    name,
    transactionId,
    amount,
    reason = "Unknown error"
) {
    const subject = "Transaction Failed";

    const text = `Hello ${name},

Unfortunately, your transaction could not be processed.

Transaction Details:
- Transaction ID: ${transactionId}
- Amount: ${amount}
- Reason: ${reason}

Please review the details and try again. If the issue persists, contact our support team.

Best regards,
Backend Ledger Team`;

    const html = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2 style="color: #dc3545;">Transaction Failed</h2>

            <p>Hello <strong>${name}</strong>,</p>

            <p>
                Unfortunately, your transaction could not be completed.
            </p>

            <div style="background: #fef2f2; padding: 15px; border-radius: 5px; border-left: 4px solid #dc3545;">
                <p><strong>Transaction ID:</strong> ${transactionId}</p>
                <p><strong>Amount:</strong> ${amount}</p>
                <p><strong>Reason:</strong> ${reason}</p>
            </div>

            <p>
                Please review the details and try again. If the issue persists,
                feel free to contact our support team.
            </p>

            <p>
                Best regards,<br>
                <strong>Backend Ledger Team</strong>
            </p>
        </div>
    `;

    await sendEmail(userEmail, subject, text, html);
}

  
module.exports = {
    sendRegistrationEmail,
    sendTransactionCompletedEmail,
    sendTransactionFailedEmail,
    
    sendEmail,
    transporter
};
 