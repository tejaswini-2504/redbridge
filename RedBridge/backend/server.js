const express = require('express');
// Load environment variables from .env if present
require('dotenv').config();
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const nodemailer = require('nodemailer');

const Donor = require('./models/Donor');

const app = express();
const PORT = 5000;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= SERVE FRONTEND =================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.use(express.static(path.join(__dirname, '../frontend')));

// ================= MONGODB CONNECTION =================
const MONGO_URI = sanitizeEnv(process.env.MONGO_URI) || "mongodb://localhost:27017/redbridge";

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Successfully connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ================= GLOBAL USER LOCATION =================
let currentUserLocation = { lat: null, lng: null };

// ================= LIVE DONOR LOCATION =================
let liveDonorLocation = { lat: null, lng: null };

// Helper to sanitize env variables (stripping quotes and semicolons)
function sanitizeEnv(val) {
    if (!val) return val;
    let clean = val.trim();
    if (clean.endsWith(';')) {
        clean = clean.slice(0, -1).trim();
    }
    if ((clean.startsWith('"') && clean.endsWith('"')) || (clean.startsWith("'") && clean.endsWith("'"))) {
        clean = clean.slice(1, -1).trim();
    }
    return clean;
}

// ================= FAST2SMS SMS SETUP =================
const FAST2SMS_API_KEY = sanitizeEnv(process.env.FAST2SMS_API_KEY) || null;

// ================= PUBLIC BASE URL =================
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL ? sanitizeEnv(process.env.PUBLIC_BASE_URL).replace(/\/$/, '') : null;

// ================= EMAIL (Nodemailer) =================
const EMAIL_USER = sanitizeEnv(process.env.EMAIL_USER) || null;
const EMAIL_PASS = sanitizeEnv(process.env.EMAIL_PASS) || null;

let transporter = null;
try {
    if (EMAIL_USER && EMAIL_PASS) {
        transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASS
            },
            tls: {
                rejectUnauthorized: false
            }
        });
        console.log('✅ Email transporter configured');
        // Verify transporter (async) to surface auth errors early
        transporter.verify().then(() => {
            console.log('✅ Email transporter verified (ready to send)');
        }).catch(err => {
            console.warn('⚠ Email transporter verification failed:', err && err.message ? err.message : err);
        });
    } else {
        console.warn('⚠ Email credentials missing: EMAIL_USER or EMAIL_PASS not set');
    }
} catch (err) {
    console.error('❌ Failed to configure email transporter:', err.message);
    transporter = null;
}

// Default delay minutes for donor email
const delayMinutes = parseInt(process.env.DONOR_EMAIL_DELAY_MINUTES || "5");

// Helper to clean Indian phone numbers safely
function cleanIndianPhone(phone) {
    if (!phone) return "";
    let clean = phone.trim().replace(/[\s-]/g, '');
    if (clean.startsWith('+91')) {
        clean = clean.slice(3);
    } else if (clean.startsWith('91') && clean.length > 10) {
        clean = clean.slice(2);
    }
    return clean;
}

function buildPublicUrl(req, path) {
    if (PUBLIC_BASE_URL) {
        console.log('[info] PUBLIC_BASE_URL used:', PUBLIC_BASE_URL);
        return `${PUBLIC_BASE_URL}${path}`;
    }

    console.warn('[warning] PUBLIC_BASE_URL not configured');
    return `http://${req.get('host')}${path}`;
}

// Helper to send Quick SMS via Fast2SMS (route "q")
async function sendFast2SMS(phone, message) {
    const cleanPhone = cleanIndianPhone(phone);
    // Replace '+' with '%2B' to bypass Fast2SMS URL-decoding bugs on their backend
    const encodedMessage = message.replace(/\+/g, '%2B');
    console.log(`📱 [Fast2SMS] Attempting to send SMS to ${cleanPhone}: "${encodedMessage}"`);
    
    try {
        const response = await axios.post("https://www.fast2sms.com/dev/bulkV2", {
            route: "q",
            message: encodedMessage,
            numbers: cleanPhone
        }, {
            headers: {
                "authorization": FAST2SMS_API_KEY,
                "Content-Type": "application/json"
            }
        });
        
        console.log("✅ [Fast2SMS] Response:", response.data);
        if (response.data && response.data.return === false) {
            throw new Error(`Fast2SMS API error: ${response.data.message || "Unknown error"}`);
        }
        return response.data;
    } catch (error) {
        console.error("❌ [Fast2SMS] Error sending SMS:", error.response ? error.response.data : error.message);
        throw error;
    }
}

