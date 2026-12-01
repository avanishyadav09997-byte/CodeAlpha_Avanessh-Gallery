
// =============================================
// AVANEESH YADAV - CREATIVE GALLERY
// FRONTEND JAVASCRIPT
// =============================================


// =============================================
// 1. SELECT HTML ELEMENTS
// =============================================

const uploadForm = document.getElementById("uploadForm");

const photoTitle = document.getElementById("photoTitle");

const photoCategory = document.getElementById("photoCategory");

const photoFile = document.getElementById("photoFile");

const uploadMessage = document.getElementById("uploadMessage");

const galleryGrid = document.getElementById("galleryGrid");

const searchInput = document.getElementById("searchInput");

const totalPhotos = document.getElementById("totalPhotos");

const visiblePhotos = document.getElementById("visiblePhotos");

const filterButtons = document.querySelectorAll(".filter-btn");

const lightbox = document.getElementById("lightbox");

const lightboxImage = document.getElementById("lightboxImage");

const imageTitle = document.getElementById("imageTitle");

const closeBtn = document.getElementById("closeBtn");

const nextBtn = document.getElementById("nextBtn");

const prevBtn = document.getElementById("prevBtn");


// =============================================
// 2. GALLERY VARIABLES
// =============================================

const DB_NAME = "AvaneeshFrontendGalleryDB";

const STORE_NAME = "photos";

const DEMO_FLAG = "avaneeshGalleryDemoLoaded";

let database;

let allPhotos = [];

let currentImages = [];

let currentIndex = 0;

let activeCategory = "all";

let objectURLs = [];


// =============================================
// 3. DEMO PHOTOGRAPHS
// =============================================

const demoPhotos = [

    {
        id: "demo1",
        title: "Mountain Paradise",
        category: "travel",
        src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000"
    },

    {
        id: "demo2",
        title: "Into The Forest",
        category: "nature",
        src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000"
    },

    {
        id: "demo3",
        title: "Wild Beauty",
        category: "animals",
        src: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=1000"
    },

    {
        id: "demo4",
        title: "Modern Architecture",
        category: "architecture",
        src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1000"
    },

    {
        id: "demo5",
        title: "Beautiful Friendship",
        category: "friends",
        src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000"
    },

    {
        id: "demo6",
        title: "Creative Portrait",
        category: "personal",
        src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1000"
    }

];


// =============================================
// 4. OPEN BROWSER DATABASE
// =============================================

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, 1);

        request.onupgradeneeded = event => {

            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {

                db.createObjectStore(STORE_NAME, {
                    keyPath: "id"
                });

            }

        };

        request.onsuccess = event => {

            database = event.target.result;

            resolve(database);

        };

        request.onerror = () => {

            reject(request.error);

        };

    });

}


// =============================================
// 5. DATABASE HELPER
// =============================================

function databaseAction(mode, action) {

    return new Promise((resolve, reject) => {

        const transaction = database.transaction(
            STORE_NAME,
            mode
        );

        const store = transaction.objectStore(STORE_NAME);

        const request = action(store);

        request.onsuccess = () => {

            resolve(request.result);

        };

        request.onerror = () => {

            reject(request.error);

        };

    });

}


// =============================================
// 6. GET ALL PHOTOS
// =============================================

function getAllPhotos() {

    return databaseAction("readonly", store => {

        return store.getAll();

    });

}


// =============================================
// 7. SAVE PHOTO
// =============================================

function savePhoto(photo) {

    return databaseAction("readwrite", store => {

        return store.put(photo);

    });

}


// =============================================
// 8. DELETE PHOTO FROM STORAGE
// =============================================

function deletePhotoFromStorage(id) {

    return databaseAction("readwrite", store => {

        return store.delete(id);

    });

}


// =============================================
// 9. LOAD DEMO PHOTOS ONLY ON FIRST VISIT
// =============================================

async function initializeDemoPhotos() {

    if (localStorage.getItem(DEMO_FLAG) === "true") {

        return;

    }

    const existingPhotos = await getAllPhotos();

    if (existingPhotos.length === 0) {

        for (const photo of demoPhotos) {

            await savePhoto(photo);

        }

    }

    localStorage.setItem(DEMO_FLAG, "true");

}


// =============================================
// 10. INITIALIZE APPLICATION
// =============================================

async function initializeGallery() {

    try {

        await openDatabase();

        await initializeDemoPhotos();

        await loadGallery();

        console.log("Avaneesh Gallery is ready!");

    }

    catch (error) {

        console.error("Gallery initialization failed:", error);

        uploadMessage.textContent =
            "Unable to initialize gallery. Check browser storage settings.";

    }

}


// =============================================
// 11. LOAD PHOTOS
// =============================================

async function loadGallery() {

    allPhotos = await getAllPhotos();

    renderGallery();

}


// =============================================
// 12. FILTER PHOTOS
// =============================================

function getFilteredPhotos() {

    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    return allPhotos.filter(photo => {

        const matchesCategory =
            activeCategory === "all" ||
            photo.category === activeCategory;

        const matchesSearch =
            photo.title.toLowerCase().includes(searchValue);

        return matchesCategory && matchesSearch;

    });

}


// =============================================
// 13. RENDER GALLERY
// =============================================

