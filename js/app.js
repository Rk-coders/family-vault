// 1. Initialize Connection to Your Supabase Database
const SUPABASE_URL = "https://ovlmyspfcuklamyvfrbl.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "sb_publishable_1c36b4C_Sh6w-MDmcwG0pw_OTLhecnr";

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Run dashboard functions as soon as the page loads
document.addEventListener("DOMContentLoaded", () => {
  initSidebarToggle();
  displayCurrentDate();
  fetchAndUpdateDashboardMetrics();
});

// 2. Sidebar Open / Close Navigation Logic
function initSidebarToggle() {
  const toggleBtn = document.getElementById("toggle-btn");
  const sidebar = document.getElementById("sidebar");
  
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("closed");
    });
  }
}

// 3. Dynamic Date Display Logic
function displayCurrentDate() {
  const dateElement = document.getElementById("current-date");
  if (dateElement) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.innerText = new Date().toLocaleDateString('en-IN', options);
  }
}

// 4. Fetch Ghar-Kharcha Logs & Calculate Real-Time Totals
async function fetchAndUpdateDashboardMetrics() {
  // Pull the records from your ghar_kharcha table
  const { data: transactions, error } = await supabase
    .from('ghar_kharcha')
    .select('entry_type, amount');
  
  if (error) {
    console.error("Error loading metrics:", error.message);
    return;
  }
  
  let totalIncome = 0;
  let totalExpense = 0;
  
  // Calculate sum loop
  transactions.forEach(tx => {
    const amountNum = parseFloat(tx.amount);
    if (tx.entry_type === 'income') {
      totalIncome += amountNum;
    } else if (tx.entry_type === 'expense') {
      totalExpense += amountNum;
    }
  });
  
  // Update screen elements smoothly
  document.getElementById("total-income").innerText = `₹${totalIncome.toFixed(2)}`;
  document.getElementById("total-expense").innerText = `₹${totalExpense.toFixed(2)}`;
}
// --- GHAR-KHARCHA MANAGEMENT LOGIC ---

// If we are on the ghar-kharcha page, listen for events
document.addEventListener("DOMContentLoaded", () => {
  const kharchaForm = document.getElementById("kharcha-form");
  const viewFilter = document.getElementById("view-filter");
  
  if (kharchaForm) {
    // Set today's date as default in the form input
    document.getElementById("entry_date").value = new Date().toISOString().split('T')[0];
    
    // Load initial table list records
    fetchAndRenderTransactions();
    
    // Handle Form Submission
    kharchaForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const type = document.getElementById("entry_type").value;
      const date = document.getElementById("entry_date").value;
      const amount = parseFloat(document.getElementById("amount").value);
      const category = document.getElementById("category").value;
      const account = document.getElementById("account").value;
      const byWhom = document.getElementById("by_whom").value;
      const description = document.getElementById("description").value;
      
      // Insert entry into Supabase
      const { error } = await supabase
        .from('ghar_kharcha')
        .insert([{
          entry_type: type,
          date: date,
          amount: amount,
          category: category,
          account: account,
          by_whom: byWhom,
          description: description
        }]);
      
      if (error) {
        alert("Error saving transaction: " + error.message);
      } else {
        alert("Ghar-Kharcha entry saved successfully!");
        kharchaForm.reset();
        document.getElementById("entry_date").value = new Date().toISOString().split('T')[0];
        fetchAndRenderTransactions(); // Refresh the table list data
      }
    });
  }
  
  if (viewFilter) {
    // Refresh grid when filter selection dropdown changes
    viewFilter.addEventListener("change", () => {
      fetchAndRenderTransactions(viewFilter.value);
    });
  }
});

