
const SUPABASE_URL = "https://ljyqhmlhcdyagwrrncda.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_RXUQbZidkqpaDbXQIygjTg_loIs1LbF";
const supabaseClient = window.supabase.createClient(
"https://ljyqhmlhcdyagwrrncda.supabase.co",
"sb_publishable_RXUQbZidkqpaDbXQIygjTg_loIs1LbF"
);

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const accountType = document.getElementById("account-type");
const advertiserOptions = document.getElementById("advertiser-options");
const authMessage = document.getElementById("auth-message");

function showMessage(message) {
  authMessage.textContent = message;
}

document.getElementById("show-register").addEventListener("click", () => {
  registerForm.hidden = false;
  loginForm.hidden = true;

  document.getElementById("show-register").classList.add("active");
  document.getElementById("show-login").classList.remove("active");

  document.getElementById("auth-heading").textContent =
    "Create your Beulah account";

  document.getElementById("auth-description").textContent =
    "Join Beulah to find or advertise properties.";

  showMessage("");
});

document.getElementById("show-login").addEventListener("click", () => {
  registerForm.hidden = true;
  loginForm.hidden = false;

  document.getElementById("show-login").classList.add("active");
  document.getElementById("show-register").classList.remove("active");

  document.getElementById("auth-heading").textContent =
    "Welcome back";

  document.getElementById("auth-description").textContent =
    "Login to your Beulah account.";

  showMessage("");
});

accountType.addEventListener("change", () => {
  advertiserOptions.hidden = accountType.value !== "advertiser";
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("Creating your account...");

  const fullName = document.getElementById("full-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("register-password").value;
  const type = accountType.value;

  const advertiserType = type === "advertiser"
    ? document.getElementById("advertiser-type").value
    : null;

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone: phone,
        account_type: type,
        advertiser_type: advertiserType
      }
    }
  });

  if (error) {
    showMessage(error.message);
    return;
  }

  if (data.session) {
    showMessage("Account created successfully. Welcome to Beulah!");
  } else {
    showMessage(
      "Registration successful! Please check your email and confirm your account before logging in."
    );
  }

  registerForm.reset();
  advertiserOptions.hidden = true;
});


async function openDashboard(user) {
  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    showMessage("Could not load your profile. Please try again.");
    return;
  }

  document.getElementById("account").hidden = true;
  document.getElementById("dashboard").hidden = false;

  document.getElementById("dashboard-user").textContent =
    "Welcome, " + profile.full_name;

  if (profile.account_type === "advertiser") {
    document.getElementById("dashboard-title").textContent =
      "Advertiser Dashboard";

    document.getElementById("advertiser-dashboard").hidden = false;
    document.getElementById("buyer-dashboard").hidden = true;
  } else {
    document.getElementById("dashboard-title").textContent =
      "Buyer Dashboard";

    document.getElementById("buyer-dashboard").hidden = false;
    document.getElementById("advertiser-dashboard").hidden = true;
  }
}


loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  showMessage("Logging in...");

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    showMessage(error.message);
    return;
  }

  await openDashboard(data.user);
});


document.getElementById("logout-button").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    showMessage(error.message);
    return;
  }

  document.getElementById("dashboard").hidden = true;
  document.getElementById("account").hidden = false;

  document.getElementById("show-login").click();
  showMessage("You have logged out successfully.");
});

  

const searchBtn = document.getElementById("searchBtn");

searchBtn.addEventListener("click", function () {
  const location = document.getElementById("location").value.trim();
  const purpose = document.getElementById("purpose").value;

  if (!location && purpose === "all") {
    alert("Enter a location or select whether you want to buy or rent.");
    return;
  }

  alert(
    "Beulah search is ready!\n\nLocation: " +
    (location || "Any location") +
    "\nPurpose: " + purpose +
    "\n\nOur property search system will be connected in the next stage."
  );
});

const addPropertyButton = document.getElementById("add-property-button");
const propertyFormSection = document.getElementById("property-form-section");
const propertyForm = document.getElementById("property-form");
const propertyMessage = document.getElementById("property-message");

