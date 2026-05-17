const bdGeography = {
    "Barishal": ["Barishal Sadar", "Barguna", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
    "Dhaka": ["Dhaka Sadar", "Gopalganj", "Gazipur", "Narayanganj", "Tangail", "Faridpur"],
    "Chattogram": ["Chattogram Sadar", "Cox's Bazar", "Cumilla", "Feni", "Brahmanbaria", "Noakhali"],
    "Khulna": ["Khulna Sadar", "Jessore", "Satkhira", "Bagerhat", "Kushtia", "Jhenaidah"],
    "Rajshahi": ["Rajshahi Sadar", "Bogra", "Pabna", "Naogaon", "Natore", "Chapai Nawabganj"],
    "Sylhet": ["Sylhet Sadar", "Moulvibazar", "Habiganj", "Sunamganj"],
    "Rangpur": ["Rangpur Sadar", "Dinajpur", "Kurigram", "Gaibandha", "Nilphamari"],
    "Mymensingh": ["Mymensingh Sadar", "Netrokona", "Sherpur", "Jamalpur"]
};

// PRE-LOADED SAMPLE DATASETS
const sampleDonors = [
    { name: "Arif Rahman", age: "24", sex: "Male", blood: "A+", division: "Barishal", district: "Barishal Sadar", times: "4", phone: "01712345678", email: "arif@mail.com", img: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" },
    { name: "Sultana Kamal", age: "22", sex: "Female", blood: "O+", division: "Dhaka", district: "Dhaka Sadar", times: "2", phone: "01998765432", email: "sultana@mail.com", img: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" },
    { name: "Imran Hossain", age: "29", sex: "Male", blood: "B+", division: "Barishal", district: "Barishal Sadar", times: "9", phone: "01511223344", email: "imran@mail.com", img: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" }
];

let database = [];
let emergencyRequests = [];
let base64ImageString = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";

const searchBlood = document.getElementById('searchBlood');
const searchDivision = document.getElementById('searchDivision');
const searchDistrict = document.getElementById('searchDistrict');
const dDivision = document.getElementById('dDivision');
const dDistrict = document.getElementById('dDistrict');
const photoFileInput = document.getElementById('photoFile');
const avatarPreview = document.getElementById('avatarPreview');
const searchBtn = document.getElementById('searchBtn');
const radarScanContainer = document.getElementById('radarScanContainer');
const donorListFeed = document.getElementById('donorListFeed');
const searchBadgeStripContainer = document.getElementById('searchBadgeStripContainer');

document.addEventListener("DOMContentLoaded", () => {
    initLocationDropdowns();
    loadLocalDatabase(); 
    renderFeed(database);
    renderEmergencyFeed();
});

function switchProfileTab(tabName) {
    document.querySelectorAll('.p-nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tabHome').classList.add('hidden');
    document.getElementById('tabProfile').classList.add('hidden');
    document.getElementById('tabEmergency').classList.add('hidden');

    if(tabName === 'home') {
        document.getElementById('tabHome').classList.remove('hidden');
        document.querySelectorAll('.p-nav-btn')[0].classList.add('active');
    } else if(tabName === 'profile') {
        document.getElementById('tabProfile').classList.remove('hidden');
        document.querySelectorAll('.p-nav-btn')[1].classList.add('active');
    } else if(tabName === 'emergency') {
        document.getElementById('tabEmergency').classList.remove('hidden');
        document.querySelectorAll('.p-nav-btn')[2].classList.add('active');
    }
}

function initLocationDropdowns() {
    const divisions = Object.keys(bdGeography);
    divisions.forEach(div => {
        searchDivision.innerHTML += `<option value="${div}">${div}</option>`;
        dDivision.innerHTML += `<option value="${div}">${div}</option>`;
    });
    setupDropdownLogic(searchDivision, searchDistrict);
    setupDropdownLogic(dDivision, dDistrict);
}

function setupDropdownLogic(divEl, distEl) {
    divEl.addEventListener('change', function() {
        const selected = this.value;
        distEl.innerHTML = '<option value="">Select District</option>';
        if(selected && bdGeography[selected]) {
            distEl.disabled = false;
            bdGeography[selected].forEach(d => {
                distEl.innerHTML += `<option value="${d}">${d}</option>`;
            });
        } else {
            distEl.disabled = true;
        }
    });
}

function loadLocalDatabase() {
    const storedData = localStorage.getItem('globalDonorDatabase');
    if (storedData) {
        database = JSON.parse(storedData);
    } else {
        database = [...sampleDonors];
        localStorage.setItem('globalDonorDatabase', JSON.stringify(database));
    }
    
    const storedEmergency = localStorage.getItem('globalEmergencyRequests');
    if (storedEmergency) emergencyRequests = JSON.parse(storedEmergency);

    const session = localStorage.getItem('premiumDonorSession');
    if (session) activateProfileUI(JSON.parse(session));
}

// SEARCH ACTION WITH COUNTER STRIP
searchBtn.addEventListener('click', () => {
    const blood = searchBlood.value;
    const division = searchDivision.value;
    const district = searchDistrict.value;

    donorListFeed.classList.add('hidden');
    radarScanContainer.classList.remove('hidden');
    searchBadgeStripContainer.innerHTML = ''; 

    setTimeout(() => {
        const filtered = database.filter(item => {
            const matchBlood = blood === "" || item.blood === blood;
            const matchDivision = division === "" || item.division === division;
            const matchDistrict = district === "" || item.district === district;
            return matchBlood && matchDivision && matchDistrict;
        });

        radarScanContainer.classList.add('hidden');
        donorListFeed.classList.remove('hidden');

        if(blood || division || district) {
            searchBadgeStripContainer.innerHTML = `
                <div class="search-info-badge-strip">
                    <div>
                        <i class="fa-solid fa-circle-info" style="color:var(--accent); margin-right:6px;"></i>
                        Showing results for: 
                        ${blood ? `<span>Group: <b>${blood}</b></span>` : ''}
                        ${division ? `<span>Division: <b>${division}</b></span>` : ''}
                        ${district ? `<span>District: <b>${district}</b></span>` : ''}
                        — Found <b>${filtered.length}</b> matches
                    </div>
                    <button class="clear-filter-btn" onclick="resetSearchFilters()"><i class="fa-solid fa-xmark"></i> Clear</button>
                </div>
            `;
        }

        renderFeed(filtered, true); 
    }, 1200);
});

window.resetSearchFilters = function() {
    searchBlood.value = "";
    searchDivision.value = "";
    searchDistrict.innerHTML = '<option value="">Select District</option>';
    searchDistrict.disabled = true;
    searchBadgeStripContainer.innerHTML = '';
    renderFeed(database);
};

function renderFeed(dataset, animateReveal = false) {
    donorListFeed.innerHTML = '';
    document.getElementById('totalDonorCount').innerText = database.length;

    if(dataset.length === 0) {
        donorListFeed.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #9ca3af;">
                <i class="fa-solid fa-user-slash" style="font-size: 2.5rem; margin-bottom: 10px;"></i>
                <p style="font-weight:600;">No matching donors found in this selected criteria.</p>
            </div>`;
        return;
    }

    dataset.forEach(donor => {
        const waLink = `https://api.whatsapp.com/send?phone=${donor.phone}&text=Hello`;
        const el = document.createElement('div');
        el.className = `donor-card ${animateReveal ? 'animated-reveal-card' : ''}`;
        
        if (animateReveal) {
            el.style.border = "1px solid var(--success)";
        }

        el.innerHTML = `
            <div class="blood-tag">${donor.blood}</div>
            <img src="${donor.img}" alt="Profile">
            <h4>${donor.name}</h4>
            <div class="donor-location"><i class="fa-solid fa-location-dot" style="color:var(--primary);"></i> ${donor.district}, ${donor.division}</div>
            <div class="donor-meta">
                <div>Gender: <b>${donor.sex}</b></div>
                <div>Total Donated: <b>${donor.times} times</b></div>
            </div>
            <div class="action-buttons">
                <a href="tel:${donor.phone}" class="btn btn-call"><i class="fa-solid fa-phone"></i></a>
                <a href="${waLink}" target="_blank" class="btn btn-whatsapp"><i class="fa-brands fa-whatsapp"></i></a>
                <a href="mailto:${donor.email}" class="btn btn-email"><i class="fa-solid fa-envelope"></i></a>
            </div>
        `;
        donorListFeed.appendChild(el);
    });
}

function renderEmergencyFeed() {
    const container = document.getElementById('emergencyFeed');
    const titleBlock = document.getElementById('emergencyBoardTitle');
    container.innerHTML = '';
    if (emergencyRequests.length === 0) { titleBlock.classList.add('hidden'); return; }
    titleBlock.classList.remove('hidden');
}

document.getElementById('profileForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const profile = {
        name: document.getElementById('dName').value,
        age: document.getElementById('dAge').value,
        sex: document.getElementById('dSex').value,
        blood: document.getElementById('dBlood').value,
        division: document.getElementById('dDivision').value,
        district: document.getElementById('dDistrict').value,
        times: document.getElementById('dTimes').value,
        phone: document.getElementById('dPhone').value,
        email: document.getElementById('dEmail').value,
        img: base64ImageString
            };
            database.unshift(profile);
            localStorage.setItem('globalDonorDatabase', JSON.stringify(database));
            renderFeed(database);
            this.reset();
        });