// Fetch data from Supabase and render into HTML rows
async function fetchAndRenderTransactions(filterType = 'all') {
  const tbody = document.getElementById("transaction-rows");
  if (!tbody) return;
  
  let query = supabase.from('ghar_kharcha').select('*').order('date', { ascending: false });
  
  // Apply view filters based on user choice
  if (filterType === 'income') {
    query = query.eq('entry_type', 'income');
  } else if (filterType === 'expense') {
    query = query.eq('entry_type', 'expense');
  }
  
  const { data: records, error } = await query;
  
  if (error) {
    console.error("Error fetching transactions:", error.message);
    return;
  }
  
  // Clear old rows
  tbody.innerHTML = "";
  
  // Render table rows dynamically
  if (records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No records found. Make your first entry!</td></tr>`;
    return;
  }
  
  records.forEach(row => {
    const tr = document.createElement("tr");
    const badgeClass = row.entry_type === 'income' ? 'badge-income' : 'badge-expense';
    const displayType = row.entry_type === 'income' ? 'Income' : 'Expense';
    
    tr.innerHTML = `
            <td>${row.date}</td>
            <td><span class="badge ${badgeClass}">${displayType}</span></td>
            <td><strong>₹${parseFloat(row.amount).toFixed(2)}</strong></td>
            <td>${row.category}</td>
            <td>${row.account}</td>
            <td>${row.by_whom}</td>
        `;
    tbody.appendChild(tr);
  });
}
// --- ENTERTAINMENT MANAGEMENT LOGIC ---

document.addEventListener("DOMContentLoaded", () => {
  const mediaForm = document.getElementById("media-form");
  const mediaFilter = document.getElementById("media-filter");
  
  if (mediaForm) {
    // Load initial watchlist data
    fetchAndRenderMedia();
    
    // Handle Media Form Submission
    mediaForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      
      const type = document.getElementById("media_type").value;
      const title = document.getElementById("media_title").value;
      const genre = document.getElementById("genre").value;
      const status = document.getElementById("status").value;
      const rating = parseInt(document.getElementById("rating").value);
      const notes = document.getElementById("media_notes").value;
      
      // Insert watchlist row into Supabase
      const { error } = await supabase
        .from('entertainment_list')
        .insert([{
          media_type: type,
          title: title,
          genre: genre,
          status: status,
          rating: rating,
          notes: notes
        }]);
      
      if (error) {
        alert("Error adding media: " + error.message);
      } else {
        alert("Show added to your collection successfully!");
        mediaForm.reset();
        fetchAndRenderMedia(); // Refresh card display
      }
    });
  }
  
  if (mediaFilter) {
    // Change list filter view based on select dropdown
    mediaFilter.addEventListener("change", () => {
      fetchAndRenderMedia(mediaFilter.value);
    });
  }
});

// Fetch entertainment items from Supabase and render into visual cards
async function fetchAndRenderMedia(filterCategory = 'all') {
  const container = document.getElementById("media-cards-container");
  if (!container) return;
  
  let query = supabase.from('entertainment_list').select('*').order('created_at', { ascending: false });
  
  // Apply category filters
  if (filterCategory !== 'all') {
    query = query.eq('media_type', filterCategory);
  }
  
  const { data: mediaItems, error } = await query;
  
  if (error) {
    console.error("Error fetching media collections:", error.message);
    return;
  }
  
  // Clear old display cards
  container.innerHTML = "";
  
  if (mediaItems.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#858796; padding: 20px;">No items found in this category. Add your favorite Donghua or Movies!</p>`;
    return;
  }
  
  // Render cards loop dynamically
  mediaItems.forEach(item => {
    const card = document.createElement("div");
    card.className = "media-card";
    
    // Generate clean visual names and star layouts
    const typeLabel = item.media_type === 'donghua' ? 'Donghua' : item.media_type === 'movie' ? 'Movie' : 'Web Series';
    const stars = "⭐".repeat(item.rating || 5);
    
    let statusLabel = 'Watchlist';
    if (item.status === 'watching') statusLabel = 'Watching';
    if (item.status === 'completed') statusLabel = 'Completed';
    
    card.innerHTML = `
            <div>
                <div class="media-card-header">
                    <span class="media-type-badge type-${item.media_type}">${typeLabel}</span>
                    <span class="status-pill status-${item.status}">${statusLabel}</span>
                </div>
                <h4>${item.title}</h4>
                <div class="media-genre">${item.genre || 'General'}</div>
                <div class="media-rating">${stars}</div>
                ${item.notes ? `<div class="media-notes">${item.notes}</div>` : ''}
            </div>
        `;
    container.appendChild(card);
  });
}
// --- PERSONAL DATA VAULT STorage ENGINE LOGIC ---

