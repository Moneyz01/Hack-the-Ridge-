const donationStorageKey = "freshshare-donations";
const donationDraftStorageKey = "freshshare-donation-draft";
const inventoryStorageKey = "freshshare-inventory";
const inventoryNotificationStorageKey = "freshshare-inventory-notifications";
const expiryReminderDays = [14, 7];
const profileStorageKey = "freshshare-store-profile";
const availabilityStorageKey = "freshshare-foodbank-availability";
const uiSettingsStorageKey = "freshshare-ui-settings";
const defaultUISettings = {
  theme: "light",
  accent: "forest",
  textSize: "medium",
  spacing: "comfortable",
  reducedMotion: false
};
const validUISettings = {
  theme: ["light", "dark"],
  accent: ["forest", "ocean", "terracotta", "plum"],
  textSize: ["small", "medium", "large"],
  spacing: ["comfortable", "compact"]
};
const statusLabels = {
  pending: "Pending",
  accepted: "Accepted",
  declined: "Declined",
  pickup_in_progress: "Pickup in progress",
  completed: "Picked up · complete"
};
const statusNotifications = {
  pending: {
    title: "Order pending",
    message: (donation) => `${donation.item} is waiting for ${donation.foodBank} to review it.`
  },
  accepted: {
    title: "Order accepted",
    message: (donation) => `${donation.foodBank} accepted your ${donation.item} donation and will pick it up.`
  },
  declined: {
    title: "Order declined",
    message: (donation) => `${donation.foodBank} declined your ${donation.item} donation. Contact them for details.`
  },
  pickup_in_progress: {
    title: "Pickup is processing",
    message: (donation) => `${donation.foodBank} has checked off pickup for ${donation.item}. The store has been notified.`
  },
  completed: {
    title: "Order fully completed",
    message: (donation) => `${donation.foodBank} picked up ${donation.item}. The donation is complete.`
  }
};
const defaultStoreProfile = {
  storeName: "FreshMart Market",
  location: "Downtown location",
  contact: "",
  email: "",
  phone: "",
  profileImageData: ""
};

const foodBankData = {
  "Harbor Community Food Bank": "1840 Harbor Avenue · 3.9 km away",
  "Northside Pantry": "620 North 8th Street · 6.6 km away",
  "City Relief Center": "95 City Center Plaza · 9.2 km away"
};

const categoryIcons = {
  Produce: "PR",
  Bakery: "BA",
  Dairy: "DA",
  Protein: "PT",
  Packaged: "PK"
};

function dateOffsetFromToday(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function createSampleInventory() {
  const createdAt = new Date().toISOString();
  return [
    {
      id: "sample-spinach",
      item: "Baby spinach",
      category: "Produce",
      quantity: 2,
      unit: "cases",
      weightLbs: 18.5,
      expirationDate: dateOffsetFromToday(3),
      notes: "Keep refrigerated; quality checked today.",
      createdAt,
      isSample: true
    },
    {
      id: "sample-bakery",
      item: "Bakery bread assortment",
      category: "Bakery",
      quantity: 3,
      unit: "boxes",
      weightLbs: 26.4,
      expirationDate: dateOffsetFromToday(1),
      notes: "Sorted by type and ready in labeled boxes.",
      createdAt,
      isSample: true
    },
    {
      id: "sample-yogurt",
      item: "Plain yogurt",
      category: "Dairy",
      quantity: 2,
      unit: "cases",
      weightLbs: 23,
      expirationDate: dateOffsetFromToday(9),
      notes: "Keep chilled until collection.",
      createdAt,
      isSample: true
    },
    {
      id: "sample-citrus-stock",
      item: "Seasonal citrus",
      category: "Produce",
      quantity: 24,
      unit: "lbs",
      weightLbs: 24,
      expirationDate: dateOffsetFromToday(12),
      notes: "Fresh stock packed in produce crates.",
      createdAt,
      isSample: true
    }
  ];
}

function samplePickupWindow() {
  const hour = new Date().getHours();
  if (hour < 9 || hour >= 17) {
    return { date: dateOffsetFromToday(1), time: "9:00 AM – 11:00 AM" };
  }
  const start = 9 + Math.floor((hour - 9) / 2) * 2;
  const end = start + 2;
  const formatHour = (value) => `${value % 12 || 12}:00 ${value >= 12 ? "PM" : "AM"}`;
  return { date: dateOffsetFromToday(0), time: `${formatHour(start)} – ${formatHour(end)}` };
}

function createSampleDonations(inventory) {
  const spinach = inventory.find((item) => item.id === "sample-spinach");
  const bakery = inventory.find((item) => item.id === "sample-bakery");
  const yogurt = inventory.find((item) => item.id === "sample-yogurt");
  const pickupNow = samplePickupWindow();
  const records = [
    {
      id: "sample-donation-spinach",
      status: "pending",
      foodBank: "Harbor Community Food Bank",
      item: spinach.item,
      category: spinach.category,
      quantity: spinach.quantity,
      unit: spinach.unit,
      weightLbs: spinach.weightLbs,
      notes: `Expiration date: ${spinach.expirationDate}\nKeep chilled for collection.`,
      pickupDate: dateOffsetFromToday(1),
      pickupTime: "9:00 AM – 11:00 AM",
      store: "FreshMart Market",
      inventoryItemId: spinach.id,
      submittedAt: new Date().toISOString()
    },
    {
      id: "sample-donation-bakery",
      status: "pickup_in_progress",
      foodBank: "Harbor Community Food Bank",
      item: bakery.item,
      category: bakery.category,
      quantity: bakery.quantity,
      unit: bakery.unit,
      weightLbs: bakery.weightLbs,
      notes: `Expiration date: ${bakery.expirationDate}\nSorted and ready at the receiving desk.`,
      pickupDate: pickupNow.date,
      pickupTime: pickupNow.time,
      store: "FreshMart Market",
      inventoryItemId: bakery.id,
      submittedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
    },
    {
      id: "sample-donation-yogurt",
      status: "accepted",
      foodBank: "Northside Pantry",
      item: yogurt.item,
      category: yogurt.category,
      quantity: yogurt.quantity,
      unit: yogurt.unit,
      weightLbs: yogurt.weightLbs,
      notes: `Expiration date: ${yogurt.expirationDate}\nKeep refrigerated until pickup.`,
      pickupDate: dateOffsetFromToday(2),
      pickupTime: "11:00 AM – 1:00 PM",
      store: "FreshMart Market",
      inventoryItemId: yogurt.id,
      submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: "sample-donation-apples",
      status: "completed",
      foodBank: "Harbor Community Food Bank",
      item: "Fresh apples",
      category: "Produce",
      quantity: 32,
      unit: "lbs",
      weightLbs: 32,
      notes: "Collected by the pantry team and checked in at receiving.",
      pickupDate: dateOffsetFromToday(-1),
      pickupTime: "1:00 PM – 3:00 PM",
      store: "FreshMart Market",
      submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  return records.map((donation) => {
    const notification = createStatusNotification(donation, donation.status);
    notification.id = `sample-notification-${donation.id}`;
    notification.read = true;
    notification.isSample = true;
    return { ...donation, isSample: true, notifications: [notification] };
  });
}

function initializeSampleData() {
  if (localStorage.getItem(donationStorageKey) !== null
    || localStorage.getItem(inventoryStorageKey) !== null) return;
  const inventory = createSampleInventory();
  localStorage.setItem(inventoryStorageKey, JSON.stringify(inventory));
  localStorage.setItem(donationStorageKey, JSON.stringify(createSampleDonations(inventory)));
}

const foodBank = document.querySelector("#foodBank");
const bankName = document.querySelector("#bankName");
const bankAddress = document.querySelector("#bankAddress");
const summaryBank = document.querySelector("#summaryBank");
const itemName = document.querySelector("#itemName");
const quantity = document.querySelector("#quantity");
const unit = document.querySelector("#unit");
const totalWeight = document.querySelector("#totalWeight");
const totalWeightField = document.querySelector("#totalWeightField");
const summaryItem = document.querySelector("#summaryItem");
const summaryQuantity = document.querySelector("#summaryQuantity");
const summaryPackageWeight = document.querySelector("#summaryPackageWeight");
const mealEstimate = document.querySelector("#mealEstimate");
const category = document.querySelector("#category");
const summaryIcon = document.querySelector(".summary-icon");
const mealEstimateDisplay = document.querySelector("#mealEstimateDisplay");
const mealEstimateMissing = document.querySelector("#mealEstimateMissing");
const dateInput = document.querySelector("#pickupDate");
const pickupTime = document.querySelector("#pickupTime");
const submitDonationButton = document.querySelector("#submitDonationButton");
const donationForm = document.querySelector("#donationForm");
const inventoryForm = document.querySelector("#inventoryForm");
const inventoryUnit = document.querySelector("#inventoryUnit");
const inventoryWeight = document.querySelector("#inventoryWeight");
const inventoryWeightField = document.querySelector("#inventoryWeightField");
const inventoryExpiry = document.querySelector("#inventoryExpiry");
const inventoryList = document.querySelector("#inventoryList");
const inventorySubmitButton = document.querySelector("#inventorySubmitButton");
const cancelInventoryEditButton = document.querySelector("#cancelInventoryEdit");
const draftStatusText = document.querySelector("#draftStatusText");
const discardDraftButton = document.querySelector("#discardDraftButton");
const profilePhotoInput = document.querySelector("#profilePhotoInput");
const profilePhotoImage = document.querySelector("#profilePhotoImage");
const profilePhotoInitials = document.querySelector("#profilePhotoInitials");
const profilePhotoStatus = document.querySelector("#profilePhotoStatus");
const bankAvailabilityBadge = document.querySelector("#bankAvailabilityBadge");
const bankAvailabilityHint = document.querySelector("#bankAvailabilityHint");
const receiverFoodBank = document.querySelector("#receiverFoodBank");
const receiverSearch = document.querySelector("#receiverSearch");
const receiverCategory = document.querySelector("#receiverCategory");
const receiverStatus = document.querySelector("#receiverStatus");
const receiverResults = document.querySelector("#receiverResults");
const availabilityText = document.querySelector("#availabilityText");
const availabilityIndicator = document.querySelector("#availabilityIndicator");
const availabilityToggle = document.querySelector("#availabilityToggle");
const donationList = document.querySelector("#donationList");
const notificationButton = document.querySelector("#notificationButton");
const notificationPanel = document.querySelector("#notificationPanel");
const notificationWrap = document.querySelector("#notificationWrap");
const notificationList = document.querySelector("#notificationList");
const notificationCount = document.querySelector("#notificationCount");
const views = {
  overview: document.querySelector("#overviewView"),
  donor: document.querySelector("#donorView"),
  inventory: document.querySelector("#inventoryView"),
  receiver: document.querySelector("#receiverView"),
  history: document.querySelector("#historyView"),
  profile: document.querySelector("#profileView"),
  settings: document.querySelector("#settingsView")
};
const navLinks = document.querySelectorAll(".nav a[data-view]");
const perspectiveButtons = document.querySelectorAll("[data-perspective]");
const settingsControls = {
  theme: document.querySelector("#settingsTheme"),
  accent: document.querySelector("#settingsAccent"),
  textSize: document.querySelector("#settingsTextSize"),
  spacing: document.querySelector("#settingsSpacing"),
  reducedMotion: document.querySelector("#settingsReducedMotion")
};
const historyTabs = [...document.querySelectorAll("[data-history-tab]")];
const pickupPanel = document.querySelector("#pickupPanel");
const historyLogPanel = document.querySelector("#historyLogPanel");
const historySearch = document.querySelector("#historySearch");
const historyCategory = document.querySelector("#historyCategory");
const historyStatus = document.querySelector("#historyStatus");
const historyResults = document.querySelector("#historyResults");
let activeHistoryTab = "pickup";
let storeProfile = { ...defaultStoreProfile };
let profileImageDraft = "";
let profileImageSelectionId = 0;
let inventoryItemSourceId = "";
let editingInventoryItemId = "";
let uiSettings = { ...defaultUISettings };
let activePerspective = "store";
let foodBankAvailability = {};

const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const todayString = today.toISOString().split("T")[0];
dateInput.min = todayString;
dateInput.value = todayString;
inventoryExpiry.min = todayString;
inventoryWeight.required = inventoryUnit.value !== "lbs";
inventoryWeightField.classList.toggle("hidden", inventoryUnit.value === "lbs");
inventoryExpiry.value = todayString;

foodBank.addEventListener("change", () => {
  bankName.textContent = foodBank.value;
  bankAddress.textContent = foodBankData[foodBank.value];
  summaryBank.textContent = foodBank.value;
  updateDonorAvailability();
});

document.querySelectorAll(".category-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".category-chip").forEach((item) => item.classList.remove("active"));
    chip.classList.add("active");
    const selected = chip.dataset.category;
    category.value = selected;
    summaryIcon.textContent = categoryIcons[selected];
    markDraftChanged();
  });
});

