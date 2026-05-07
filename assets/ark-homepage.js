// ARK Homepage JavaScript

document.addEventListener('DOMContentLoaded', function() {
  initNavDropdowns();
  initProductCards();
  initCategoryBoxes();
  initPromoItems();
  initEmailSignup();
  initSearchBox();
});

function initNavDropdowns() {
  const navs = document.querySelectorAll('.ark-homepage .main-nav');

  navs.forEach(nav => {
    const dropdowns = nav.querySelectorAll('details');

    dropdowns.forEach(dropdown => {
      dropdown.addEventListener('toggle', function() {
        if (!this.open) return;

        dropdowns.forEach(other => {
          if (other !== this) {
            other.open = false;
          }
        });
      });
    });
  });
}

// Product Cards Click Navigation
function initProductCards() {
  const productItems = document.querySelectorAll('.product-item');

  productItems.forEach(item => {
    const link = item.querySelector('a');
    if (link) {
      item.style.cursor = 'pointer';
    }
  });
}

// Category Boxes Click
function initCategoryBoxes() {
  const categoryBoxes = document.querySelectorAll('.category-box');

  categoryBoxes.forEach(box => {
    box.addEventListener('click', function(e) {
      const link = this.querySelector('a');
      if (link && !e.target.closest('.category-btn')) {
        window.location.href = link.href;
      }
    });
  });
}

// Promo Items Click
function initPromoItems() {
  const promoItems = document.querySelectorAll('.promo-item');

  promoItems.forEach(item => {
    item.style.cursor = 'pointer';
  });
}

// Email Signup
function initEmailSignup() {
  const emailSignupForms = document.querySelectorAll('.email-signup');
  
  emailSignupForms.forEach(form => {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button');

    if (button) {
      button.addEventListener('click', function(e) {
        e.preventDefault();
        if (input && input.value) {
          // Simple validation
          if (input.value.includes('@')) {
            button.innerHTML = '✓';
            button.style.color = '#4caf50';
            input.value = '';

            setTimeout(() => {
              button.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                </svg>
              `;
              button.style.color = '';
            }, 3000);
          }
        }
      });
    }
  });
}

// Search Box
function initSearchBox() {
  const searchBoxes = document.querySelectorAll('.search-box');
  
  searchBoxes.forEach(box => {
    box.addEventListener('click', function() {
      // Redirect to search page
      window.location.href = '/search';
    });
  });
}

// Pause marquee on hover
const promoMarquee = document.querySelector('.promo-marquee');
if (promoMarquee) {
  promoMarquee.addEventListener('mouseenter', function() {
    this.style.animationPlayState = 'paused';
  });
  
  promoMarquee.addEventListener('mouseleave', function() {
    this.style.animationPlayState = 'running';
  });
}

// Lazy Load Images
if ('IntersectionObserver' in window) {
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        observer.unobserve(img);
      }
    });
  });

  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
  });
}

// Smooth Scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});
