// =============================================
// DECKY — INTERACTIVE 3D PRODUCT WEBSITE
// =============================================

const viewer = document.querySelector('#deckyViewer');
const variantButtons = document.querySelectorAll('.variant-btn');
const variantLabel = document.querySelector('#variantLabel');
const viewButtons = document.querySelectorAll('.view-btn');
const playButton = document.querySelector('#playAnimation');
const resetButton = document.querySelector('#resetAnimation');
const updateBar = document.querySelector('.update-bar');

let modelReady = false;


// =============================================
// 1. MATERIAL VARIANTS
// =============================================

variantButtons.forEach(button => {
  button.addEventListener('click', () => {
    if (!modelReady) return;

    const variant = button.dataset.variant;

    if (!viewer.availableVariants.includes(variant)) {
      console.warn(`Variant "${variant}" was not found.`, viewer.availableVariants);
      return;
    }

    viewer.variantName = variant;
    variantButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    variantLabel.textContent = variant.toUpperCase();
  });
});


// =============================================
// 2. CAMERA VIEWS
// View buttons are placed directly below the 3D viewer.
// =============================================

const cameraViews = {
  top: {
    orbit: '0deg 5deg 135%',
    fov: '35deg'
  },
  side: {
    orbit: '90deg 90deg 135%',
    fov: '35deg'
  },
  angled: {
    orbit: '-87.04deg 78.35deg 0.3525m',
    fov: '30deg'
  }
};

viewButtons.forEach(button => {
  button.addEventListener('click', () => {
    if (!modelReady) return;

    const settings = cameraViews[button.dataset.view];
    if (!settings) return;

    viewer.cameraOrbit = settings.orbit;
    viewer.fieldOfView = settings.fov;
    viewer.jumpCameraToGoal();

    viewButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
  });
});


// =============================================
// 3. EXPLODE ANIMATION
// =============================================

playButton.addEventListener('click', () => {
  if (!modelReady) return;

  if (!viewer.availableAnimations.includes('Scene')) {
    console.error('Scene animation was not found.', viewer.availableAnimations);
    return;
  }

  viewer.animationName = 'Scene';
  viewer.pause();
  viewer.currentTime = 0;
  viewer.play({ repetitions: 1 });

  playButton.classList.add('active');
});


// =============================================
// 4. RESET ANIMATION
// =============================================

resetButton.addEventListener('click', () => {
  if (!modelReady) return;

  viewer.pause();
  viewer.currentTime = 0;
  playButton.classList.remove('active');
});

viewer.addEventListener('finished', () => {
  playButton.classList.remove('active');
});


// =============================================
// 5. MODEL LOADING
// =============================================

viewer.addEventListener('load', () => {
  modelReady = true;

  console.log('DECKY model loaded successfully!');
  console.log('Available material variants:', viewer.availableVariants);
  console.log('Available animations:', viewer.availableAnimations);

  // Set V1 as the default material.
  if (viewer.availableVariants.includes('v1')) {
    viewer.variantName = 'v1';
    variantLabel.textContent = 'V1';

    variantButtons.forEach(button => {
      button.classList.toggle('active', button.dataset.variant === 'v1');
    });
  } else {
    console.warn('V1 material variant was not found.');
  }

  // Prepare Scene animation at its first frame.
  if (viewer.availableAnimations.includes('Scene')) {
    viewer.animationName = 'Scene';
    viewer.pause();
    viewer.currentTime = 0;
    console.log('Scene animation is ready!');
  } else {
    console.warn('Scene animation was not found.');
  }

  // Check that the four named hotspots have registered.
  [
    'hotspot-top-deck',
    'hotspot-central-deck',
    'hotspot-bottom-deck',
    'hotspot-mini-deck'
  ].forEach(slotName => {
    console.log(
      `${slotName}:`,
      viewer.queryHotspot(slotName) ? 'registered' : 'not registered'
    );
  });
});


// =============================================
// 6. LOADING PROGRESS
// =============================================

viewer.addEventListener('progress', event => {
  const progress = event.detail.totalProgress * 100;
  updateBar.style.width = `${progress}%`;
});



// =============================================
// 7. QUANTITY SELECTOR + DEMO SHOPPING BAG
// =============================================

const PRODUCT_PRICE = 13.99;
const quantityOutput = document.querySelector('#quantityValue');
const decreaseQuantityButton = document.querySelector('#decreaseQuantity');
const increaseQuantityButton = document.querySelector('#increaseQuantity');
const addToBagButton = document.querySelector('#addToBagBtn');
const cartCount = document.querySelector('#cartCount');
const cartPanelCount = document.querySelector('#cartPanelCount');
const cartEmpty = document.querySelector('#cartEmpty');
const cartLine = document.querySelector('#cartLine');
const cartItemQuantity = document.querySelector('#cartItemQuantity');
const cartLineTotal = document.querySelector('#cartLineTotal');
const cartSubtotal = document.querySelector('#cartSubtotal');
const clearCartButton = document.querySelector('#clearCartBtn');
const cartToast = document.querySelector('#cartToast');
const cartMenu = document.querySelector('#cartMenu');

let selectedQuantity = 1;
let bagQuantity = 0;
let toastTimer = null;

function money(amount) {
  return `$${amount.toFixed(2)}`;
}

function updateQuantityDisplay() {
  quantityOutput.textContent = String(selectedQuantity);
  decreaseQuantityButton.disabled = selectedQuantity <= 1;
  increaseQuantityButton.disabled = selectedQuantity >= 99;
}

function updateBagDisplay() {
  const subtotal = bagQuantity * PRODUCT_PRICE;
  const itemLabel = bagQuantity === 1 ? 'ITEM' : 'ITEMS';

  cartCount.textContent = String(bagQuantity);
  cartPanelCount.textContent = `${bagQuantity} ${itemLabel}`;
  cartSubtotal.textContent = money(subtotal);

  cartEmpty.hidden = bagQuantity > 0;
  cartLine.hidden = bagQuantity === 0;
  clearCartButton.disabled = bagQuantity === 0;

  if (bagQuantity > 0) {
    cartItemQuantity.textContent = `${bagQuantity} × ${money(PRODUCT_PRICE)}`;
    cartLineTotal.textContent = money(subtotal);
  }
}

function showCartToast(message) {
  cartToast.textContent = message;
  cartToast.classList.add('is-visible');

  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    cartToast.classList.remove('is-visible');
  }, 2600);
}

decreaseQuantityButton.addEventListener('click', () => {
  selectedQuantity = Math.max(1, selectedQuantity - 1);
  updateQuantityDisplay();
});

increaseQuantityButton.addEventListener('click', () => {
  selectedQuantity = Math.min(99, selectedQuantity + 1);
  updateQuantityDisplay();
});

addToBagButton.addEventListener('click', () => {
  bagQuantity += selectedQuantity;
  updateBagDisplay();
  cartMenu.open = true;
  showCartToast(`${selectedQuantity} ${selectedQuantity === 1 ? 'DECKY' : 'DECKY units'} added to your bag.`);
});

clearCartButton.addEventListener('click', () => {
  bagQuantity = 0;
  updateBagDisplay();
  showCartToast('Your bag has been cleared.');
});

updateQuantityDisplay();
updateBagDisplay();
