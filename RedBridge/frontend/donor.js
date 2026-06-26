// ==================== DONOR SEARCH & DISPLAY ==================== 

function getFriendlyLocation(coord) {
    if (!coord) return "N/A";
    const clean = coord.trim();
    if (clean === "12.9716,77.5946" || clean.startsWith("12.9716")) return "Indiranagar, Bangalore";
    if (clean === "12.9724,77.6025" || clean.startsWith("12.9724")) return "Koramangala, Bangalore";
    if (clean === "12.9789,77.6009" || clean.startsWith("12.9789")) return "HSR Layout, Bangalore";
    if (clean === "12.9699,77.5960" || clean.startsWith("12.9699")) return "Whitefield, Bangalore";
    if (clean === "12.9660,77.6078" || clean.startsWith("12.9660")) return "Marathahalli, Bangalore";
    if (isNaN(clean.charAt(0))) return clean;
    return `Coords: ${clean}`;
}

let allDonors = [];
let filteredDonors = [];
let currentPage = 1;
const doorsPerPage = 6;

// Initialize
async function initDonors() {
    try {
        const res = await fetch("/api/donors");
        if (res.ok) {
            allDonors = await res.json();
        }
    } catch (err) {
        console.warn("⚠ Backend not reachable, using sample data");
        // Sample data for demonstration
        allDonors = [
            {
                _id: "1",
                name: "Rahul Sharma",
                bloodGroup: "A+",
                email: "rahul@example.com",
                phone: "9876543210",
                locationUrl: "12.9716,77.5946",
                lastDonation: "2 months ago"
            },
            {
                _id: "2",
                name: "Priya Patel",
                bloodGroup: "O+",
                email: "priya@example.com",
                phone: "9123456789",
                locationUrl: "12.9724,77.6025",
                lastDonation: "1 month ago"
            },
            {
                _id: "3",
                name: "Amit Verma",
                bloodGroup: "B+",
                email: "amit@example.com",
                phone: "9987654321",
                locationUrl: "12.9789,77.6009",
                lastDonation: "3 weeks ago"
            },
            {
                _id: "4",
                name: "Sneha Reddy",
                bloodGroup: "AB+",
                email: "sneha@example.com",
                phone: "9001122334",
                locationUrl: "12.9699,77.5960",
                lastDonation: "1 month ago"
            },
            {
                _id: "5",
                name: "Vikram Singh",
                bloodGroup: "O+",
                email: "vikram@example.com",
                phone: "8899001122",
                locationUrl: "12.9660,77.6078",
                lastDonation: "2 months ago"
            }
        ];
    }
    
    filteredDonors = [...allDonors];
    renderDonors();
}

// Filter donors
function filterDonors() {
    const bloodGroup = document.getElementById("filterBlood")?.value || "";
    
    filteredDonors = allDonors.filter(donor => {
        if (bloodGroup && donor.bloodGroup !== bloodGroup) return false;
        return true;
    });
    
    currentPage = 1;
    renderDonors();
}

// Calculate distance (Haversine formula)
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