inventoryUnit.addEventListener("change", () => {
  const packageUnit = inventoryUnit.value !== "lbs";
  inventoryWeightField.classList.toggle("hidden", !packageUnit);
  inventoryWeight.required = packageUnit;
});

function updateSummary() {
  summaryItem.textContent = itemName.value.trim() || "Fresh produce";
  const amount = quantity.value || "40";
  summaryQuantity.textContent = `${amount} ${unit.value}`;
  const weight = unit.value === "lbs" ? Number(amount) : Number(totalWeight.value || 0);
  mealEstimateDisplay.classList.toggle("hidden", weight <= 0);
  mealEstimateMissing.classList.toggle("hidden", weight > 0);
  if (weight > 0) mealEstimate.textContent = Math.max(1, Math.round(weight * 0.82));
  summaryPackageWeight.textContent = totalWeight.value
    ? `Total weight: ${totalWeight.value} lbs`
    : "Enter total weight to estimate impact";
}

[itemName, quantity, totalWeight].forEach((field) => field.addEventListener("input", updateSummary));
unit.addEventListener("change", () => {
  totalWeightField.classList.toggle("hidden", unit.value === "lbs");
  totalWeight.required = unit.value !== "lbs";
  summaryPackageWeight.classList.toggle("hidden", unit.value === "lbs");
  updateSummary();
});
totalWeightField.classList.toggle("hidden", unit.value === "lbs");
totalWeight.required = unit.value !== "lbs";
summaryPackageWeight.classList.toggle("hidden", unit.value === "lbs");
updateSummary();

pickupTime.addEventListener("change", updatePickupSummary);
dateInput.addEventListener("change", () => {
  updatePickupSummary();
  updateDonorAvailability();
});
updatePickupSummary();
updateDonorAvailability();

function updatePickupSummary() {
  if (!dateInput.value) {
    document.querySelector("#summaryPickup").textContent = "Select date & time";
    return;
  }
  const date = new Date(`${dateInput.value}T12:00:00`);
  const formatted = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  document.querySelector("#summaryPickup").textContent = `${formatted} · ${pickupTime.value}`;
}

function getDonationDraft() {
  return {
    foodBank: foodBank.value,
    item: itemName.value,
    quantity: quantity.value,
    unit: unit.value,
    totalWeight: totalWeight.value,
    category: category.value,
    notes: document.querySelector("#notes").value,
    pickupDate: dateInput.value,
    pickupTime: pickupTime.value,
    inventoryItemId: inventoryItemSourceId,
    updatedAt: new Date().toISOString()
  };
}

function setDraftStatus(message, hasDraft) {
  draftStatusText.textContent = message;
  discardDraftButton.classList.toggle("hidden", !hasDraft);
}

function markDraftChanged() {
  setDraftStatus("Unsaved changes", true);
}

function saveDonationDraft() {
  try {
    localStorage.setItem(donationDraftStorageKey, JSON.stringify(getDonationDraft()));
    setDraftStatus("Draft saved in this browser", true);
    showToast("Draft saved", "You can return and finish it later in this browser.");
  } catch (error) {
    console.error("Could not save the donation draft.", error);
    setDraftStatus("Draft could not be saved", false);
    showToast("Could not save draft", "Browser storage is unavailable.");
  }
}