function renderGallery() {

    // Remove old temporary image URLs
    objectURLs.forEach(url => URL.revokeObjectURL(url));

    objectURLs = [];

    galleryGrid.innerHTML = "";

    currentImages = getFilteredPhotos();

    // Update statistics
    totalPhotos.textContent = allPhotos.length;

    visiblePhotos.textContent = currentImages.length;

    // Empty gallery message
    if (currentImages.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-gallery";

        const heading = document.createElement("h3");

        heading.textContent = "No Photos Found";

        const message = document.createElement("p");

        message.textContent =
            "Try another category or add a new photograph.";

        empty.append(heading, message);

        galleryGrid.appendChild(empty);

        return;

    }


    // Create photo cards
    currentImages.forEach(photo => {

        const card = document.createElement("article");

        card.className = "gallery-item";


        // Image
        const image = document.createElement("img");

        if (photo.blob) {

            image.src = URL.createObjectURL(photo.blob);

            objectURLs.push(image.src);

        } else {

            image.src = photo.src;

        }

        image.alt = photo.title;

        image.loading = "lazy";


        // Photo details
        const info = document.createElement("div");

        info.className = "photo-info";

        const title = document.createElement("h3");

        title.textContent = photo.title;

        const category = document.createElement("span");

        category.textContent = photo.category;

        info.append(title, category);


        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            "Delete " + photo.title
        );

        deleteButton.addEventListener("click", event => {

            event.stopPropagation();

            removePhoto(photo.id);

        });


        // Open image
        image.addEventListener("click", () => {

            openLightbox(photo.id);

        });


        card.append(
            image,
            info,
            deleteButton
        );

        galleryGrid.appendChild(card);

    });

}


// =============================================
// 14. ADD NEW PHOTOGRAPH
// =============================================

uploadForm.addEventListener("submit", async event => {

    event.preventDefault();

    const title = photoTitle.value.trim();

    const category = photoCategory.value;

    const file = photoFile.files[0];


    if (!title || !file) {

        uploadMessage.textContent =
            "Please enter a title and select an image.";

        return;

    }


    // Validate image format
    if (!file.type.startsWith("image/")) {

        uploadMessage.textContent =
            "Please select a valid image.";

        return;

    }


    // Validate image size
    if (file.size > 5 * 1024 * 1024) {

        uploadMessage.textContent =
            "Image size must be below 5 MB.";

        return;

    }


    try {

        const newPhoto = {

            id: crypto.randomUUID(),

            title: title,

            category: category,

            blob: file,

            createdAt: Date.now()

        };


        // Save in browser storage
        await savePhoto(newPhoto);


        // Refresh gallery
        await loadGallery();


        // Reset form
        uploadForm.reset();


        // Show message
        uploadMessage.textContent =
            "Your photograph was added successfully!";


    }

    catch (error) {

        console.error(error);

        uploadMessage.textContent =
            "Unable to add photograph. Please try again.";

    }

});


// =============================================
// 15. DELETE PHOTOGRAPH
// =============================================

async function removePhoto(id) {

    const photo = allPhotos.find(item => item.id === id);

    if (!photo) return;


    const confirmation = confirm(
        "Are you sure you want to delete " +
        photo.title + "?"
    );

    if (!confirmation) return;


    try {

        await deletePhotoFromStorage(id);

        closeLightbox();

        await loadGallery();

        uploadMessage.textContent =
            "Photograph deleted successfully!";

    }

    catch (error) {

        console.error(error);

        alert("Unable to delete this photograph.");

    }

}


// =============================================
// 16. CATEGORY FILTER BUTTONS
// =============================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

        });


        button.classList.add("active");

        activeCategory = button.dataset.filter;

        renderGallery();

    });

});


// =============================================
// 17. SEARCH PHOTOGRAPHS
// =============================================

searchInput.addEventListener("input", () => {

    renderGallery();

});


// =============================================
// 18. OPEN LIGHTBOX
// =============================================

function openLightbox(id) {

    currentIndex = currentImages.findIndex(photo => {

        return photo.id === id;

    });

    if (currentIndex === -1) return;

    showImage();

    lightbox.classList.add("show");

    lightbox.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    closeBtn.focus();

}


// =============================================
// 19. SHOW SELECTED IMAGE
// =============================================

function showImage() {

    if (!currentImages.length) return;

    const photo = currentImages[currentIndex];

    lightboxImage.src = photo.blob
        ? URL.createObjectURL(photo.blob)
        : photo.src;

    lightboxImage.alt = photo.title;

    imageTitle.textContent = photo.title;

}


// =============================================
// 20. NEXT IMAGE
// =============================================

nextBtn.addEventListener("click", () => {

    if (!currentImages.length) return;

    currentIndex =
        (currentIndex + 1) % currentImages.length;

    showImage();

});


// =============================================
// 21. PREVIOUS IMAGE
// =============================================

prevBtn.addEventListener("click", () => {

    if (!currentImages.length) return;

    currentIndex =
        (currentIndex - 1 + currentImages.length) %
        currentImages.length;

    showImage();

});


// =============================================
// 22. CLOSE LIGHTBOX
// =============================================

function closeLightbox() {

    lightbox.classList.remove("show");

    lightbox.setAttribute("aria-hidden", "true");

    lightboxImage.src = "";

    document.body.style.overflow = "";

}


closeBtn.addEventListener("click", closeLightbox);


lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {

        closeLightbox();

    }

});


// =============================================
// 23. KEYBOARD NAVIGATION
// =============================================

document.addEventListener("keydown", event => {

    if (!lightbox.classList.contains("show")) {

        return;

    }


    if (event.key === "ArrowRight") {

        nextBtn.click();

    }

    else if (event.key === "ArrowLeft") {

        prevBtn.click();

    }

    else if (event.key === "Escape") {

        closeLightbox();

    }

});


// =============================================
// 24. START APPLICATION
// =============================================

initializeGallery();
