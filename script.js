/* ==========================================
   GavrilArt - Master JavaScript
   Calculator, Gallery Lightbox, FAQ & Mobile Interactivity
   (Global English Edition)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Calculator on load
  updateCalculator();

  // Initialize Portfolio Filtering
  initPortfolioFilters();

  // Initialize Accordion FAQ
  initAccordion();

  // Initialize Mobile Navigation Menu
  initMobileMenu();

  // Close Lightbox on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightboxDirect();
    }
  });
});

/* --- Price Calculator Logic --- */
function updateCalculator() {
  // 1. Background Base Price
  const bgRadios = document.getElementsByName('bgType');
  let bgPrice = 55;
  let bgText = "Simple / Neutral Background";

  bgRadios.forEach(radio => {
    const parentLabel = radio.closest('.radio-card');
    if (parentLabel) parentLabel.classList.remove('active');

    if (radio.checked) {
      bgPrice = parseFloat(radio.value);
      if (parentLabel) parentLabel.classList.add('active');
      bgText = bgPrice === 75 ? "Custom Detailed Scene Environment" : "Simple / Neutral Background";
    }
  });

  // 2. Character Count Extra Price
  const charSelect = document.getElementById('charCount');
  const charCount = parseInt(charSelect?.value || 1);
  let charExtraPrice = 0;
  if (charCount === 2) charExtraPrice = 40;
  if (charCount === 3) charExtraPrice = 75;
  if (charCount === 4) charExtraPrice = 110;

  // 3. Extras & Addons
  const extraPropsCheck = document.getElementById('extraProps');
  const commercialCheck = document.getElementById('commercialUse');
  const fastDeliveryCheck = document.getElementById('fastDelivery');

  let extraPropsPrice = extraPropsCheck && extraPropsCheck.checked ? parseFloat(extraPropsCheck.value) : 0;
  let commercialPrice = commercialCheck && commercialCheck.checked ? parseFloat(commercialCheck.value) : 0;
  let fastDeliveryPrice = fastDeliveryCheck && fastDeliveryCheck.checked ? parseFloat(fastDeliveryCheck.value) : 0;

  // Total USD Calculation
  const totalUSD = bgPrice + charExtraPrice + extraPropsPrice + commercialPrice + fastDeliveryPrice;

  // Update UI Elements
  const totalUSDElem = document.getElementById('totalUSD');
  if (totalUSDElem) totalUSDElem.textContent = `$${totalUSD} USD`;

  // Update Formatted Order Summary
  updateOrderSummary(totalUSD, bgText, charCount, extraPropsCheck?.checked, commercialCheck?.checked, fastDeliveryCheck?.checked);
}

function updateOrderSummary(totalUSD, bgText, charCount, hasProps, isCommercial, isFast) {
  const clientContact = document.getElementById('clientContact')?.value.trim() || "[Your Name / Discord / Twitter]";
  
  if (!totalUSD) {
    const bgPrice = parseFloat(document.querySelector('input[name="bgType"]:checked')?.value || 55);
    bgText = bgPrice === 75 ? "Custom Detailed Scene Environment" : "Simple / Neutral Background";
    const charSelect = document.getElementById('charCount');
    charCount = parseInt(charSelect?.value || 1);
    let charExtraPrice = charCount === 2 ? 40 : charCount === 3 ? 75 : charCount === 4 ? 110 : 0;
    hasProps = document.getElementById('extraProps')?.checked;
    isCommercial = document.getElementById('commercialUse')?.checked;
    isFast = document.getElementById('fastDelivery')?.checked;
    totalUSD = bgPrice + charExtraPrice + (hasProps ? 10 : 0) + (isCommercial ? 50 : 0) + (isFast ? 25 : 0);
  }

  let extrasList = [];
  if (hasProps) extrasList.push("Complex Armor / Props (+ $10)");
  if (isCommercial) extrasList.push("Commercial Rights License (+ $50)");
  if (isFast) extrasList.push("Priority Express Delivery (+ $25)");
  
  const extrasText = extrasList.length > 0 ? extrasList.join("\n- ") : "None";

  const summaryTemplate = `🎨 [COMMISSION ORDER - GAVRILART] 🎨
Client / Contact: ${clientContact}
----------------------------------------
• Artwork Type: ${bgText}
• Character Count: ${charCount}
• Add-ons:
- ${extrasText}
----------------------------------------
💰 Total Estimate: $${totalUSD} USD
----------------------------------------
Character Description & References:
(Paste your ref sheets or describe your character idea here!)`;

  const summaryArea = document.getElementById('orderSummaryText');
  if (summaryArea) {
    summaryArea.value = summaryTemplate;
  }
}