function loadDonationDraft() {
  try {
    const savedDraft = localStorage.getItem(donationDraftStorageKey);
    if (savedDraft === null) {
      setDraftStatus("No saved draft", false);
      return;
    }

    const draft = JSON.parse(savedDraft);
    if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
      throw new Error("Saved donation draft is invalid.");
    }
    if (draft.foodBank && [...foodBank.options].some((option) => option.value === draft.foodBank)) foodBank.value = draft.foodBank;
    if (typeof draft.item === "string") itemName.value = draft.item;
    if (typeof draft.quantity === "string" || typeof draft.quantity === "number") quantity.value = draft.quantity;
    if ([...unit.options].some((option) => option.value === draft.unit)) unit.value = draft.unit;
    if (typeof draft.totalWeight === "string" || typeof draft.totalWeight === "number") totalWeight.value = draft.totalWeight;
    if (Object.prototype.hasOwnProperty.call(categoryIcons, draft.category)) category.value = draft.category;
    if (typeof draft.notes === "string") document.querySelector("#notes").value = draft.notes;
    if (typeof draft.pickupDate === "string") dateInput.value = draft.pickupDate;
    if ([...pickupTime.options].some((option) => option.value === draft.pickupTime)) pickupTime.value = draft.pickupTime;
    inventoryItemSourceId = typeof draft.inventoryItemId === "string" ? draft.inventoryItemId : "";

    document.querySelectorAll(".category-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.category === category.value);
    });
    bankName.textContent = foodBank.value;
    bankAddress.textContent = foodBankData[foodBank.value];
    summaryBank.textContent = foodBank.value;
    totalWeightField.classList.toggle("hidden", unit.value === "lbs");
    totalWeight.required = unit.value !== "lbs";
    summaryPackageWeight.classList.toggle("hidden", unit.value === "lbs");
    summaryIcon.textContent = categoryIcons[category.value];
    updateSummary();
    updatePickupSummary();
    updateDonorAvailability();
    const updatedAt = new Date(draft.updatedAt);
    const savedLabel = Number.isNaN(updatedAt.getTime())
      ? "Draft saved in this browser"
      : `Draft saved at ${updatedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    setDraftStatus(savedLabel, true);
  } catch (error) {
    console.error("Could not load the saved donation draft.", error);
    setDraftStatus("Saved draft could not be loaded", false);
    showToast("Could not load saved draft", "The saved draft is invalid or unavailable.");
  }
}

function discardDonationDraft() {
  try {
    localStorage.removeItem(donationDraftStorageKey);
    donationForm.reset();
    foodBank.value = "Harbor Community Food Bank";
    quantity.value = "";
    totalWeight.value = "";
    category.value = "Produce";
    inventoryItemSourceId = "";
    dateInput.value = todayString;
    pickupTime.selectedIndex = 0;
    document.querySelectorAll(".category-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.category === category.value);
    });
    bankName.textContent = foodBank.value;
    bankAddress.textContent = foodBankData[foodBank.value];
    summaryBank.textContent = foodBank.value;
    totalWeightField.classList.toggle("hidden", unit.value === "lbs");
    totalWeight.required = unit.value !== "lbs";
    summaryPackageWeight.classList.toggle("hidden", unit.value === "lbs");
    summaryIcon.textContent = categoryIcons[category.value];
    updateSummary();
    updatePickupSummary();
    updateDonorAvailability();
    setDraftStatus("No saved draft", false);
    showToast("Draft discarded", "The saved donation draft was removed.");
  } catch (error) {
    console.error("Could not discard the donation draft.", error);
    showToast("Could not discard draft", "Browser storage is unavailable.");
  }
}

document.querySelector("#saveButton").addEventListener("click", saveDonationDraft);
discardDraftButton.addEventListener("click", discardDonationDraft);
donationForm.addEventListener("input", markDraftChanged);
donationForm.addEventListener("change", markDraftChanged);

donationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isAcceptingToday(foodBank.value) && dateInput.value === todayString) {
    showToast("Food bank is not accepting today", "Choose another food bank or a future pickup date.");
    return;
  }
  const donation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: "pending",
    foodBank: foodBank.value,
    item: itemName.value.trim(),
    category: category.value,
    quantity: Number(quantity.value),
    unit: unit.value,
    weightLbs: unit.value === "lbs" ? Number(quantity.value) : Number(totalWeight.value),
    notes: document.querySelector("#notes").value.trim(),
    pickupDate: dateInput.value,
    pickupTime: pickupTime.value,
    submittedAt: new Date().toISOString(),
    store: storeProfile.storeName,
    inventoryItemId: inventoryItemSourceId || undefined
  };
  donation.notifications = [createStatusNotification(donation, "pending")];

  try {
    const donations = readDonations();
    donations.unshift(donation);
    localStorage.setItem(donationStorageKey, JSON.stringify(donations));
    localStorage.removeItem(donationDraftStorageKey);
    inventoryItemSourceId = "";
    setDraftStatus("No saved draft", false);
    renderAllDonationViews();
    showToast("Donation submitted", `${foodBank.value} can now see your donation.`);
  } catch (error) {
    console.error("Could not save the donation in this browser.", error);
    showToast("Could not submit donation", "Browser storage is unavailable. Try opening the prototype from localhost.");
  }
});

function readDonations() {
  const storedDonations = localStorage.getItem(donationStorageKey);
  if (!storedDonations) return [];

  const donations = JSON.parse(storedDonations);
  if (!Array.isArray(donations)) {
    throw new Error("Saved donation data is not a list.");
  }
  return donations.map((donation) => {
    const status = donation.status === "delivered"
      ? "pickup_in_progress"
      : donation.status === "processed"
        ? "accepted"
        : donation.status || "pending";
    const savedNotifications = Array.isArray(donation.notifications) ? donation.notifications : [];
    const alreadyHasPickupNotification = savedNotifications.some(
      (notification) => notification.title === statusNotifications.pickup_in_progress.title
    );
    const notifications = savedNotifications.map((notification) => {
      if (notification.title === "Order processed successfully") {
        return {
          ...notification,
          title: statusNotifications.accepted.title,
          message: statusNotifications.accepted.message(donation)
        };
      }
      if (notification.title === "Items marked delivered") {
        if (alreadyHasPickupNotification) return null;
        return {
          ...notification,
          title: statusNotifications.pickup_in_progress.title,
          message: statusNotifications.pickup_in_progress.message(donation)
        };
      }
      if (notification.title === "Order fully completed") {
        return { ...notification, message: statusNotifications.completed.message(donation) };
      }
      return notification;
    }).filter(Boolean);
    const seenNotificationTitles = new Set();
    const uniqueNotifications = notifications.filter((notification) => {
      if (seenNotificationTitles.has(notification.title)) return false;
      seenNotificationTitles.add(notification.title);
      return true;
    });
    const normalized = {
      ...donation,
      status,
      notifications: uniqueNotifications
    };
    if (normalized.notifications.length === 0) {
      normalized.notifications.push(createStatusNotification(normalized, normalized.status));
    }
    return normalized;
  });
}

function readStoreProfile() {
  const storedProfile = localStorage.getItem(profileStorageKey);
  if (!storedProfile) return { ...defaultStoreProfile };

  const profile = JSON.parse(storedProfile);
  if (!profile || typeof profile !== "object" || typeof profile.storeName !== "string" || typeof profile.location !== "string") {
    throw new Error("Saved store profile is invalid.");
  }
  if (profile.profileImageData !== undefined
    && (typeof profile.profileImageData !== "string"
      || (profile.profileImageData !== "" && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(profile.profileImageData))
      || profile.profileImageData.length > 500000)) {
    throw new Error("Saved store profile picture is invalid.");
  }
  return { ...defaultStoreProfile, ...profile };
}

function loadFoodBankAvailability() {
  try {
    const storedAvailability = localStorage.getItem(availabilityStorageKey);
    if (!storedAvailability) {
      foodBankAvailability = {};
      return;
    }

    const parsedAvailability = JSON.parse(storedAvailability);
    if (!parsedAvailability || typeof parsedAvailability !== "object" || Array.isArray(parsedAvailability)) {
      throw new Error("Saved food bank availability is invalid.");
    }
    foodBankAvailability = parsedAvailability;
  } catch (error) {
    console.error("Could not load food bank availability.", error);
    foodBankAvailability = {};
    showToast("Could not load pickup availability", "Availability data is unavailable or invalid.");
  }
}

function isAcceptingToday(foodBankName) {
  const availability = foodBankAvailability[foodBankName];
  return !availability || availability.date !== todayString || availability.accepting !== false;
}

function updateDonorAvailability() {
  const accepting = isAcceptingToday(foodBank.value);
  const sameDayPickup = dateInput.value === todayString;
  const blocked = !accepting && sameDayPickup;

  bankAvailabilityBadge.textContent = accepting ? "Accepting today" : "Not accepting today";
  bankAvailabilityBadge.classList.toggle("not-accepting", !accepting);
  bankAvailabilityHint.textContent = blocked
    ? "This food bank is not accepting today's pickups. Choose another bank or a future date."
    : accepting
      ? "This food bank is accepting donations today."
      : "Not accepting today; you can still request a future pickup.";
  bankAvailabilityHint.classList.toggle("not-accepting", !accepting);
  submitDonationButton.disabled = blocked;
}

function renderFoodBankAvailability() {
  const accepting = isAcceptingToday(receiverFoodBank.value);
  availabilityText.textContent = accepting ? "Accepting donations today" : "Not accepting donations today";
  availabilityIndicator.classList.toggle("unavailable", !accepting);
  availabilityToggle.textContent = accepting ? "Stop accepting today" : "Accept donations today";
  availabilityToggle.classList.toggle("start-accepting", !accepting);
  availabilityToggle.setAttribute("aria-pressed", String(accepting));
}

availabilityToggle.addEventListener("click", () => {
  const bankName = receiverFoodBank.value;
  const accepting = !isAcceptingToday(bankName);
  const nextAvailability = {
    ...foodBankAvailability,
    [bankName]: { date: todayString, accepting }
  };

  try {
    localStorage.setItem(availabilityStorageKey, JSON.stringify(nextAvailability));
    foodBankAvailability = nextAvailability;
    renderFoodBankAvailability();
    updateDonorAvailability();
    showToast(
      accepting ? "Now accepting donations" : "Today's donations paused",
      `${bankName} is ${accepting ? "accepting" : "not accepting"} donations today.`
    );
  } catch (error) {
    console.error("Could not save food bank availability.", error);
    showToast("Could not update pickup availability", "Browser storage is unavailable.");
  }
});

receiverFoodBank.addEventListener("change", () => {
  renderReceiverDashboard();
  renderFoodBankAvailability();
});

[receiverSearch, receiverCategory, receiverStatus].forEach((control) => {
  control.addEventListener(control === receiverSearch ? "input" : "change", renderReceiverDashboard);
});
document.querySelector("#clearReceiverFilters").addEventListener("click", () => {
  receiverSearch.value = "";
  receiverCategory.value = "all";
  receiverStatus.value = "all";
  renderReceiverDashboard();
});

function renderAllDonationViews() {
  renderReceiverDashboard();
  renderOverview();
  renderHistory();
  renderInventory();
  renderNotifications();
}

function readInventory() {
  const stored = localStorage.getItem(inventoryStorageKey);
  if (stored === null) return [];
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed)) throw new Error("Stored inventory is not a list.");
  return parsed.map((item) => {
    const expirationDate = item && typeof item.expirationDate === "string" ? item.expirationDate : "";
    const [year, month, day] = /^\d{4}-\d{2}-\d{2}$/.test(expirationDate)
      ? expirationDate.split("-").map(Number)
      : [];
    const validDate = Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day)
      && new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10) === expirationDate;
    if (!item || typeof item !== "object"
      || typeof item.id !== "string"
      || typeof item.item !== "string"
      || !Number.isFinite(item.quantity)
      || item.quantity <= 0
      || !["Produce", "Bakery", "Dairy", "Protein", "Packaged"].includes(item.category)
      || !["lbs", "boxes", "bags", "cases"].includes(item.unit)
      || !validDate) {
      throw new Error("Stored inventory contains an invalid stock record.");
    }
    if (item.unit !== "lbs" && (!Number.isFinite(item.weightLbs) || item.weightLbs <= 0)) {
      throw new Error("Stored package inventory is missing a valid combined weight.");
    }
    return {
      ...item,
      notes: typeof item.notes === "string" ? item.notes : "",
      createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date(0).toISOString()
    };
  });
}

function readInventoryNotifications() {
  const stored = localStorage.getItem(inventoryNotificationStorageKey);
  if (stored === null) return [];
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed)) throw new Error("Stored inventory notifications are not a list.");
  return parsed.map((notification) => {
    if (!notification || typeof notification.id !== "string"
      || typeof notification.title !== "string"
      || typeof notification.message !== "string"
      || typeof notification.createdAt !== "string"
      || typeof notification.read !== "boolean") {
      throw new Error("Stored inventory notification is invalid.");
    }
    return notification;
  });
}

function currentLocalDateString() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function daysUntilExpiration(expirationDate) {
  const toUtcDay = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtcDay(expirationDate) - toUtcDay(currentLocalDateString())) / 86400000);
}

function syncExpiryNotifications(items) {
  const notifications = readInventoryNotifications();
  const existingIds = new Set(notifications.map((notification) => notification.id));
  const createdAt = new Date().toISOString();
  let changed = false;

  items.forEach((item) => {
    const daysLeft = daysUntilExpiration(item.expirationDate);
    const milestone = daysLeft <= 0 ? 0 : expiryReminderDays.find((days, index) => (
      daysLeft <= days && (index === expiryReminderDays.length - 1 || daysLeft > expiryReminderDays[index + 1])
    ));
    if (milestone === undefined) return;
    const id = `${item.id}:${item.expirationDate}:${milestone}`;
    if (existingIds.has(id)) return;
    const timeUntilExpiry = `${daysLeft} day${daysLeft === 1 ? "" : "s"}`;
    notifications.unshift({
      id,
      title: daysLeft < 0 ? `Expiry date passed: ${item.item}` : milestone === 0 ? `Expires today: ${item.item}` : `Expiration reminder: ${item.item}`,
      message: daysLeft < 0
        ? `${item.item} expired on ${item.expirationDate}. Review the stock record in Stock inventory.`
        : milestone === 0
          ? `${item.item} expires today (${item.expirationDate}). Review it in Stock inventory.`
          : `${item.item} expires in ${timeUntilExpiry} (${item.expirationDate}). List it for pickup from Stock inventory.`,
      createdAt,
      read: false,
      isSample: item.isSample === true
    });
    existingIds.add(id);
    changed = true;
  });

  if (changed) localStorage.setItem(inventoryNotificationStorageKey, JSON.stringify(notifications));
  return notifications;
}

function inventoryDonationState(item, donations) {
  const linkedDonation = donations.find((donation) => donation.inventoryItemId === item.id);
  if (!linkedDonation) return "in_stock";
  if (linkedDonation.status === "completed") return "donated";
  if (["pending", "accepted", "pickup_in_progress"].includes(linkedDonation.status)) return "listed";
  return "in_stock";
}

function expirationLabel(expirationDate) {
  const days = daysUntilExpiration(expirationDate);
  if (days < 0) return `Expired ${Math.abs(days)} day${days === -1 ? "" : "s"} ago`;
  if (days === 0) return "Expires today";
  if (days === 1) return "Expires tomorrow";
  return `Expires in ${days} days`;
}

function renderInventory() {
  let items;
  let donations;
  inventoryExpiry.min = currentLocalDateString();
  try {
    items = readInventory();
    donations = readDonations();
    syncExpiryNotifications(items);
  } catch (error) {
    console.error("Could not load stock inventory.", error);
    inventoryList.replaceChildren(createMessage("Stock inventory could not be loaded from this browser."));
    document.querySelector("#inventoryItemCount").textContent = "Unavailable";
    document.querySelector("#inventoryExpiringCount").textContent = "—";
    document.querySelector("#inventoryListedCount").textContent = "—";
    document.querySelector("#inventoryListCount").textContent = "Unavailable";
    return;
  }

  const states = new Map(items.map((item) => [item.id, inventoryDonationState(item, donations)]));
  const expiringCount = items.filter((item) => {
    const days = daysUntilExpiration(item.expirationDate);
    return states.get(item.id) === "in_stock" && days >= 0 && days <= 14;
  }).length;
  const listedCount = [...states.values()].filter((state) => state === "listed").length;
  document.querySelector("#inventoryItemCount").textContent = String(items.length);
  document.querySelector("#inventoryExpiringCount").textContent = String(expiringCount);
  document.querySelector("#inventoryListedCount").textContent = String(listedCount);
  document.querySelector("#inventoryListCount").textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;
  inventoryList.replaceChildren();

  if (items.length === 0) {
    inventoryList.append(createMessage("No stock items yet. Add items above to track expiry dates and prepare pickups."));
    return;
  }

  items.forEach((item) => {
    const state = states.get(item.id);
    const card = document.createElement("article");
    card.className = "inventory-card";
    const details = document.createElement("div");
    details.className = "inventory-card-main";
    const heading = document.createElement("div");
    heading.className = "inventory-card-heading";
    const title = document.createElement("h3");
    title.textContent = item.item;
    const categoryBadge = document.createElement("span");
    categoryBadge.className = "inventory-category";
    categoryBadge.textContent = item.category;
    heading.append(title, categoryBadge);
    if (item.isSample) {
      const sampleBadge = document.createElement("span");
      sampleBadge.className = "sample-record-badge";
      sampleBadge.textContent = "Sample";
      heading.append(sampleBadge);
    }
    const metadata = document.createElement("p");
    metadata.className = "inventory-card-meta";
    metadata.textContent = `${item.quantity} ${item.unit}${item.unit === "lbs" ? "" : ` · ${item.weightLbs} lbs total`} · ${item.expirationDate}`;
    const expiry = document.createElement("strong");
    const days = daysUntilExpiration(item.expirationDate);
    expiry.className = `inventory-expiry${days < 0 ? " expired" : days <= 7 ? " urgent" : ""}`;
    expiry.textContent = expirationLabel(item.expirationDate);
    details.append(heading, metadata, expiry);
    if (item.notes) {
      const notes = document.createElement("p");
      notes.className = "inventory-card-notes";
      notes.textContent = item.notes;
      details.append(notes);
    }

    const actions = document.createElement("div");
    actions.className = "inventory-card-actions";
    const status = document.createElement("span");
    status.className = `inventory-status ${state}`;
    status.textContent = state === "listed" ? "Listed for pickup" : state === "donated" ? "Donated" : "In stock";
    actions.append(status);
    if (state !== "listed" && state !== "donated") {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "secondary-button";
      edit.dataset.inventoryAction = "edit";
      edit.dataset.inventoryId = item.id;
      edit.textContent = "Edit";
      const list = document.createElement("button");
      list.type = "button";
      list.className = "primary-button";
      list.dataset.inventoryAction = "list";
      list.dataset.inventoryId = item.id;
      list.textContent = "List for pickup";
      actions.append(edit, list);
    }
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "text-button";
    remove.dataset.inventoryAction = "remove";
    remove.dataset.inventoryId = item.id;
    remove.textContent = "Remove";
    actions.append(remove);
    card.append(details, actions);
    inventoryList.append(card);
  });
}

function resetInventoryForm() {
  inventoryForm.reset();
  inventoryExpiry.value = currentLocalDateString();
  inventoryUnit.value = "lbs";
  inventoryWeightField.classList.add("hidden");
  inventoryWeight.required = false;
  editingInventoryItemId = "";
  inventorySubmitButton.textContent = "Add to inventory";
  cancelInventoryEditButton.classList.add("hidden");
}

function startInventoryEdit(item) {
  editingInventoryItemId = item.id;
  inventoryForm.querySelector('[name="item"]').value = item.item;
  inventoryForm.querySelector('[name="category"]').value = item.category;
  inventoryForm.querySelector('[name="quantity"]').value = String(item.quantity);
  inventoryUnit.value = item.unit;
  inventoryWeight.value = item.unit === "lbs" ? "" : String(item.weightLbs);
  inventoryWeightField.classList.toggle("hidden", item.unit === "lbs");
  inventoryWeight.required = item.unit !== "lbs";
  inventoryExpiry.value = item.expirationDate;
  inventoryForm.querySelector('[name="notes"]').value = item.notes;
  inventorySubmitButton.textContent = "Save changes";
  cancelInventoryEditButton.classList.remove("hidden");
  inventoryForm.scrollIntoView({ behavior: uiSettings.reducedMotion ? "auto" : "smooth", block: "start" });
}

function prefillDonationFromInventory(item) {
  if (localStorage.getItem(donationDraftStorageKey)
    && !window.confirm("Replace the current donation form and saved draft with this stock item?")) return;
  const expiryNote = `Expiration date: ${item.expirationDate}`;
  itemName.value = item.item;
  category.value = item.category;
  document.querySelectorAll(".category-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.category === item.category);
  });
  quantity.value = String(item.quantity);
  unit.value = item.unit;
  totalWeight.value = item.unit === "lbs" ? "" : String(item.weightLbs);
  document.querySelector("#totalWeightField").classList.toggle("hidden", item.unit === "lbs");
  totalWeight.required = item.unit !== "lbs";
  document.querySelector("#notes").value = [item.notes, expiryNote].filter(Boolean).join("\n");
  inventoryItemSourceId = item.id;
  updateSummary();
  updatePickupSummary();
  updateDonorAvailability();
  try {
    localStorage.setItem(donationDraftStorageKey, JSON.stringify(getDonationDraft()));
    setDraftStatus("Stock item loaded — review before submitting", true);
  } catch (error) {
    console.error("Could not save the stock donation draft.", error);
    setDraftStatus("Stock item loaded — draft could not be saved", false);
  }
  activateView("donor");
  showToast("Stock item ready", "Review the food bank and pickup time before submitting the donation.");
}

inventoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(inventoryForm);
  const unitName = String(formData.get("unit"));
  const item = {
    id: editingInventoryItemId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    item: String(formData.get("item")).trim(),
    category: String(formData.get("category")),
    quantity: Number(formData.get("quantity")),
    unit: unitName,
    weightLbs: unitName === "lbs" ? Number(formData.get("quantity")) : Number(formData.get("weightLbs")),
    expirationDate: String(formData.get("expirationDate")),
    notes: String(formData.get("notes") || "").trim(),
    createdAt: new Date().toISOString()
  };
  try {
    const items = readInventory();
    const index = items.findIndex((entry) => entry.id === editingInventoryItemId);
    if (editingInventoryItemId && index === -1) throw new Error("The stock item being edited no longer exists.");
    if (index >= 0) {
      item.createdAt = items[index].createdAt;
      items[index] = item;
    } else {
      items.unshift(item);
    }
    localStorage.setItem(inventoryStorageKey, JSON.stringify(items));
    resetInventoryForm();
    renderAllDonationViews();
    showToast(index >= 0 ? "Stock item updated" : "Stock item added", `${item.item} is now in your inventory.`);
  } catch (error) {
    console.error("Could not save the stock item.", error);
    showToast("Could not save stock item", "Browser storage is unavailable or the existing inventory is invalid.");
  }
});

cancelInventoryEditButton.addEventListener("click", resetInventoryForm);

inventoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-inventory-action]");
  if (!button) return;
  try {
    const items = readInventory();
    const item = items.find((entry) => entry.id === button.dataset.inventoryId);
    if (!item) throw new Error("The selected stock item no longer exists.");
    if (button.dataset.inventoryAction === "edit") {
      startInventoryEdit(item);
      return;
    }
    if (button.dataset.inventoryAction === "list") {
      prefillDonationFromInventory(item);
      return;
    }
    if (button.dataset.inventoryAction === "remove") {
      if (!window.confirm(`Remove ${item.item} from stock inventory?`)) return;
      localStorage.setItem(inventoryStorageKey, JSON.stringify(items.filter((entry) => entry.id !== item.id)));
      if (editingInventoryItemId === item.id) resetInventoryForm();
      renderAllDonationViews();
      showToast("Stock item removed", `${item.item} was removed from inventory.`);
    }
  } catch (error) {
    console.error("Could not update the selected stock item.", error);
    showToast("Could not update inventory", "The stock item could not be read or changed in this browser.");
  }
});

function renderOverview() {
  let donations;
  try {
    donations = readDonations();
  } catch (error) {
    console.error("Could not read donation history.", error);
    document.querySelector("#overviewRecentList").replaceChildren(createMessage("Donation history could not be loaded from this browser."));
    return;
  }

  const pounds = getPounds(donations);
  const missingWeights = getUnweighedCount(donations);
  const partners = new Set(donations.map((donation) => donation.foodBank));
  document.querySelector("#overviewDonationCount").textContent = donations.length;
  document.querySelector("#overviewPounds").textContent = `${formatPounds(pounds)} lbs`;
  document.querySelector("#overviewWeightNote").textContent = getWeightNote(missingWeights);
  document.querySelector("#overviewPartnerCount").textContent = partners.size;
  document.querySelector("#sidebarImpact").textContent = `${formatPounds(pounds)} lbs`;
  document.querySelector("#sidebarImpactNote").textContent = missingWeights
    ? `Weight missing for ${missingWeights} package${missingWeights === 1 ? "" : "s"}`
    : "Includes reported package weights";

  const recentList = document.querySelector("#overviewRecentList");
  recentList.replaceChildren();
  if (donations.length === 0) {
    recentList.append(createMessage("Your submitted donations will appear here."));
    return;
  }
  donations.slice(0, 3).forEach((donation) => recentList.append(createDonationCard(donation, "store")));
}

function renderHistory() {
  const historyCount = document.querySelector("#historyCount");
  const pickupCount = document.querySelector("#historyPickupCount");
  const historyLogCount = document.querySelector("#historyLogCount");
  const pickupList = document.querySelector("#pickupList");
  const historyLogList = document.querySelector("#historyLogList");
  let donations;
  try {
    donations = readDonations();
  } catch (error) {
    console.error("Could not read donation history.", error);
    historyCount.textContent = "Unavailable";
    pickupList.replaceChildren(createMessage("Donation history could not be loaded from this browser."));
    historyLogList.replaceChildren(createMessage("Donation history could not be loaded from this browser."));
    return;
  }

  const pickupStatuses = new Set(["pending", "accepted", "pickup_in_progress"]);
  const pickupDonations = donations.filter((donation) => pickupStatuses.has(donation.status));
  const loggedDonations = donations.filter((donation) => !pickupStatuses.has(donation.status));

  historyCount.textContent = `${donations.length} ${donations.length === 1 ? "donation" : "donations"}`;
  pickupCount.textContent = pickupDonations.length;
  historyLogCount.textContent = loggedDonations.length;
  pickupList.replaceChildren();
  historyLogList.replaceChildren();

  const visiblePickupDonations = filterHistoryDonations(pickupDonations);
  const visibleLoggedDonations = filterHistoryDonations(loggedDonations);
  const activeDonations = activeHistoryTab === "pickup" ? pickupDonations : loggedDonations;
  const visibleDonations = activeHistoryTab === "pickup" ? visiblePickupDonations : visibleLoggedDonations;
  const hasFilters = historySearch.value.trim() !== "" || historyCategory.value !== "all" || historyStatus.value !== "all";
  historyResults.textContent = hasFilters
    ? `Showing ${visibleDonations.length} of ${activeDonations.length} ${activeHistoryTab === "pickup" ? "pickup" : "history"} records`
    : `${activeDonations.length} ${activeHistoryTab === "pickup" ? "pickup" : "history"} records`;

  if (visiblePickupDonations.length === 0) {
    pickupList.append(createMessage(pickupDonations.length === 0
      ? "Nothing is waiting for pickup right now. New donations will appear here."
      : "No pickup records match these filters. Try changing or clearing your search."));
  } else {
    visiblePickupDonations.forEach((donation) => pickupList.append(createDonationCard(donation, "store")));
  }

  if (visibleLoggedDonations.length === 0) {
    historyLogList.append(createMessage(loggedDonations.length === 0
      ? "No completed or declined donations yet. They'll appear here as pickup requests are resolved."
      : "No history records match these filters. Try changing or clearing your search."));
  } else {
    visibleLoggedDonations.forEach((donation) => historyLogList.append(createDonationCard(donation, "store")));
  }
}

function filterHistoryDonations(donations) {
  const query = historySearch.value.trim().toLocaleLowerCase();
  const selectedCategory = historyCategory.value;
  const selectedStatus = historyStatus.value;
  return donations.filter((donation) => {
    if (selectedCategory !== "all" && donation.category !== selectedCategory) return false;
    if (selectedStatus !== "all" && donation.status !== selectedStatus) return false;
    if (!query) return true;
    const searchableText = [
      donation.item,
      donation.foodBank,
      donation.store,
      donation.category,
      donation.notes,
      statusLabels[donation.status]
    ].filter(Boolean).join(" ").toLocaleLowerCase();
    return searchableText.includes(query);
  });
}

function clearHistoryFilters() {
  historySearch.value = "";
  historyCategory.value = "all";
  historyStatus.value = "all";
  renderHistory();
}

function escapeCsvCell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  const safeText = /^[\t\r\n ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function downloadDonationHistoryCsv() {
  try {
    const donations = readDonations();
    if (donations.length === 0) {
      showToast("No donation history yet", "Submit a donation before downloading a report.");
      return;
    }

    const rows = [
      ["Donation ID", "Item", "Food bank", "Store", "Category", "Quantity", "Unit", "Weight (lbs)", "Pickup date", "Pickup window", "Status", "Notes"],
      ...donations.map((donation) => [
        donation.id,
        donation.item,
        donation.foodBank,
        donation.store,
        donation.category,
        donation.quantity,
        donation.unit,
        getDonationWeight(donation) || "",
        donation.pickupDate,
        donation.pickupTime,
        statusLabels[donation.status] || statusLabels.pending,
        donation.notes
      ])
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")}`;
    const downloadUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `freshshare-donations-${todayString}.csv`;
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    showToast("CSV export ready", `${donations.length} donation records are prepared for download.`);
  } catch (error) {
    console.error("Could not export donation history.", error);
    showToast("Could not export donation history", "Check browser settings and try again.");
  }
}