document.addEventListener("DOMContentLoaded", () => {
    const uploadForm = document.getElementById("vault-upload-form");
    const vaultFilter = document.getElementById("vault-filter");

    if (uploadForm) {
        // Automatically fetch data vault library items on page load
        fetchAndRenderVault();

        // Handle File Upload Process
        uploadForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const submitBtn = document.getElementById("upload-submit-btn");
            const fileTitle = document.getElementById("file_title").value;
            const fileType = document.getElementById("file_type").value;
            const fileElement = document.getElementById("file_input").files[0];

            if (!fileElement) {
                alert("Please pick a file first, Bhai!");
                return;
            }

            // Disable button during uploading states so things don't double crash
            submitBtn.innerText = "Uploading to Cloud...";
            submitBtn.disabled = true;

            // Generate a unique filename string using timestamp to prevent duplicate collisions
            const fileExt = fileElement.name.split('.').pop();
            const uniqFileName = `${Date.now()}_${Math.floor(Math.random() * 1000)}.${fileExt}`;
            const storagePath = `${fileType}s/${uniqFileName}`; // e.g. photos/171712711.jpg

            // OPERATION A: Upload the binary file payload into Supabase Object Storage Bucket
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('family-media')
                .upload(storagePath, fileElement);

            if (uploadError) {
                alert("Storage upload error: " + uploadError.message);
                submitBtn.innerText = "Upload to Vault";
                submitBtn.disabled = false;
                return;
            }

            // Generate the permanent public accessible URL link for our newly saved file
            const { data: urlData } = supabase.storage
                .from('family-media')
                .getPublicUrl(storagePath);

            const filePublicUrl = urlData.publicUrl;

            // OPERATION B: Insert the descriptive database row record inside our personal_data table
            const { error: dbError } = await supabase
                .from('personal_data')
                .insert([{
                    title: fileTitle,
                    file_type: fileType,
                    storage_url: filePublicUrl,
                    uploaded_by: 'Ritik'
                }]);

            if (dbError) {
                alert("Data mapping tracking error: " + dbError.message);
            } else {
                alert("Document successfully saved inside your Vault!");
                uploadForm.reset();
                fetchAndRenderVault(); // Refresh visual grids instantly
            }

            submitBtn.innerText = "Upload to Vault";
            submitBtn.disabled = false;
        });
    }

    if (vaultFilter) {
        vaultFilter.addEventListener("change", () => {
            fetchAndRenderVault(vaultFilter.value);
        });
    }
});

// Fetch personal data archives and generate responsive document items
async function fetchAndRenderVault(filterType = 'all') {
    const galleryContainer = document.getElementById("vault-gallery-container");
    if (!galleryContainer) return;

    let query = supabase.from('personal_data').select('*').order('created_at', { ascending: false });

    if (filterType !== 'all') {
        query = query.eq('file_type', filterType);
    }

    const { data: items, error } = await query;

    if (error) {
        console.error("Error building archive vault:", error.message);
        return;
    }

    galleryContainer.innerHTML = "";

    if (items.length === 0) {
        galleryContainer.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:#858796; padding: 20px;">Your document vault is currently empty.</p>`;
        return;
    }

    items.forEach(item => {
        const itemCard = document.createElement("div");
        itemCard.className = "vault-card";

        // Define icons based on blueprint types
        let iconHtml = `<i class="fa-solid fa-file-pdf"></i>`;
        let classLabel = "icon-pdf";
        if (item.file_type === 'photo') { iconHtml = `<i class="fa-solid fa-image"></i>`; classLabel = "icon-photo"; }
        if (item.file_type === 'video') { iconHtml = `<i class="fa-solid fa-video"></i>`; classLabel = "icon-video"; }

        const dateStr = new Date(item.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'short' });

        itemCard.innerHTML = `
            <div>
                <div class="vault-icon-wrapper ${classLabel}">
                    ${iconHtml}
                </div>
                <h4>${item.title}</h4>
                <div class="vault-meta">Saved: ${dateStr}</div>
            </div>
            <a href="${item.storage_url}" target="_blank" class="vault-view-btn">
                <i class="fa-solid fa-arrow-up-right-from-square"></i> Open File
            </a>
        `;
        galleryContainer.appendChild(itemCard);
    });
}