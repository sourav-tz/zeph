export const otpEmailTemplate = (otp) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Zeph OTP Verification</title>
</head>
<body style="
  margin:0;
  padding:0;
  background:#f4f7fb;
  font-family: 'Segoe UI', Roboto, Arial, sans-serif;
">
  <table width="100%">
    <tr>
      <td align="center" style="padding:40px 10px;">
        <table style="
          background:#ffffff;
          border-radius:16px;
          box-shadow:0 10px 30px rgba(0,0,0,0.08);
          padding:32px;
          max-width:480px;
          width:100%;
        ">
          <tr>
            <td align="center">
              <h1 style="color:#16a34a;margin:0;">Zeph</h1>
              <p style="color:#6b7280;margin-top:4px;">
                Secure Login Verification
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 0;text-align:center;">
              <h2 style="color:#111827;">🔐 OTP Verification</h2>
              <p style="color:#374151;">
                Use the OTP below to sign in to your Zeph account.
              </p>

              <div style="
                margin:24px auto;
                display:inline-block;
                background:#f0fdf4;
                border:2px dashed #22c55e;
                color:#166534;
                font-size:36px;
                font-weight:700;
                letter-spacing:6px;
                padding:14px 28px;
                border-radius:14px;
              ">
                ${otp}
              </div>

              <p style="color:#6b7280;font-size:13px;">
                This OTP will expire in <b>10 minutes</b>.
              </p>
            </td>
          </tr>

          <tr>
            <td style="border-top:1px solid #e5e7eb;padding-top:16px;text-align:center;">
              <p style="font-size:12px;color:#9ca3af;">
                If you didn’t request this, ignore this email.
              </p>
              <p style="font-size:12px;color:#9ca3af;">
                © ${new Date().getFullYear()} Zeph
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;