function selectPricingPreset(preset) {
  const bgRadios = document.getElementsByName('bgType');
  if (preset === 'simple' && bgRadios[0]) {
    bgRadios[0].checked = true;
  } else if (preset === 'custom' && bgRadios[1]) {
    bgRadios[1].checked = true;
  }
  updateCalculator();
}

/* --- Copy to Clipboard & Toast --- */
function copyOrderSummary() {
  const summaryArea = document.getElementById('orderSummaryText');
  if (!summaryArea) return;

  summaryArea.select();
  summaryArea.setSelectionRange(0, 99999); // Mobile compatibility

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(summaryArea.value)
      .then(() => {
        showToast("Order summary copied! Paste it in Discord or Twitter chat.");
      })
      .catch(err => {
        fallbackCopyTextToClipboard(summaryArea.value);
      });
  } else {
    fallbackCopyTextToClipboard(summaryArea.value);
  }
}

function fallbackCopyTextToClipboard(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToast("Order summary copied to clipboard!");
  } catch (err) {
    showToast("Could not copy automatically. Please select and copy manually.");
  }
  document.body.removeChild(textArea);
}

function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

/* --- Portfolio Filter Logic --- */
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      items.forEach(item => {
        const categories = item.getAttribute('data-category');
        if (filterValue === 'all' || categories.includes(filterValue)) {
          item.style.display = 'block';
          item.style.opacity = '1';
        } else {
          item.style.display = 'none';
          item.style.opacity = '0';
        }
      });
    });
  });
}

/* --- Lightbox Modal Logic --- */
function openLightbox(imgSrc, title, desc) {
  const modal = document.getElementById('lightboxModal');
  const modalImg = document.getElementById('lightboxImg');
  const modalTitle = document.getElementById('lightboxTitle');
  const modalDesc = document.getElementById('lightboxDesc');

  if (!modal || !modalImg) return;

  modalImg.src = imgSrc;
  modalTitle.textContent = title || '';
  modalDesc.textContent = desc || '';

  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Lock background scroll
}

function closeLightbox(event) {
  if (event.target.id === 'lightboxModal') {
    closeLightboxDirect();
  }
}

function closeLightboxDirect() {
  const modal = document.getElementById('lightboxModal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto'; // Restore background scroll
  }
}

/* --- Accordion FAQ Logic --- */
function initAccordion() {
  const accordionHeaders = document.querySelectorAll('.accordion-header');

  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const content = item.querySelector('.accordion-content');
      const isActive = item.classList.contains('active');

      // Close all accordion items
      document.querySelectorAll('.accordion-item').forEach(i => {
        i.classList.remove('active');
        const c = i.querySelector('.accordion-content');
        if (c) c.style.maxHeight = null;
      });

      // If clicked item wasn't active, open it
      if (!isActive) {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + "px";
      }
    });
  });
}

/* --- Mobile Navigation Menu Logic --- */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navLinks.classList.toggle('mobile-open');
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !toggleBtn.contains(e.target)) {
        navLinks.classList.remove('mobile-open');
      }
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
      });
    });
  }
}