addPropertyButton.addEventListener("click", () => {
  propertyFormSection.hidden = false;
  propertyFormSection.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("cancel-property").addEventListener("click", () => {
  propertyFormSection.hidden = true;
  propertyForm.reset();
  propertyMessage.textContent = "";
});


const photoInput = document.getElementById("property-photos");
const photoPreview = document.getElementById("photo-preview");
photoPreview.textContent = "BEAULAH PHOTO SYSTEM LOADED";

console.log("photo selection listener is ready");
photoInput.addEventListener("change", () => {
alert("photo selection event is working!");
  photoPreview.innerHTML = "";

  const files = Array.from(photoInput.files);
  alert("photos detected: " + files.length);

   if (files.length === 0) {
    photoPreview.textContent = "No photographs selected.";
    return;
  }

  if (files.length > 10) {
    photoInput.value = "";
    photoPreview.textContent = "Maximum 10 photographs allowed.";
    return;
  }

  const message = document.createElement("p");
  message.textContent = files.length + " photograph(s) selected successfully.";
  photoPreview.appendChild(message);

  files.forEach(file => {
    const image = document.createElement("img");
    image.src = URL.createObjectURL(file);
    image.alt = "Property photograph";
    photoPreview.appendChild(image);
  });
});


propertyForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  propertyMessage.textContent = "Submitting property...";

  const files = Array.from(photoInput.files);

  if (files.length > 10) {
    propertyMessage.textContent = "Maximum 10 photographs allowed.";
    return;
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  for (const file of files) {
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      propertyMessage.textContent =
        "Each photograph must be JPEG, PNG or WebP and no larger than 5 MB.";
      return;
    }
  }

  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    propertyMessage.textContent = "Please log in again.";
    return;
  }

  const property = {
    advertiser_id: userData.user.id,
    title: document.getElementById("property-title").value.trim(),
    description: document.getElementById("property-description").value.trim(),
    listing_type: document.getElementById("property-listing-type").value,
    property_type: document.getElementById("property-type").value,
    price: Number(document.getElementById("property-price").value),
    state: document.getElementById("property-state").value.trim(),
    city: document.getElementById("property-city").value.trim(),
    area: document.getElementById("property-area").value.trim(),
    bedrooms: Number(document.getElementById("property-bedrooms").value),
    bathrooms: Number(document.getElementById("property-bathrooms").value),
    status: "active"
  };

  const { data: savedProperty, error: propertyError } =
    await supabaseClient
      .from("properties")
      .insert([property])
      .select("id")
      .single();

  if (propertyError) {
    propertyMessage.textContent = "Property error: " + propertyError.message;
    return;
  }

  const uploadedImages = [];

  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

    const filePath =
      `${userData.user.id}/${savedProperty.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabaseClient.storage
      .from("property-images")
      .upload(filePath, file);

    if (uploadError) {
      propertyMessage.textContent =
        "Property saved, but an image failed to upload: " +
        uploadError.message;
      return;
    }

    const { data: publicUrlData } = supabaseClient.storage
      .from("property-images")
      .getPublicUrl(filePath);

    uploadedImages.push({
      property_id: savedProperty.id,
      image_url: publicUrlData.publicUrl
    });
  }

  if (uploadedImages.length > 0) {
    const { error: imageError } = await supabaseClient
      .from("property_images")
      .insert(uploadedImages);

    if (imageError) {
      propertyMessage.textContent =
        "Property saved, but image records failed: " + imageError.message;
      return;
    }
  }

  propertyMessage.textContent =
    "Property and photographs published successfully!";

  propertyForm.reset();
  photoPreview.innerHTML = "";
});

// ===================================
// PUBLIC PROPERTY DISPLAY SYSTEM
// ===================================

async function loadProperties() {
  const propertyGrid = document.getElementById("propertyGrid");

  propertyGrid.textContent = "Loading properties...";

  const { data: properties, error } = await supabaseClient
  .from("properties")
  .select(`
    *,
    advertiser:profiles!properties_advertiser_id_fkey (
      id,
      full_name,
      phone,
      account_type,
      advertiser_type
    )
  `)
  .eq("status", "active");

  if (error) {
    propertyGrid.textContent =
      "Unable to load properties: " + error.message;
    return;
  }

  if (!properties || properties.length === 0) {
    propertyGrid.textContent =
      "No properties are currently available.";
    return;
  }

  // Retrieve photographs for these properties
  const propertyIds = properties.map(property => property.id);

  const { data: images, error: imageError } = await supabaseClient
    .from("property_images")
    .select("property_id, image_url")
    .in("property_id", propertyIds);

  if (imageError) {
    console.error("Image loading error:", imageError.message);
  }

  propertyGrid.innerHTML = "";

  properties.forEach(property => {
    const card = document.createElement("div");
    card.className = "property-card";
    card.addEventListener("click", () => {
  openPropertyDetails(property);
});

    const imageRecord = (images || []).find(
      image => image.property_id === property.id
    );

    if (imageRecord) {
      const image = document.createElement("img");
      image.src = imageRecord.image_url;
      image.alt = property.title;
      image.className = "property-card-image";
      card.appendChild(image);
    }

    const details = document.createElement("div");
    details.className = "property-card-details";

    const title = document.createElement("h3");
    title.textContent = property.title;

    const price = document.createElement("p");
    price.textContent = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0
    }).format(property.price);

    const location = document.createElement("p");
    location.textContent =
      [property.area, property.city, property.state]
        .filter(Boolean)
        .join(", ");

    const type = document.createElement("p");
    type.textContent =
      property.listing_type === "rent" ? "For Rent" : "For Sale";

    details.appendChild(title);
    details.appendChild(price);
    details.appendChild(location);
    details.appendChild(type);

    card.appendChild(details);
    propertyGrid.appendChild(card);
  });
}

// Load properties when the homepage opens
loadProperties();

  
// ===================================
// PROPERTY CAROUSEL NAVIGATION
// ===================================

const propertyGrid = document.getElementById("propertyGrid");
const previousProperties = document.getElementById("previousProperties");
const nextProperties = document.getElementById("nextProperties");

if (propertyGrid && previousProperties && nextProperties) {

  previousProperties.addEventListener("click", () => {
    propertyGrid.scrollBy({
      left: -300,
      behavior: "smooth"
    });
  });

  nextProperties.addEventListener("click", () => {
    propertyGrid.scrollBy({
      left: 300,
      behavior: "smooth"
    });
  });

}

