import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-analytics.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    sendEmailVerification 
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

// 🔥 Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAVcr02feEbrRlyTfJueDxphUQGYbXLQa8",
  authDomain: "ambulance-1079a.firebaseapp.com",
  projectId: "ambulance-1079a",
  storageBucket: "ambulance-1079a.firebasestorage.app",
  messagingSenderId: "120148771174",
  appId: "1:120148771174:web:223bac94db934a75ed48a7",
  measurementId: "G-WMFPW7FFRE"
};

// 🔥 Init Firebase
const app = initializeApp(firebaseConfig);
getAnalytics(app);
const auth = getAuth(app);

// ================= LOCAL STORAGE =================
let users = JSON.parse(localStorage.getItem("users")) || [];

// ================= VALIDATION =================
function isValidEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
}

// ================= REGISTER =================
window.registerUser = async function () {
    const registerEmailEl = document.getElementById("registerEmail");
    const registerPasswordEl = document.getElementById("registerPassword");
    const registerNameEl = document.getElementById("registerName");
    const registerPhoneEl = document.getElementById("registerPhone");
    const confirmPasswordEl = document.getElementById("registerConfirmPassword");

    const email = registerEmailEl ? registerEmailEl.value.trim() : document.getElementById("loginEmail").value.trim();
    const password = registerPasswordEl ? registerPasswordEl.value.trim() : document.getElementById("loginPassword").value.trim();
    const name = registerNameEl ? registerNameEl.value.trim() : "";
    const phone = registerPhoneEl ? registerPhoneEl.value.trim() : "";

    if (!email || !password) {
        alert("⚠️ Fill all fields");
        return;
    }

    if (confirmPasswordEl && password !== confirmPasswordEl.value.trim()) {
        alert("❌ Passwords do not match");
        return;
    }

    if (!isValidEmail(email)) {
        alert("❌ Invalid email format");
        return;
    }

    if (password.length < 6) {
        alert("❌ Password must be at least 6 characters");
        return;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);

        alert("✅ Registered! Check your email (Inbox/Spam)");

        const user = { email, name, phone, role: "user" };
        users.push(user);
        localStorage.setItem("users", JSON.stringify(users));

        if (typeof window.switchTab === "function") {
            window.switchTab("email");
        }

    } catch (error) {
        console.error(error);

        if (error.code === "auth/email-already-in-use") {
            alert("⚠️ Email already registered. Try login.");
        } else {
            alert(error.message);
        }
    }
};

// ================= LOGIN (🔥 FIXED WITH LOCATION) =================
window.loginUser = async function () {
    console.log("🔥 Login clicked");

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    if (!email || !password) {
        alert("⚠️ Fill all fields");
        return;
    }

    if (!isValidEmail(email)) {
        alert("❌ Enter valid email");
        return;
    }

    try {
        // ✅ Firebase login
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        if (!userCredential.user.emailVerified) {
            alert("⚠️ Please verify your email first (check spam)");
            return;
        }

        console.log("✅ Firebase login success");

        // ✅ GET LOCATION
        if (!navigator.geolocation) {
            alert("❌ Geolocation not supported");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {

                const lat = position.coords.latitude;
                const lng = position.coords.longitude;

                console.log("📍 LOCATION:", lat, lng);

                // ✅ SEND TO BACKEND
                await fetch("/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        role: "user",
                        lat,
                        lng
                    })
                });

                // ✅ STORE USER
                localStorage.setItem("currentUser", JSON.stringify({ email }));
                localStorage.setItem("currentRole", "user");

                alert("✅ Login successful!");

                // ✅ REDIRECT AFTER LOCATION
                window.location.href = "dashboard.html";

            },
            (error) => {
                console.error("❌ Location error:", error);
                alert("🚫 Please enable location access");
            }
        );

    } catch (error) {
        console.error(error);

        if (error.code === "auth/user-not-found") {
            alert("❌ User not found");
        } else if (error.code === "auth/wrong-password") {
            alert("❌ Wrong password");
        } else if (error.code === "auth/invalid-credential") {
            alert("❌ Invalid email or password");
        } else {
            alert(error.message);
        }
    }
};

// ================= DONOR REGISTER =================
window.registerDonor = async function () {
    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const bloodGroup = document.getElementById("bloodGroup").value;
    let locationUrl = document.getElementById("locationUrl").value;

    if (!name || !phone || !email || !bloodGroup || !locationUrl) {
        alert("⚠️ Fill all fields");
        return;
    }

    if (locationUrl.includes("maps.app.goo.gl")) {
        alert("⚠️ Please use GPS button instead of Google Maps link");
        return;
    }

    const payload = { name, phone, email, bloodGroup, locationUrl };

    try {
        const response = await fetch("/api/donors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            alert("✅ Donor registered!");

            const user = { name, phone, email, bloodGroup, locationUrl, role: 'donor' };
            users.push(user);
            localStorage.setItem("users", JSON.stringify(users));

        } else {
            alert("❌ " + data.message);
        }

    } catch (error) {
        console.error(error);
        alert("❌ Server error");
    }
};

