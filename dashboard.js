// =======================
// ✅ CHECK LOGIN (UNCHANGED)
// =======================
const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
    alert("Please login first");
    window.location.href = "index.html";
}

// =======================
let selectedBlood = "";
const hospital = { lat: 12.9716, lon: 77.5946 };
let donors = [];
let filteredDonors = [];
let cancelled = false;

// =======================
// 🔍 FILTER DONORS (UNCHANGED)
// =======================
function filterDonors() {
    const val = document.getElementById("filterBlood").value;

    if (!val) {
        alert("Select blood group first");
        return;
    }

    selectedBlood = val;
    renderDonors();
}

// =======================
// 📡 LOAD DONORS (UNCHANGED)
// =======================
async function loadDonors() {
    try {
        const res = await fetch("/api/donors");

        if (res.ok) {
            const dbDonors = await res.json();

            donors = dbDonors.map(d => {
                let lat = 0;
                let lon = 0;

                if (d.locationUrl) {
                    const parts = d.locationUrl.split(',');

                    if (parts.length === 2) {
                        lat = parseFloat(parts[0]);
                        lon = parseFloat(parts[1]);
                    }
                }

                let status = d.status || "Available";
                if (cancelled && status === "Accepted") {
                    status = "Available";
                }

                return {
                    _id: d._id,
                    name: d.name,
                    phone: d.phone,
                    email: d.email,
                    blood: d.bloodGroup,
                    lastDonation: "Never",
                    locationUrl: d.locationUrl,
                    lat: lat,
                    lon: lon,
                    status: status
                };
            });
        }
    } catch (err) {
        console.warn("⚠ Backend not reachable", err);
    }

    renderDonors();
}

// =======================
// 📏 DISTANCE (UNCHANGED)
// =======================
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;

    return (R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)))).toFixed(2);
}

// =======================
// 📊 RENDER TABLE (UPDATED SAFELY)
// =======================
function renderDonors() {
    const table = document.getElementById("donorTable");

    const checkedBoxes = document.querySelectorAll(".donorCheck:checked");
    const checkedEmails = Array.from(checkedBoxes).map(cb => cb.getAttribute("data-email"));

    while (table.rows.length > 1) {
        table.deleteRow(1);
    }

    filteredDonors = donors.filter(d =>
        selectedBlood ? d.blood === selectedBlood : true
    );

    filteredDonors.forEach(d => {
        d.distance = getDistance(hospital.lat, hospital.lon, d.lat, d.lon);
    });

    filteredDonors.sort((a, b) => a.distance - b.distance);

    filteredDonors.forEach((d) => {
        const row = table.insertRow();

        // checkbox
        const checkCell = row.insertCell(0);
        const isChecked = checkedEmails.includes(d.email) ? "checked" : "";
        checkCell.innerHTML = `<input type="checkbox" class="donorCheck" data-email="${d.email}" ${isChecked}>`;

        const nameCell = row.insertCell(1);
        let locLink = `map.html?location=${encodeURIComponent(d.locationUrl)}`;
        nameCell.innerHTML = `<a href="${locLink}">${d.name}</a>`;

        row.insertCell(2).innerText = d.phone;
        row.insertCell(3).innerText = d.blood;
        row.insertCell(4).innerText = d.lastDonation;
        row.insertCell(5).innerText = d.distance + " km";

        const statusCell = row.insertCell(6);

        // =======================
// ✅ ONLY NEW ADDITION BELOW
// =======================

        if (d.status === "Accepted") {
            statusCell.innerHTML = `
                <span style="color:green;">Accepted</span><br>
                <button onclick="trackDonor('${d._id}')"
                    style="margin-top:5px;padding:5px 10px;background:blue;color:white;">
                    Track Live
                </button>
            `;
        }
        else if (d.status === "Email Sent") {
            statusCell.innerHTML = `<span style="color:orange;">Email Sent</span>`;
        } 
        else {
            statusCell.innerHTML = `<span style="color:green;">Available</span>`;
        }
    });
}

// =======================
// 🚨 SEND REQUEST (UNCHANGED)
// =======================
async function sendRequest() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }

    const checkboxes = document.querySelectorAll(".donorCheck:checked");
    let selectedDonors = [];

    checkboxes.forEach(cb => {
        const email = cb.getAttribute("data-email");

        const donor = filteredDonors.find(d => d.email === email);

        if (donor) {
            selectedDonors.push(donor);
        }
    });

    if (selectedDonors.length === 0) {
        alert("Select donors first");
        return;
    }

    console.log("✅ Correct donors:", selectedDonors);

    try {
        const res = await fetch("/send-emergency", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                donors: selectedDonors,
                requester: {
                    name: currentUser.name || "A RedBridge User",
                    email: currentUser.email || "N/A",
                    phone: currentUser.phone || "N/A"
                }
            })
        });

        const data = await res.json();

        if (data.success) {
            selectedDonors.forEach(d => d.status = "SMS Sent");

            alert(`🚨 SMS sent to ${selectedDonors.length} donors`);
            renderDonors();
        } else {
            alert("Failed to send SMS");
        }

    } catch (err) {
        console.error(err);
        alert("Server error");
    }
}

// =======================
// 📍 TRACK DONOR (NEW SAFE)
// =======================
function trackDonor(id) {
    window.location.href = `map.html?donor=${id}`;
}

// =======================
// ❌ CANCEL REQUEST
// =======================
async function cancelRequest() {
    try {
        // Send a request to the server to reset all donor statuses in MongoDB
        const res = await fetch("/api/donors/reset", {
            method: "POST"
        });

        if (res.ok) {
            cancelled = false; // Reset local flag since DB is cleared

            // Uncheck all checkboxes
            const checkboxes = document.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(cb => cb.checked = false);

            // Clear filter
            const filter = document.getElementById("filterBlood");
            if (filter) filter.value = "";

            // Reload donors
            await loadDonors();

            alert("Request cancelled and donor statuses reset successfully!");
        } else {
            alert("Failed to cancel request on the server");
        }
    } catch (err) {
        console.error("❌ Cancel request error:", err);
        alert("Server error when cancelling request");
    }
}

// =======================
// 🚪 LOGOUT (UNCHANGED)
// =======================
function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}

// =======================
loadDonors();
setInterval(loadDonors, 3000); // Live tracking update