function getDonationWeight(donation) {
  const weight = donation.unit === "lbs" ? Number(donation.quantity) : Number(donation.weightLbs);
  return Number.isFinite(weight) && weight > 0 ? weight : 0;
}

function hasRecordedWeight(donation) {
  return getDonationWeight(donation) > 0;
}

function getPounds(donations) {
  return donations.reduce((total, donation) => total + getDonationWeight(donation), 0);
}

function getUnweighedCount(donations) {
  return donations.filter((donation) => donation.unit !== "lbs" && !hasRecordedWeight(donation)).length;
}

function formatPounds(pounds) {
  return pounds.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function getWeightNote(missingWeights) {
  return missingWeights
    ? `Weight not recorded for ${missingWeights} package donation${missingWeights === 1 ? "" : "s"}`
    : "Includes reported package weights";
}

function initializeStoreProfile() {
  try {
    storeProfile = readStoreProfile();
    updateStoreDetails();
  } catch (error) {
    console.error("Could not load the store profile.", error);
    showToast("Could not load store profile", "Saved profile data is unavailable or invalid.");
  }
}

function updateStoreDetails() {
  document.querySelector("#profileStoreName").value = storeProfile.storeName;
  document.querySelector("#profileLocation").value = storeProfile.location;
  document.querySelector("#profileContact").value = storeProfile.contact;
  document.querySelector("#profileEmail").value = storeProfile.email;
  document.querySelector("#profilePhone").value = storeProfile.phone;
  document.querySelector("#sidebarStoreName").textContent = storeProfile.storeName;
  document.querySelector("#sidebarStoreLocation").textContent = storeProfile.location;
  const initials = storeProfile.storeName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
  const sidebarAvatar = document.querySelector("#storeAvatar");
  sidebarAvatar.replaceChildren();
  if (storeProfile.profileImageData) {
    const avatarImage = document.createElement("img");
    avatarImage.src = storeProfile.profileImageData;
    avatarImage.alt = "";
    avatarImage.setAttribute("aria-hidden", "true");
    sidebarAvatar.append(avatarImage);
  } else {
    sidebarAvatar.textContent = initials;
  }

  profileImageDraft = storeProfile.profileImageData;
  profilePhotoInitials.textContent = initials;
  if (profileImageDraft) profilePhotoImage.src = profileImageDraft;
  else profilePhotoImage.removeAttribute("src");
  profilePhotoImage.classList.toggle("hidden", !profileImageDraft);
  profilePhotoInitials.classList.toggle("hidden", Boolean(profileImageDraft));
  document.querySelector("#removeProfilePhoto").disabled = !profileImageDraft;
  profilePhotoStatus.textContent = profileImageDraft
    ? "Saved profile picture. Save profile after making any changes."
    : "No profile picture selected.";
}

document.querySelector("#chooseProfilePhoto").addEventListener("click", () => profilePhotoInput.click());

profilePhotoInput.addEventListener("change", async () => {
  const file = profilePhotoInput.files && profilePhotoInput.files[0];
  if (!file) return;
  const selectionId = ++profileImageSelectionId;
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!allowedTypes.has(file.type)) {
    profilePhotoInput.value = "";
    profilePhotoStatus.textContent = "Choose a JPEG, PNG, or WebP image.";
    showToast("Unsupported image", "Choose a JPEG, PNG, or WebP file.");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    profilePhotoInput.value = "";
    profilePhotoStatus.textContent = "Image must be 10 MB or smaller.";
    showToast("Image is too large", "Choose a picture smaller than 10 MB.");
    return;
  }

  let bitmap;
  profilePhotoStatus.textContent = "Preparing image…";
  try {
    bitmap = await createImageBitmap(file);
    if (selectionId !== profileImageSelectionId) return;
    const cropSize = Math.min(bitmap.width, bitmap.height);
    const sourceX = (bitmap.width - cropSize) / 2;
    const sourceY = (bitmap.height - cropSize) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare an image preview.");
    context.drawImage(bitmap, sourceX, sourceY, cropSize, cropSize, 0, 0, 256, 256);
    const imageData = canvas.toDataURL("image/jpeg", 0.82);
    if (imageData.length > 500000) throw new Error("The resized profile picture is too large to save.");
    profileImageDraft = imageData;
    profilePhotoImage.src = imageData;
    profilePhotoImage.classList.remove("hidden");
    profilePhotoInitials.classList.add("hidden");
    document.querySelector("#removeProfilePhoto").disabled = false;
    profilePhotoStatus.textContent = "Image ready. Save profile to apply it.";
  } catch (error) {
    console.error("Could not prepare the store profile picture.", error);
    profilePhotoStatus.textContent = "Could not load this image. Try another picture.";
    showToast("Could not load picture", "Try a different JPEG, PNG, or WebP image.");
  } finally {
    if (bitmap) bitmap.close();
    if (selectionId === profileImageSelectionId) profilePhotoInput.value = "";
  }
});

