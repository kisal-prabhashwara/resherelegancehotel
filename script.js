/* =========================================================
   RESHER ELEGANCE HOTEL - INTERACTIVE SCRIPT
========================================================= */

// Initialize Lucide Icons
if (typeof lucide !== 'undefined' && lucide.createIcons) {
  lucide.createIcons();
}

// Set Current Footer Year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// =========================================================
// STICKY NAVBAR SCROLL EFFECT & MOBILE MENU
// =========================================================
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('nav-scrolled', 'py-3.5');
      navbar.classList.remove('py-5');
    } else {
      navbar.classList.remove('nav-scrolled', 'py-3.5');
      navbar.classList.add('py-5');
    }
  });
}

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
}

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    if (mobileMenu) mobileMenu.classList.add('hidden');
  });
});

// =========================================================
// CURRENCY CONVERTER (USD <-> LKR)
// =========================================================
let currentCurrency = 'USD';
const USD_TO_LKR = 330; // 1 USD = 330 LKR

function formatPrice(usdAmount) {
  if (usdAmount === 0) {
    return 'Free';
  }
  if (currentCurrency === 'USD') {
    return '$' + usdAmount.toLocaleString();
  }
  const lkr = Math.round(usdAmount * USD_TO_LKR);
  return 'LKR ' + lkr.toLocaleString();
}

function setCurrency(currency) {
  currentCurrency = currency;

  const usdBtns = [document.getElementById('btn-usd'), document.getElementById('btn-usd-mob')];
  const lkrBtns = [document.getElementById('btn-lkr'), document.getElementById('btn-lkr-mob')];

  usdBtns.forEach(btn => {
    if (!btn) return;
    if (currency === 'USD') {
      btn.classList.add('bg-gold-brushed', 'text-emerald-deep');
      btn.classList.remove('text-white/80');
    } else {
      btn.classList.remove('bg-gold-brushed', 'text-emerald-deep');
      btn.classList.add('text-white/80');
    }
  });

  lkrBtns.forEach(btn => {
    if (!btn) return;
    if (currency === 'LKR') {
      btn.classList.add('bg-gold-brushed', 'text-emerald-deep');
      btn.classList.remove('text-white/80');
    } else {
      btn.classList.remove('bg-gold-brushed', 'text-emerald-deep');
      btn.classList.add('text-white/80');
    }
  });

  document.querySelectorAll('.price-display').forEach(el => {
    const usd = parseFloat(el.getAttribute('data-usd'));
    if (!isNaN(usd)) {
      el.textContent = formatPrice(usd);
    }
  });

  calculateTotal();
}

// =========================================================
// BOOKING DATES & LIVE PRICE CALCULATOR
// =========================================================
const checkinInput = document.getElementById('checkin');
const checkoutInput = document.getElementById('checkout');
const roomSelect = document.getElementById('room-select');
const adultsSelect = document.getElementById('adults-select');
const teenSelect = document.getElementById('teen-select');
const childSelect = document.getElementById('child-select');
const infantSelect = document.getElementById('infant-select');

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const dayAfter = new Date(today);
dayAfter.setDate(today.getDate() + 3);

const toISODate = (d) => d.toISOString().split('T')[0];

if (checkinInput && checkoutInput) {
  checkinInput.min = toISODate(today);
  checkinInput.value = toISODate(tomorrow);
  checkoutInput.min = toISODate(tomorrow);
  checkoutInput.value = toISODate(dayAfter);
}

