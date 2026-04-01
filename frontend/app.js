// ================= LOCATION SYSTEM =================

// Load States
async function loadStates() {
    try {
        const res = await fetch("http://69.197.174.207:4000/api/locations/states");
        const result = await res.json();

        const states = result.data || result;

        const stateSelect = document.getElementById("state");

        stateSelect.innerHTML = "<option value=''>Select State</option>";

        states.forEach(s => {
            stateSelect.innerHTML += `<option value="${s}">${s}</option>`;
        });

    } catch (err) {
        console.error("STATE LOAD ERROR:", err);
    }
}

let houses = [];

async function loadHouses() {
    try {
        const res = await fetch("http://69.197.174.207:4000/api/houses");
        houses = await res.json();

        renderHouses(houses);

    } catch (err) {
        console.error("HOUSE LOAD ERROR:", err);
    }
}

// ================= LOCATION EVENTS =================

// When state changes → load LGAs
// document.getElementById("state").addEventListener("change", async function () {
//     const state = this.value;

//     if (!state) return;

//     try {
//         const res = await fetch(
//             `http://69.197.174.207:4000/api/locations/lgas/${encodeURIComponent(state)}`
//         );

//         const result = await res.json();
//         const lgas = result.data || result;

//         const lgaSelect = document.getElementById("lga");
//         const lcdaSelect = document.getElementById("lcda");

//         // Reset both LGA and LCDA
//         lgaSelect.innerHTML = "<option value=''>Select LGA</option>";
//         lcdaSelect.innerHTML = "<option value=''>Select Area</option>";

//         lgas.forEach(lga => {
//             lgaSelect.innerHTML += `<option value="${lga}">${lga}</option>`;
//         });

//     } catch (err) {
//         console.error("LGA LOAD ERROR:", err);
//     }
// });


// // ✅ LCDA FIX (THIS WAS YOUR MISSING PIECE)
// document.getElementById("lga").addEventListener("change", async function () {
//     const state = document.getElementById("state").value;
//     const lga = this.value;

//     if (!state || !lga) return;

//     try {
//         const res = await fetch(
//             `http://69.197.174.207:4000/api/locations/lcda/${encodeURIComponent(state)}/${encodeURIComponent(lga)}`
//         );

//         const areas = await res.json();

//         const lcdaSelect = document.getElementById("lcda");

//         lcdaSelect.innerHTML = "<option value=''>Select Area</option>";

//         if (!areas.length) {
//             lcdaSelect.innerHTML += `<option value="">No areas available</option>`;
//             return;
//         }

//         areas.forEach(area => {
//             lcdaSelect.innerHTML += `<option value="${area}">${area}</option>`;
//         });

//     } catch (err) {
//         console.error("LCDA LOAD ERROR:", err);
//     }
// });

// // When LGA changes → load LCDAs
// document.getElementById("lga").addEventListener("change", async function () {
//     const lga = this.value;

//     fetch(`http://69.197.174.207:4000/api/locations/lcda/${lga}`);
//     const result = await res.json();
//     const areas = result.data || result;

//     const lcdaSelect = document.getElementById("lcda");

//     lcdaSelect.innerHTML = "<option value=''>Select Area</option>";

//     areas.forEach(a => {
//         lcdaSelect.innerHTML += `<option value="${a}">${a}</option>`;
//     });
// });

// LOAD HOUSES
// function renderHouses(list) {
//     const container = document.getElementById("houseList");
//     container.innerHTML = "";

//     list.forEach(house => {
//         const images = house.images?.length
//             ? house.images
//             : ["https://via.placeholder.com/300"];

//         let currentIndex = 0;

//         const card = document.createElement("div");
//         card.className = "house-card";

//         card.innerHTML = `
//       <div class="slider">
//         <img src="${images[0]}" class="slider-img" />

//         <button class="prev">‹</button>
//         <button class="next">›</button>
//       </div>

