// ARK Product Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
  initProductGallery();
  initProductTabs();
  initQuantitySelector();
  initProductOptions();
  initProductPurchaseFlow();
});

function getProductRoot() {
  return document.querySelector('[data-product-root]');
}

// Product Gallery
function initProductGallery() {
  const root = getProductRoot();
  if (!root) return;

  const thumbs = root.querySelectorAll('.gallery-thumb');
  const mainImg = document.getElementById('mainProductImage');

  if (!thumbs.length || !mainImg) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', function() {
      const newSrc = this.getAttribute('data-src');
      if (!newSrc) return;

      mainImg.style.opacity = '0.5';
      window.setTimeout(() => {
        mainImg.src = newSrc;
        mainImg.style.opacity = '1';
      }, 150);

      thumbs.forEach((item) => item.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

// Tabs
function initProductTabs() {
  const root = getProductRoot();
  if (!root) return;

  const tabBtns = root.querySelectorAll('.tab-nav-item');
  const tabPanels = root.querySelectorAll('.tab-content-panel');

  if (!tabBtns.length) return;

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', function() {
      const targetId = this.getAttribute('data-tab');

      tabBtns.forEach((item) => {
        item.classList.remove('active');
        item.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach((panel) => panel.classList.remove('active'));

      this.classList.add('active');
      this.setAttribute('aria-selected', 'true');
      const targetPanel = root.querySelector('#' + targetId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
}

// Quantity Selector
function initQuantitySelector() {
  const root = getProductRoot();
  if (!root) return;

  const qtyInputs = root.querySelectorAll('.qty-input-v2');

  qtyInputs.forEach((input) => {
    const minusBtn = input.parentElement.querySelector('.minus');
    const plusBtn = input.parentElement.querySelector('.plus');

    if (minusBtn) {
      minusBtn.addEventListener('click', function() {
        const value = parseInt(input.value, 10) || 1;
        const min = parseInt(input.min, 10) || 1;
        input.value = Math.max(value - 1, min);
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener('click', function() {
        const value = parseInt(input.value, 10) || 1;
        const max = parseInt(input.max, 10);
        input.value = Number.isNaN(max) ? value + 1 : Math.min(value + 1, max);
      });
    }

    input.addEventListener('change', function() {
      let value = parseInt(this.value, 10) || 1;
      const min = parseInt(this.min, 10) || 1;
      const max = parseInt(this.max, 10);

      value = Math.max(value, min);
      if (!Number.isNaN(max)) value = Math.min(value, max);

      this.value = value;
    });
  });
}

// Product Options
function initProductOptions() {
  const root = getProductRoot();
  if (!root) return;

  const variantsDataNode = document.getElementById('ArkProductVariants');
  const variants = getVariants(variantsDataNode);
  const variantIdInput = document.getElementById('ArkVariantId');
  const priceText = document.getElementById('ArkPriceText');
  const stockText = document.getElementById('ArkStockText');
  const stockDot = root.querySelector('.stock-dot');
  const optionInputs = root.querySelectorAll('input[name^="option-"], select[name^="option-"]');

  if (!variants.length || !optionInputs.length) return;

  function getSelectedOptions() {
    const optionMap = new Map();

    optionInputs.forEach((input) => {
      const optionIndex = input.getAttribute('data-option-index');
      if (optionIndex === null) return;

      if (input.tagName === 'SELECT') {
        optionMap.set(Number(optionIndex), input.value);
      } else if (input.type === 'radio' && input.checked) {
        optionMap.set(Number(optionIndex), input.value);
      }
    });

    return Array.from(optionMap.keys())
      .sort((a, b) => a - b)
      .map((key) => optionMap.get(key));
  }

  function updateAvailability(variant) {
    const available = Boolean(variant && variant.available);

    if (variantIdInput) {
      variantIdInput.value = variant ? String(variant.id) : '';
    }
    if (stockText) {
      stockText.textContent = available ? 'In stock, ready to ship' : 'Out of stock';
    }
    if (stockDot) {
      stockDot.classList.toggle('out', !available);
    }

    root.querySelectorAll('.btn-add-cart-v2, .btn-buy-now-v2').forEach((btn) => {
      btn.disabled = !available;
      btn.setAttribute('aria-disabled', String(!available));
    });
  }

  function syncVariant() {
    const selectedOptions = getSelectedOptions();
    const matched = variants.find((variant) =>
      variant.options.every((optionValue, index) => optionValue === selectedOptions[index])
    );

    if (!matched) {
      updateAvailability(null);
      showProductMessage('This option combination is unavailable.', true);
      return;
    }

    clearProductMessage();

    if (priceText) {
      priceText.textContent = formatMoneyWithCurrency(matched.price);
    }

    updateAvailability(matched);
  }

  optionInputs.forEach((input) => input.addEventListener('change', syncVariant));
  syncVariant();
}

function getVariants(node) {
  if (!node) return [];

  try {
    const variants = JSON.parse(node.textContent);
    return Array.isArray(variants) ? variants : [];
  } catch (error) {
    console.warn('Could not parse product variants.', error);
    return [];
  }
}

function formatMoneyWithCurrency(value) {
  if (window.theme && theme.Currency) {
    const moneyFormat = theme.settings.moneyWithCurrencyFormat || theme.settings.moneyFormat;
    return theme.Currency.formatMoney(value, moneyFormat);
  }

  return (value / 100).toFixed(2);
}

// Shopify cart + checkout flow
function initProductPurchaseFlow() {
  const root = getProductRoot();
  if (!root) return;

  const form = document.getElementById('ArkProductForm');
  const addToCartBtn = root.querySelector('.btn-add-cart-v2');
  const buyNowBtn = root.querySelector('.btn-buy-now-v2');

  if (!form || !addToCartBtn) return;

  form.addEventListener('submit', async function(event) {
    event.preventDefault();
    await handleAddToCart(form, addToCartBtn);
  });

  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', async function(event) {
      event.preventDefault();
      await handleBuyNow(form, buyNowBtn);
    });
  }
}

async function handleAddToCart(form, button) {
  if (!canSubmitProduct(form, button)) return;

  const originalText = button.textContent;
  setButtonLoading(button, 'ADDING...');

  try {
    const product = await addCurrentProductToCart(form);

    button.textContent = 'ADDED';
    button.classList.add('is-success');
    showProductMessage('Added to cart.', false);

    form.dispatchEvent(new CustomEvent('ajaxProduct:added', {
      detail: {
        product: product,
        addToCartBtn: button
      },
      bubbles: true
    }));

    window.setTimeout(() => {
      button.textContent = originalText;
      button.classList.remove('is-success');
      button.disabled = false;
    }, 1800);
  } catch (error) {
    showProductMessage(error.message || 'Could not add this item to cart. Please try again.', true);
    button.textContent = originalText;
    button.disabled = false;
  }
}

async function handleBuyNow(form, button) {
  if (!canSubmitProduct(form, button)) return;

  const originalText = button.textContent;
  setButtonLoading(button, 'PROCESSING...');

  try {
    await addCurrentProductToCart(form);
    window.location.href = '/checkout';
  } catch (error) {
    showProductMessage(error.message || 'Could not proceed to checkout. Please try again.', true);
    button.textContent = originalText;
    button.disabled = false;
  }
}

function canSubmitProduct(form, button) {
  if (!form || !button || button.disabled) return false;

  const variantId = form.querySelector('[name="id"]');
  if (!variantId || !variantId.value) {
    showProductMessage('Please choose an available option before adding to cart.', true);
    return false;
  }

  return true;
}

function setButtonLoading(button, text) {
  clearProductMessage();
  button.disabled = true;
  button.textContent = text;
}

async function addCurrentProductToCart(form) {
  const response = await fetch(getCartAddUrl(form), {
    method: 'POST',
    body: new FormData(form),
    credentials: 'same-origin',
    headers: {
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    }
  });

  const data = await parseCartResponse(response);

  if (!response.ok || data.status === 422) {
    throw new Error(getCartErrorMessage(data));
  }

  return data;
}

function getCartAddUrl(form) {
  if (window.theme && theme.routes && theme.routes.cartAdd) {
    return theme.routes.cartAdd;
  }

  const action = form.getAttribute('action') || '/cart/add';
  return action.endsWith('.js') ? action : action + '.js';
}

async function parseCartResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }

  return {
    status: response.status,
    description: await response.text()
  };
}

function getCartErrorMessage(data) {
  if (!data) return 'Could not add this item to cart. Please try again.';
  if (typeof data.description === 'string') return data.description;
  if (typeof data.message === 'string') return data.message;
  return 'Could not add this item to cart. Please try again.';
}

function showProductMessage(message, isError) {
  const messageBox = document.querySelector('[data-product-message]');
  if (!messageBox) return;

  messageBox.hidden = false;
  messageBox.textContent = message;
  messageBox.classList.toggle('is-error', Boolean(isError));
}

function clearProductMessage() {
  const messageBox = document.querySelector('[data-product-message]');
  if (!messageBox) return;

  messageBox.hidden = true;
  messageBox.textContent = '';
  messageBox.classList.remove('is-error');
}
