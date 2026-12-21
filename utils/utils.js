export const generateOtp = () => {
  // CHANGE: 10000 ki jagah 100000 kia, ab hamesha 6 digit ka OTP banega
  // 100000 + 0 se 899999 = 100000 se 999999 tak
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export function getOtpHtml(otp) {
  return `<html>
    <head></head>
    <body>
      <h2>Your otp is</h2>
      <p>${otp}</p>
    </body>
  </html>`;
}