// Helper to send OTP via Fast2SMS (route "otp")
async function sendFast2SMSOTP(phone, otp) {
    const cleanPhone = cleanIndianPhone(phone);
    console.log(`🔑 [Fast2SMS] Attempting to send OTP ${otp} to ${cleanPhone}`);
    
    try {
        const response = await axios.post("https://www.fast2sms.com/dev/bulkV2", {
            route: "otp",
            variables_values: otp,
            numbers: cleanPhone
        }, {
            headers: {
                "authorization": FAST2SMS_API_KEY,
                "Content-Type": "application/json"
            }
        });
        
        console.log("✅ [Fast2SMS] OTP Response:", response.data);
        if (response.data && response.data.return === false) {
            throw new Error(`Fast2SMS API error: ${response.data.message || "Unknown error"}`);
        }
        return response.data;
    } catch (error) {
        console.error("❌ [Fast2SMS] Error sending OTP:", error.response ? error.response.data : error.message);
        throw error;
    }
}

// ================= NEW HELPER: sendSMS (Fast2SMS via axios) =================
async function sendSMS(phone, message) {
    const cleanPhone = cleanIndianPhone(phone);
    console.log(`📲 [sendSMS] Sending alert SMS to ${cleanPhone}`);

    try {
        const payload = {
            route: "q",
            message: message,
            language: "english",
            flash: 0,
            numbers: cleanPhone
        };

        const res = await axios.post("https://www.fast2sms.com/dev/bulkV2", payload, {
            headers: {
                authorization: FAST2SMS_API_KEY,
                "Content-Type": "application/json"
            },
            timeout: 10000
        });

        console.log('✅ [sendSMS] Fast2SMS response:', res.data);
        if (res.data && res.data.return === false) {
            return { success: false, error: `Fast2SMS API error: ${res.data.message || "Unknown error"}` };
        }
        return { success: true, data: res.data };
    } catch (err) {
        console.error('❌ [sendSMS] Error sending SMS:', err.response ? err.response.data : err.message);
        return { success: false, error: err.response ? err.response.data : err.message };
    }
}

// ================= NEW HELPER: sendEmail (Nodemailer) =================
async function sendEmail(to, subject, html) {
    if (!transporter) {
        console.warn('⚠ [sendEmail] Transporter not configured. Skipping email to', to);
        return { success: false, error: 'transporter-not-configured' };
    }

    try {
        const info = await transporter.sendMail({
            from: EMAIL_USER,
            to,
            subject,
            html
        });

        console.log('✅ [sendEmail] Email sent to', to, info && info.messageId ? `messageId=${info.messageId}` : '');
        return { success: true, info };
    } catch (err) {
        console.error('❌ [sendEmail] Error sending email to', to, err && err.message ? err.message : err);
        return { success: false, error: err && err.message ? err.message : err };
    }
}

// ================= HELPER: DISTANCE =================
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return (R * c).toFixed(2);
}

// ================= LOGIN =================
app.post('/login', (req, res) => {
    const { email, role, lat, lng } = req.body;

    if (!email || !role || lat == null || lng == null) {
        return res.json({ success: false, message: "Missing fields" });
    }

    currentUserLocation.lat = parseFloat(lat);
    currentUserLocation.lng = parseFloat(lng);

    console.log("📍 User location saved:", currentUserLocation);

    res.json({ success: true });
});

// ================= OTP STORE =================
const otpStore = new Map(); // key: phone, value: { otp, expiresAt }