// ================= GPS =================
window.getLocation = function () {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                const locationValue = `${lat},${lon}`;

                document.getElementById("location").innerText =
                    `Latitude: ${lat}, Longitude: ${lon}`;

                document.getElementById("locationUrl").value = locationValue;
            },
            () => {
                alert("❌ Location permission denied");
            }
        );
    } else {
        alert("❌ Geolocation not supported");
    }
};

// ================= TAB SWITCHING =================
window.switchLoginTab = function (tabName) {
    console.log("🔄 Switching login tab to:", tabName);
    
    // Remove active class from all buttons and panels
    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(panel => panel.classList.remove("active"));
    
    // Add active class to corresponding button and panel
    const tabs = ["email", "phone", "direct"];
    const index = tabs.indexOf(tabName);
    
    if (index !== -1) {
        const buttons = document.querySelectorAll(".tab-btn");
        if (buttons[index]) buttons[index].classList.add("active");
        
        const panel = document.getElementById(`${tabName}-login-panel`);
        if (panel) panel.classList.add("active");
    }
};

// ================= PHONE NUMBER OTP FLOW =================
window.sendOTP = async function () {
    const phoneInput = document.getElementById("loginPhone");
    const phone = phoneInput.value.trim();
    
    if (!phone) {
        alert("⚠️ Please enter a phone number");
        return;
    }
    
    if (phone.length !== 10 || isNaN(phone)) {
        alert("❌ Enter a valid 10-digit Indian phone number");
        return;
    }
    
    try {
        const response = await fetch("/api/auth/send-otp", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ phone })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Show OTP entry field
            document.getElementById("otp-phone-input-group").style.display = "none";
            document.getElementById("otp-verify-group").style.display = "block";
            
            // Sleek developer/tester notification displaying mock OTP
            setTimeout(() => {
                alert(`✉️ [MOCK SMS NOTIFICATION]\n\nRecipient: +91 ${phone}\nMessage: Fast2SMS OTP Code: ${data.otp}\n\n👉 Enter: ${data.otp} to log in!`);
            }, 400);
            
        } else {
            alert("❌ " + (data.message || "Failed to send OTP"));
        }
    } catch (error) {
        console.error("❌ Send OTP Error:", error);
        alert("❌ Server connection error");
    }
};

window.verifyOTP = function () {
    const phone = document.getElementById("loginPhone").value.trim();
    const otp = document.getElementById("loginOTP").value.trim();
    
    if (!otp || otp.length !== 6) {
        alert("⚠️ Please enter a 6-digit OTP code");
        return;
    }
    
    if (!navigator.geolocation) {
        alert("❌ Geolocation not supported by your browser");
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            try {
                const response = await fetch("/api/auth/verify-otp", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ phone, otp, lat, lng })
                });
                
                const data = await response.json();
                
                if (response.ok && data.success) {
                    // Set current user session
                    localStorage.setItem("currentUser", JSON.stringify({ email: data.email, phone: phone }));
                    localStorage.setItem("currentRole", "user");
                    
                    alert("✅ Phone OTP verified successfully!");
                    window.location.href = "dashboard.html";
                } else {
                    alert("❌ Verification failed: " + (data.message || "Invalid OTP"));
                }
            } catch (error) {
                console.error("❌ Verify OTP Error:", error);
                alert("❌ Server connection error");
            }
        },
        (error) => {
            console.error("❌ Location access denied:", error);
            alert("🚫 Location access is required to verify OTP and load the donor map.");
        }
    );
};

window.resetOTPForm = function () {
    document.getElementById("otp-phone-input-group").style.display = "block";
    document.getElementById("otp-verify-group").style.display = "none";
    document.getElementById("loginOTP").value = "";
};

// ================= DIRECT LOGIN FLOW =================
window.loginDirectly = function () {
    console.log("🚀 Requesting instant guest access");
    
    if (!navigator.geolocation) {
        alert("❌ Geolocation not supported by your browser");
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            console.log("📍 Location acquired for Direct Login:", lat, lng);
            
            try {
                const response = await fetch("/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: "guest@redbridge.com",
                        role: "user",
                        lat,
                        lng
                    })
                });
                
                const data = await response.json();
                
                if (response.ok && data.success) {
                    localStorage.setItem("currentUser", JSON.stringify({ email: "guest@redbridge.com", name: "Guest User" }));
                    localStorage.setItem("currentRole", "user");
                    
                    alert("✅ Logged in successfully as Guest!");
                    window.location.href = "dashboard.html";
                } else {
                    alert("❌ Direct login failed");
                }
            } catch (error) {
                console.error("❌ Direct Login Error:", error);
                alert("❌ Server connection error");
            }
        },
        (error) => {
            console.error("❌ Location access denied:", error);
            alert("🚫 Location access is required for Direct Login to determine nearby donors.");
        }
    );
};