document.querySelector("#removeProfilePhoto").addEventListener("click", () => {
  profileImageSelectionId += 1;
  profileImageDraft = "";
  profilePhotoInput.value = "";
  profilePhotoImage.removeAttribute("src");
  profilePhotoImage.classList.add("hidden");
  profilePhotoInitials.classList.remove("hidden");
  document.querySelector("#removeProfilePhoto").disabled = true;
  profilePhotoStatus.textContent = "Picture removed from the preview. Save profile to apply.";
});

document.querySelector("#profileForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const nextProfile = {
    storeName: formData.get("storeName").trim(),
    location: formData.get("location").trim(),
    contact: formData.get("contact").trim(),
    email: formData.get("email").trim(),
    phone: formData.get("phone").trim(),
    profileImageData: profileImageDraft
  };

  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(nextProfile));
    storeProfile = nextProfile;
    updateStoreDetails();
    showToast("Profile saved", "Your store details have been updated.");
  } catch (error) {
    console.error("Could not save the store profile.", error);
    showToast("Could not save profile", "Browser storage is unavailable. Try opening the prototype from localhost.");
  }
});

function showToast(title, text) {
  document.querySelector("#toastTitle").textContent = title;
  document.querySelector("#toastText").textContent = text;
  const toast = document.querySelector("#toast");
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 3500);
}