// ================= SEND OTP =================
app.post("/api/auth/send-otp", async (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ success: false, message: "Phone number is required" });
    }
    
    const cleanPhone = cleanIndianPhone(phone);
    if (cleanPhone.length !== 10 || isNaN(cleanPhone)) {
        return res.status(400).json({ success: false, message: "Invalid 10-digit Indian phone number" });
    }
    
    // Generate secure 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry
    
    otpStore.set(cleanPhone, { otp, expiresAt });
    
    console.log(`\n🔑 [OTP BACKEND LOG]`);
    console.log(`📱 Phone: ${cleanPhone}`);
    console.log(`🔑 Generated OTP: ${otp}`);
    console.log(`⏰ Expires at: ${new Date(expiresAt).toLocaleTimeString()}\n`);
    
    try {
        // Send OTP via Fast2SMS
        await sendFast2SMSOTP(cleanPhone, otp);
        
        res.json({ 
            success: true, 
            message: "OTP sent successfully!",
            otp: otp // Return OTP in response so frontend can show a mock alert for ease of local testing
        });
    } catch (err) {
        console.warn("⚠️ Fast2SMS failed, but proceeding with mock flow in console. Details:", err.message);
        
        // Still return success for mock local testing with the generated OTP logged in the console
        res.json({ 
            success: true, 
            message: "OTP sent (Mock Mode, check terminal console)!", 
            otp: otp 
        });
    }
});

// ================= VERIFY OTP =================
app.post("/api/auth/verify-otp", (req, res) => {
    const { phone, otp, lat, lng } = req.body;
    
    if (!phone || !otp || lat == null || lng == null) {
        return res.status(400).json({ success: false, message: "Missing required fields (phone, otp, lat, lng)" });
    }
    
    const cleanPhone = cleanIndianPhone(phone);
    const record = otpStore.get(cleanPhone);
    
    if (!record) {
        return res.status(400).json({ success: false, message: "OTP not requested or expired" });
    }
    
    if (Date.now() > record.expiresAt) {
        otpStore.delete(cleanPhone);
        return res.status(400).json({ success: false, message: "OTP has expired" });
    }
    
    if (record.otp !== otp.trim()) {
        return res.status(400).json({ success: false, message: "Incorrect OTP code" });
    }
    
    // Success: clear OTP
    otpStore.delete(cleanPhone);
    
    // Save user location just like `/login`
    currentUserLocation.lat = parseFloat(lat);
    currentUserLocation.lng = parseFloat(lng);
    
    console.log(`✅ [OTP VERIFIED] Phone: ${cleanPhone}, Location saved:`, currentUserLocation);
    
    res.json({ 
        success: true, 
        message: "OTP verified successfully!",
        email: cleanPhone + "@redbridge.com" 
    });
});