//       <div class="content">
//         <h3>${house.title}</h3>
//         <p>📍 ${house.address}</p>
//         <p class="price">₦${Number(house.price).toLocaleString()}</p>
//       </div>
//     `;

//         const img = card.querySelector(".slider-img");

//         card.querySelector(".next").onclick = () => {
//             currentIndex = (currentIndex + 1) % images.length;
//             img.src = images[currentIndex];
//         };

//         card.querySelector(".prev").onclick = () => {
//             currentIndex = (currentIndex - 1 + images.length) % images.length;
//             img.src = images[currentIndex];
//         };

//         container.appendChild(card);
//     });
// }

function renderHouses(list) {
    const container = document.getElementById("houseList");
    container.innerHTML = "";

    list.forEach(house => {
        const isPremium = house.premium || false;

        container.innerHTML += `
      <div class="card">
        <img src="${house.images?.[0] || 'https://via.placeholder.com/300'}" />

        <p>₦${Number(house.price).toLocaleString()}</p>
        <p>${house.lga || ""}</p>

        ${isPremium
                ? `<button class="locked">🔒 Contact</button>`
                : `<button onclick="viewHouse('${house._id}')">View More</button>`
            }
      </div>
    `;
    });
}

//GPS ENGINE 
async function detectLocation() {
    if (!navigator.geolocation) {
        alert("GPS not supported");
        return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
        const userLat = pos.coords.latitude;
        const userLon = pos.coords.longitude;

        console.log("📍 User:", userLat, userLon);

        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${userLat}&lon=${userLon}&format=json`
            );

            const data = await res.json();

            const stateName = (data.address.state || "").toLowerCase();
            const cityName = (
                data.address.city ||
                data.address.town ||
                data.address.county ||
                ""
            ).toLowerCase();

            console.log("Detected:", stateName, cityName);

            // 🔥 NORMALIZER FUNCTION
            const normalize = (str) =>
                str.replace(/\s+/g, "").toLowerCase();

            // ================= MATCH STATE =================
            const stateSelect = document.getElementById("state");

            let matchedState = "";

            for (let option of stateSelect.options) {
                if (normalize(option.value).includes(normalize(stateName))) {
                    matchedState = option.value;
                    break;
                }
            }

            if (!matchedState) {
                alert("State not matched");
                return;
            }

            stateSelect.value = matchedState;
            stateSelect.dispatchEvent(new Event("change"));

            // ================= MATCH LGA =================
            setTimeout(() => {
                const lgaSelect = document.getElementById("lga");

                let matchedLGA = "";

                for (let option of lgaSelect.options) {
                    if (normalize(option.value).includes(normalize(cityName))) {
                        matchedLGA = option.value;
                        break;
                    }
                }

                if (matchedLGA) {
                    lgaSelect.value = matchedLGA;
                    lgaSelect.dispatchEvent(new Event("change"));
                } else {
                    console.warn("No LGA match for:", cityName);
                }

            }, 600);

            // ================= SORT HOUSES =================
            const sorted = houses
                .map(h => ({
                    ...h,
                    distance: getDistance(userLat, userLon, h.lat, h.lon)
                }))
                .sort((a, b) => a.distance - b.distance);

            renderHouses(sorted);

            alert("Showing nearest houses 📍");

        } catch (err) {
            console.error("GPS ERROR:", err);
            alert("Failed to detect location");
        }
    });
}

function buildSearchIndex(locations) {
    const list = [];

    Object.keys(locations).forEach(state => {
        const lgas = locations[state];

        Object.keys(lgas).forEach(lga => {
            const areas = lgas[lga];

            // push LGA
            list.push({
                label: `${lga}, ${state}`,
                state,
                lga,
                area: null
            });

            // push areas
            areas.forEach(area => {
                list.push({
                    label: `${area}, ${lga}, ${state}`,
                    state,
                    lga,
                    area
                });
            });
        });
    });

    return list;
}

const searchInput = document.getElementById("locationSearch");
const resultsBox = document.getElementById("searchResults");

let searchData = [];

// Load from backend
async function initSearch() {
    const res = await fetch("http://69.197.174.207:4000/api/locations/states");
    const states = await res.json();

    const all = {};

    for (const state of states) {
        const lgaRes = await fetch(`http://69.197.174.207:4000/api/locations/lgas/${state}`);
        const lgas = await lgaRes.json();

        all[state] = {};

        for (const lga of lgas) {
            const areaRes = await fetch(`http://69.197.174.207:4000/api/locations/lcda/${state}/${lga}`);
            const areas = await areaRes.json();

            all[state][lga] = areas;
        }
    }

    searchData = buildSearchIndex(all);
}