// Render donor cards/rows
function renderDonors() {
    const container = document.getElementById("donorsContainer");
    const countElement = document.getElementById("donorCount");
    
    if (!container) return;
    
    // Sort by distance
    const userLocation = { lat: 12.9716, lon: 77.5946 }; // Default to Bangalore
    
    filteredDonors.forEach(donor => {
        if (donor.locationUrl) {
            const [lat, lon] = donor.locationUrl.split(',').map(parseFloat);
            donor.distance = getDistance(userLocation.lat, userLocation.lon, lat, lon);
        } else {
            donor.distance = 0;
        }
    });
    
    filteredDonors.sort((a, b) => a.distance - b.distance);
    
    countElement.textContent = `(${filteredDonors.length})`;
    
    // Pagination
    const totalPages = Math.ceil(filteredDonors.length / doorsPerPage);
    const startIdx = (currentPage - 1) * doorsPerPage;
    const endIdx = startIdx + doorsPerPage;
    const pageDonors = filteredDonors.slice(startIdx, endIdx);
    
    // Render list rows
    container.innerHTML = pageDonors.map(donor => {
        // Status pill styling
        let statusHtml = '';
        if (donor.status === 'Accepted') {
            statusHtml = `<span style="display: inline-block; background: #DBEAFE; color: #1E40AF; padding: 0.35rem 0.85rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600;">Accepted</span>`;
        } else if (donor.status === 'SMS Sent' || donor.status === 'Email Sent') {
            statusHtml = `<span style="display: inline-block; background: #FEF3C7; color: #92400E; padding: 0.35rem 0.85rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600;">Contacted</span>`;
        } else {
            statusHtml = `<span style="display: inline-block; background: #D1FAE5; color: #065F46; padding: 0.35rem 0.85rem; border-radius: 999px; font-size: 0.85rem; font-weight: 600;">Available</span>`;
        }

        // Action button
        let actionBtn = '';
        if (donor.status === 'Accepted') {
            actionBtn = `<button onclick="window.location.href='map.html?donor=${donor._id}'" style="background-color: #10B981; color: white; border: none; padding: 0.6rem 1.2rem; border-radius: 10px; font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: all 0.2s;">🚑 Track Live</button>`;
        } else {
            actionBtn = `<button onclick="contactDonor('${donor._id}', '${donor.phone}')" style="background-color: #DC2626; color: white; border: none; padding: 0.6rem 1.5rem; border-radius: 10px; font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 0.9rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(220, 38, 38, 0.15);">Contact</button>`;
        }

        const avatarLetter = donor.name ? donor.name.charAt(0) : 'D';

        return `
        <div class="donor-row animate-slide-up" style="display: flex; align-items: center; justify-content: space-between; background: white; padding: 1.25rem 1.5rem; border-radius: 16px; border: 1px solid #E2E8F0; margin-bottom: 1rem; box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.02); transition: all 0.2s ease;">
            
            <div style="display: flex; align-items: center; gap: 1.25rem; flex: 1;">
                <!-- Checkbox for selection -->
                <input type="checkbox" class="donor-checkbox" data-id="${donor._id}" style="width: 20px; height: 20px; accent-color: #DC2626; cursor: pointer; margin-right: 0.25rem;">

                <!-- Avatar -->
                <div style="width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg, #FCA5A5 0%, #EF4444 100%); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.3rem; box-shadow: 0 4px 10px rgba(239, 68, 68, 0.12); flex-shrink: 0;">
                    ${avatarLetter}
                </div>

                <!-- Info -->
                <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <span style="font-size: 1.15rem; font-weight: 700; color: #0F172A; font-family: 'Outfit', sans-serif;">${donor.name}</span>
                        <span style="font-size: 1.1rem; font-weight: 800; color: #DC2626; font-family: 'Outfit', sans-serif;">${donor.bloodGroup}</span>
                    </div>
                    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; font-size: 0.88rem; color: #64748B;">
                        <span>📞 ${donor.phone}</span>
                        <span>📍 ${donor.locationUrl ? `<a href="map.html?location=${encodeURIComponent(donor.locationUrl)}" style="color: #DC2626; text-decoration: underline; font-weight: 500;">${getFriendlyLocation(donor.locationUrl)}</a>` : 'N/A'}</span>
                        <span style="color: #10B981; font-weight: 600;">📏 ${donor.distance || '0'} km away</span>
                    </div>
                </div>
            </div>

            <!-- Status and Action -->
            <div style="display: flex; align-items: center; gap: 1.5rem;">
                ${statusHtml}
                ${actionBtn}
            </div>

        </div>
        `;
    }).join('');
    
    // Pagination controls
    const paginationContainer = document.getElementById("paginationContainer");
    if (paginationContainer) {
        let html = '';
        
        if (currentPage > 1) {
            html += `<button class="btn btn-outline btn-sm" onclick="previousPage()">← Previous</button>`;
        }
        
        for (let i = 1; i <= totalPages; i++) {
            if (i === currentPage) {
                html += `<button class="btn btn-primary btn-sm" style="min-width: 40px;">${i}</button>`;
            } else if (i <= 3 || i > totalPages - 2 || (i >= currentPage - 1 && i <= currentPage + 1)) {
                html += `<button class="btn btn-outline btn-sm" onclick="goToPage(${i})" style="min-width: 40px;">${i}</button>`;
            } else if (i === 4 || i === totalPages - 3) {
                html += `<span style="padding: 0 0.5rem;">...</span>`;
            }
        }
        
        if (currentPage < totalPages) {
            html += `<button class="btn btn-outline btn-sm" onclick="nextPage()">Next →</button>`;
        }
        
        paginationContainer.innerHTML = html;
    }
}

// Pagination
function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        renderDonors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function nextPage() {
    const totalPages = Math.ceil(filteredDonors.length / doorsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        renderDonors();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function goToPage(page) {
    currentPage = page;
    renderDonors();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Contact donor
async function contactDonor(donorId, phone) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }
    
    const donor = allDonors.find(d => d._id === donorId);
    if (!donor) {
        alert("Donor not found");
        return;
    }
    
    // Check if guest logged in session
    let requesterPhone = currentUser.phone || "N/A";
    if (currentUser.email === "guest@redbridge.com") {
        const promptPhone = prompt("📞 Donor Contact\nPlease enter your phone number so the donor can contact you back:");
        if (promptPhone === null) return; // cancelled
        const clean = promptPhone.trim().replace(/[\s-]/g, '');
        let phoneDigits = clean;
        if (phoneDigits.startsWith('+91')) {
            phoneDigits = phoneDigits.slice(3);
        } else if (phoneDigits.startsWith('91') && phoneDigits.length > 10) {
            phoneDigits = phoneDigits.slice(2);
        }
        phoneDigits = phoneDigits.replace(/\D/g, '');
        if (phoneDigits.length === 10) {
            requesterPhone = phoneDigits;
        } else {
            alert("❌ Please enter a valid 10-digit Indian phone number.");
            return;
        }
    }

    try {
        const res = await fetch("/send-emergency", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                donors: [donor],
                requester: {
                    name: currentUser.name || (currentUser.email === "guest@redbridge.com" ? "Guest User" : "A RedBridge User"),
                    email: currentUser.email || "N/A",
                    phone: requesterPhone
                }
            })
        });

        const data = await res.json();

        if (res.ok && data.success) {
            alert(`🚨 Request successfully sent to donor ${donor.name} via SMS and Email!`);
            donor.status = "SMS Sent";
            renderDonors();
        } else {
            alert("❌ Failed to send request: " + (data.message || "Unknown error"));
        }
    } catch (err) {
        console.error(err);
        alert("❌ Server error when sending request");
    }
}