function createStatusNotification(donation, status) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: statusNotifications[status].title,
    message: statusNotifications[status].message(donation),
    createdAt: new Date().toISOString(),
    read: false,
    isSample: donation.isSample === true
  };
}

function renderNotifications() {
  let donations;
  let stockNotifications;
  try {
    donations = readDonations();
    stockNotifications = readInventoryNotifications();
  } catch (error) {
    console.error("Could not read notifications.", error);
    notificationList.replaceChildren(createMessage("Notifications could not be loaded from this browser."));
    return;
  }

  const notifications = [
    ...donations.flatMap((donation) => donation.notifications.map((notification) => ({ ...notification, item: donation.item }))),
    ...stockNotifications
  ]
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));
  const unreadCount = notifications.filter((notification) => !notification.read).length;
  notificationCount.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
  notificationCount.classList.toggle("hidden", unreadCount === 0);
  notificationButton.setAttribute(
    "aria-label",
    unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"
  );
  document.querySelector("#markAllRead").disabled = unreadCount === 0;
  notificationList.replaceChildren();

  if (notifications.length === 0) {
    notificationList.append(createMessage("No notifications yet. Donation updates will appear here."));
    return;
  }
  notifications.forEach((notification) => notificationList.append(createNotificationCard(notification)));
}