function calculateTotal() {
  let nights = 1;
  if (checkinInput && checkoutInput) {
    const start = new Date(checkinInput.value);
    const end = new Date(checkoutInput.value);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    nights = isNaN(diff) || diff < 1 ? 1 : diff;
  }

  let baseRoomRate = 75;
  let teenRate = 75;
  let childRate = 50;
  let infantRate = 0;

  if (roomSelect && roomSelect.options.length > 0) {
    const selectedOption = roomSelect.options[roomSelect.selectedIndex];
    baseRoomRate = parseFloat(selectedOption.getAttribute('data-adult') || 75);
    teenRate = parseFloat(selectedOption.getAttribute('data-teen') || 75);
    childRate = parseFloat(selectedOption.getAttribute('data-child') || 50);
    infantRate = parseFloat(selectedOption.getAttribute('data-infant') || 0);
  }

  const teens = parseInt(teenSelect?.value, 10) || 0;
  const children = parseInt(childSelect?.value, 10) || 0;
  const infants = parseInt(infantSelect?.value, 10) || 0;

  // Flat $75/night base room rate for 1 or 2 adults + add-ons (max 1 child across 13-17 & 3-12)
  const nightlyUsd =
    baseRoomRate +
    (teens * teenRate) +
    (children * childRate) +
    (infants * infantRate);

  const totalUsd = nightlyUsd * nights;

  const nightsBadge = document.getElementById('nights-badge');
  const totalEstimate = document.getElementById('total-estimate');
  if (nightsBadge) {
    nightsBadge.textContent = `${nights} Night${nights > 1 ? 's' : ''}`;
  }
  if (totalEstimate) {
    totalEstimate.textContent = formatPrice(totalUsd);
  }
}

if (checkinInput && checkoutInput) {
  checkinInput.addEventListener('change', () => {
    if (checkoutInput.value <= checkinInput.value) {
      const nextDay = new Date(checkinInput.value);
      nextDay.setDate(nextDay.getDate() + 1);
      checkoutInput.value = toISODate(nextDay);
    }
    checkoutInput.min = checkinInput.value;
    calculateTotal();
  });
}

// Maximum 1 child per room across Child 13-17 and Child 3-12
if (teenSelect && childSelect) {
  teenSelect.addEventListener('change', () => {
    if (parseInt(teenSelect.value, 10) > 0) {
      childSelect.value = '0';
    }
    calculateTotal();
  });

  childSelect.addEventListener('change', () => {
    if (parseInt(childSelect.value, 10) > 0) {
      teenSelect.value = '0';
    }
    calculateTotal();
  });
}

[checkoutInput, roomSelect, adultsSelect, infantSelect].forEach(el => {
  if (el) {
    el.addEventListener('change', calculateTotal);
  }
});

calculateTotal();