// Bulk send selected request
async function sendSelectedRequest() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }

    const checkedBoxes = document.querySelectorAll(".donor-checkbox:checked");
    if (checkedBoxes.length === 0) {
        alert("⚠️ Please select at least one donor using the checkboxes.");
        return;
    }

    const selectedIds = Array.from(checkedBoxes).map(cb => cb.getAttribute("data-id"));
    const selectedDonors = allDonors.filter(d => selectedIds.includes(d._id));

    if (confirm(`Are you sure you want to send emergency request notifications to ${selectedDonors.length} selected donor(s)?`)) {
        // Check if guest logged in session
        let requesterPhone = currentUser.phone || "N/A";
        if (currentUser.email === "guest@redbridge.com") {
            const promptPhone = prompt("📞 Donor Contact\nPlease enter your phone number so the donor(s) can contact you back:");
            if (promptPhone === null) return; // cancelled
            const clean = promptPhone.trim().replace(/[\s-]/g, '');
            let phoneDigits = clean;
            if (phoneDigits.startsWith('+91')) {
                phoneDigits = phoneDigits.slice(3);
            } else if (phoneDigits.startsWith('91') && phoneDigits.length > 10) {
                phoneDigits = phoneDigits.slice(2);
            }
            phoneDigits = phoneDigits.replace(/\D/g, '');
            if (phoneDigits.length === 10) {
                requesterPhone = phoneDigits;
            } else {
                alert("❌ Please enter a valid 10-digit Indian phone number.");
                return;
            }
        }

        try {
            const res = await fetch("/send-emergency", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    donors: selectedDonors,
                    requester: {
                        name: currentUser.name || (currentUser.email === "guest@redbridge.com" ? "Guest User" : "A RedBridge User"),
                        email: currentUser.email || "N/A",
                        phone: requesterPhone
                    }
                })
            });

            const data = await res.json();

            if (res.ok && data.success) {
                alert(`🚨 Emergency request successfully sent to ${selectedDonors.length} donor(s) via SMS and Email!`);
                selectedDonors.forEach(d => {
                    d.status = "SMS Sent";
                });
                checkedBoxes.forEach(cb => cb.checked = false);
                renderDonors();
            } else {
                alert("❌ Failed to send request: " + (data.message || "Unknown error"));
            }
        } catch (err) {
            console.error(err);
            alert("❌ Server error when sending request");
        }
    }
}

// View profile
function viewProfile(donorId) {
    const donor = allDonors.find(d => d._id === donorId);
    if (donor) {
        alert(`${donor.name}\nBlood Group: ${donor.bloodGroup}\nPhone: ${donor.phone}\nLast Donation: ${donor.lastDonation}`);
    }
}

// Old function for backward compatibility
function registerDonor() {
    const name = document.getElementById("dname")?.value;
    const phone = document.getElementById("dphone")?.value;
    const blood = document.getElementById("dblood")?.value;
    const lastDonation = document.getElementById("lastDonation")?.value;

    if (!name || !phone || !blood) {
        alert("Fill all fields");
        return;
    }

    const donor = {
        name,
        phone,
        bloodGroup: blood,
        lastDonation: lastDonation || "Never",
        locationUrl: "12.9716,77.5946",
        _id: Date.now().toString()
    };

    fetch("/api/donors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(donor)
    })
    .then(res => res.json())
    .then(data => {
        alert("Donor registered successfully!");
        window.location.href = "index.html";
    })
    .catch(err => {
        console.error(err);
        alert("Error registering donor");
    });
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", initDonors);

// Refresh donor list
window.refreshDonors = async function() {
    await initDonors();
    alert("🔄 Donors list refreshed!");
};

// Cancel active emergency requests
window.cancelEmergencyRequests = async function() {
    if (confirm("Are you sure you want to cancel the emergency request and reset all donor statuses?")) {
        try {
            const res = await fetch("/api/donors/reset", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }
            });
            const data = await res.json();
            if (res.ok && data.success) {
                alert("✅ Active emergency requests successfully cancelled!");
                await initDonors(); // refresh list
            } else {
                alert("❌ Failed to cancel request: " + (data.message || "Unknown error"));
            }
        } catch (err) {
            console.error(err);
            alert("❌ Server connection error while cancelling request");
        }
    }
};