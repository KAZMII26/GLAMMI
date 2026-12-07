function getUsers() {
    return JSON.parse(localStorage.getItem("glammiUsers")) || [];
}

function saveUsers(users) {
    // Never store passwords in localStorage
    users.forEach(user => {
        delete user.password;
    });

    localStorage.setItem("glammiUsers", JSON.stringify(users));
}

function getCurrentUser() {
    const username = localStorage.getItem("glammiCurrentUser");

    if (!username) return null;

    return getUsers().find(user => user.username === username) || null;
}

function saveCurrentUser(updatedUser) {
    const users = getUsers();

    const index = users.findIndex(
        user => user.username === updatedUser.username
    );

    if (index !== -1) {
        users[index] = updatedUser;
        saveUsers(users);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }
}


// ------------------------------------------
// 2. REGISTRATION
// ------------------------------------------

const registerForm = document.getElementById("register-form");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const username = document.getElementById("register-username").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    if (!name || !username || !email || !password) {
        alert("Please fill in all the fields.");
        return;
    }

    if (!/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(name)) {
        alert("Please enter a valid name.");
        return;
    }

    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
        alert("Username must be 3–20 characters and contain only letters, numbers, and underscores.");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }

    if (password.length < 6) {
        alert("Your password must contain at least 6 characters.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                full_name: name,
                username: username,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        // Create local application data for the new user
        const newUser = {
            user_id: data.user_id,
            name: name,
            username: username,
            email: email,
            styleProfile: {},
            wardrobe: [],
            outfits: [],
            planner: [],
            favourites: []
        };

        const users = getUsers();

        users.push(newUser);
        saveUsers(users);

        localStorage.setItem("glammiCurrentUser", username);

        registerForm.reset();

        alert("Welcome to GLAMMI! Let's discover your personal style.");

        loadStyleForm();
        showPage("style-setup-page");

    } catch (error) {
        console.log(error);
        alert("Unable to connect to GLAMMI server. Please try again.");
    }
});




// ------------------------------------------
// 3. LOGIN
// ------------------------------------------

const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;

    if (!username || !password) {
        alert("Please enter your username and password.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        const account = data.user;

        // Retrieve existing local application data
        const users = getUsers();

        let user = users.find(
            item => item.username.toLowerCase() === account.username.toLowerCase()
        );

        // Create a local profile if this is the user's first login
        if (!user) {
            user = {
                styleProfile: {},
                wardrobe: [],
                outfits: [],
                planner: [],
                favourites: []
            };

            users.push(user);
        }

        // Update account information from MySQL
        user.user_id = account.user_id;
        user.name = account.full_name;
        user.username = account.username;
        user.email = account.email;

        saveUsers(users);

        localStorage.setItem("glammiCurrentUser", user.username);

        loginForm.reset();

        if (!user.styleProfile || Object.keys(user.styleProfile).length === 0) {
            loadStyleForm();
            showPage("style-setup-page");
        } else {
            openApp();
        }

    } catch (error) {
        console.log(error);
        alert("Unable to connect to GLAMMI server. Please try again.");
    }
});


// ------------------------------------------
// 4. PERSONAL STYLE SETUP
// ------------------------------------------

function loadStyleForm() {
    const user = getCurrentUser();

    if (!user) return;

    const profile = user.styleProfile || {};

    const fields = [
        "gender",
        "body-shape",
        "height",
        "skin-tone",
        "undertone",
        "preferred-fit",
        "style-preference",
        "favourite-colour"
    ];

    fields.forEach(id => {
        const field = document.getElementById(id);

        if (field && profile[id]) {
            field.value = profile[id];
        }
    });
}


// Handle Style DNA form submission
const styleForm = document.getElementById("style-form");

styleForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user) {
        alert("Please log in first.");
        return;
    }

    const profile = {};

    const fields = [
        "gender",
        "body-shape",
        "height",
        "skin-tone",
        "undertone",
        "preferred-fit",
        "style-preference",
        "favourite-colour"
    ];

    fields.forEach(id => {
        const field = document.getElementById(id);

        if (field) {
            profile[id] = field.value;
        }
    });

    user.styleProfile = profile;

    saveCurrentUser(user);

    alert("Your Style DNA has been saved!");

    openApp();
});


