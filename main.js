// ==== Initialize Supabase ====
// Replace these placeholders with your actual Supabase project info
const SUPABASE_URL = 'https://dxxcwakyotmpbivqtder.supabase.co'; // <-- Replace with your Supabase URL
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4eGN3YWt5b3RtcGJpdnF0ZGVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2NzUwMTgsImV4cCI6MjA4NTI1MTAxOH0.rtWvunLx9hoOFXNiOcztdF30PHIiNSnqx1BRwBcDpIE'; // <-- Replace with your Supabase anon public key
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ==== DOM Elements ====
const loginBtn = document.getElementById('loginBtn');
const addItemSection = document.getElementById('addItemSection');
const addItemForm = document.getElementById('addItemForm');
const listingsContainer = document.getElementById('listings');

// ==== Authentication (Google Login) ====
loginBtn.addEventListener('click', async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) alert(error.message);
});

// ==== Load Listings from Supabase ====
async function loadListings() {
    const { data: items, error } = await supabase
        .from('items')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return console.error(error);

    listingsContainer.innerHTML = '';
    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'listing-item';
        div.innerHTML = `
            <img src="${item.image_url}" alt="${item.title}">
            <div class="listing-content">
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <p class="price">MWK ${item.price}</p>
                <button onclick="contactSeller('${item.contact}')">Message Seller</button>
            </div>
        `;
        listingsContainer.appendChild(div);
    });
}

// ==== Contact Seller (WhatsApp Link) ====
function contactSeller(contact) {
    // Opens WhatsApp chat with seller
    window.open(`https://wa.me/${contact}`, '_blank');
}

// ==== Add New Item ====
addItemForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get uploaded file
    const file = document.getElementById('itemImage').files[0];
    if (!file) return alert("Please select an image.");

    // Create unique file name
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;

    // Upload image to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
        .from('item-images') // <-- Bucket name
        .upload(fileName, file);

    if (uploadError) return alert(uploadError.message);

    // Construct public image URL
    const imageUrl = `https://dxxcwakyotmpbivqtder.supabase.co`;
    // <-- Replace YOUR_PROJECT_REF.supabase.co with your project URL

    // Insert item into database
    const { error: insertError } = await supabase
        .from('items')
        .insert([{
            title: document.getElementById('itemTitle').value,
            description: document.getElementById('itemDescription').value,
            price: document.getElementById('itemPrice').value,
            location: document.getElementById('itemLocation').value,
            category: document.getElementById('itemCategory').value,
            image_url: imageUrl,
            contact: '0888258180' // <-- Replace with your WhatsApp/phone
        }]);

    if (insertError) return alert(insertError.message);

    // Reset form and reload listings
    addItemForm.reset();
    loadListings();
});

// ==== Load Listings on page load ====
loadListings();