searchInput.addEventListener("input", function () {
    const value = this.value.toLowerCase();

    if (!value) {
        resultsBox.style.display = "none";
        return;
    }

    const matches = searchData
        .filter(item => item.label.toLowerCase().includes(value))
        .slice(0, 10);

    resultsBox.innerHTML = "";

    matches.forEach(item => {
        const div = document.createElement("div");
        div.className = "search-item";
        div.textContent = item.label;

        div.onclick = () => {
            document.getElementById("state").value = item.state;

            // trigger LGA load
            document.getElementById("state").dispatchEvent(new Event("change"));

            setTimeout(() => {
                document.getElementById("lga").value = item.lga;
                document.getElementById("lga").dispatchEvent(new Event("change"));

                if (item.area) {
                    setTimeout(() => {
                        document.getElementById("lcda").value = item.area;
                    }, 300);
                }
            }, 300);

            searchInput.value = item.label;
            resultsBox.style.display = "none";
        };

        resultsBox.appendChild(div);
    });

    resultsBox.style.display = "block";
});


//distance Function
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius (km)

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

async function searchHouses() {
    const state = document.getElementById("state").value;
    const lga = document.getElementById("lga").value;
    const lcda = document.getElementById("lcda").value;

    const params = new URLSearchParams();

    if (state) params.append("state", state);
    if (lga) params.append("lga", lga);
    if (lcda) params.append("lcda", lcda);

    const res = await fetch(
        `http://69.197.174.207:4000/api/houses?${params.toString()}`
    );

    const data = await res.json();

    renderHouses(data);
}




document.addEventListener("DOMContentLoaded", () => {

    loadStates();
    loadHouses();
    initSearch();

    const stateEl = document.getElementById("state");
    const lgaEl = document.getElementById("lga");

    if (!stateEl || !lgaEl) return;

    // STATE → LGA
    stateEl.addEventListener("change", async function () {
        const state = this.value;

        if (!state) return;

        const res = await fetch(
            `http://69.197.174.207:4000/api/locations/lgas/${encodeURIComponent(state)}`
        );

        const lgas = await res.json();

        const lcdaEl = document.getElementById("lcda");

        lgaEl.innerHTML = "<option value=''>Select LGA</option>";
        lcdaEl.innerHTML = "<option value=''>Select Area</option>";

        lgas.forEach(lga => {
            lgaEl.innerHTML += `<option value="${lga}">${lga}</option>`;
        });
    });

    // LGA → LCDA
    lgaEl.addEventListener("change", async function () {
        const state = stateEl.value;
        const lga = this.value;

        if (!state || !lga) return;

        const res = await fetch(
            `http://69.197.174.207:4000/api/locations/lcda/${encodeURIComponent(state)}/${encodeURIComponent(lga)}`
        );

        const areas = await res.json();

        const lcdaEl = document.getElementById("lcda");

        lcdaEl.innerHTML = "<option value=''>Select Area</option>";

        areas.forEach(area => {
            lcdaEl.innerHTML += `<option value="${area}">${area}</option>`;
        });
    });

});