// Skip Style DNA setup
function skipStyleSetup() {
    openApp();
}



// 5. OPEN MAIN APPLICATION
function openApp() {
    const user = getCurrentUser();

    if (!user) {
        showPage("welcome-page");
        return;
    }

    showPage("app-page");

    document.getElementById("dashboard-name").textContent = user.name;
    document.getElementById("topbar-username").textContent = user.name;

    showSection("dashboard");

    renderDiscover();
    renderDashboardInspiration();
    renderWardrobe();
    renderPlanner();
    renderFavourites();
    renderProfile();
    renderOutfitCategories();
    renderOutfitItems();
    renderStyleSuggestions();
}


// ------------------------------------------
// 6. MAIN NAVIGATION
// ------------------------------------------

function showSection(sectionId) {
    document.querySelectorAll(".app-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const section = document.getElementById(sectionId);

    if (section) {
        section.classList.add("active");
    }

    const activeLink = document.querySelector(
        `.nav-link[data-section="${sectionId}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    const headings = {
        dashboard: "Your Style Space",
        "match-outfit": "Match Your Outfit",
        discover: "Discover Your Style",
        "style-search": "Find Your Look",
        wardrobe: "My Wardrobe",
        planner: "Outfit Planner",
        favourites: "Your Favourites",
        profile: "My Profile"
    };

    const heading = document.getElementById("section-heading");

    if (heading) {
        heading.textContent = headings[sectionId] || "GLAMMI";
    }

    if (sectionId === "match-outfit") {
        renderOutfitCategories();
        renderOutfitItems();
    }

    if (sectionId === "wardrobe") renderWardrobe();
    if (sectionId === "planner") renderPlanner();
    if (sectionId === "favourites") renderFavourites();
    if (sectionId === "profile") renderProfile();
    if (sectionId === "style-search") renderSearchResults();
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        const sectionId = this.dataset.section;

        if (sectionId) {
            showSection(sectionId);
        }
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", function() {
        showSection(this.dataset.go);
    });
});


// ------------------------------------------
// 7. LOGOUT
// ------------------------------------------

document.getElementById("logout-btn").addEventListener("click", function() {
    const confirmLogout = confirm("Are you sure you want to log out?");

    if (confirmLogout) {
        localStorage.removeItem("glammiCurrentUser");
        showPage("welcome-page");
    }
});



// ------------------------------------------
// 8. DISCOVER - FASHION INSPIRATION
// ------------------------------------------

const inspirationData = [
    {
        id: 1,
        title: "The Everyday Chic",
        description: "Simple pieces, effortlessly styled. This look combines comfortable everyday fashion with timeless pieces to create an effortlessly beautiful outfit. Perfect for a casual day out, shopping or meeting friends.",
        category: "casual",
        season: "All seasons",
        occasion: "Everyday",
        tags: "casual everyday minimal",
        image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200"
    },
    {
        id: 2,
        title: "Soft Girl Aesthetic",
        description: "Soft tones and delicate details make this look feminine and elegant. Light colours, gentle textures and simple accessories create a beautiful outfit for everyday wear.",
        category: "soft",
        season: "Spring",
        occasion: "Everyday",
        tags: "soft feminine pastel",
        image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200"
    },
    {
        id: 3,
        title: "Street Style Mood",
        description: "A little bold, a little effortless. Inspired by urban fashion, this look is all about confidence, comfortable pieces and expressing your personality.",
        category: "streetwear",
        season: "Autumn",
        occasion: "Casual",
        tags: "streetwear bold urban",
        image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1200"
    },
    {
        id: 4,
        title: "Quiet Luxury",
        description: "Timeless pieces with elegant details. Neutral colours, clean silhouettes and minimal accessories create a sophisticated look that never goes out of style.",
        category: "elegant",
        season: "All seasons",
        occasion: "Formal",
        tags: "elegant classy luxury",
        image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200"
    },
    {
        id: 5,
        title: "Autumn Layers",
        description: "Warm colours and cosy layering make this outfit perfect for cooler days. Combine earthy shades, comfortable knitwear and stylish outerwear for a relaxed autumn look.",
        category: "casual",
        season: "Autumn",
        occasion: "Everyday",
        tags: "autumn brown layers cosy",
        image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200"
    },
    {
        id: 6,
        title: "Date Night Look",
        description: "A confident look for a special evening. This style focuses on elegant details and a polished appearance while keeping the outfit comfortable and effortlessly stylish.",
        category: "elegant",
        season: "All seasons",
        occasion: "Date night",
        tags: "date night elegant evening",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200"
    }
];


// ------------------------------------------
// FAVOURITES
// ------------------------------------------

function getFavourites() {
    const user = getCurrentUser();
    return user ? (user.favourites || []) : [];
}

function isFavourite(id) {
    return getFavourites().some(
        item => item.type === "inspiration" && item.id === id
    );
}

function toggleFavourite(id) {
    const user = getCurrentUser();

    if (!user) return;

    user.favourites = user.favourites || [];

    const index = user.favourites.findIndex(
        item => item.type === "inspiration" && item.id === id
    );

    if (index !== -1) {
        user.favourites.splice(index, 1);
    } else {
        user.favourites.push({
            type: "inspiration",
            id: id
        });
    }

    saveCurrentUser(user);

    renderDiscover();
    renderDashboardInspiration();
    renderFavourites();

    // Refresh the favourite button inside the detail view
    const modal = document.getElementById("inspiration-detail-modal");

    if (modal && modal.classList.contains("show")) {
        renderInspirationDetails(id);
    }
}


// ------------------------------------------
// INSPIRATION DETAIL VIEW
// ------------------------------------------

// Add the detail view styles
const detailStyles = document.createElement("style");

detailStyles.textContent = `
    .inspiration-card {
        cursor: pointer;
    }

    .inspiration-card .inspiration-image {
        position: relative;
    }

    .inspiration-detail-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(25, 18, 14, 0.75);
        z-index: 9999;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow-y: auto;
    }

    .inspiration-detail-overlay.show {
        display: flex;
    }

    .inspiration-detail-box {
        background: #fffaf5;
        width: 100%;
        max-width: 850px;
        max-height: 90vh;
        overflow-y: auto;
        border-radius: 18px;
        position: relative;
        display: grid;
        grid-template-columns: 1fr 1fr;
        animation: inspirationAppear 0.25s ease;
    }

    .inspiration-detail-image {
        width: 100%;
        height: 100%;
        min-height: 420px;
        object-fit: cover;
        border-radius: 18px 0 0 18px;
    }

    .inspiration-detail-content {
        padding: 40px 30px;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

    .inspiration-detail-content h2 {
        font-family: 'Playfair Display', serif;
        font-size: 30px;
        color: #50372c;
        margin: 10px 0 15px;
    }

    .inspiration-detail-content p {
        color: #76665c;
        line-height: 1.8;
        margin-bottom: 20px;
    }

    .inspiration-detail-meta {
        border-top: 1px solid #eadfd5;
        padding-top: 15px;
        margin-top: 5px;
    }

    .inspiration-detail-meta p {
        margin: 8px 0;
        font-size: 14px;
    }

    .inspiration-detail-heart {
        border: none;
        background: #eadfd5;
        color: #68483a;
        padding: 13px 20px;
        border-radius: 30px;
        cursor: pointer;
        font-size: 14px;
        margin-top: 20px;
        transition: 0.2s;
    }

    .inspiration-detail-heart.active {
        background: #704b3c;
        color: white;
    }

    .inspiration-detail-close {
        position: absolute;
        top: 15px;
        right: 15px;
        width: 38px;
        height: 38px;
        border: none;
        border-radius: 50%;
        background: white;
        color: #50372c;
        font-size: 20px;
        cursor: pointer;
        z-index: 2;
    }

    @keyframes inspirationAppear {
        from {
            opacity: 0;
            transform: translateY(15px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @media (max-width: 650px) {
        .inspiration-detail-box {
            grid-template-columns: 1fr;
        }

        .inspiration-detail-image {
            height: 300px;
            min-height: 300px;
            border-radius: 18px 18px 0 0;
        }

        .inspiration-detail-content {
            padding: 25px;
        }

        .inspiration-detail-content h2 {
            font-size: 25px;
        }
    }
`;

document.head.appendChild(detailStyles);


// Create the detail modal
function createInspirationModal() {
    if (document.getElementById("inspiration-detail-modal")) {
        return;
    }

    const modal = document.createElement("div");

    modal.id = "inspiration-detail-modal";
    modal.className = "inspiration-detail-overlay";

    modal.innerHTML = `
        <div class="inspiration-detail-box">

            <button class="inspiration-detail-close"
                onclick="closeInspirationDetails()"
                aria-label="Close">
                &times;
            </button>

            <div id="inspiration-detail-content"></div>

        </div>
    `;

    // Close when clicking outside the detail box
    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closeInspirationDetails();
        }
    });

    document.body.appendChild(modal);
}


// Display the selected inspiration details
function openInspirationDetails(id) {
    createInspirationModal();
    renderInspirationDetails(id);

    document.getElementById("inspiration-detail-modal")
        .classList.add("show");

    document.body.style.overflow = "hidden";
}


// Render the selected inspiration
function renderInspirationDetails(id) {
    const item = inspirationData.find(look => look.id === id);

    if (!item) return;

    const container = document.getElementById(
        "inspiration-detail-content"
    );

    if (!container) return;

    const saved = isFavourite(id);

    container.innerHTML = `
        <img
            class="inspiration-detail-image"
            src="${item.image}"
            alt="${escapeHTML(item.title)}"
        >

        <div class="inspiration-detail-content">

            <span class="eyebrow">GLAMMI STYLE INSPIRATION</span>

            <h2>${escapeHTML(item.title)}</h2>

            <p>${escapeHTML(item.description)}</p>

            <div class="inspiration-detail-meta">

                <p>
                    <strong>Style:</strong>
                    ${escapeHTML(item.category)}
                </p>

                <p>
                    <strong>Season:</strong>
                    ${escapeHTML(item.season)}
                </p>

                <p>
                    <strong>Occasion:</strong>
                    ${escapeHTML(item.occasion)}
                </p>

            </div>

            <button
                class="inspiration-detail-heart ${saved ? "active" : ""}"
                onclick="toggleFavourite(${item.id})">

                <i class="fa-solid fa-heart"></i>

                ${saved ? "Remove from Favourites" : "Add to Favourites"}

            </button>

        </div>
    `;
}


// Close the detail view
function closeInspirationDetails() {
    const modal = document.getElementById(
        "inspiration-detail-modal"
    );

    if (modal) {
        modal.classList.remove("show");
    }

    document.body.style.overflow = "";
}


// Close details using Escape key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeInspirationDetails();
    }
});


// ------------------------------------------
// INSPIRATION CARDS
// ------------------------------------------

function createInspirationCard(item) {
    const saved = isFavourite(item.id);

    return `
        <div class="inspiration-card"
            onclick="openInspirationDetails(${item.id})"
            role="button"
            tabindex="0"
            onkeydown="if(event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                openInspirationDetails(${item.id});
            }">

            <div class="inspiration-image">

                <img
                    src="${item.image}"
                    alt="${escapeHTML(item.title)}"
                    onerror="this.style.display='none'"
                >

                <button
                    class="heart-btn ${saved ? "active" : ""}"
                    onclick="event.stopPropagation(); toggleFavourite(${item.id})"
                    aria-label="Save to favourites">

                    <i class="fa-solid fa-heart"></i>

                </button>

            </div>

            <div class="inspiration-info">

                <h3>${escapeHTML(item.title)}</h3>

                <p>${escapeHTML(item.description)}</p>

                <small>Click to explore this look</small>

            </div>

        </div>
    `;
}


// ------------------------------------------
// RENDER DISCOVER
// ------------------------------------------

function renderDiscover(filter = "all") {
    const grid = document.getElementById("discover-grid");

    if (!grid) return;

    const filteredItems = filter === "all"
        ? inspirationData
        : inspirationData.filter(item => item.category === filter);

    grid.innerHTML = filteredItems.length
        ? filteredItems.map(createInspirationCard).join("")
        : `<p class="empty-state">No inspiration found in this category.</p>`;
}


// Discover filter buttons
document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        renderDiscover(this.dataset.filter);
    });
});


// ------------------------------------------
// DASHBOARD INSPIRATION
// ------------------------------------------

function renderDashboardInspiration() {
    const grid = document.getElementById("dashboard-inspiration");

    if (!grid) return;

    grid.innerHTML = inspirationData
        .slice(0, 3)
        .map(createInspirationCard)
        .join("");
}

// ------------------------------------------
// 9. MY WARDROBE
// ------------------------------------------

function getWardrobe() {
    const user = getCurrentUser();
    return user ? (user.wardrobe || []) : [];
}

function saveWardrobe(items) {
    const user = getCurrentUser();

    if (!user) return;

    user.wardrobe = items;
    saveCurrentUser(user);
}

document.getElementById("add-item-btn").addEventListener("click", function() {
    const container = document.getElementById("wardrobe-form-container");

    container.style.display =
        container.style.display === "none" ? "block" : "block";
});

document.getElementById("cancel-item-btn").addEventListener("click", function() {
    document.getElementById("wardrobe-form-container").style.display = "none";
    document.getElementById("wardrobe-form").reset();
});

document.getElementById("wardrobe-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("item-name").value.trim();
    const category = document.getElementById("item-category").value;
    const colour = document.getElementById("item-colour").value.trim();
    const season = document.getElementById("item-season").value;
    const imageFile = document.getElementById("item-image").files[0];

    if (!name || !category || !colour || !season) {
        alert("Please complete all clothing details.");
        return;
    }

    function saveNewItem(imageData = "") {
        const items = getWardrobe();

        items.push({
            id: Date.now(),
            name: name,
            category: category,
            colour: colour,
            season: season,
            image: imageData
        });

        try {
            saveWardrobe(items);
            alert("Your clothing item has been added!");
            document.getElementById("wardrobe-form").reset();
            document.getElementById("wardrobe-form-container").style.display = "none";
            renderWardrobe();
            renderOutfitCategories();
            renderOutfitItems();
        } catch (error) {
            alert("The image may be too large for browser storage. Try a smaller image.");
        }
    }

    if (imageFile) {
        const reader = new FileReader();

        reader.onload = function() {
            saveNewItem(reader.result);
        };

        reader.onerror = function() {
            alert("Unable to read this image. Please try another one.");
        };

        reader.readAsDataURL(imageFile);
    } else {
        saveNewItem();
    }
});

function renderWardrobe() {
    const grid = document.getElementById("wardrobe-grid");

    if (!grid) return;

    const search = document.getElementById("wardrobe-search").value.toLowerCase();
    const categoryFilter = document.getElementById("wardrobe-filter").value;

    const filteredItems = getWardrobe().filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.colour.toLowerCase().includes(search);

        const matchesCategory =
            categoryFilter === "all" || item.category === categoryFilter;

        return matchesSearch && matchesCategory;
    });

    if (filteredItems.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>Your wardrobe is waiting!</h3>
                <p>Add your first clothing item to start creating outfits.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filteredItems.map(item => `
        <div class="wardrobe-card">
            ${item.image
                ? `<img src="${item.image}" alt="${escapeHTML(item.name)}">`
                : `<div class="wardrobe-placeholder"><i class="fa-solid fa-shirt"></i></div>`
            }

            <div class="wardrobe-card-info">
                <h3>${escapeHTML(item.name)}</h3>
                <p>${escapeHTML(item.category)} · ${escapeHTML(item.colour)}</p>
                <small>${escapeHTML(item.season)}</small>

                <div class="wardrobe-actions">
                    <button onclick="editWardrobeItem(${item.id})">Edit</button>
                    <button onclick="deleteWardrobeItem(${item.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join("");
}

document.getElementById("wardrobe-search").addEventListener("input", renderWardrobe);
document.getElementById("wardrobe-filter").addEventListener("change", renderWardrobe);

function editWardrobeItem(id) {
    const items = getWardrobe();
    const item = items.find(item => item.id === id);

    if (!item) return;

    const newName = prompt("Enter clothing name:", item.name);
    if (newName === null) return;

    const newColour = prompt("Enter clothing colour:", item.colour);
    if (newColour === null) return;

    if (!newName.trim() || !newColour.trim()) {
        alert("Name and colour cannot be empty.");
        return;
    }

    item.name = newName.trim();
    item.colour = newColour.trim();

    saveWardrobe(items);
    renderWardrobe();
    renderOutfitItems();
}

function deleteWardrobeItem(id) {
    if (!confirm("Remove this item from your wardrobe?")) return;

    const updatedItems = getWardrobe().filter(item => item.id !== id);

    saveWardrobe(updatedItems);

    selectedOutfitItems = selectedOutfitItems.filter(
        selectedId => selectedId !== id
    );

    renderWardrobe();
    renderOutfitCategories();
    renderOutfitItems();
}


// ------------------------------------------
// 10. MATCH OUTFIT
// ------------------------------------------

let selectedCategory = "Tops";
let selectedOutfitItems = [];

function renderOutfitCategories() {
    const container = document.getElementById("outfit-categories");

    if (!container) return;

    const categories = [
        "Tops",
        "Bottoms",
        "Pants",
        "Dresses",
        "Jackets",
        "Sweaters",
        "Cardigans",
        "Shoes",
        "Accessories"
    ];

    container.innerHTML = categories.map(category => `
        <button class="outfit-category-btn ${
            selectedCategory === category ? "active" : ""
        }"
        onclick="selectOutfitCategory('${category}')">
            ${category}
        </button>
    `).join("");
}

function selectOutfitCategory(category) {
    selectedCategory = category;
    renderOutfitCategories();
    renderOutfitItems();
}

function renderOutfitItems() {
    const container = document.getElementById("outfit-items");

    if (!container) return;

    const items = getWardrobe().filter(item =>
        item.category.toLowerCase() === selectedCategory.toLowerCase()
    );

    if (items.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No ${escapeHTML(selectedCategory.toLowerCase())} in your wardrobe yet.</p>
                <button onclick="showSection('wardrobe')">Add clothing</button>
            </div>
        `;
        return;
    }

    container.innerHTML = items.map(item => {
        const selected = selectedOutfitItems.includes(item.id);

        return `
            <div class="outfit-item ${selected ? "selected" : ""}"
                onclick="toggleOutfitItem(${item.id})">

                ${item.image
                    ? `<img src="${item.image}" alt="${escapeHTML(item.name)}">`
                    : `<div class="wardrobe-placeholder"><i class="fa-solid fa-shirt"></i></div>`
                }

                <p>${escapeHTML(item.name)}</p>
                <small>${escapeHTML(item.colour)}</small>
                ${selected ? `<span>✓ Selected</span>` : ""}
            </div>
        `;
    }).join("");
}

function toggleOutfitItem(id) {
    if (selectedOutfitItems.includes(id)) {
        selectedOutfitItems = selectedOutfitItems.filter(itemId => itemId !== id);
    } else {
        selectedOutfitItems.push(id);
    }

    renderOutfitItems();
    renderOutfitResult();
}

function renderOutfitResult() {
    const result = document.getElementById("outfit-result");

    if (!result) return;

    const selectedItems = getWardrobe().filter(item =>
        selectedOutfitItems.includes(item.id)
    );

    if (selectedItems.length === 0) {
        result.innerHTML = `<p>Select clothing pieces to build your outfit.</p>`;
        return;
    }

    result.innerHTML = `
        <h3>Your outfit combination</h3>
        <div class="outfit-result-items">
            ${selectedItems.map(item => `
                <div class="outfit-result-item">
                    ${item.image
                        ? `<img src="${item.image}" alt="${escapeHTML(item.name)}">`
                        : `<i class="fa-solid fa-shirt"></i>`
                    }
                    <p>${escapeHTML(item.name)}</p>
                </div>
            `).join("")}
        </div>
    `;
}

document.getElementById("save-outfit-btn").addEventListener("click", function() {
    const user = getCurrentUser();

    if (!user) return;

    const selectedItems = getWardrobe().filter(item =>
        selectedOutfitItems.includes(item.id)
    );

    if (selectedItems.length === 0) {
        alert("Select at least one clothing item first.");
        return;
    }

    const outfitName = prompt("Give your outfit a name:");

    if (!outfitName || !outfitName.trim()) return;

    user.outfits = user.outfits || [];

    user.outfits.push({
        id: Date.now(),
        name: outfitName.trim(),
        items: selectedItems.map(item => ({ ...item }))
    });

    saveCurrentUser(user);

    alert("Your outfit has been saved!");

    selectedOutfitItems = [];
    renderOutfitItems();
    renderOutfitResult();
    renderPlanner();
    renderFavourites();
});


document.getElementById("tryon-upload").addEventListener("change", function() {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {
        const preview = document.getElementById("tryon-preview");

        preview.innerHTML = `
            <img src="${reader.result}" alt="Your uploaded outfit photo">
        `;
    };

    reader.readAsDataURL(file);
});


function renderStyleSuggestions() {
    const container = document.getElementById("style-suggestions");

    if (!container) return;

    const user = getCurrentUser();

    if (!user || !user.styleProfile) return;

    const profile = user.styleProfile;
    const suggestions = [];

    if (profile.undertone === "Warm") {
        suggestions.push("Warm undertones look lovely with earthy shades like caramel, olive, and terracotta.");
    } else if (profile.undertone === "Cool") {
        suggestions.push("Cool undertones can pair beautifully with blues, lavender, and cool pinks.");
    } else if (profile.undertone === "Neutral") {
        suggestions.push("Neutral undertones give you flexibility to experiment with both warm and cool colours.");
    }

    if (profile["style-preference"]) {
        suggestions.push(
            `Explore more ${profile["style-preference"]} outfits to build a wardrobe that reflects your personality.`
        );
    }

    if (profile["favourite-colour"]) {
        suggestions.push(
            `Try combining your favourite colour, ${profile["favourite-colour"]}, with neutral pieces.`
        );
    }

    container.innerHTML = suggestions.length
        ? suggestions.map(suggestion => `<p>${escapeHTML(suggestion)}</p>`).join("")
        : `<p>Complete your Style DNA to receive personal style suggestions.</p>`;
}


function renderSearchResults() {
    const grid = document.getElementById("search-results");

    if (!grid) return;

    const searchInput = document.getElementById("style-search-input");
    const seasonInput = document.getElementById("season-filter");
    const occasionInput = document.getElementById("occasion-filter");

    const query = searchInput.value.toLowerCase().trim();
    const season = seasonInput.value;
    const occasion = occasionInput.value;

    const results = inspirationData.filter(item => {
        const searchableText = (
            item.title + " " +
            item.description + " " +
            item.tags
        ).toLowerCase();

        const matchesText = !query || searchableText.includes(query);
        const matchesSeason = !season || season === "all" || item.season === season || item.season === "All seasons";
        const matchesOccasion = !occasion || occasion === "all" || item.occasion === occasion;

        return matchesText && matchesSeason && matchesOccasion;
    });

    grid.innerHTML = results.length
        ? results.map(createInspirationCard).join("")
        : `<p class="empty-state">No looks found. Try a different search!</p>`;
}

document.getElementById("style-search-input").addEventListener("input", renderSearchResults);
document.getElementById("season-filter").addEventListener("change", renderSearchResults);
document.getElementById("occasion-filter").addEventListener("change", renderSearchResults);


function renderPlanner() {
    const list = document.getElementById("planner-list");
    const outfitSelect = document.getElementById("plan-outfit");

    if (!list || !outfitSelect) return;

    const user = getCurrentUser();

    if (!user) return;

    const outfits = user.outfits || [];

    outfitSelect.innerHTML = `
        <option value="">Choose a saved outfit</option>
        ${outfits.map(outfit => `
            <option value="${outfit.id}">${escapeHTML(outfit.name)}</option>
        `).join("")}
    `;

    const plans = user.planner || [];

    if (plans.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <p>No outfits planned yet. Start planning your looks!</p>
            </div>
        `;
        return;
    }

    list.innerHTML = plans.map(plan => {
        const outfit = outfits.find(item => item.id === plan.outfitId);

        return `
            <div class="planner-card">
                <h3>${escapeHTML(outfit ? outfit.name : "Saved outfit")}</h3>
                <p><i class="fa-regular fa-calendar"></i> ${escapeHTML(plan.date)}</p>
                <p>${escapeHTML(plan.occasion)}</p>
                <button onclick="deletePlan(${plan.id})">Remove</button>
            </div>
        `;
    }).join("");
}

document.getElementById("planner-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const user = getCurrentUser();

    if (!user) return;

    const date = document.getElementById("plan-date").value;
    const outfitId = Number(document.getElementById("plan-outfit").value);
    const occasion = document.getElementById("plan-occasion").value;

    if (!date || !outfitId || !occasion) {
        alert("Please complete all planner fields.");
        return;
    }

    user.planner = user.planner || [];

    user.planner.push({
        id: Date.now(),
        date: date,
        outfitId: outfitId,
        occasion: occasion
    });

    saveCurrentUser(user);

    alert("Your outfit has been added to the planner!");

    this.reset();
    renderPlanner();
});

function deletePlan(id) {
    const user = getCurrentUser();

    if (!user) return;

    if (!confirm("Remove this planned outfit?")) return;

    user.planner = (user.planner || []).filter(plan => plan.id !== id);

    saveCurrentUser(user);
    renderPlanner();
}


function renderFavourites() {
    const grid = document.getElementById("favourites-grid");

    if (!grid) return;

    const user = getCurrentUser();

    if (!user) return;

    const favouriteItems = (user.favourites || [])
        .filter(item => item.type === "inspiration")
        .map(item => inspirationData.find(look => look.id === item.id))
        .filter(Boolean);

    const savedOutfits = user.outfits || [];

    if (favouriteItems.length === 0 && savedOutfits.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>No favourites yet!</h3>
                <p>Save inspiration and create outfits to see them here.</p>
            </div>
        `;
        return;
    }

    const inspirationHTML = favouriteItems
        .map(createInspirationCard)
        .join("");

    const outfitsHTML = savedOutfits.map(outfit => `
        <div class="favourite-outfit-card">
            <h3>${escapeHTML(outfit.name)}</h3>
            <p>${outfit.items.map(item => escapeHTML(item.name)).join(", ")}</p>
        </div>
    `).join("");

    grid.innerHTML = inspirationHTML + outfitsHTML;
}


function renderProfile() {
    const container = document.getElementById("profile-details");

    if (!container) return;

    const user = getCurrentUser();

    if (!user) return;

    const profile = user.styleProfile || {};

    const details = [
        ["Full Name", user.name],
        ["Username", user.username],
        ["Email", user.email],
        ["Gender", profile.gender],
        ["Body Shape", profile["body-shape"]],
        ["Height", profile.height],
        ["Skin Tone", profile["skin-tone"]],
        ["Undertone", profile.undertone],
        ["Preferred Fit", profile["preferred-fit"]],
        ["Style Preference", profile["style-preference"]],
        ["Favourite Colour", profile["favourite-colour"]]
    ];

    container.innerHTML = details.map(([label, value]) => `
        <div class="profile-detail">
            <strong>${escapeHTML(label)}</strong>
            <span>${escapeHTML(value || "Not provided")}</span>
        </div>
    `).join("");
}

document.getElementById("edit-profile-btn").addEventListener("click", function() {
    loadStyleForm();
    showPage("style-setup-page");
});


// Start at the welcome page when the website opens.
showPage("welcome-page");

// Set the planner date to today's date.
const plannerDate = document.getElementById("plan-date");

if (plannerDate) {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    plannerDate.min = localDate;
}
