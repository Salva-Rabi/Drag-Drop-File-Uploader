// Dom Selectors
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const progressContainer = document.getElementById('progressContainer');
const progressBar = document.getElementById('progressBar');
const progressPercentage = document.getElementById('progressPercentage');
const uploadingFileName = document.getElementById('uploadingFileName');
const previewGrid = document.getElementById('previewGrid');

// Valid Types Array
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

// State tracking for persistent storage
let savedImages = JSON.parse(localStorage.getItem('uploadedImages')) || [];

// Initial Load execution
document.addEventListener('DOMContentLoaded', renderStoredImages);

// Trigger input click via dropzone click
dropZone.addEventListener('click', () => fileInput.click());

// Input change handler
fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

/* Drag and Drop event bindings */
['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    }, false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
    }, false);
});

// Drop handler
dropZone.addEventListener('drop', (e) => {
    const data = e.dataTransfer;
    const files = data.files;
    handleFiles(files);
});

// Primary file processor
function handleFiles(files) {
    if (files.length === 0) return;
    hideError();

    const file = files[0];

    // Check validity
    if (!ALLOWED_TYPES.includes(file.type)) {
        showError("Invalid file format. Please upload JPG, PNG or GIF.");
        return;
    }

    // Process & Simulate Upload Timeline
    simulateUpload(file);
}

// Visual simulation wrapper
function simulateUpload(file) {
    progressContainer.style.display = 'block';
    uploadingFileName.textContent = file.name;
    let progress = 0;
    
    // Smooth progress interval setup
    const interval = setInterval(() => {
        progress += 5;
        progressBar.style.width = `${progress}%`;
        progressPercentage.textContent = `${progress}%`;

        if (progress >= 100) {
            clearInterval(interval);
            
            // Generate DataURI for local storage persistence via FileReader
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onloadend = () => {
                saveToLocalStorage(reader.result);
                // Reset standard fields
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                    progressBar.style.width = '0%';
                    progressPercentage.textContent = '0%';
                }, 800);
            };
        }
    }, 100); // 2 Seconds full loading timeline simulation
}

/* LocalStorage Persistence layer */
function saveToLocalStorage(base64Str) {
    savedImages.push(base64Str);
    localStorage.setItem('uploadedImages', JSON.stringify(savedImages));
    renderStoredImages();
}

function renderStoredImages() {
    previewGrid.innerHTML = '';
    savedImages.forEach((imgSrc, index) => {
        const card = document.createElement('div');
        card.classList.add('preview-card');

        card.innerHTML = `
            <img src="${imgSrc}" alt="Uploaded Asset">
            <button class="delete-btn" onclick="deleteImage(${index})">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;
        previewGrid.appendChild(card);
    });
}

function deleteImage(index) {
    savedImages.splice(index, 1);
    localStorage.setItem('uploadedImages', JSON.stringify(savedImages));
    renderStoredImages();
}

/* Error Banners helper actions */
function showError(msg) {
    errorText.textContent = msg;
    errorMessage.style.display = 'flex';
}

function hideError() {
    errorMessage.style.display = 'none';
}