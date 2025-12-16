// Helper: currency formatter for KES
const formatKES = (amount) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount);

// Simple pricing model (adjust to your real prices)
const PRICING = {
  base: {
    cake: { '6-inch': 2200, '8-inch': 3200, '10-inch': 4200, 'sheet-half': 5500, 'sheet-full': 9500 },
    cupcakes: { '6-inch': 0, '8-inch': 0, '10-inch': 0, 'sheet-half': 0, 'sheet-full': 0 }, // not used
    pastries: { default: 180 }, // per pastry
    bread: { default: 350 } // per loaf
  },
  cupcakesPerDozen: 1500, // per dozen
  fillings: { '': 0, 'ganache': 400, 'cream-cheese': 350, 'strawberry': 300, 'lemon-curd': 350 },
  frosting: { 'buttercream': 0, 'whipped-cream': 150, 'ganache': 250, 'fondant': 600 },
  diet: { '': 0, 'eggless': 200, 'gluten-free': 450, 'vegan': 500, 'low-sugar': 250 },
  deliveryFee: 300 // simple flat fee, adjust by distance if needed
};

const orderForm = document.getElementById('orderForm');
const itemTypeEl = document.getElementById('itemType');
const sizeEl = document.getElementById('size');
const quantityEl = document.getElementById('quantity');
const fillingEl = document.getElementById('filling');
const frostingEl = document.getElementById('frosting');
const dietEl = document.getElementById('diet');
const fulfillmentEl = document.getElementById('fulfillment');
const deliveryAddressLabel = document.getElementById('deliveryAddressLabel');
const priceTotalEl = document.getElementById('priceTotal');
const estimatedTotalInput = document.getElementById('estimatedTotal');
const formStatusEl = document.getElementById('formStatus');

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = document.querySelector('.nav-toggle');
const navList = document.querySelector('.nav-list');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = navList.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

// Show/hide delivery address
fulfillmentEl.addEventListener('change', () => {
  const isDelivery = fulfillmentEl.value === 'delivery';
  deliveryAddressLabel.classList.toggle('hidden', !isDelivery);
});

// Update available size options based on item type
function updateSizeOptions() {
  const itemType = itemTypeEl.value;
  const sizeOptions = Array.from(sizeEl.options);
  sizeEl.value = '';

  if (itemType === 'cake') {
    sizeOptions.forEach(opt => opt.hidden = false);
  } else if (itemType === 'cupcakes') {
    sizeOptions.forEach(opt => opt.hidden = true);
    // Add logical label for cupcakes sizing (by dozen) in the UI:
    // We'll keep the size hidden; quantity will be "number of cupcakes".
    sizeEl.insertAdjacentHTML('afterend', '<p class="muted" id="cupcakesHint">Tip: Quantity = number of cupcakes (12 = one dozen).</p>');
  } else {
    // pastries/bread don't use size
    sizeOptions.forEach(opt => opt.hidden = true);
    sizeEl.insertAdjacentHTML('afterend', '<p class="muted" id="sizeHint">Size not applicable for this item.</p>');
  }

  // Remove duplicate hints
  document.querySelectorAll('#cupcakesHint, #sizeHint').forEach((el, i) => { if (i > 0) el.remove(); });
}
itemTypeEl.addEventListener('change', updateSizeOptions);

// Price calculator
function calculatePrice() {
  const itemType = itemTypeEl.value;
  const size = sizeEl.value;
  const qty = Math.max(1, parseInt(quantityEl.value || '1', 10));
  const filling = fillingEl.value || '';
  const frosting = frostingEl.value || '';
  const diet = dietEl.value || '';
  const fulfillment = fulfillmentEl.value || '';
  let total = 0;

  if (itemType === 'cake') {
    const base = PRICING.base.cake[size] || 0;
    total += base;
    total += PRICING.fillings[filling] || 0;
    total += PRICING.frosting[frosting] || 0;
    total += PRICING.diet[diet] || 0;
    total *= qty; // number of cakes
  } else if (itemType === 'cupcakes') {
    // Price per cupcake = per dozen / 12
    const perCupcake = PRICING.cupcakesPerDozen / 12;
    total += perCupcake * qty;
    total += PRICING.frosting[frosting] || 0; // optional top-up per order
    total += PRICING.diet[diet] || 0;
  } else if (itemType === 'pastries') {
    total += (PRICING.base.pastries.default * qty);
  } else if (itemType === 'bread') {
    total += (PRICING.base.bread.default * qty);
  }

  if (fulfillment === 'delivery') {
    total += PRICING.deliveryFee;
  }

  priceTotalEl.textContent = formatKES(total);
  estimatedTotalInput.value = `KES ${total}`;
}
[itemTypeEl, sizeEl, quantityEl, fillingEl, frostingEl, dietEl, fulfillmentEl].forEach(el => {
  el.addEventListener('change', calculatePrice);
  el.addEventListener('input', calculatePrice);
});
calculatePrice();

// Basic client-side validation feedback
orderForm.addEventListener('submit', async (e) => {
  formStatusEl.textContent = '';
  const invalid = orderForm.querySelector(':invalid');
  if (invalid) {
    e.preventDefault();
    invalid.focus();
    formStatusEl.textContent = 'Please complete the required fields.';
    formStatusEl.style.color = 'var(--error)';
    return;
  }

  // Provide optimistic feedback; Formspree will handle the actual submission.
  formStatusEl.textContent = 'Submitting...';
  formStatusEl.style.color = 'inherit';
});

// Prevent adding multiple hints when changing item type rapidly
document.addEventListener('click', () => {
  const hints = document.querySelectorAll('#cupcakesHint, #sizeHint');
  if (hints.length > 1) {
    hints.forEach((el, i) => { if (i > 0) el.remove(); });
  }
});