function createNotificationCard(notification) {
  const card = document.createElement("article");
  card.className = `notification-item${notification.read ? "" : " unread"}`;

  const title = document.createElement("strong");
  title.textContent = notification.title;
  if (notification.isSample) {
    const sampleBadge = document.createElement("span");
    sampleBadge.className = "sample-record-badge";
    sampleBadge.textContent = "Sample";
    card.append(sampleBadge);
  }
  const message = document.createElement("p");
  message.textContent = notification.message;
  const time = document.createElement("time");
  time.dateTime = notification.createdAt;
  time.textContent = new Date(notification.createdAt).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
  card.append(title, message, time);
  return card;
}

notificationButton.addEventListener("click", () => {
  const isOpen = !notificationPanel.classList.contains("hidden");
  notificationPanel.classList.toggle("hidden", isOpen);
  notificationButton.setAttribute("aria-expanded", String(!isOpen));
  if (!isOpen) renderNotifications();
});

document.querySelector("#markAllRead").addEventListener("click", () => {
  try {
    const donations = readDonations().map((donation) => ({
      ...donation,
      notifications: donation.notifications.map((notification) => ({ ...notification, read: true }))
    }));
    const stockNotifications = readInventoryNotifications()
      .map((notification) => ({ ...notification, read: true }));
    localStorage.setItem(donationStorageKey, JSON.stringify(donations));
    localStorage.setItem(inventoryNotificationStorageKey, JSON.stringify(stockNotifications));
    renderAllDonationViews();
  } catch (error) {
    console.error("Could not mark notifications as read.", error);
    showToast("Could not update notifications", "Browser storage is unavailable.");
  }
});

document.addEventListener("click", (event) => {
  if (!notificationWrap.contains(event.target)) {
    notificationPanel.classList.add("hidden");
    notificationButton.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    notificationPanel.classList.add("hidden");
    notificationButton.setAttribute("aria-expanded", "false");
  }
});

document.querySelector("#menuButton").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    activateView(link.dataset.view);
  });
});

document.querySelectorAll("[data-open-view]").forEach((button) => {
  button.addEventListener("click", () => activateView(button.dataset.openView));
});

document.querySelector(".store-switcher").addEventListener("click", () => activateView("profile"));
document.querySelector("#exportHistoryButton").addEventListener("click", downloadDonationHistoryCsv);
perspectiveButtons.forEach((button) => {
  button.addEventListener("click", () => setPerspective(button.dataset.perspective));
});