function selectRoomForBooking(roomName) {
  if (roomSelect) {
    roomSelect.value = roomName;
  }
  calculateTotal();
  const bookingSection = document.getElementById('booking');
  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// =========================================================
// FORM SUBMISSION & WHATSAPP INTEGRATION
// =========================================================
// Format without '+', leading '0', spaces, or dashes (e.g., Sri Lanka 0765484499 -> "94765484499")
const HOTEL_WHATSAPP_NUMBER = "94706996633";

function validateGuestDetails() {
  const nameInput = document.getElementById('guest-name');
  const contactInput = document.getElementById('guest-contact');

  const nameVal = (nameInput?.value || '').trim();
  const contactVal = (contactInput?.value || '').trim();
  const digitsOnly = contactVal.replace(/\D/g, '');

  if (nameInput) {
    nameInput.value = nameVal;
    if (nameVal.length < 2) {
      nameInput.setCustomValidity('Please enter your full name.');
      nameInput.reportValidity();
      nameInput.focus();
      return false;
    }
    nameInput.setCustomValidity('');
  }

  if (contactInput) {
    contactInput.value = contactVal;
    if (digitsOnly.length < 7) {
      contactInput.setCustomValidity('Please enter a valid WhatsApp number.');
      contactInput.reportValidity();
      contactInput.focus();
      return false;
    }
    contactInput.setCustomValidity('');
  }

  return true;
}

const guestNameEl = document.getElementById('guest-name');
const guestContactEl = document.getElementById('guest-contact');
if (guestNameEl) {
  guestNameEl.addEventListener('input', () => guestNameEl.setCustomValidity(''));
}
if (guestContactEl) {
  guestContactEl.addEventListener('input', () => guestContactEl.setCustomValidity(''));
}

function getGuestsSummary() {
  const guestsEl = document.getElementById('guests-select');
  if (guestsEl) {
    return guestsEl.value || '2 Adults';
  }

  const parts = [];
  const adults = parseInt(adultsSelect?.value, 10) || 0;
  const teens = parseInt(teenSelect?.value, 10) || 0;
  const children = parseInt(childSelect?.value, 10) || 0;
  const infants = parseInt(infantSelect?.value, 10) || 0;

  if (adults) parts.push(`${adults} Adult${adults > 1 ? 's' : ''}`);
  if (teens) parts.push(`${teens} Child (13-17)`);
  if (children) parts.push(`${children} Child (3-12)`);
  if (infants) parts.push(`${infants} Infant${infants > 1 ? 's' : ''} (0-2)`);

  return parts.join(', ') || '2 Adults';
}

function buildReservationWhatsAppUrl() {
  const name = (document.getElementById('guest-name')?.value || '').trim();
  const contact = (document.getElementById('guest-contact')?.value || '').trim();
  const room = roomSelect?.value || "Double Deluxe Room";
  const guests = getGuestsSummary();
  const checkin = checkinInput?.value || "";
  const checkout = checkoutInput?.value || "";
  const total = document.getElementById('total-estimate')?.textContent || "";
  const notes = (document.getElementById('guest-notes')?.value || '').trim();

  const message =
    `Hello Resher Elegance Hotel Weligama!%0A%0A` +
    `I would like to request a reservation:%0A` +
    `• *Name:* ${encodeURIComponent(name)}%0A` +
    `• *Guest WhatsApp:* ${encodeURIComponent(contact)}%0A` +
    `• *Room:* ${encodeURIComponent(room)}%0A` +
    `• *Check-in:* ${encodeURIComponent(checkin)}%0A` +
    `• *Check-out:* ${encodeURIComponent(checkout)}%0A` +
    `• *Guests:* ${encodeURIComponent(guests)}%0A` +
    `• *Est. Total:* ${encodeURIComponent(total)}` +
    (notes ? `%0A• *Notes:* ${encodeURIComponent(notes)}` : '');

  return `https://wa.me/${HOTEL_WHATSAPP_NUMBER}?text=${message}`;
}

const bookingForm = document.getElementById('booking-form');
if (bookingForm) {
  bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!validateGuestDetails()) return;

    const name = document.getElementById('guest-name').value.trim();
    const room = roomSelect?.value || "Double Deluxe Room";
    const guestsText = getGuestsSummary();
    const checkin = checkinInput?.value || "";
    const checkout = checkoutInput?.value || "";
    const total = document.getElementById('total-estimate')?.textContent || "";
    const whatsappUrl = buildReservationWhatsAppUrl();

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    const confirmationText = document.getElementById('confirmation-text');
    const modal = document.getElementById('confirmation-modal');
    if (confirmationText && modal) {
      confirmationText.innerHTML =
        `Thank you, <strong>${name}</strong>. Your reservation request for the <strong>${room}</strong> (${guestsText}, ${checkin} to ${checkout}, estimated <strong>${total}</strong>) has been opened in WhatsApp for our Weligama desk.`;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
  });
}

function closeConfirmation() {
  const modal = document.getElementById('confirmation-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function sendWhatsAppBooking() {
  if (!validateGuestDetails()) return;
  window.open(buildReservationWhatsAppUrl(), '_blank', 'noopener,noreferrer');
}

// =========================================================
// GALLERY LIGHTBOX
// =========================================================
function openLightbox(element) {
  const img = element.querySelector('img');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  if (img && lightbox && lightboxImg && lightboxCaption) {
    lightboxImg.src = img.src;
    lightboxCaption.textContent = img.alt;
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
  }
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  lightbox.classList.add('hidden');
  lightbox.classList.remove('flex');
}