// ================= REGISTER DONOR =================
app.post('/api/donors', async (req, res) => {
    try {
        const { name, phone, email, bloodGroup, locationUrl } = req.body;

        if (!name || !phone || !email || !bloodGroup || !locationUrl) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const existingDonor = await Donor.findOne({
            $or: [{ phone }, { email }]
        });

        if (existingDonor) {
            return res.status(400).json({
                message: 'Donor already exists'
            });
        }

        const newDonor = new Donor({
            name,
            phone,
            email,
            bloodGroup,
            locationUrl
        });

        await newDonor.save();

        res.status(201).json({
            message: 'Donor registered successfully',
            donor: newDonor
        });

    } catch (error) {
        console.error("❌ Error registering donor:", error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// ================= GET DONORS =================
app.get('/api/donors', async (req, res) => {
    try {
        const donors = await Donor.find().sort({ createdAt: -1 });

        const userLat = currentUserLocation.lat;
        const userLng = currentUserLocation.lng;

        const updatedDonors = donors.map(donor => {

            let distance = "0.00";

            if (userLat !== null && userLng !== null && donor.locationUrl) {
                try {
                    const parts = donor.locationUrl.split(',');

                    if (parts.length === 2) {
                        const lat = parseFloat(parts[0].trim());
                        const lng = parseFloat(parts[1].trim());

                        if (!isNaN(lat) && !isNaN(lng)) {
                            distance = calculateDistance(userLat, userLng, lat, lng);
                        }
                    }
                } catch (err) {}
            }

            return {
                ...donor._doc,
                distance: distance
            };
        });

        res.json(updatedDonors);

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// ================= RESET STATUS =================
app.post("/api/donors/reset", async (req, res) => {
    try {
        await Donor.updateMany({ status: 'Accepted' }, { $set: { status: 'Available', ambulanceRequested: false, pickedUp: false } });
        res.json({ success: true, message: "Statuses reset" });
    } catch (error) {
        console.error("❌ Error resetting:", error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ================= SEND SMS =================
app.post("/send-emergency", async (req, res) => {
    const { donors, requester } = req.body;

    const requesterName = requester && requester.name ? requester.name : "A RedBridge User";
    const requesterEmail = requester && requester.email ? requester.email : "N/A";
    const requesterPhone = requester && requester.phone ? requester.phone : "N/A";

    try {
        if (!donors || donors.length === 0) {
            return res.status(400).json({ success: false });
        }

        for (let d of donors) {
            const donorFromDB = await Donor.findById(d._id);

            if (!donorFromDB || !donorFromDB.phone) {
                console.log("❌ Donor phone missing");
                continue;
            }

            console.log("📱 Sending SMS to:", donorFromDB.phone);
            console.log("Donor ID:", donorFromDB._id);

            const donorLink = buildPublicUrl(req, `/live.html?donor=${donorFromDB._id}`);
            console.log("Generated donor URL:", donorLink);
            console.log("Donor ID:", donorFromDB._id);
            const smsMessage = `🩸 *URGENT BLOOD DONATION REQUEST* 🩸

📢 A donor is urgently required for **Blood Group ${donorFromDB.bloodGroup}**.

📍 Kindly share your live location immediately using the link below:
🔗 ${donorLink}

🙏 Your quick support can help save a precious life.
🤝 Thank you for your kindness and cooperation.`;

            // Send via Fast2SMS (existing message)
            try {
                await sendFast2SMS(donorFromDB.phone, smsMessage);
            } catch (smsErr) {
                console.warn('⚠ [send-emergency] donor SMS send failed, continuing with email flow:', smsErr && smsErr.message ? smsErr.message : smsErr);
            }

            // ------------------
            // Additional donor alert SMS (required)
            // ------------------
            const alertSMS = `🚨 RedBridge Alert\n\nA patient urgently needs your blood group. Your response today could save a precious life.\n\nTap below if you can help:\n${donorLink}\n\nThank you for being someone's hope.`;
            sendSMS(donorFromDB.phone, alertSMS).then(r => {
                if (!r.success) console.warn('⚠ [donor-alert-sms] failed for', donorFromDB.phone, r.error);
            }).catch(err => console.error('❌ [donor-alert-sms] unexpected error:', err));

            const declineLink = buildPublicUrl(req, `/decline-request?donor=${donorFromDB._id}`);
            console.log('[Email] Accept URL:', donorLink);
            console.log('[Email] Decline URL:', declineLink);
            console.log('[Email] Donor ID:', donorFromDB._id);

            // ------------------
            // Schedule delayed email to donor (non-blocking)
            // ------------------
            const emailSubject = "🚨 RedBridge Emergency – Someone Needs Your Help";
            const emailHtml = `
                <html>
                <body style="margin:0;padding:0;background:#fce8e8;font-family:'Segoe UI',Arial,sans-serif;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fce8e8;padding:20px;">
                        <tr>
                            <td align="center">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(220,53,69,0.15);">
                                    <tr>
                                        <td style="background:linear-gradient(135deg,#dc3545 0%,#c82333 100%);color:#ffffff;padding:32px 24px 24px;text-align:center;">
                                            <h1 style="margin:0 0 8px;font-size:28px;font-weight:700;letter-spacing:0.5px;">❤️ A Life is Waiting for Your Kindness</h1>
                                            <div style="display:inline-block;background:#ffffff;color:#c62828;padding:10px 18px;border-radius:25px;font-weight:bold;font-size:18px;margin:15px 0 12px;">
                                                🩸 Blood Group Needed: ${donorFromDB.bloodGroup}
                                            </div>
                                            <p style="margin:0;font-size:14px;opacity:0.95;">Your blood type matches a patient in need</p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:32px 24px;">
                                            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333333;">Dear Donor,</p>
                                            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#444444;">A patient fighting for life has been matched with your blood group (<strong>${donorFromDB.bloodGroup}</strong>). At this moment, your decision can become someone's hope, someone's family, and someone's second chance at life.</p>
                                            
                                            <!-- Requester Details Box -->
                                            <div style="background:#f9f9f9; border-left:4px solid #dc3545; padding:16px; margin:20px 0; border-radius:4px; font-size:14px; color:#555555; line-height:1.6;">
                                                <h4 style="margin:0 0 8px; color:#0f172a; font-weight:700; font-size:15px;">👤 Requester Contact Details:</h4>
                                                <strong>Name:</strong> ${requesterName}<br>
                                                <strong>Phone:</strong> ${requesterPhone}<br>
                                                <strong>Email:</strong> ${requesterEmail}
                                            </div>

                                            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#444444;">If you are available, please accept this request and share your live location so our team can coordinate quickly.</p>
                                            <p style="margin:0 0 28px;font-size:15px;line-height:1.7;color:#dc3545;font-weight:600;">Every minute matters. Your generosity today could become someone's tomorrow.</p>
                                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                                                <tr>
                                                    <td align="center" style="padding-bottom:12px;">
                                                        <a href="${donorLink}" style="display:inline-block;width:100%;max-width:100%;background:linear-gradient(135deg,#dc3545 0%,#c82333 100%);color:#ffffff;text-decoration:none;padding:18px 20px;border-radius:10px;font-weight:bold;font-size:16px;transition:all 0.3s;">🩸 Yes, I Can Help</a>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td align="center">
                                                        <a href="${declineLink}" style="display:inline-block;width:100%;max-width:100%;background:#e8e8e8;color:#666666;text-decoration:none;padding:18px 20px;border-radius:10px;font-weight:bold;font-size:16px;transition:all 0.3s;">🙏 Unable to Donate This Time</a>
                                                    </td>
                                                </tr>
                                            </table>
                                            <p style="margin:0 0 8px;font-size:14px;color:#777777;line-height:1.6;">Thank you for being part of RedBridge.</p>
                                            <p style="margin:0;font-size:14px;color:#777777;font-style:italic;">Heroes don't always wear capes—sometimes, they simply choose to donate blood.</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
            `;

            try {
                if (!donorFromDB.email) {
                    console.warn('⚠ [delayed-email] donor email missing for', donorFromDB._id);
                } else {
                    setTimeout(() => {
                        sendEmail(donorFromDB.email, emailSubject, emailHtml).then(result => {
                            if (!result.success) {
                                console.warn('⚠ [delayed-email] failed for', donorFromDB.email, result.error);
                            }
                        }).catch(err => console.error('❌ [delayed-email] unexpected error:', err));
                    }, delayMinutes * 60 * 1000);
                    console.log(`🕒 Scheduled email to ${donorFromDB.email} in ${delayMinutes} minute(s)`);
                }
            } catch (schedErr) {
                console.error('❌ Error scheduling email:', schedErr);
            }
        }

        res.json({ success: true });

    } catch (err) {
        console.error("🔥 SMS ERROR:", err);
        res.status(500).json({ success: false });
    }
});

// ================= DECLINE REQUEST PAGE =================
app.get('/decline-request', (req, res) => {
    const donorId = req.query.donor;
    res.send(`<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Request Declined</title>
    <style>
        body { margin: 0; font-family: Arial, sans-serif; background: #f8f9fa; color: #333; }
        .container { max-width: 600px; margin: 60px auto; padding: 24px; background: #ffffff; border-radius: 14px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); text-align: center; }
        h1 { margin-bottom: 16px; color: #dc3545; }
        p { margin: 0; font-size: 16px; color: #555; }
        .note { margin-top: 18px; font-size: 14px; color: #777; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Request Declined</h1>
        <p>Thank you. You have declined this donation request.</p>
        <p class="note">Donor ID: ${donorId ? donorId : 'N/A'}</p>
    </div>
</body>
</html>`);
});

// ================= NOTIFY OTHER CONTACTED DONORS =================
async function notifyOtherDonors(acceptedDonor) {
    try {
        // Find other donors whose status indicates they were contacted (SMS Sent, Email Sent, etc.)
        const otherDonors = await Donor.find({
            _id: { $ne: acceptedDonor._id },
            status: { $in: ['SMS Sent', 'Email Sent', 'Contacted'] }
        });

        console.log(`📣 accepted request cascade: notifying ${otherDonors.length} other contacted donors.`);

        const subject = "❤️ RedBridge Update – Thank You For Your Response!";
        const emailHtml = `
            <html>
            <body style="margin:0;padding:0;background:#fef2f2;font-family:'Segoe UI',Arial,sans-serif;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fef2f2;padding:20px;">
                    <tr>
                        <td align="center">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(220,38,38,0.05);">
                                <tr>
                                    <td style="background:linear-gradient(135deg,#16a34a 0%,#15803d 100%);color:#ffffff;padding:32px 24px;text-align:center;">
                                        <h1 style="margin:0 0 8px;font-size:26px;font-weight:700;letter-spacing:0.5px;">❤️ Thank You for Your Willingness to Help!</h1>
                                        <p style="margin:0;font-size:14px;opacity:0.95;">A donor has accepted the request</p>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:32px 24px;">
                                        <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333333;">Dear Lifesaver,</p>
                                        <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#444444;">We wanted to express our deepest gratitude for your readiness to help. A donor has already accepted the emergency request and is currently coordinating with the patient.</p>
                                        <div style="background:#f0fdf4;border-left:4px solid #16a34a;padding:15px;border-radius:8px;margin:20px 0;">
                                            <p style="margin:0;font-size:15px;color:#14532d;font-weight:600;line-height:1.5;">✨ "Your willingness to donate is a testament to your kindness. Even though another donor accepted first, your response means the world to us."</p>
                                        </div>
                                        <p style="margin:0 0 20px;font-size:15px;line-height:1.7;color:#444444;">We will keep you updated on future requirements. Thank you for being a hero in our community!</p>
                                        <p style="margin:0;font-size:14px;color:#777777;font-weight:600;">Warm regards,<br>Team RedBridge</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;

        for (let donor of otherDonors) {
            // Send SMS
            const smsMessage = `❤️ RedBridge Update: Thank you for your willingness to help! Another donor has accepted the emergency request. Your support is deeply appreciated!`;
            sendSMS(donor.phone, smsMessage).catch(err => console.error("❌ SMS error:", err));

            // Send Email
            if (donor.email) {
                sendEmail(donor.email, subject, emailHtml).catch(err => console.error("❌ Email error:", err));
            }

            // Reset their status to "Available"
            donor.status = 'Available';
            await donor.save();
        }

    } catch (err) {
        console.error("❌ Error in notifyOtherDonors:", err);
    }
}

// ================= LIVE LOCATION (UPDATED SAFELY) =================
app.post("/update-location", async (req, res) => {
    const { lat, lng, donorId } = req.body;

    try {
        liveDonorLocation = { lat, lng };

        console.log("🚑 Live donor location:", liveDonorLocation);

        // ✅ NEW: update DB ONLY if donorId exists
        if (donorId) {
            const donor = await Donor.findById(donorId);

            if (donor) {
                const wasAccepted = donor.status === "Accepted";
                donor.locationUrl = `${lat},${lng}`;
                donor.status = "Accepted"; // OPTIONAL (won’t break anything)
                
                await donor.save();

                if (!wasAccepted) {
                    notifyOtherDonors(donor);
                }
            }
        }

        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

// ================= NEW API (FOR LIVE MAP ONLY) =================
app.get("/get-donor/:id", async (req, res) => {
    try {
        const donor = await Donor.findById(req.params.id);
        res.json(donor);
    } catch {
        res.status(500).json({ error: "Error fetching donor" });
    }
});

// ================= UPDATE AMBULANCE LOCATION =================
app.post("/update-ambulance-location", async (req, res) => {
    const { lat, lng, donorId } = req.body;
    try {
        if (donorId) {
            const donor = await Donor.findById(donorId);
            if (donor) {
                donor.ambulanceLat = lat;
                donor.ambulanceLng = lng;
                await donor.save();
            }
        }
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});


// ================= OLD LIVE LOCATION (UNCHANGED) =================
app.get("/live-location", (req, res) => {
    res.json(liveDonorLocation);
});

// ================= NEW API: MANUAL AMBULANCE REQUEST =================
app.post("/request-ambulance", async (req, res) => {
    const { donorId } = req.body;

    try {
        if (!donorId) {
            return res.status(400).json({ success: false, message: "Missing donorId" });
        }

        const donor = await Donor.findById(donorId);

        if (!donor) {
            return res.status(404).json({ success: false, message: "Donor not found" });
        }

        if (!donor.phone) {
            return res.status(400).json({ success: false, message: "Donor phone not found" });
        }

        // ✅ CHECK: Already requested?
        if (donor.ambulanceRequested) {
            return res.json({ success: true, message: "Already requested" });
        }

        const ambulanceLink = `http://${req.get('host')}/ambulance.html?donor=${donor._id}`;

        const smsMessage = `🚑 AMBULANCE REQUIRED! Blood Group: ${donor.bloodGroup}, Donor Phone: ${donor.phone}. Track & Navigate: ${ambulanceLink}. Proceed immediately.`;

        // Send Fast2SMS SMS to ambulance driver's phone
        await sendFast2SMS("9110481624", smsMessage);

        // ✅ SET: Mark as requested
        donor.ambulanceRequested = true;
        await donor.save();

        console.log("🚑 Ambulance requested for donor:", donor._id);

        res.json({ success: true, message: "Ambulance requested successfully" });

    } catch (err) {
        console.error("❌ Ambulance request error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ================= NEW API: PICKUP DONOR =================
app.post("/pickup-donor", async (req, res) => {
    const { donorId } = req.body;

    try {
        if (!donorId) {
            return res.status(400).json({ success: false, message: "Missing donorId" });
        }

        const donor = await Donor.findById(donorId);

        if (!donor) {
            return res.status(404).json({ success: false, message: "Donor not found" });
        }

        donor.pickedUp = true;
        await donor.save();

        console.log("🚑 Donor picked up:", donor._id);

        res.json({ success: true, message: "Donor pickup confirmed" });

    } catch (err) {
        console.error("❌ Pickup error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ================= NEW API: UNDO PICKUP =================
app.post("/undo-pickup", async (req, res) => {
    const { donorId } = req.body;

    try {
        if (!donorId) {
            return res.status(400).json({ success: false, message: "Missing donorId" });
        }

        const donor = await Donor.findById(donorId);

        if (!donor) {
            return res.status(404).json({ success: false, message: "Donor not found" });
        }

        donor.pickedUp = false;
        await donor.save();

        console.log("❌ Donor pickup reverted:", donor._id);

        res.json({ success: true, message: "Donor pickup reverted" });

    } catch (err) {
        console.error("❌ Undo pickup error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ================= NEW API: POLICE ALERT =================
app.post("/send-police-alert", async (req, res) => {
    const { donorId } = req.body;
    try {
        if (!donorId) {
            return res.status(400).json({ success: false, message: "Missing donorId" });
        }
        
        const donorFromDB = await Donor.findById(donorId);
        if (!donorFromDB || !donorFromDB.locationUrl) {
           return res.status(404).json({ success: false, message: "Donor or location not found" });
        }
        
        const link = `http://${req.get('host')}/police.html?donor=${donorId}`;
        
        // Route message based on pickup status
        let routeMessage = "";
        if (donorFromDB.pickedUp) {
            routeMessage = "Ambulance transporting donor to hospital";
        } else {
            routeMessage = "Ambulance going to donor";
        }
        
        const message = `🚨 Emergency Traffic Clearance Required! ${routeMessage}. Please clear traffic immediately. Track live: ${link}`;
        
        // Send Fast2SMS SMS to police control/traffic phone
        await sendFast2SMS("9110481624", message);
        
        res.json({ success: true, message: "Police notified successfully" });
    } catch (err) {
        console.error("❌ Police alert error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ================= TEST EMAIL =================
app.get("/test-email", async (req, res) => {
    try {
        await transporter.sendMail({
            from: "Nithinsrnithinsr22@gmail.com",
            to: "Nithinsrnithinsr22@gmail.com",
            subject: "Test Email",
            text: "Working ✅"
        });

        res.send("✅ Email sent");
    } catch (err) {
        console.error(err);
        res.send("❌ Email failed");
    }
});

// ================= SERVER =================
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});