function setPerspective(perspective, requestedView) {
  if (perspective !== "store" && perspective !== "foodbank") return;
  activePerspective = perspective;
  perspectiveButtons.forEach((button) => {
    const active = button.dataset.perspective === perspective;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  navLinks.forEach((link) => link.classList.toggle("hidden", Boolean(link.dataset.role) && link.dataset.role !== perspective));

  const defaultView = perspective === "store" ? "overview" : "receiver";
  const viewLink = [...navLinks].find((link) => link.dataset.view === requestedView);
  const viewName = viewLink && (!viewLink.dataset.role || viewLink.dataset.role === perspective) ? requestedView : defaultView;
  activateView(viewName);
}

function activateView(viewName) {
  const activeView = views[viewName];
  if (!activeView) return;
  const viewLink = [...navLinks].find((link) => link.dataset.view === viewName);
  if (viewLink && viewLink.dataset.role && viewLink.dataset.role !== activePerspective) return;

  Object.entries(views).forEach(([name, view]) => view.classList.toggle("hidden", name !== viewName));
  navLinks.forEach((link) => {
    const active = link.dataset.view === viewName;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  window.history.replaceState(null, "", `#${viewName}`);
  document.querySelector("#sidebar").classList.remove("open");
  if (viewName === "receiver") renderReceiverDashboard();
  if (viewName === "overview") renderOverview();
  if (viewName === "history") renderHistory();
  if (viewName === "profile") initializeStoreProfile();
}

function activateHistoryTab(tabName) {
  activeHistoryTab = tabName;
  historyTabs.forEach((tab) => {
    const selected = tab.dataset.historyTab === tabName;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  pickupPanel.classList.toggle("hidden", tabName !== "pickup");
  historyLogPanel.classList.toggle("hidden", tabName !== "log");
  renderHistory();
}

historyTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateHistoryTab(tab.dataset.historyTab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % historyTabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + historyTabs.length) % historyTabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = historyTabs.length - 1;
    else return;
    event.preventDefault();
    historyTabs[nextIndex].focus();
    activateHistoryTab(historyTabs[nextIndex].dataset.historyTab);
  });
});

[historySearch, historyCategory, historyStatus].forEach((control) => {
  control.addEventListener(control === historySearch ? "input" : "change", renderHistory);
});
document.querySelector("#clearHistoryFilters").addEventListener("click", clearHistoryFilters);

function handleDonationActionClick(event) {
  const action = event.target.closest("button[data-donation-action]");
  if (action) updateDonationStatus(action.dataset.donationAction, action.dataset.nextStatus, activePerspective);
}

[donationList, document.querySelector("#overviewRecentList"), document.querySelector("#pickupList"), document.querySelector("#historyLogList")]
  .forEach((list) => list.addEventListener("click", handleDonationActionClick));

function updateDonationStatus(donationId, nextStatus, perspective) {
  const allowedNextStatus = {
    foodbank: {
      pending: ["accepted", "declined"],
      accepted: "pickup_in_progress",
      pickup_in_progress: "completed"
    }
  };
  try {
    const donations = readDonations();
    const donation = donations.find((item) => item.id === donationId);
    if (!donation || !allowedNextStatus[perspective]) return;
    const allowed = allowedNextStatus[perspective][donation.status];
    if (Array.isArray(allowed) ? !allowed.includes(nextStatus) : allowed !== nextStatus) return;

    donation.status = nextStatus;
    donation.notifications.push(createStatusNotification(donation, nextStatus));
    localStorage.setItem(donationStorageKey, JSON.stringify(donations));
    renderAllDonationViews();
    showToast(statusNotifications[nextStatus].title, statusNotifications[nextStatus].message(donation));
  } catch (error) {
    console.error("Could not update donation status.", error);
    showToast("Could not update donation", "Browser storage is unavailable.");
  }
}

function renderReceiverDashboard() {
  let donations;
  try {
    donations = readDonations();
  } catch (error) {
    console.error("Could not read saved donations.", error);
    donationList.replaceChildren(createMessage("Donations could not be loaded from this browser."));
    return;
  }

  const receivedDonations = donations.filter((donation) => donation.foodBank === receiverFoodBank.value);
  const pendingDonations = receivedDonations.filter((donation) => donation.status === "pending");
  const pickupsInProgress = receivedDonations.filter((donation) => donation.status === "pickup_in_progress");
  const pounds = getPounds(receivedDonations);
  const missingWeights = getUnweighedCount(receivedDonations);
  const stores = new Set(receivedDonations.map((donation) => donation.store));

  document.querySelector("#receiverDonationCount").textContent = pendingDonations.length;
  document.querySelector("#receiverPounds").textContent = `${formatPounds(pounds)} lbs`;
  document.querySelector("#receiverWeightNote").textContent = getWeightNote(missingWeights);
  document.querySelector("#receiverPickupCount").textContent = pickupsInProgress.length;
  document.querySelector("#receiverStoreCount").textContent = stores.size;
  donationList.replaceChildren();

  if (receivedDonations.length === 0) {
    receiverResults.textContent = "0 incoming donations";
    donationList.append(createMessage("No donations yet. New submissions to this food bank will show up here."));
    return;
  }

  const filteredDonations = receivedDonations.filter((donation) => {
    if (receiverCategory.value !== "all" && donation.category !== receiverCategory.value) return false;
    if (receiverStatus.value !== "all" && donation.status !== receiverStatus.value) return false;
    const query = receiverSearch.value.trim().toLocaleLowerCase();
    if (!query) return true;
    const searchableText = [
      donation.item,
      donation.store,
      donation.foodBank,
      donation.category,
      donation.notes,
      statusLabels[donation.status]
    ].filter(Boolean).join(" ").toLocaleLowerCase();
    return searchableText.includes(query);
  }).sort((left, right) => getPickupTimestamp(left) - getPickupTimestamp(right));

  receiverResults.textContent = `Showing ${filteredDonations.length} of ${receivedDonations.length} donations`;
  if (filteredDonations.length === 0) {
    donationList.append(createMessage("No incoming donations match these filters. Try changing or clearing your search."));
    return;
  }
  filteredDonations.forEach((donation) => donationList.append(createDonationCard(donation, "foodbank")));
}

function getPickupTimestamp(donation) {
  const date = new Date(`${donation.pickupDate}T00:00:00`);
  const timeMatch = typeof donation.pickupTime === "string"
    ? donation.pickupTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
    : null;
  if (Number.isNaN(date.getTime()) || !timeMatch) return Number.MAX_SAFE_INTEGER;
  const hours = Number(timeMatch[1]) % 12 + (timeMatch[3].toUpperCase() === "PM" ? 12 : 0);
  date.setHours(hours, Number(timeMatch[2]));
  return date.getTime();
}

function createMessage(message) {
  const emptyState = document.createElement("div");
  emptyState.className = "empty-state";
  emptyState.textContent = message;
  return emptyState;
}

function createDonationCard(donation, perspective) {
  const card = document.createElement("article");
  card.className = "donation-card";

  const icon = document.createElement("span");
  icon.className = "donation-card-icon";
  icon.textContent = categoryIcons[donation.category] || "PK";

  const details = document.createElement("div");
  details.className = "donation-card-details";
  const title = document.createElement("h3");
  title.textContent = donation.item;
  const meta = document.createElement("p");
  const weightDetails = donation.unit === "lbs"
    ? ""
    : hasRecordedWeight(donation)
      ? ` · ${formatPounds(getDonationWeight(donation))} lbs total`
      : " · weight not recorded";
  meta.textContent = `${donation.category} · ${donation.quantity} ${donation.unit}${weightDetails} · ${donation.store}`;
  details.append(title, meta);
  if (donation.isSample) {
    const sampleBadge = document.createElement("span");
    sampleBadge.className = "sample-record-badge";
    sampleBadge.textContent = "Sample";
    details.append(sampleBadge);
  }

  const pickup = document.createElement("div");
  pickup.className = "donation-card-pickup";
  const pickupDateValue = new Date(`${donation.pickupDate}T12:00:00`);
  const pickupDateText = pickupDateValue.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const pickupDateLabel = document.createElement("strong");
  pickupDateLabel.textContent = pickupDateText;
  const pickupTimeLabel = document.createElement("span");
  pickupTimeLabel.textContent = donation.pickupTime;
  pickup.append(pickupDateLabel, pickupTimeLabel);

  const badge = document.createElement("span");
  badge.className = `donation-status donation-status-${donation.status}`;
  badge.textContent = statusLabels[donation.status] || statusLabels.pending;

  card.append(icon, details, pickup, badge);
  if (donation.status === "pickup_in_progress") {
    const pickupTracker = document.createElement("div");
    pickupTracker.className = "pickup-tracker";
    pickupTracker.setAttribute("role", "status");
    pickupTracker.setAttribute("aria-label", `Pickup in progress for ${donation.item}`);
    const trackerLabel = document.createElement("span");
    trackerLabel.className = "pickup-tracker-label";
    trackerLabel.textContent = "Food bank pickup in progress";
    const track = document.createElement("span");
    track.className = "pickup-tracker-track";
    track.setAttribute("aria-hidden", "true");
    const truck = document.createElement("span");
    truck.className = "pickup-tracker-truck";
    const truckIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    truckIcon.setAttribute("viewBox", "0 0 32 22");
    truckIcon.setAttribute("aria-hidden", "true");
    const truckBody = document.createElementNS("http://www.w3.org/2000/svg", "path");
    truckBody.setAttribute("d", "M2 3h18v13H2zM20 8h6l4 5v3H20zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm16 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z");
    truckIcon.append(truckBody);
    truck.append(truckIcon);
    track.append(truck);
    pickupTracker.append(trackerLabel, track);
    card.append(pickupTracker);
  }
  const actionDetails = {
    foodbank: {
      pending: [
        { nextStatus: "accepted", label: "Accept donation", variant: "accept" },
        { nextStatus: "declined", label: "Decline donation", variant: "decline" }
      ],
      accepted: [{ nextStatus: "pickup_in_progress", label: "Check off: pickup in progress" }],
      pickup_in_progress: [{ nextStatus: "completed", label: "Mark items picked up" }]
    },
    store: {}
  };
  const nextActions = actionDetails[perspective][donation.status] || [];
  if (nextActions.length) {
    const actions = document.createElement("div");
    actions.className = "donation-card-actions";
    nextActions.forEach((nextAction) => {
      const button = document.createElement("button");
      button.className = `status-action-button${nextAction.variant ? ` ${nextAction.variant}` : ""}`;
      button.type = "button";
      button.dataset.donationAction = donation.id;
      button.dataset.nextStatus = nextAction.nextStatus;
      button.textContent = nextAction.label;
      actions.append(button);
    });
    card.append(actions);
  }
  if (donation.notes) {
    const notes = document.createElement("p");
    notes.className = "donation-notes";
    notes.textContent = donation.notes;
    card.append(notes);
  }
  return card;
}

function setSettingsStatus(message, isError) {
  const status = document.querySelector("#settingsStatus");
  status.textContent = message;
  status.classList.toggle("settings-status-error", Boolean(isError));
}

function loadUISettings() {
  try {
    const savedSettings = localStorage.getItem(uiSettingsStorageKey);
    if (savedSettings === null) {
      uiSettings = { ...defaultUISettings };
      setSettingsStatus("Using default appearance settings.");
      return;
    }

    const parsedSettings = JSON.parse(savedSettings);
    if (!parsedSettings || typeof parsedSettings !== "object" || Array.isArray(parsedSettings)) {
      throw new Error("Saved UI settings are invalid.");
    }

    const nextSettings = { ...defaultUISettings };
    Object.entries(validUISettings).forEach(([key, values]) => {
      if (parsedSettings[key] === undefined) return;
      if (!values.includes(parsedSettings[key])) throw new Error(`Saved ${key} setting is invalid.`);
      nextSettings[key] = parsedSettings[key];
    });
    if (parsedSettings.reducedMotion !== undefined && typeof parsedSettings.reducedMotion !== "boolean") {
      throw new Error("Saved reduced-motion setting is invalid.");
    }
    if (parsedSettings.reducedMotion !== undefined) nextSettings.reducedMotion = parsedSettings.reducedMotion;
    uiSettings = nextSettings;
    setSettingsStatus("Your preferences are saved in this browser.");
  } catch (error) {
    console.error("Could not load UI settings.", error);
    uiSettings = { ...defaultUISettings };
    setSettingsStatus("Could not load saved preferences; defaults are active.", true);
  }
}

function applyUISettings() {
  const root = document.documentElement;
  root.dataset.theme = uiSettings.theme;
  root.dataset.accent = uiSettings.accent;
  root.dataset.textSize = uiSettings.textSize;
  root.dataset.spacing = uiSettings.spacing;
  root.dataset.reducedMotion = String(uiSettings.reducedMotion);
}

function renderUISettings() {
  settingsControls.theme.value = uiSettings.theme;
  settingsControls.accent.value = uiSettings.accent;
  settingsControls.textSize.value = uiSettings.textSize;
  settingsControls.spacing.value = uiSettings.spacing;
  settingsControls.reducedMotion.checked = uiSettings.reducedMotion;
}

function saveUISettings() {
  try {
    localStorage.setItem(uiSettingsStorageKey, JSON.stringify(uiSettings));
    setSettingsStatus("Saved in this browser.");
  } catch (error) {
    console.error("Could not save UI settings.", error);
    setSettingsStatus("Could not save preferences in this browser.", true);
  }
}

function updateUISetting(key, value) {
  if (key === "reducedMotion") {
    if (typeof value !== "boolean") {
      console.error("Invalid reduced-motion setting.");
      return;
    }
  } else if (!validUISettings[key] || !validUISettings[key].includes(value)) {
    console.error(`Invalid ${key} setting.`);
    return;
  }

  uiSettings = { ...uiSettings, [key]: value };
  applyUISettings();
  saveUISettings();
}

Object.entries(settingsControls).forEach(([key, control]) => {
  control.addEventListener("change", () => {
    updateUISetting(key, key === "reducedMotion" ? control.checked : control.value);
  });
});

document.querySelector("#resetSettings").addEventListener("click", () => {
  uiSettings = { ...defaultUISettings };
  renderUISettings();
  applyUISettings();
  saveUISettings();
});

window.addEventListener("storage", (event) => {
  if (event.key === donationStorageKey || event.key === inventoryStorageKey) renderAllDonationViews();
  if (event.key === inventoryNotificationStorageKey) renderNotifications();
  if (event.key === profileStorageKey) initializeStoreProfile();
  if (event.key === uiSettingsStorageKey) {
    loadUISettings();
    renderUISettings();
    applyUISettings();
  }
  if (event.key === availabilityStorageKey) {
    loadFoodBankAvailability();
    renderFoodBankAvailability();
    updateDonorAvailability();
  }
});

try {
  initializeSampleData();
} catch (error) {
  console.error("Could not initialize the FreshShare sample records.", error);
  showToast("Sample records could not be loaded", "Browser storage is unavailable.");
}

loadUISettings();
renderUISettings();
applyUISettings();
loadFoodBankAvailability();
renderFoodBankAvailability();
loadDonationDraft();
updateDonorAvailability();
initializeStoreProfile();
renderAllDonationViews();

const initialView = window.location.hash.slice(1);
const initialPerspective = initialView === "receiver" ? "foodbank" : "store";
setPerspective(initialPerspective, initialView || (initialPerspective === "store" ? "donor" : "receiver"));
