// IDC Psychotherapy Web Application - Client-Side Interactive Logic & Premium Upgrades
import { initTeamCircularSlider } from './team-circular-mount';
import { initNewsCoverFlow } from './news-coverflow-mount';

// ─── Meta (Facebook) Pixel + Cookie თანხმობა ───
// სენსიტიური სფეროა (ფსიქოთერაპია): მოვლენებს არასდროს გადავცემთ პირად/სამედიცინო
// პარამეტრებს. Pixel ირთვება მხოლოდ მომხმარებლის თანხმობის შემდეგ.
const META_PIXEL_ID = '1071093078751644';

function loadMetaPixel() {
  if (window.fbq) return;
  const n = (window.fbq = function () {
    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
  });
  if (!window._fbq) window._fbq = n;
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
  const t = document.createElement('script');
  t.async = true;
  t.src = 'https://connect.facebook.net/en_US/fbevents.js';
  const s = document.getElementsByTagName('script')[0];
  s.parentNode.insertBefore(t, s);
  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

function idcGetConsent() {
  try { return localStorage.getItem('idc_cookie_consent'); } catch (e) { return null; }
}
function idcSetConsent(v) {
  try { localStorage.setItem('idc_cookie_consent', v); } catch (e) {}
}

function initCookieConsent() {
  const consent = idcGetConsent();
  if (consent === 'granted') { loadMetaPixel(); return; }
  if (consent === 'denied') return;
  if (document.getElementById('idc-cookie-bar')) return;

  const bar = document.createElement('div');
  bar.id = 'idc-cookie-bar';
  bar.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;max-width:760px;margin:0 auto;background:#1e2022;color:#e7e7ea;border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:16px 18px;box-shadow:0 20px 50px rgba(0,0,0,0.45);display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:13.5px;line-height:1.5;';

  const text = document.createElement('span');
  text.style.cssText = 'flex:1;min-width:220px;';
  text.textContent = '🍪 ჩვენ ვიყენებთ ქუქებს საიტის გასაუმჯობესებლად და რეკლამის ეფექტიანობის გასაზომად. დათანხმებით თქვენ ეთანხმებით ამ ქუქების გამოყენებას.';

  const accept = document.createElement('button');
  accept.textContent = 'ვეთანხმები';
  accept.style.cssText = 'background:#f1bf62;color:#121416;border:none;border-radius:10px;padding:9px 18px;font-weight:700;font-size:13.5px;cursor:pointer;';
  accept.onclick = function () { idcSetConsent('granted'); loadMetaPixel(); bar.remove(); };

  const decline = document.createElement('button');
  decline.textContent = 'უარი';
  decline.style.cssText = 'background:transparent;color:#c6c6ce;border:1px solid rgba(255,255,255,0.2);border-radius:10px;padding:9px 16px;font-weight:600;font-size:13.5px;cursor:pointer;';
  decline.onclick = function () { idcSetConsent('denied'); bar.remove(); };

  bar.appendChild(text);
  bar.appendChild(accept);
  bar.appendChild(decline);
  document.body.appendChild(bar);
}

// Global Toast Notification Helper
function showToast(message) {
  let toast = document.getElementById('toast-container');
  let toastMessage = document.getElementById('toast-message');

  if (!toast) {
    const toastHTML = `
      <div id="toast-container" class="fixed bottom-8 right-8 z-[200] transform translate-y-24 opacity-0 pointer-events-none transition-all duration-500 max-w-sm w-full">
        <div class="bg-[#FFFFFF] border border-[#D8C4B6] p-6 rounded-2xl shadow-[0_15px_40px_rgba(28,61,99,0.15)] flex items-start gap-4">
          <div class="bg-[#F4F7F7] border border-[#D8C4B6] p-2 rounded-xl text-[#E0AC6B]">
            <span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">task_alt</span>
          </div>
          <div>
            <h4 class="font-headline italic text-[#1C3D63] text-lg">გაგზავნილია!</h4>
            <p class="text-xs text-[#3B5E63] mt-1" id="toast-message">${message || 'შეტყობინება წარმატებით გაიგზავნა.'}</p>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', toastHTML);
    toast = document.getElementById('toast-container');
    toastMessage = document.getElementById('toast-message');
  }

  if (toastMessage && message) {
    toastMessage.textContent = message;
  }
  
  if (toast) {
    toast.classList.remove('translate-y-24', 'opacity-0', 'pointer-events-none');
    toast.classList.add('translate-y-0', 'opacity-100');

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-24', 'opacity-0', 'pointer-events-none');
    }, 4500);
  }
}
window.showToast = showToast;

// Global Registration / Booking Success Popup Modal Helper (პატარა ფანჯარა წარმატებით დასრულებისთვის)
function showRegistrationSuccessModal({ title, name, phone, course, onPayClick, onClose } = {}) {
  let modal = document.getElementById('global-success-popup-modal');
  if (!modal) {
    const modalHTML = `
      <div id="global-success-popup-modal" class="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-[#1C3D63]/70 backdrop-blur-md opacity-0 pointer-events-none transition-all duration-300">
        <div id="global-success-popup-card" class="bg-white rounded-[2rem] p-6 sm:p-8 max-w-md w-full shadow-[0px_25px_60px_rgba(28,61,99,0.35)] border border-[#D8C4B6] relative text-center transform scale-95 transition-all duration-300">
          
          <button type="button" id="global-close-success-modal-btn" class="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#FAF7F2] hover:bg-[#1C3D63] hover:text-white border border-[#D8C4B6] flex items-center justify-center text-[#1C3D63] transition-all cursor-pointer shadow-sm focus:outline-none" aria-label="ფანჯრის დახურვა">
            <span class="material-symbols-outlined text-xl">close</span>
          </button>

          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-sm">
            <span class="material-symbols-outlined text-3xl sm:text-4xl">check_circle</span>
          </div>

          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0AC6B]/15 border border-[#E0AC6B]/40 text-[#1C3D63] text-xs font-bold uppercase tracking-wider mb-3">
            <span>✨ რეგისტრაცია მიღებულია</span>
          </div>

          <h3 class="text-xl sm:text-2xl font-headline italic font-bold text-[#1C3D63] mb-2" id="global-success-modal-title">რეგისტრაცია წარმატებით დასრულდა!</h3>
          <p class="text-xs sm:text-sm text-[#3B5E63] leading-relaxed mb-5" id="global-success-modal-desc">
            გმადლობთ, <strong id="global-success-modal-name-text" class="text-[#1C3D63]"></strong>! თქვენი მონაცემები მიღებულია. ადმინისტრაცია მალე დაგიკავშირდებათ მითითებულ ნომერზე.
          </p>

          <div class="bg-[#FAF7F2]/80 border border-[#D8C4B6] rounded-2xl p-3.5 mb-5 text-left text-xs space-y-2">
            <div class="flex items-center justify-between border-b border-[#D8C4B6]/40 pb-1.5" id="global-success-course-row">
              <span class="text-[#8E8276] font-semibold">მიმართულება:</span>
              <span id="global-success-modal-course-text" class="font-bold text-[#1C3D63] text-right truncate max-w-[200px]">-</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[#8E8276] font-semibold">ტელეფონი:</span>
              <span id="global-success-modal-phone-text" class="font-bold text-[#1C3D63] font-mono">-</span>
            </div>
          </div>

          <div class="space-y-2.5">
            <button type="button" id="global-success-modal-pay-btn" class="w-full bg-[#E0AC6B] hover:bg-[#d09955] text-[#1C3D63] py-3.5 px-5 rounded-xl font-bold text-xs sm:text-sm tracking-wider transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98">
              <span class="material-symbols-outlined text-lg">account_balance_wallet</span>
              <span>გადახდის რეკვიზიტების ნახვა</span>
            </button>

            <button type="button" id="global-success-modal-ok-btn" class="w-full bg-[#FAF7F2] hover:bg-[#F4F7F7] border border-[#D8C4B6] text-[#1C3D63] py-3 px-5 rounded-xl font-semibold text-xs sm:text-sm transition-all cursor-pointer">
              დახურვა
            </button>
          </div>

        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    modal = document.getElementById('global-success-popup-modal');
  }

  const card = document.getElementById('global-success-popup-card');
  const titleEl = document.getElementById('global-success-modal-title');
  const nameEl = document.getElementById('global-success-modal-name-text');
  const phoneEl = document.getElementById('global-success-modal-phone-text');
  const courseEl = document.getElementById('global-success-modal-course-text');
  const closeBtn = document.getElementById('global-close-success-modal-btn');
  const okBtn = document.getElementById('global-success-modal-ok-btn');
  const payBtn = document.getElementById('global-success-modal-pay-btn');

  if (title && titleEl) titleEl.textContent = title;
  if (name && nameEl) nameEl.textContent = name;
  if (phone && phoneEl) phoneEl.textContent = phone;
  if (course && courseEl) courseEl.textContent = course;

  function closeModal() {
    if (modal && card) {
      modal.classList.add('opacity-0', 'pointer-events-none');
      modal.classList.remove('opacity-100', 'pointer-events-auto');
      card.classList.add('scale-95');
      card.classList.remove('scale-100');
    }
    if (typeof onClose === 'function') onClose();
  }

  if (closeBtn) closeBtn.onclick = closeModal;
  if (okBtn) okBtn.onclick = closeModal;
  if (modal) {
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
  }
  if (payBtn) {
    payBtn.onclick = () => {
      closeModal();
      if (typeof onPayClick === 'function') onPayClick();
    };
  }

  if (modal && card) {
    modal.classList.remove('opacity-0', 'pointer-events-none');
    modal.classList.add('opacity-100', 'pointer-events-auto');
    card.classList.remove('scale-95');
    card.classList.add('scale-100');
  }
}
window.showRegistrationSuccessModal = showRegistrationSuccessModal;

const initAll = () => {
  initCookieConsent();
  initMobileMenu();
  initBookingModal();
  initBlogFilters();
  initFormValidation();
  initFormPersistence();
  
  // Premium Aesthetic Upgrades
  initAmbientGlow();
  initScrollReveal();
  initFloatingNav();
  initHeroSlider();
  initMethodologyInteractions();
  initFAQAccordion();
  initBlogQuickRead();
  initVideoScrollScrub();
  initN8nChat();
  initVisitorCounter();
  initHorizontalSwitcher();
  initTeamCircularSlider();
  initNewsCoverFlow();
};

window.initAll = initAll;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}

/* ==========================================================================
   1. Mobile Menu Functionality
   ========================================================================== */
function initMobileMenu() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.onclick = (e) => {
      e.stopPropagation();
      mobileMenu.classList.toggle('hidden');
      
      const icon = mobileMenuBtn.querySelector('span');
      if (icon) {
        if (mobileMenu.classList.contains('hidden')) {
          icon.textContent = 'menu';
        } else {
          icon.textContent = 'close';
        }
      }
    };

    // Attach click listeners to all accordion triggers inside mobile menu
    mobileMenu.querySelectorAll('.mobile-accordion-toggle').forEach((toggleBtn) => {
      toggleBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = toggleBtn.closest('.border');
        const content = card ? card.querySelector('.mobile-accordion-content') : toggleBtn.nextElementSibling;
        const arrow = card ? card.querySelector('.accordion-arrow') : toggleBtn.querySelector('.accordion-arrow');
        if (content) {
          const isHidden = content.classList.contains('hidden');
          // Optional: close other accordions in the same menu for clean accordion behavior
          mobileMenu.querySelectorAll('.mobile-accordion-content').forEach(otherContent => {
            if (otherContent !== content && !content.contains(otherContent) && !otherContent.contains(content)) {
              otherContent.classList.add('hidden');
              const otherCard = otherContent.closest('.border');
              const otherArrow = otherCard ? otherCard.querySelector('.accordion-arrow') : null;
              if (otherArrow) {
                otherArrow.textContent = 'expand_more';
                otherArrow.classList.remove('rotate-180', 'text-[#1C3D63]');
              }
            }
          });

          if (isHidden) {
            content.classList.remove('hidden');
            if (arrow) {
              arrow.textContent = 'expand_less';
              arrow.classList.add('text-[#1C3D63]');
            }
          } else {
            content.classList.add('hidden');
            if (arrow) {
              arrow.textContent = 'expand_more';
              arrow.classList.remove('text-[#1C3D63]');
            }
          }
        }
      };
    });

    // Attach click listeners to sub-accordion triggers (განათლება, ფსიქოლოგია & თერაპია)
    mobileMenu.querySelectorAll('.mobile-sub-accordion-toggle').forEach((toggleBtn) => {
      toggleBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = toggleBtn.closest('.rounded-xl') || toggleBtn.closest('.border');
        const content = card ? card.querySelector('.mobile-sub-accordion-content') : toggleBtn.nextElementSibling;
        const arrow = card ? card.querySelector('.sub-accordion-arrow') : toggleBtn.querySelector('.sub-accordion-arrow');
        if (content) {
          const isHidden = content.classList.contains('hidden');
          if (isHidden) {
            content.classList.remove('hidden');
            if (arrow) {
              arrow.textContent = 'expand_less';
              arrow.classList.add('text-[#1C3D63]');
            }
          } else {
            content.classList.add('hidden');
            if (arrow) {
              arrow.textContent = 'expand_more';
              arrow.classList.remove('text-[#1C3D63]');
            }
          }
        }
      };
    });

    // Close mobile menu when ANY navigation link is clicked so the user navigates smoothly
    mobileMenu.querySelectorAll('a').forEach((navLink) => {
      navLink.addEventListener('click', (e) => {
        const href = navLink.getAttribute('href');
        // Close the mobile menu so destination page or section is seen immediately
        mobileMenu.classList.add('hidden');
        const icon = mobileMenuBtn ? mobileMenuBtn.querySelector('span') : null;
        if (icon) icon.textContent = 'menu';

        // In-page hash jump support
        if (href && href.startsWith('#')) {
          const targetEl = document.querySelector(href);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            history.pushState(null, '', href);
          }
        } else if (href && href.includes('#')) {
          const [pagePath, hash] = href.split('#');
          const curPath = window.location.pathname.split('/').pop() || 'index.html';
          if (pagePath === curPath && hash) {
            const targetEl = document.getElementById(hash);
            if (targetEl) {
              e.preventDefault();
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              history.pushState(null, '', '#' + hash);
            }
          }
        }
      });
    });
  }

  if (!window.__mobileMenuCloseAttached) {
    window.__mobileMenuCloseAttached = true;
    document.addEventListener('click', (e) => {
      const curMobileMenu = document.getElementById('mobile-menu');
      const curBtn = document.getElementById('mobile-menu-btn');
      if (curMobileMenu && !curMobileMenu.contains(e.target) && !curBtn?.contains(e.target)) {
        curMobileMenu.classList.add('hidden');
        const icon = curBtn ? curBtn.querySelector('span') : null;
        if (icon) icon.textContent = 'menu';
      }
    });
  }
}

/* ==========================================================================
   2. Interactive Calendar & Booking System (Metaphora Style for IDC)
   ========================================================================== */
function setupCalendar(config) {
  const {
    gridEl,
    monthTitleEl,
    prevBtnEl,
    nextBtnEl,
    slotsEl,
    summaryEl,
    dateInputEl,
    timeInputEl,
    eventBannerEl
  } = config;

  if (!gridEl || !slotsEl) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewDate = new Date();
  viewDate.setDate(1);

  let selectedDate = new Date();
  let selectedTime = '14:00';

  const MONTHS_KA = [
    'იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი',
    'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'
  ];
  const WDS_KA = ['ორშ', 'სამ', 'ოთხ', 'ხუთ', 'პარ', 'შაბ', 'კვი'];
  const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

  function updatePickedSummary() {
    if (summaryEl && selectedDate) {
      summaryEl.textContent = `${selectedDate.getDate()} ${MONTHS_KA[selectedDate.getMonth()]} · ${selectedTime}`;
    }
    if (dateInputEl && selectedDate) {
      const y = selectedDate.getFullYear();
      const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const d = String(selectedDate.getDate()).padStart(2, '0');
      dateInputEl.value = `${y}-${m}-${d}`;
    }
    if (timeInputEl) {
      timeInputEl.value = selectedTime;
    }
    if (eventBannerEl && selectedDate) {
      eventBannerEl.textContent = `📅 ${selectedDate.getDate()} ${MONTHS_KA[selectedDate.getMonth()]} | ${selectedTime} · პირველადი კონსულტაცია & თერაპია`;
    }
  }

  function renderSlots() {
    slotsEl.innerHTML = '';
    SLOTS.forEach(time => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `slot-btn ${time === selectedTime ? 'sel' : ''}`;
      btn.textContent = time;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        selectedTime = time;
        renderSlots();
        updatePickedSummary();
      });
      slotsEl.appendChild(btn);
    });
  }

  function renderCalendar() {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    if (monthTitleEl) {
      monthTitleEl.textContent = `${MONTHS_KA[month]} ${year}`;
    }

    gridEl.innerHTML = '';

    WDS_KA.forEach(wd => {
      const wdEl = document.createElement('div');
      wdEl.className = 'wd';
      wdEl.textContent = wd;
      gridEl.appendChild(wdEl);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const startOffset = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement('div');
      empty.className = 'day empty';
      gridEl.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      cellDate.setHours(0, 0, 0, 0);

      const isPast = (cellDate < today);
      const isSelected = selectedDate && (cellDate.toDateString() === selectedDate.toDateString());
      const hasEvent = (d % 2 === 0);

      const dayBtn = document.createElement('button');
      dayBtn.type = 'button';
      dayBtn.className = `day ${isSelected ? 'sel' : ''} ${hasEvent ? 'has-event' : ''} ${isPast ? 'past' : ''}`;
      
      let dotHtml = hasEvent ? '<span class="day-dot"></span>' : '';
      dayBtn.innerHTML = `<span>${d}</span>${dotHtml}`;

      if (isPast) {
        dayBtn.disabled = true;
      } else {
        dayBtn.addEventListener('click', (e) => {
          e.preventDefault();
          selectedDate = new Date(year, month, d);
          renderCalendar();
          updatePickedSummary();
        });
      }

      gridEl.appendChild(dayBtn);
    }

    if (prevBtnEl) {
      const prevMonthLast = new Date(year, month, 0);
      prevBtnEl.disabled = (prevMonthLast < today);
      prevBtnEl.style.opacity = prevBtnEl.disabled ? '0.35' : '1';
    }
  }

  if (prevBtnEl) {
    prevBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      viewDate.setMonth(viewDate.getMonth() - 1);
      renderCalendar();
    });
  }

  if (nextBtnEl) {
    nextBtnEl.addEventListener('click', (e) => {
      e.preventDefault();
      viewDate.setMonth(viewDate.getMonth() + 1);
      renderCalendar();
    });
  }

  renderCalendar();
  renderSlots();
  updatePickedSummary();
}

function initBookingModal() {
  // Initialize in-page calendar if present (e.g. on index.html)
  const pageCalGrid = document.getElementById('page-cal-grid-container');
  if (pageCalGrid) {
    setupCalendar({
      gridEl: pageCalGrid,
      monthTitleEl: document.getElementById('page-cal-month-title'),
      prevBtnEl: document.getElementById('page-cal-prev-btn'),
      nextBtnEl: document.getElementById('page-cal-next-btn'),
      slotsEl: document.getElementById('page-cal-slots-container'),
      summaryEl: document.getElementById('page-booking-picked-summary'),
      dateInputEl: document.getElementById('page-booking-date-input'),
      timeInputEl: document.getElementById('page-booking-time-input'),
      eventBannerEl: document.getElementById('page-cal-banner-title')
    });

    const pageForm = document.getElementById('page-booking-form');
    if (pageForm) {
      pageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const statusEl = document.getElementById('page-booking-status');
        const name = document.getElementById('page-booking-name-input')?.value || '';
        const phone = document.getElementById('page-booking-phone-input')?.value || '';
        const service = document.getElementById('page-booking-service-select')?.value || '';
        const date = document.getElementById('page-booking-date-input')?.value || '';
        const time = document.getElementById('page-booking-time-input')?.value || '';

        if (statusEl) {
          statusEl.className = 'p-3.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 block shadow-sm';
          statusEl.innerHTML = `✓ გმადლობთ, <strong>${name}</strong>! თქვენი ჯავშანი (${service}, ${date} · ${time}) მიღებულია. ჩვენი ადმინისტრატორი დაგიკავშირდებათ ნომერზე: ${phone}.`;
        }
        pageForm.reset();
      });
    }
  }

  const existingModal = document.getElementById('booking-modal');
  if (existingModal) {
    if (!document.getElementById('booking-modal-form')) {
      existingModal.remove();
    } else {
      return;
    }
  }

  // Inject Modal HTML into the bottom of body
  const modalHTML = `
    <div id="booking-modal" class="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1C3D63]/60 backdrop-blur-md opacity-0 pointer-events-none transition-all duration-300">
      <div class="bg-[#FFFFFF] rounded-t-[1.75rem] sm:rounded-[2rem] shadow-[0px_25px_60px_rgba(28,61,99,0.25)] border-t sm:border border-[#D8C4B6] max-w-4xl w-full relative transition-all duration-300 transform translate-y-6 sm:translate-y-0 scale-100 sm:scale-95 max-h-[94dvh] sm:max-h-[92vh] flex flex-col text-left overflow-hidden" id="booking-modal-card">
        
        <!-- Pinned Close Button: Fixed to top-right of modal card at all times, NEVER scrolls away -->
        <button id="close-modal-btn" class="absolute top-4 right-3.5 sm:top-7 sm:right-7 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 backdrop-blur-md border border-[#D8C4B6] text-[#1C3D63] hover:bg-[#1C3D63] hover:text-white hover:border-[#1C3D63] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all duration-200 focus:outline-none z-50 cursor-pointer hover:scale-105 active:scale-95" aria-label="ფანჯრის დახურვა">
          <span class="material-symbols-outlined text-xl sm:text-2xl">close</span>
        </button>

        <!-- Inner Scrollable Content Area -->
        <div class="overflow-y-auto p-4 sm:p-7 md:p-8 flex-grow -webkit-overflow-scrolling-touch">
          <!-- STEP 1: Interactive Calendar & Booking Form (Metaphora Style) -->
          <div id="booking-step-form">
          <div class="mb-4 sm:mb-5 text-left pr-12 sm:pr-0">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E0AC6B]/15 border border-[#E0AC6B]/40 text-[#1C3D63] text-xs font-bold uppercase tracking-wider">
                <span class="material-symbols-outlined text-sm text-[#E0AC6B]">calendar_month</span>
                <span>✨ ონლაინ დაჯავშნა</span>
              </div>

              <!-- AI Bot Button with Tooltip (Opens Site AI Chat) -->
              <div class="relative group inline-block">
                <button type="button" id="modal-ai-register-btn" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#1C3D63] to-[#254F7F] text-white text-xs font-bold border border-[#E0AC6B]/60 shadow-xs hover:shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer">
                  <span class="material-symbols-outlined text-sm text-[#E0AC6B] animate-pulse">smart_toy</span>
                  <span>AI რეგისტრაცია</span>
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                </button>

                <!-- Tooltip: appears on hover and focus -->
                <div class="opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-300 transform -translate-y-1 group-hover:translate-y-0 absolute left-0 sm:left-1/2 sm:-translate-x-1/2 top-full mt-2 w-72 sm:w-80 p-3 bg-[#1C3D63] text-white rounded-2xl shadow-2xl border border-[#E0AC6B] z-50 pointer-events-none text-left">
                  <div class="flex items-center gap-1.5 text-[#E0AC6B] font-bold text-xs mb-1">
                    <span class="material-symbols-outlined text-sm">auto_awesome</span>
                    <span>საიტის AI ასისტენტი</span>
                  </div>
                  <p class="text-[11px] text-gray-200 leading-relaxed">
                    🤖 <strong>AI ბოტი დაგარეგისტრირებთ:</strong> დააჭირეთ და საიტის ხელოვნური ინტელექტის ასისტენტი გაგიხსნით ჩატის ფანჯარას, გაგიწევთ კონსულტაციას და დაგარეგისტრირებთ.
                  </p>
                </div>
              </div>
            </div>
            <h2 class="text-2xl sm:text-3xl font-headline italic text-[#1C3D63] font-bold">აირჩიე დღე და დრო</h2>
            <p class="text-xs sm:text-sm text-[#3B5E63]">დაჯავშნე ვიზიტი კალენდარში — დაგიდასტურებთ ტელეფონით.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 bg-[#FAF7F2]/60 border border-[#D8C4B6] rounded-2xl p-3 sm:p-6 mb-4">
            
            <!-- Left: Calendar & Time Slots Pane (7 cols) -->
            <div class="md:col-span-7 bg-white p-3 sm:p-5 rounded-2xl border border-[#D8C4B6]/80 shadow-sm flex flex-col justify-between">
              <div>
                <!-- Calendar Month & Nav -->
                <div class="flex items-center justify-between mb-4">
                  <div class="text-base sm:text-lg font-headline italic font-bold text-[#1C3D63]" id="modal-cal-month-title">
                    სექტემბერი 2026
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button type="button" id="modal-cal-prev-btn" class="w-8 h-8 rounded-lg border border-[#D8C4B6] bg-white hover:bg-[#1C3D63] hover:text-white text-[#1C3D63] flex items-center justify-center transition-all cursor-pointer">
                      <span class="material-symbols-outlined text-sm">chevron_left</span>
                    </button>
                    <button type="button" id="modal-cal-next-btn" class="w-8 h-8 rounded-lg border border-[#D8C4B6] bg-white hover:bg-[#1C3D63] hover:text-white text-[#1C3D63] flex items-center justify-center transition-all cursor-pointer">
                      <span class="material-symbols-outlined text-sm">chevron_right</span>
                    </button>
                  </div>
                </div>

                <!-- Days of week & Grid -->
                <div class="cal-grid grid grid-cols-7 gap-1.5 mb-4 text-center" id="modal-cal-grid-container">
                  <!-- Populated dynamically -->
                </div>
              </div>

              <div>
                <!-- Scheduled Banner -->
                <div class="p-2.5 rounded-xl bg-[#F4F7F7] border border-[#D8C4B6] flex items-center justify-between text-xs mb-3">
                  <span class="text-[11px] font-bold text-[#1C3D63]" id="modal-cal-event-banner">📅 პირველადი კონსულტაცია &amp; თერაპია</span>
                  <span class="text-[9px] bg-[#E0AC6B] text-[#1C3D63] font-bold px-2 py-0.5 rounded-full font-sans">ხელმისაწვდომია</span>
                </div>

                <!-- Time slots -->
                <div>
                  <div class="text-[11px] font-bold uppercase tracking-wider text-[#1C3D63] mb-2">აირჩიე დრო</div>
                  <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5 sm:gap-2" id="modal-cal-slots-container">
                    <!-- Populated dynamically -->
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: Details Form Pane (5 cols) -->
            <div class="md:col-span-5 flex flex-col justify-between h-full">
              <div class="flex flex-col flex-grow">
                <h3 class="text-lg font-headline italic font-bold text-[#1C3D63] mb-1">ვიზიტის დეტალები</h3>
                <p class="text-xs text-[#8E8276] mb-3">აირჩიეთ მიმართულება, სერვისი და ფორმატი.</p>

                <!-- Picked Summary Badge -->
                <div class="p-2.5 rounded-xl bg-white border border-[#D8C4B6] flex items-center gap-2 mb-3 shadow-sm">
                  <span class="material-symbols-outlined text-sm text-[#E0AC6B]">event</span>
                  <span class="text-xs font-bold text-[#1C3D63]" id="modal-booking-picked-summary">15 სექტემბერი · 14:00</span>
                </div>

                <form class="flex flex-col flex-grow justify-between space-y-3" id="booking-modal-form">
                  <div class="space-y-3">
                    <input type="hidden" id="modal-booking-date-input" name="booking_date" value="2026-09-15">
                    <input type="hidden" id="modal-booking-time-input" name="booking_time" value="14:00">
                    <input type="hidden" id="booking-category-input" name="category" value="therapy">

                    <!-- 1. მიმართულება: განათლება და თერაპია -->
                    <div>
                      <label class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1.5">მიმართულება</label>
                      <div class="grid grid-cols-2 gap-2 p-1 bg-[#F4F7F7] border border-[#D8C4B6] rounded-xl" id="booking-category-toggle">
                        <button type="button" data-category="therapy" id="cat-btn-therapy" class="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all bg-[#1C3D63] text-white shadow-sm border border-[#1C3D63] cursor-pointer">
                          <span class="material-symbols-outlined text-sm text-[#E0AC6B]">psychology</span>
                          <span>თერაპია</span>
                        </button>
                        <button type="button" data-category="education" id="cat-btn-education" class="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all bg-white text-[#3B5E63] hover:text-[#1C3D63] border border-transparent cursor-pointer">
                          <span class="material-symbols-outlined text-sm text-[#8E8276]">school</span>
                          <span>განათლება</span>
                        </button>
                      </div>
                    </div>

                    <!-- 2. სერვისის / კურსის არჩევანი შესაბამისად -->
                    <div>
                      <label class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1" id="booking-service-label">თერაპიული სერვისი</label>
                      <select name="service" id="booking-service-select" required class="w-full bg-white border border-[#D8C4B6] focus:border-[#1C3D63] focus:outline-none rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#222222] font-medium shadow-sm transition-all cursor-pointer">
                        <!-- Populated dynamically via JS -->
                      </select>
                    </div>

                    <!-- 3. ფორმატი -->
                    <div>
                      <label class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1">ფორმატი</label>
                      <select name="format" id="booking-format-select" class="w-full bg-white border border-[#D8C4B6] focus:border-[#1C3D63] focus:outline-none rounded-xl px-3 py-2 text-base sm:text-xs text-[#222222] cursor-pointer">
                        <option value="პირისპირ" selected>🏢 პირისპირ კაბინეტში (ჭავჭავაძის 2)</option>
                        <option value="ონლაინ">💻 ონლაინ ვიდეოზარი (Google Meet / Zoom)</option>
                      </select>
                    </div>
                  </div>

                  <!-- Submit Button (Pushed down to the bottom) -->
                  <div class="pt-4 mt-auto">
                    <button type="submit" class="w-full bg-[#1C3D63] text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#254F7F] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98">
                      <span>რეგისტრაცია</span>
                      <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  </div>
                </form>
              </div>

              <!-- Direct Messenger Contacts -->
              <div class="pt-3 border-t border-[#D8C4B6]/60 mt-4 flex items-center justify-between text-xs text-[#8E8276]">
                <span>ან პირდაპირ:</span>
                <div class="flex items-center gap-2">
                  <div class="relative group inline-block">
                    <button type="button" id="modal-contacts-ai-btn" class="inline-flex items-center gap-1 text-[#1C3D63] hover:text-[#1C3D63] font-bold bg-[#FAF7F2] hover:bg-[#E0AC6B]/20 px-2.5 py-0.5 rounded-lg border border-[#D8C4B6]/60 transition-all hover:border-[#E0AC6B] cursor-pointer">
                      <span class="material-symbols-outlined text-xs text-[#E0AC6B]">smart_toy</span>
                      <span>AI ასისტენტი</span>
                    </button>
                    <!-- Tooltip -->
                    <div class="opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-300 transform translate-y-1 group-hover:translate-y-0 absolute right-0 bottom-full mb-2 w-64 p-2.5 bg-[#1C3D63] text-white text-xs rounded-xl shadow-xl border border-[#E0AC6B] z-50 pointer-events-none text-left">
                      <p class="text-[11px] text-gray-200 leading-snug">
                        🤖 საიტის AI ბოტი გაგიხსნით ჩატს და დაგარეგისტრირებთ.
                      </p>
                    </div>
                  </div>
                  <span>·</span>
                  <a href="https://wa.me/995598324020" target="_blank" class="text-[#1C3D63] hover:text-[#25D366] font-bold no-underline">WhatsApp</a>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- STEP 2: Registration & Combined Bank Selection / Booking -->
        <div id="booking-step-payment" class="hidden space-y-4">
          <div class="flex items-center">
            <button type="button" id="modal-btn-payment-back" class="inline-flex items-center gap-1.5 text-xs text-[#1C3D63] font-bold hover:underline cursor-pointer border-none bg-transparent p-0">
              <span class="material-symbols-outlined text-sm">arrow_back</span>
              <span>← კალენდარზე დაბრუნება</span>
            </button>
          </div>

          <div>
            <h3 class="text-xl sm:text-2xl font-headline italic font-bold text-[#1C3D63]">რეგისტრაცია და გადახდა</h3>
            <p class="text-xs text-[#3B5E63] mt-0.5">შეავსეთ საკონტაქტო მონაცემები და აირჩიეთ ბანკი ან დაასკანერეთ QR კოდი ტელეფონით.</p>
          </div>

          <!-- Summary Strip -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 sm:p-3.5 bg-[#F4F7F7] border border-[#D8C4B6] rounded-xl text-xs">
            <div>
              <span class="text-[10px] text-[#8E8276] uppercase tracking-wider block font-semibold">სერვისი / კურსი:</span>
              <span id="modal-summary-service" class="font-bold text-[#1C3D63] text-xs truncate block">პირველადი კონსულტაცია</span>
            </div>
            <div>
              <span class="text-[10px] text-[#8E8276] uppercase tracking-wider block font-semibold">თარიღი &amp; დრო:</span>
              <span id="modal-summary-datetime" class="font-bold text-[#222222] text-xs truncate block">15 სექტემბერი · 14:00</span>
            </div>
            <div>
              <span class="text-[10px] text-[#8E8276] uppercase tracking-wider block font-semibold">ფორმატი:</span>
              <span id="modal-summary-format" class="font-bold text-[#222222] text-xs truncate block">პირისპირ</span>
            </div>
          </div>

          <!-- Step 2 Form: Contact Data + Optional Collapsible Bank Payment Section -->
          <form id="booking-step2-form" class="space-y-4">
            <!-- 1. Personal Information Card -->
            <div class="bg-white p-4 sm:p-5 rounded-2xl border border-[#D8C4B6] shadow-sm space-y-3">
              <div class="flex items-center gap-2 pb-2 border-b border-[#D8C4B6]/50">
                <span class="material-symbols-outlined text-[#E0AC6B] text-base">person</span>
                <h4 class="text-xs font-bold uppercase tracking-wider text-[#1C3D63]">საკონტაქტო ინფორმაცია</h4>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="booking-client-name" class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1">
                    სახელი და გვარი <span class="text-red-500">*</span>
                  </label>
                  <input type="text" id="booking-client-name" name="client_name" required placeholder="მაგ. გიორგი ბერიძე" class="w-full bg-[#FAF7F2] border border-[#D8C4B6] focus:border-[#1C3D63] focus:bg-white focus:outline-none rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#222222] font-medium transition-all shadow-inner">
                </div>

                <div>
                  <label for="booking-client-dob" class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1">
                    დაბადების თარიღი <span class="text-red-500">*</span>
                  </label>
                  <input type="text" id="booking-client-dob" name="birth_date" inputmode="numeric" autocomplete="bday" maxlength="10" required placeholder="დდ/თთ/წწწწ (მაგ. 15/05/1995)" class="w-full bg-[#FAF7F2] border border-[#D8C4B6] focus:border-[#1C3D63] focus:bg-white focus:outline-none rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#222222] font-medium transition-all shadow-inner">
                </div>

                <div>
                  <label for="booking-client-phone" class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1">
                    ტელეფონის ნომერი <span class="text-red-500">*</span>
                  </label>
                  <input type="tel" id="booking-client-phone" name="client_phone" required placeholder="მაგ. 599 12 34 56" class="w-full bg-[#FAF7F2] border border-[#D8C4B6] focus:border-[#1C3D63] focus:bg-white focus:outline-none rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#222222] font-medium transition-all shadow-inner">
                </div>

                <div>
                  <label for="booking-client-email" class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1">
                    ელ. ფოსტა (სურვილისამებრ)
                  </label>
                  <input type="email" id="booking-client-email" name="client_email" placeholder="example@mail.com" class="w-full bg-[#FAF7F2] border border-[#D8C4B6] focus:border-[#1C3D63] focus:bg-white focus:outline-none rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#222222] font-medium transition-all shadow-inner">
                </div>

                <div class="sm:col-span-2">
                  <label for="booking-client-notes" class="block text-[11px] font-bold text-[#1C3D63] uppercase tracking-wider mb-1">
                    შენიშვნა / კომენტარი (სურვილისამებრ)
                  </label>
                  <input type="text" id="booking-client-notes" name="client_notes" placeholder="დამატებითი დეტალები ან შეკითხვა..." class="w-full bg-[#FAF7F2] border border-[#D8C4B6] focus:border-[#1C3D63] focus:bg-white focus:outline-none rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#222222] font-medium transition-all shadow-inner">
                </div>
              </div>
            </div>

            <!-- Action Buttons: 1. Main Booking Submit, 2. Toggle Payment (Identical to registration.html) -->
            <div class="pt-2 flex flex-col sm:flex-row gap-3">
              <!-- Submit Button -->
              <button type="submit" id="booking-final-submit-btn" class="flex-1 bg-[#1C3D63] hover:bg-[#254F7F] active:scale-[0.99] text-white py-4 px-6 rounded-2xl font-bold text-sm uppercase tracking-wider transition-all duration-300 shadow-md flex items-center justify-center gap-2.5 cursor-pointer">
                <span class="material-symbols-outlined text-lg text-[#E0AC6B]">check_circle</span>
                <span id="booking-final-submit-text">ვიზიტის დაჯავშნა</span>
              </button>

              <!-- Payment Toggle Button -->
              <button type="button" id="modal-btn-toggle-payment" class="sm:w-auto bg-[#FAF7F2] hover:bg-[#F4F7F7] border border-[#D8C4B6] hover:border-[#1C3D63] text-[#1C3D63] active:scale-[0.99] py-4 px-5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer">
                <span class="material-symbols-outlined text-lg text-[#E0AC6B]">account_balance_wallet</span>
                <span>გადახდა</span>
                <span class="material-symbols-outlined text-base transition-transform duration-300" id="modal-payment-chevron">expand_more</span>
              </button>
            </div>

            <div class="flex items-center justify-center gap-3 text-[11px] text-[#8E8276]">
              <span class="flex items-center gap-1">
                <span class="material-symbols-outlined text-xs text-[#25D366]">verified</span> დასტური SMS / WhatsApp-ით
              </span>
              <span>·</span>
              <span class="flex items-center gap-1">
                <span class="material-symbols-outlined text-xs text-[#25D366]">lock</span> უსაფრთხო გარემო
              </span>
            </div>

            <!-- 2. Payment Section (Collapsible - Opt-in / At Will) -->
            <div id="modal-payment-section" class="hidden mt-4 pt-4 border-t border-[#D8C4B6]/60 transition-all duration-300">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-[#E0AC6B] text-lg">payments</span>
                  <h4 class="text-xs sm:text-sm font-headline italic font-bold text-[#1C3D63]">საბანკო გადახდის რეკვიზიტები</h4>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                
                <!-- Left Side: Bank Transfer Requisites -->
                <div class="bg-[#FAF7F2]/60 border border-[#D8C4B6] rounded-2xl p-4 sm:p-5 space-y-3 text-xs">
                  <div class="flex items-center justify-between pb-2 border-b border-[#D8C4B6]/50">
                    <div>
                      <span class="text-[10px] text-[#8E8276] block uppercase tracking-wider font-semibold">მიმღები</span>
                      <span class="font-bold text-[#1C3D63] text-sm" id="modal-recipient-name">შპსპოზიტიური ფსიქოთერაპიის ცენტრი</span>
                    </div>
                    <div class="text-right">
                      <span class="text-[10px] text-[#8E8276] block uppercase tracking-wider font-semibold">ბანკი</span>
                      <span id="modal-bank-name" class="font-semibold text-[#222222]">საქართველოს ბანკი</span>
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[10px] text-[#8E8276] block uppercase tracking-wider font-semibold">ანგარიშის ნომერი (IBAN)</span>
                      <button type="button" id="modal-copy-iban" class="text-[10px] text-[#1C3D63] hover:text-[#E0AC6B] cursor-pointer flex items-center gap-0.5 border-none bg-white px-2 py-0.5 rounded-lg border border-[#D8C4B6]/60 font-bold transition-all shadow-xs">
                        <span class="material-symbols-outlined text-xs">content_copy</span>
                        <span id="modal-copy-btn-text">კოპირება</span>
                      </button>
                    </div>
                    <div class="bg-white p-2.5 rounded-xl border border-[#D8C4B6]/60">
                      <span id="modal-iban-text" class="font-mono font-bold text-[#1C3D63] text-xs sm:text-[13px] break-all">GE11BG0000000499351374</span>
                    </div>
                  </div>

                  <!-- ხელით შესავსები საფასურის/თანხის ველი -->
                  <div>
                    <label for="modal-payment-custom-amount" class="text-[10px] text-[#8E8276] block uppercase tracking-wider font-semibold mb-1">საფასური / გადასახდელი თანხა</label>
                    <div class="relative">
                      <input type="text" id="modal-payment-custom-amount" placeholder="მაგ. 80 ₾ (ან სასურველი თანხა)" class="w-full bg-white border border-[#D8C4B6] focus:border-[#1C3D63] focus:outline-none rounded-xl px-3 py-2 text-base sm:text-xs font-bold text-[#1C3D63] placeholder:font-normal placeholder:text-[#8E8276]/70 transition-all shadow-inner" />
                    </div>
                  </div>

                  <div>
                    <span class="text-[10px] text-[#8E8276] block uppercase tracking-wider font-semibold">დანიშნულება</span>
                    <span id="modal-payment-purpose" class="font-medium text-[#222222] text-[11px] truncate block bg-white p-2 rounded-lg border border-[#D8C4B6]/50">ვიზიტის საფასური</span>
                  </div>
                </div>

                <!-- Right Side: Bank Selector Buttons & Scannable QR -->
                <div class="bg-[#FAF7F2]/60 border border-[#D8C4B6] rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between">
                  <div>
                    <span class="text-[10px] text-[#8E8276] block uppercase tracking-wider font-semibold mb-2">აირჩიეთ ბანკი გადასასვლელად</span>
                    
                    <div class="grid grid-cols-1 gap-2.5 mb-3">
                      <!-- BOG Button -->
                      <button type="button" id="modal-btn-bog" data-bank="bog" class="bank-pick-btn relative overflow-hidden flex items-center justify-between p-3 bg-[#ff6700] hover:bg-[#e65c00] border-2 border-[#ff6700] ring-2 ring-[#ff6700]/30 rounded-xl transition-all duration-200 cursor-pointer shadow-sm text-white w-full gap-2 group opacity-100">
                        <div class="flex items-center gap-2.5">
                          <img src="/assets/bog-logo.png" alt="Bank of Georgia" class="w-9 h-9 rounded-lg shadow-xs bg-white object-contain p-0.5 flex-shrink-0" />
                          <div class="text-left leading-tight">
                            <span class="text-xs font-black tracking-tight text-white block">საქართველოს ბანკი</span>
                            <span class="text-[8px] font-bold text-white/90 tracking-wider uppercase block">BANK OF GEORGIA</span>
                          </div>
                        </div>
                        <span class="text-[9px] text-white font-extrabold bg-black/20 px-2.5 py-0.5 rounded-full border border-white/20 flex-shrink-0">BOG</span>
                      </button>

                      <!-- TBC Button -->
                      <button type="button" id="modal-btn-tbc" data-bank="tbc" class="bank-pick-btn relative overflow-hidden flex items-center justify-between p-3 bg-[#00adef] hover:bg-[#009bd7] border-2 border-transparent rounded-xl transition-all duration-200 cursor-pointer shadow-sm text-white w-full gap-2 opacity-75 hover:opacity-100 group">
                        <div class="flex items-center gap-2.5">
                          <img src="/assets/tbc-logo.png" alt="TBC Bank" class="w-9 h-9 rounded-lg shadow-xs bg-white object-contain p-0.5 flex-shrink-0" />
                          <div class="text-left leading-tight">
                            <span class="text-xs font-black tracking-tight text-white block">თიბისი ბანკი</span>
                            <span class="text-[8px] font-bold text-white/90 tracking-widest uppercase block">T B C   B A N K</span>
                          </div>
                        </div>
                        <span class="text-[9px] text-white font-extrabold bg-black/20 px-2.5 py-0.5 rounded-full border border-white/20 flex-shrink-0">TBC</span>
                      </button>
                    </div>

                    <!-- QR Code (Hidden on small screens) -->
                    <div class="hidden sm:flex bg-white border border-[#D8C4B6] rounded-xl p-2.5 text-center shadow-inner flex-col items-center justify-center">
                      <div class="w-28 h-28 mx-auto bg-white p-1 rounded-lg border border-[#D8C4B6]/60 flex items-center justify-center">
                        <img id="modal-booking-qr-img" src="" alt="Scan QR code with phone" class="w-full h-full object-contain rounded" />
                      </div>
                      <p class="text-[10px] text-[#1C3D63] font-bold mt-1.5 flex items-center justify-center gap-1">
                        <span class="material-symbols-outlined text-xs text-[#E0AC6B]">photo_camera</span>
                        <span>დაასკანერეთ კამერით მობაილ ბანკისთვის</span>
                      </p>
                    </div>
                  </div>

                  <!-- Direct Web / App Link -->
                  <div class="pt-1">
                    <a id="modal-bank-app-link" href="https://ibank.bog.ge/" target="_blank" rel="noopener" class="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#FF6700] hover:opacity-90 rounded-xl text-white font-bold text-xs no-underline shadow-sm transition-all text-center">
                      <span class="material-symbols-outlined text-sm">open_in_new</span>
                      <span id="modal-bank-link-text">გადასვლა საქართველოს ბანკში</span>
                    </a>
                  </div>
                </div>

              </div>

              <!-- Optional "Payment Confirmed" Button -->
              <div class="mt-4 pt-3 border-t border-[#D8C4B6]/50 flex justify-end">
                <button type="button" id="modal-btn-confirm-payment-done" class="w-full sm:w-auto bg-[#1C3D63] hover:bg-[#254F7F] text-white py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer">
                  <span class="material-symbols-outlined text-base text-[#E0AC6B]">task_alt</span>
                  <span id="modal-btn-confirm-pay-text">გადახდა დავასრულე</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  const modal = document.getElementById('booking-modal');
  const modalCard = document.getElementById('booking-modal-card');
  const closeBtn = document.getElementById('close-modal-btn');
  const stepForm = document.getElementById('booking-step-form');
  const stepPayment = document.getElementById('booking-step-payment');

  setupCalendar({
    gridEl: document.getElementById('modal-cal-grid-container'),
    monthTitleEl: document.getElementById('modal-cal-month-title'),
    prevBtnEl: document.getElementById('modal-cal-prev-btn'),
    nextBtnEl: document.getElementById('modal-cal-next-btn'),
    slotsEl: document.getElementById('modal-cal-slots-container'),
    summaryEl: document.getElementById('modal-booking-picked-summary'),
    dateInputEl: document.getElementById('modal-booking-date-input'),
    timeInputEl: document.getElementById('modal-booking-time-input'),
    eventBannerEl: document.getElementById('modal-cal-event-banner')
  });

  const bookingServicesData = {
    therapy: {
      name: 'თერაპია',
      label: 'თერაპიული სერვისი',
      services: [
        { id: 'consultation', icon: '🎧', name: 'კონსულტაცია & შეფასება' },
        { id: 'individual', icon: '🌿', name: 'ინდივიდუალური ფსიქოთერაპია' },
        { id: 'couples', icon: '👥', name: 'წყვილთა & ოჯახური თერაპია' },
        { id: 'group', icon: '🏛️', name: 'ჯგუფური ფსიქოთერაპია' },
        { id: 'coaching', icon: '📈', name: 'პერსონალური ქოუჩინგი' },
        { id: 'group_coaching', icon: '💼', name: 'კორპორატიული ქოუჩინგი' }
      ]
    },
    education: {
      name: 'განათლება',
      label: 'საგანმანათლებლო პროგრამა / კურსი',
      services: [
        { id: 'wapp', icon: '🎓', name: 'WAPP საერთაშორისო საბაზისო კურსი' },
        { id: 'erickson', icon: '🦅', name: 'ერიქსონის ქოუჩინგის აკადემია' },
        { id: 'art', icon: '🎨', name: 'არტთერაპიის 1-წლიანი კურსი' },
        { id: 'practical', icon: '🧠', name: 'პრაქტიკული ფსიქოლოგიის კურსი' },
        { id: 'master', icon: '📜', name: 'მასტერკურსი & სუპერვიზია' },
        { id: 'seminars', icon: '💡', name: 'სემინარები & ვორქშოფები' }
      ]
    }
  };

  const catBtnTherapy = document.getElementById('cat-btn-therapy');
  const catBtnEdu = document.getElementById('cat-btn-education');
  const catInput = document.getElementById('booking-category-input');
  const serviceLabel = document.getElementById('booking-service-label');
  const serviceSelect = document.getElementById('booking-service-select');
  const calBannerEl = document.getElementById('modal-cal-event-banner');

  function updateCategory(cat, preselectedService) {
    if (!bookingServicesData[cat]) cat = 'therapy';
    if (catInput) catInput.value = cat;

    if (cat === 'therapy') {
      if (catBtnTherapy) catBtnTherapy.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all bg-[#1C3D63] text-white shadow-sm border border-[#1C3D63] cursor-pointer';
      if (catBtnEdu) catBtnEdu.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all bg-white text-[#3B5E63] hover:text-[#1C3D63] border border-transparent cursor-pointer';
    } else {
      if (catBtnEdu) catBtnEdu.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all bg-[#1C3D63] text-white shadow-sm border border-[#1C3D63] cursor-pointer';
      if (catBtnTherapy) catBtnTherapy.className = 'flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-all bg-white text-[#3B5E63] hover:text-[#1C3D63] border border-transparent cursor-pointer';
    }

    if (serviceLabel) serviceLabel.textContent = bookingServicesData[cat].label;

    if (serviceSelect) {
      serviceSelect.innerHTML = '';
      const items = bookingServicesData[cat].services;
      const cleanPresel = (preselectedService || '').toLowerCase().replace(/[-_\s]/g, '');
      let selectedIndex = 0;

      items.forEach((item, idx) => {
        const opt = document.createElement('option');
        opt.value = item.name;
        opt.setAttribute('data-id', item.id);
        opt.textContent = `${item.icon} ${item.name}`;

        const cleanItemId = item.id.toLowerCase().replace(/[-_\s]/g, '');
        const cleanItemName = item.name.toLowerCase().replace(/[-_\s]/g, '');

        if (cleanPresel) {
          if (
            cleanItemId === cleanPresel ||
            cleanItemId.includes(cleanPresel) ||
            cleanPresel.includes(cleanItemId) ||
            cleanItemName.includes(cleanPresel) ||
            (cleanPresel.includes('erick') && cleanItemId.includes('erick')) ||
            (cleanPresel.includes('practic') && cleanItemId.includes('practic')) ||
            (cleanPresel.includes('wapp') && cleanItemId.includes('wapp')) ||
            (cleanPresel.includes('art') && cleanItemId.includes('art')) ||
            (cleanPresel.includes('master') && cleanItemId.includes('master')) ||
            (cleanPresel.includes('seminar') && cleanItemId.includes('seminar')) ||
            (cleanPresel.includes('consult') && cleanItemId.includes('consult')) ||
            (cleanPresel.includes('indiv') && cleanItemId.includes('indiv')) ||
            (cleanPresel.includes('couple') && cleanItemId.includes('couple')) ||
            (cleanPresel.includes('groupcoach') && cleanItemId === 'group_coaching') ||
            (cleanPresel === 'coaching' && cleanItemId === 'coaching') ||
            (cleanPresel === 'group' && cleanItemId === 'group')
          ) {
            selectedIndex = idx;
          }
        }
        serviceSelect.appendChild(opt);
      });

      if (serviceSelect.options.length > 0) {
        serviceSelect.selectedIndex = selectedIndex;
      }
    }

    updateBanner();
  }

  function updateBanner() {
    if (!serviceSelect) return;
    const selectedOpt = serviceSelect.options[serviceSelect.selectedIndex];
    if (selectedOpt && calBannerEl) {
      calBannerEl.textContent = `📅 ${selectedOpt.value}`;
    }
  }

  if (catBtnTherapy) catBtnTherapy.addEventListener('click', () => updateCategory('therapy'));
  if (catBtnEdu) catBtnEdu.addEventListener('click', () => updateCategory('education'));
  if (serviceSelect) serviceSelect.addEventListener('change', updateBanner);

  // Initialize with therapy
  updateCategory('therapy');

  // Helper function to set scannable QR code with bulletproof providers
  const isMobileDevice = () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);

  // Step 2: Bank Selection Data & Switching (Identical to registration.html)
  const BANKS = {
    bog: {
      name: 'საქართველოს ბანკი',
      recipient: 'შპსპოზიტიური ფსიქოთერაპიის ცენტრი',
      iban: 'GE11BG0000000499351374',
      color: '#ff6700',
      webUrl: 'https://ibank.bog.ge/',
      linkText: 'გადასვლა საქართველოს ბანკში'
    },
    tbc: {
      name: 'თიბისი ბანკი',
      recipient: 'შპსპოზიტიური ფსიქოთერაპიის ცენტრი',
      iban: 'GE42TB7845636020100005',
      color: '#00adef',
      webUrl: 'https://tbconline.ge/tbcrd/login?',
      linkText: 'გადასვლა თიბისი ბანკში'
    }
  };
  let activeBankKey = 'bog';

  function updateModalQrCode() {
    const qrImg = document.getElementById('modal-booking-qr-img');
    if (!qrImg) return;
    const clientName = document.getElementById('booking-client-name')?.value.trim() || '';
    const clientPhone = document.getElementById('booking-client-phone')?.value.trim() || '';
    const customAmount = document.getElementById('modal-payment-custom-amount')?.value.trim() || '';
    const service = serviceSelect ? serviceSelect.value : 'სერვისი';

    const mobileTargetUrl = `${window.location.origin}/registration.html?bank=${activeBankKey}&pay=true&name=${encodeURIComponent(clientName)}&course=${encodeURIComponent(service)}&phone=${encodeURIComponent(clientPhone)}${customAmount ? '&price=' + encodeURIComponent(customAmount) : ''}`;
    const encoded = encodeURIComponent(mobileTargetUrl);

    const qrProviders = [
      `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encoded}`,
      `https://quickchart.io/qr?size=300&text=${encoded}`,
      `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encoded}`
    ];

    let idx = 0;
    qrImg.onerror = () => {
      idx++;
      if (idx < qrProviders.length) {
        qrImg.src = qrProviders[idx];
      }
    };
    qrImg.src = qrProviders[0];
  }

  function switchBank(bankKey) {
    activeBankKey = bankKey;
    const bank = BANKS[bankKey] || BANKS.bog;
    const btnBog = document.getElementById('modal-btn-bog');
    const btnTbc = document.getElementById('modal-btn-tbc');
    const nameEl = document.getElementById('modal-bank-name');
    const recipientEl = document.getElementById('modal-recipient-name');
    const ibanEl = document.getElementById('modal-iban-text');
    const appLinkEl = document.getElementById('modal-bank-app-link');
    const linkTextEl = document.getElementById('modal-bank-link-text');

    if (nameEl) nameEl.textContent = bank.name;
    if (recipientEl && bank.recipient) recipientEl.textContent = bank.recipient;
    if (ibanEl) ibanEl.textContent = bank.iban;
    if (linkTextEl) linkTextEl.textContent = bank.linkText;
    if (appLinkEl) {
      appLinkEl.href = bank.webUrl;
      appLinkEl.style.backgroundColor = bank.color;
    }

    if (btnBog && btnTbc) {
      if (bankKey === 'bog') {
        btnBog.className = 'bank-pick-btn relative overflow-hidden flex items-center justify-between p-3 bg-[#ff6700] hover:bg-[#e65c00] border-2 border-[#ff6700] ring-2 ring-[#ff6700]/30 rounded-xl transition-all duration-200 cursor-pointer shadow-sm text-white w-full gap-2 group opacity-100';
        btnTbc.className = 'bank-pick-btn relative overflow-hidden flex items-center justify-between p-3 bg-[#00adef] hover:bg-[#009bd7] border-2 border-transparent rounded-xl transition-all duration-200 cursor-pointer shadow-sm text-white w-full gap-2 opacity-75 hover:opacity-100 group';
      } else {
        btnBog.className = 'bank-pick-btn relative overflow-hidden flex items-center justify-between p-3 bg-[#ff6700] hover:bg-[#e65c00] border-2 border-transparent rounded-xl transition-all duration-200 cursor-pointer shadow-sm text-white w-full gap-2 opacity-75 hover:opacity-100 group';
        btnTbc.className = 'bank-pick-btn relative overflow-hidden flex items-center justify-between p-3 bg-[#00adef] hover:bg-[#009bd7] border-2 border-[#00adef] ring-2 ring-[#00adef]/30 rounded-xl transition-all duration-200 cursor-pointer shadow-sm text-white w-full gap-2 opacity-100 group';
      }
    }

    updateModalQrCode();
  }

  function handleMobileBankOpen(bankKey) {
    if (!isMobileDevice()) return;

    if (bankKey === 'bog') {
      if (isAndroid) {
        window.location.href = 'intent://#Intent;package=ge.bog.mobilebank;scheme=bogmbank;S.browser_fallback_url=https%3A%2F%2Fibank.bog.ge%2F;end';
      } else if (isIOS) {
        const start = Date.now();
        window.location.href = 'bogmbank://';
        setTimeout(() => {
          if (document.hidden || document.webkitHidden) return;
          if (Date.now() - start < 3000) {
            window.location.href = 'https://ibank.bog.ge/';
          }
        }, 1800);
      } else {
        window.location.href = 'bogmbank://';
        setTimeout(() => {
          if (!document.hidden) window.location.href = 'https://ibank.bog.ge/';
        }, 1500);
      }
    } else if (bankKey === 'tbc') {
      if (isAndroid) {
        window.location.href = 'intent://#Intent;package=com.tbc.mobile.bank;scheme=tbcmobilebank;S.browser_fallback_url=https%3A%2F%2Ftbconline.ge%2Ftbcrd%2Flogin%3F;end';
      } else if (isIOS) {
        const start = Date.now();
        window.location.href = 'tbcmobilebank://';
        setTimeout(() => {
          if (document.hidden || document.webkitHidden) return;
          if (Date.now() - start < 3000) {
            window.location.href = 'https://tbconline.ge/tbcrd/login?';
          }
        }, 1800);
      } else {
        window.location.href = 'tbcmobilebank://';
        setTimeout(() => {
          if (!document.hidden) window.location.href = 'https://tbconline.ge/tbcrd/login?';
        }, 1500);
      }
    }
  }

  function updateModalPurposeText() {
    const nameInput = document.getElementById('booking-client-name');
    const customAmountInput = document.getElementById('modal-payment-custom-amount');
    const purposeEl = document.getElementById('modal-payment-purpose');
    const clientName = nameInput ? nameInput.value.trim() : '';
    const customAmount = customAmountInput ? customAmountInput.value.trim() : '';
    const service = serviceSelect ? serviceSelect.value : 'პირველადი კონსულტაცია';

    if (purposeEl) {
      if (clientName) {
        purposeEl.textContent = `ვიზიტის საფასური - ${clientName} (${service}${customAmount ? ' · ' + customAmount : ''})`;
      } else {
        purposeEl.textContent = `ვიზიტის საფასური - ${service}${customAmount ? ' (' + customAmount + ')' : ''}`;
      }
    }
    updateModalQrCode();
  }

  function formatBookingDobInput(raw) {
    if (!raw) return '';
    const trimmed = String(raw).trim();
    const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
      return `${isoMatch[3].padStart(2, '0')}/${isoMatch[2].padStart(2, '0')}/${isoMatch[1]}`;
    }
    const digits = trimmed.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  function validateBookingDob(raw) {
    if (!raw) return { valid: false };
    const trimmed = String(raw).trim();
    let day, month, year;
    const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    const dmyMatch = trimmed.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
    if (isoMatch) {
      year = parseInt(isoMatch[1], 10);
      month = parseInt(isoMatch[2], 10);
      day = parseInt(isoMatch[3], 10);
    } else if (dmyMatch) {
      day = parseInt(dmyMatch[1], 10);
      month = parseInt(dmyMatch[2], 10);
      year = parseInt(dmyMatch[3], 10);
    } else {
      return { valid: false };
    }
    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear || month < 1 || month > 12 || day < 1 || day > 31) {
      return { valid: false };
    }
    const dateObj = new Date(year, month - 1, day);
    if (dateObj.getFullYear() !== year || dateObj.getMonth() !== month - 1 || dateObj.getDate() !== day) {
      return { valid: false };
    }
    return {
      valid: true,
      formatted: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`
    };
  }

  function autoFillBookingClientData() {
    try {
      const nameInput = document.getElementById('booking-client-name');
      const dobInput = document.getElementById('booking-client-dob');
      const phoneInput = document.getElementById('booking-client-phone');
      const emailInput = document.getElementById('booking-client-email');

      let storedFullName = localStorage.getItem('idc_user_fullname') || '';
      const storedFirst = localStorage.getItem('idc_user_firstname') || localStorage.getItem('user_first_name') || '';
      const storedLast = localStorage.getItem('idc_user_lastname') || localStorage.getItem('user_last_name') || '';
      if (!storedFullName && (storedFirst || storedLast)) {
        storedFullName = `${storedFirst} ${storedLast}`.trim();
      }
      let storedDob = localStorage.getItem('idc_user_dob') || localStorage.getItem('idc_user_birthdate') || localStorage.getItem('user_dob') || localStorage.getItem('birth_date') || '';
      let storedPhone = localStorage.getItem('idc_user_phone') || localStorage.getItem('user_phone') || '';
      let storedEmail = localStorage.getItem('idc_user_email') || localStorage.getItem('user_email') || '';

      if (!storedFullName || !storedPhone || !storedDob) {
        const storedProfiles = localStorage.getItem('saved_profiles');
        if (storedProfiles) {
          const list = JSON.parse(storedProfiles);
          if (Array.isArray(list) && list.length > 0) {
            const p = list[0];
            if (!storedFullName && p.name) storedFullName = `${p.name} ${p.surname || ''}`.trim();
            if (!storedPhone && p.phone) storedPhone = p.phone;
            if (!storedDob && p.dob) storedDob = p.dob;
            else if (!storedDob && p.year && p.month && p.day) {
              storedDob = `${String(p.day).padStart(2, '0')}/${String(p.month).padStart(2, '0')}/${p.year}`;
            }
          }
        }
      }

      if (nameInput && !nameInput.value && storedFullName) nameInput.value = storedFullName;
      if (dobInput && !dobInput.value && storedDob) dobInput.value = formatBookingDobInput(storedDob);
      if (phoneInput && !phoneInput.value && storedPhone) phoneInput.value = storedPhone;
      if (emailInput && !emailInput.value && storedEmail) emailInput.value = storedEmail;
    } catch (e) {}
  }

  function saveBookingDataLocally() {
    try {
      const nameInput = document.getElementById('booking-client-name');
      const dobInput = document.getElementById('booking-client-dob');
      const phoneInput = document.getElementById('booking-client-phone');
      const emailInput = document.getElementById('booking-client-email');

      const fullName = nameInput ? nameInput.value.trim() : '';
      const dob = dobInput ? dobInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';

      if (fullName) {
        localStorage.setItem('idc_user_fullname', fullName);
        const parts = fullName.split(/\s+/);
        if (parts.length > 1) {
          localStorage.setItem('idc_user_firstname', parts[0]);
          localStorage.setItem('user_first_name', parts[0]);
          localStorage.setItem('idc_user_lastname', parts.slice(1).join(' '));
          localStorage.setItem('user_last_name', parts.slice(1).join(' '));
        } else {
          localStorage.setItem('idc_user_firstname', fullName);
          localStorage.setItem('user_first_name', fullName);
        }
      }
      if (dob) {
        localStorage.setItem('idc_user_dob', dob);
        localStorage.setItem('user_dob', dob);
        localStorage.setItem('birth_date', dob);
      }
      if (phone) {
        localStorage.setItem('idc_user_phone', phone);
        localStorage.setItem('user_phone', phone);
      }
      if (email) {
        localStorage.setItem('idc_user_email', email);
        localStorage.setItem('user_email', email);
      }
    } catch (e) {}
  }

  const btnBog = document.getElementById('modal-btn-bog');
  const btnTbc = document.getElementById('modal-btn-tbc');
  if (btnBog) {
    btnBog.addEventListener('click', () => {
      switchBank('bog');
      handleMobileBankOpen('bog');
    });
  }
  if (btnTbc) {
    btnTbc.addEventListener('click', () => {
      switchBank('tbc');
      handleMobileBankOpen('tbc');
    });
  }

  const appLinkEl = document.getElementById('modal-bank-app-link');
  if (appLinkEl) {
    appLinkEl.addEventListener('click', (e) => {
      if (isMobileDevice()) {
        e.preventDefault();
        handleMobileBankOpen(activeBankKey);
      }
    });
  }

  const clientNameInput = document.getElementById('booking-client-name');
  const clientDobInput = document.getElementById('booking-client-dob');
  const clientPhoneInput = document.getElementById('booking-client-phone');
  const clientEmailInput = document.getElementById('booking-client-email');
  const customAmountInput = document.getElementById('modal-payment-custom-amount');

  if (clientNameInput) {
    clientNameInput.addEventListener('input', () => {
      saveBookingDataLocally();
      updateModalPurposeText();
    });
  }
  if (clientDobInput) {
    clientDobInput.addEventListener('input', () => {
      const formatted = formatBookingDobInput(clientDobInput.value);
      if (clientDobInput.value !== formatted) {
        clientDobInput.value = formatted;
      }
      saveBookingDataLocally();
    });
    clientDobInput.addEventListener('change', saveBookingDataLocally);
  }
  if (clientPhoneInput) {
    clientPhoneInput.addEventListener('input', () => {
      saveBookingDataLocally();
      updateModalPurposeText();
    });
  }
  if (clientEmailInput) {
    clientEmailInput.addEventListener('input', saveBookingDataLocally);
  }
  if (customAmountInput) {
    customAmountInput.addEventListener('input', () => {
      updateModalPurposeText();
    });
  }

  // Form submission -> Step 2
  const modalForm = document.getElementById('booking-modal-form');
  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const cat = catInput ? catInput.value : 'therapy';
      const service = serviceSelect ? serviceSelect.value : '';
      const date = document.getElementById('modal-booking-date-input')?.value || '';
      const time = document.getElementById('modal-booking-time-input')?.value || '';
      const formatSelect = document.getElementById('booking-format-select');
      const format = formatSelect ? formatSelect.options[formatSelect.selectedIndex].text : 'პირისპირ კაბინეტში (ჭავჭავაძის 2)';
      const summaryDatetime = document.getElementById('modal-booking-picked-summary')?.textContent || `${date} · ${time}`;

      if (stepForm) stepForm.classList.add('hidden');
      if (stepPayment) {
        stepPayment.classList.remove('hidden');

        const sumService = document.getElementById('modal-summary-service');
        if (sumService) sumService.textContent = service;

        const sumDatetime = document.getElementById('modal-summary-datetime');
        if (sumDatetime) sumDatetime.textContent = summaryDatetime;

        const sumFormat = document.getElementById('modal-summary-format');
        if (sumFormat) sumFormat.textContent = format;

        autoFillBookingClientData();
        updateModalPurposeText();
        switchBank(activeBankKey);
      }
    });
  }

  // Step 2 Payment Handlers
  const backBtn = document.getElementById('modal-btn-payment-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (stepPayment) stepPayment.classList.add('hidden');
      if (stepForm) stepForm.classList.remove('hidden');
    });
  }

  const copyIbanBtn = document.getElementById('modal-copy-iban');
  const copyBtnText = document.getElementById('modal-copy-btn-text');
  if (copyIbanBtn) {
    copyIbanBtn.addEventListener('click', () => {
      const iban = document.getElementById('modal-iban-text')?.textContent.trim() || 'GE11BG0000000499351374';
      navigator.clipboard.writeText(iban).then(() => {
        if (copyBtnText) copyBtnText.textContent = '✓ დაკოპირდა!';
        showToast('✓ IBAN ანგარიშის ნომერი დაკოპირდა!');
        setTimeout(() => {
          if (copyBtnText) copyBtnText.textContent = 'კოპირება';
        }, 2500);
      }).catch(() => {
        if (copyBtnText) copyBtnText.textContent = '✓ დაკოპირდა!';
        showToast(iban);
      });
    });
  }

  // Payment section collapsible toggle (Identical behavior to registration.html)
  const togglePaymentBtn = document.getElementById('modal-btn-toggle-payment');
  const paymentSection = document.getElementById('modal-payment-section');
  const paymentChevron = document.getElementById('modal-payment-chevron');

  if (togglePaymentBtn && paymentSection) {
    togglePaymentBtn.addEventListener('click', () => {
      togglePaymentBtn.classList.remove('animate-pulse', 'ring-4', 'ring-[#E0AC6B]/40');
      const isHidden = paymentSection.classList.contains('hidden');
      if (isHidden) {
        paymentSection.classList.remove('hidden');
        if (paymentChevron) paymentChevron.style.transform = 'rotate(180deg)';
        updateModalPurposeText();
        switchBank(activeBankKey);
        setTimeout(() => {
          paymentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      } else {
        paymentSection.classList.add('hidden');
        if (paymentChevron) paymentChevron.style.transform = 'rotate(0deg)';
      }
    });
  }

  // Step 2 Form submission (Final Booking Button)
  const step2Form = document.getElementById('booking-step2-form');
  const submitBtn = document.getElementById('booking-final-submit-btn');
  const submitBtnText = document.getElementById('booking-final-submit-text');

  async function handleFinalBookingSubmit(e) {
    if (e) e.preventDefault();

    const nameInput = document.getElementById('booking-client-name');
    const dobInput = document.getElementById('booking-client-dob');
    const phoneInput = document.getElementById('booking-client-phone');
    const emailInput = document.getElementById('booking-client-email');
    const notesInput = document.getElementById('booking-client-notes');

    const clientName = nameInput ? nameInput.value.trim() : '';
    const birthDate = dobInput ? dobInput.value.trim() : '';
    const rawPhone = phoneInput ? phoneInput.value.trim() : '';
    const clientEmail = emailInput ? emailInput.value.trim() : '';
    const clientNotes = notesInput ? notesInput.value.trim() : '';

    if (!clientName || clientName.length < 2) {
      showToast('⚠️ გთხოვთ მიუთითოთ თქვენი სახელი და გვარი');
      nameInput?.focus();
      return;
    }

    if (!birthDate) {
      showToast('⚠️ გთხოვთ მიუთითოთ დაბადების თარიღი');
      dobInput?.focus();
      return;
    }

    const dobCheck = validateBookingDob(birthDate);
    if (!dobCheck.valid) {
      showToast('⚠️ გთხოვთ მიუთითოთ სწორი დაბადების თარიღი (მაგ: 15/05/1995)');
      dobInput?.focus();
      return;
    }
    const formattedBirthDate = dobCheck.formatted;

    let cleanPhone = rawPhone.replace(/\s+/g, '').replace(/-/g, '').replace(/\+/g, '');
    if (cleanPhone.startsWith('995')) {
      cleanPhone = cleanPhone.substring(3);
    }

    if (!/^5\d{8}$/.test(cleanPhone)) {
      showToast('⚠️ ტელეფონის ნომერი უნდა იწყებოდეს 5-იანით და შედგებოდეს 9 ციფრისგან');
      phoneInput?.focus();
      return;
    }

    const formattedPhone = '+995 ' + cleanPhone;
    const cat = catInput ? catInput.value : 'therapy';
    const service = serviceSelect ? serviceSelect.value : '';
    const date = document.getElementById('modal-booking-date-input')?.value || '';
    const time = document.getElementById('modal-booking-time-input')?.value || '';
    const formatSelect = document.getElementById('booking-format-select');
    const format = formatSelect ? formatSelect.options[formatSelect.selectedIndex].text : 'პირისპირ';
    const curBank = (BANKS[activeBankKey] || BANKS.bog).name;

    const customAmount = document.getElementById('modal-payment-custom-amount')?.value.trim() || '';

    if (submitBtn) submitBtn.disabled = true;
    if (submitBtnText) submitBtnText.textContent = 'იგზავნება...';

    saveBookingDataLocally();

    // Send to n8n webhook
    try {
      await fetch('https://meticulous-oyster.pikapod.net/webhook/registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: clientName,
          birthDate: formattedBirthDate,
          dob: formattedBirthDate,
          phone: formattedPhone,
          email: clientEmail,
          notes: clientNotes ? (customAmount ? `${clientNotes} [საფასური: ${customAmount}]` : clientNotes) : (customAmount ? `[საფასური: ${customAmount}]` : ''),
          course: service,
          service: service,
          category: cat,
          format: format,
          date: date,
          time: time,
          price: customAmount,
          bank: curBank,
          type: 'booking',
          timestamp: new Date().toISOString()
        })
      });
    } catch (e) {
      console.error('Webhook dispatch error:', e);
    }

    showToast(`✨ გმადლობთ, ${clientName}! ვიზიტი წარმატებით დაჯავშნილია. დაგიკავშირდებით ნომერზე: ${formattedPhone}`);
    
    if (submitBtnText) submitBtnText.textContent = '✓ ვიზიტი დაჯავშნილია';
    if (submitBtn) {
      submitBtn.className = 'flex-1 bg-emerald-600 text-white py-4 px-6 rounded-2xl font-bold text-sm uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-default';
    }

    // Highlight/color the payment button as requested
    if (togglePaymentBtn) {
      togglePaymentBtn.className = 'sm:w-auto bg-[#E0AC6B] hover:bg-[#d09955] text-[#1C3D63] border-2 border-[#1C3D63] active:scale-[0.99] py-4 px-5 rounded-2xl font-black text-xs sm:text-sm transition-all duration-300 shadow-lg flex items-center justify-center gap-2 cursor-pointer ring-4 ring-[#E0AC6B]/40 animate-pulse';
    }

    // Open Success Popup Modal (პატარა ფანჯარა)
    showRegistrationSuccessModal({
      title: 'რეგისტრაცია წარმატებით დასრულდა!',
      name: clientName,
      phone: formattedPhone,
      course: service ? `${service}${date ? ' (' + date + (time ? ' · ' + time : '') + ')' : ''}` : 'ვიზიტის დაჯავშნა',
      onPayClick: () => {
        if (paymentSection && paymentSection.classList.contains('hidden')) {
          paymentSection.classList.remove('hidden');
          if (paymentChevron) paymentChevron.style.transform = 'rotate(180deg)';
        }
        if (togglePaymentBtn) {
          togglePaymentBtn.classList.remove('animate-pulse', 'ring-4', 'ring-[#E0AC6B]/40');
          togglePaymentBtn.className = 'sm:w-auto bg-[#E0AC6B] text-[#1C3D63] border-2 border-[#1C3D63] active:scale-[0.99] py-4 px-5 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer';
        }
        setTimeout(() => {
          if (paymentSection) {
            paymentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 150);
      }
    });
  }

  if (step2Form) {
    step2Form.addEventListener('submit', handleFinalBookingSubmit);
  }
  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      if (step2Form) {
        if (!step2Form.checkValidity()) {
          step2Form.reportValidity();
        }
      }
    });
  }

  // Payment Confirmation Button inside Collapsible Payment Section
  const confirmPayBtn = document.getElementById('modal-btn-confirm-payment-done');
  const confirmPayText = document.getElementById('modal-btn-confirm-pay-text');
  if (confirmPayBtn) {
    confirmPayBtn.addEventListener('click', async () => {
      const nameInput = document.getElementById('booking-client-name');
      const dobInput = document.getElementById('booking-client-dob');
      const phoneInput = document.getElementById('booking-client-phone');
      const emailInput = document.getElementById('booking-client-email');
      const notesInput = document.getElementById('booking-client-notes');
      const customAmount = document.getElementById('modal-payment-custom-amount')?.value.trim() || '';

      const clientName = nameInput ? nameInput.value.trim() : '';
      const birthDate = dobInput ? dobInput.value.trim() : '';
      const rawPhone = phoneInput ? phoneInput.value.trim() : '';
      const clientEmail = emailInput ? emailInput.value.trim() : '';
      const clientNotes = notesInput ? notesInput.value.trim() : '';

      if (!clientName || clientName.length < 2) {
        showToast('⚠️ გთხოვთ მიუთითოთ თქვენი სახელი და გვარი');
        nameInput?.focus();
        return;
      }

      if (!birthDate) {
        showToast('⚠️ გთხოვთ მიუთითოთ დაბადების თარიღი');
        dobInput?.focus();
        return;
      }

      const dobCheck = validateBookingDob(birthDate);
      if (!dobCheck.valid) {
        showToast('⚠️ გთხოვთ მიუთითოთ სწორი დაბადების თარიღი (მაგ: 15/05/1995)');
        dobInput?.focus();
        return;
      }
      const formattedBirthDate = dobCheck.formatted;

      let cleanPhone = rawPhone.replace(/\s+/g, '').replace(/-/g, '').replace(/\+/g, '');
      if (cleanPhone.startsWith('995')) {
        cleanPhone = cleanPhone.substring(3);
      }

      if (!/^5\d{8}$/.test(cleanPhone)) {
        showToast('⚠️ ტელეფონის ნომერი უნდა იწყებოდეს 5-იანით და შედგებოდეს 9 ციფრისგან');
        phoneInput?.focus();
        return;
      }

      const formattedPhone = '+995 ' + cleanPhone;
      const cat = catInput ? catInput.value : 'therapy';
      const service = serviceSelect ? serviceSelect.value : '';
      const date = document.getElementById('modal-booking-date-input')?.value || '';
      const time = document.getElementById('modal-booking-time-input')?.value || '';
      const formatSelect = document.getElementById('booking-format-select');
      const format = formatSelect ? formatSelect.options[formatSelect.selectedIndex].text : 'პირისპირ';
      const curBank = (BANKS[activeBankKey] || BANKS.bog).name;

      confirmPayBtn.disabled = true;
      if (confirmPayText) confirmPayText.textContent = 'იგზავნება...';

      saveBookingDataLocally();

      try {
        await fetch('https://meticulous-oyster.pikapod.net/webhook/registration', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: clientName,
            birthDate: formattedBirthDate,
            dob: formattedBirthDate,
            phone: formattedPhone,
            email: clientEmail,
            notes: clientNotes ? `${clientNotes} [გადახდა დადასტურებულია კლიენტის მიერ${customAmount ? ' · თანხა: ' + customAmount : ''}]` : `[გადახდა დადასტურებულია კლიენტის მიერ${customAmount ? ' · თანხა: ' + customAmount : ''}]`,
            course: service,
            service: service,
            category: cat,
            format: format,
            date: date,
            time: time,
            price: customAmount,
            bank: curBank,
            paymentStatus: 'paid_confirmed',
            type: 'booking',
            timestamp: new Date().toISOString()
          })
        });
      } catch (e) {
        console.error('Confirm pay webhook error:', e);
      }

      showToast(`✨ გმადლობთ, ${clientName}! გადახდის ინფორმაცია და ჯავშანი მიღებულია.`);
      if (confirmPayText) confirmPayText.textContent = '✓ გადახდა დადასტურებულია';
      confirmPayBtn.className = 'w-full sm:w-auto bg-emerald-600 text-white py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-default';

      setTimeout(() => {
        closeModal();
        confirmPayBtn.disabled = false;
        confirmPayBtn.className = 'w-full sm:w-auto bg-[#1C3D63] hover:bg-[#254F7F] text-white py-3 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer';
        if (confirmPayText) confirmPayText.textContent = 'გადახდა დავასრულე';
      }, 2500);
    });
  }

  window.openBookingPaymentStep = function(bookingData) {
    if (!modal) return;
    if (stepForm) stepForm.classList.add('hidden');
    if (stepPayment) stepPayment.classList.remove('hidden');

    const nameInput = document.getElementById('booking-client-name');
    const dobInput = document.getElementById('booking-client-dob');
    const phoneInput = document.getElementById('booking-client-phone');
    const emailInput = document.getElementById('booking-client-email');
    const notesInput = document.getElementById('booking-client-notes');

    if (nameInput && bookingData.name) nameInput.value = bookingData.name;
    if (dobInput && bookingData.birthDate) dobInput.value = formatBookingDobInput(bookingData.birthDate);
    if (phoneInput && bookingData.phone && bookingData.phone !== 'N/A') phoneInput.value = bookingData.phone;
    if (emailInput && bookingData.email && bookingData.email !== 'N/A') emailInput.value = bookingData.email;
    if (notesInput && bookingData.message) notesInput.value = bookingData.message;

    const sumService = document.getElementById('modal-summary-service');
    if (sumService && bookingData.service) sumService.textContent = bookingData.service;

    const sumDatetime = document.getElementById('modal-summary-datetime');
    if (sumDatetime) sumDatetime.textContent = bookingData.date || new Date().toISOString().split('T')[0];

    autoFillBookingClientData();
    updateModalPurposeText();
    switchBank(activeBankKey || 'bog');

    modal.classList.remove('opacity-0', 'pointer-events-none');
    modalCard.classList.remove('scale-95');
    modalCard.classList.add('scale-100');
  };

  function openModal(initialCategory, initialService) {
    if (stepForm) stepForm.classList.remove('hidden');
    if (stepPayment) stepPayment.classList.add('hidden');
    switchBank('bog');
    modal.classList.remove('opacity-0', 'pointer-events-none');
    modalCard.classList.remove('scale-95', 'translate-y-6');
    modalCard.classList.add('scale-100', 'translate-y-0');
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (initialCategory) {
      updateCategory(initialCategory, initialService);
    }
  }

  function closeModal() {
    modal.classList.add('opacity-0', 'pointer-events-none');
    modalCard.classList.remove('scale-100', 'translate-y-0');
    modalCard.classList.add('scale-95', 'translate-y-6');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    setTimeout(() => {
      if (stepForm) stepForm.classList.remove('hidden');
      if (stepPayment) stepPayment.classList.add('hidden');
      if (paymentSection) paymentSection.classList.add('hidden');
      if (paymentChevron) paymentChevron.textContent = 'expand_more';
      const s2Form = document.getElementById('booking-step2-form');
      if (s2Form) s2Form.reset();
    }, 300);
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  const modalAiRegisterBtn = document.getElementById('modal-ai-register-btn');
  const modalContactsAiBtn = document.getElementById('modal-contacts-ai-btn');

  if (modalAiRegisterBtn) {
    modalAiRegisterBtn.addEventListener('click', () => {
      closeModal();
      if (typeof window.openAIChat === 'function') {
        window.openAIChat('გამარჯობა! მსურს რეგისტრაციის გავლა');
      } else {
        document.getElementById('n8n-chat-trigger')?.click();
      }
    });
  }

  if (modalContactsAiBtn) {
    modalContactsAiBtn.addEventListener('click', () => {
      closeModal();
      if (typeof window.openAIChat === 'function') {
        window.openAIChat('გამარჯობა! მსურს რეგისტრაციის გავლა');
      } else {
        document.getElementById('n8n-chat-trigger')?.click();
      }
    });
  }

  function resolveBookingTarget(targetEl) {
    let cat = targetEl?.getAttribute('data-category');
    let service = targetEl?.getAttribute('data-service');

    if (!service && targetEl) {
      const card = targetEl.closest('[data-course-card], [data-service-card], .course-card, .service-card');
      if (card) {
        if (card.hasAttribute('data-course-card')) {
          service = card.getAttribute('data-course-card');
          cat = 'education';
        } else if (card.hasAttribute('data-service-card')) {
          service = card.getAttribute('data-service-card');
          cat = 'therapy';
        } else if (card.id) {
          service = card.id.replace('course-', '').replace('service-', '');
          cat = card.id.startsWith('course') ? 'education' : 'therapy';
        }
      }
    }

    const path = window.location.pathname.toLowerCase();
    if (!cat) {
      if (path.includes('education') || path.includes('wapp') || path.includes('erickson') || path.includes('art') || path.includes('practical') || path.includes('master') || path.includes('seminar')) {
        cat = 'education';
      } else {
        cat = 'therapy';
      }
    }

    if (!service) {
      if (path.includes('wapp')) service = 'wapp';
      else if (path.includes('erickson')) service = 'erickson';
      else if (path.includes('art')) service = 'art';
      else if (path.includes('practical')) service = 'practical';
      else if (path.includes('master')) service = 'master';
      else if (path.includes('seminar')) service = 'seminars';
      else if (path.includes('consultation')) service = 'consultation';
      else if (path.includes('individual')) service = 'individual';
      else if (path.includes('group-coaching') || path.includes('group_coaching')) service = 'group_coaching';
      else if (path.includes('coaching')) service = 'coaching';
      else if (path.includes('couples') || path.includes('couple')) service = 'couples';
      else if (path.includes('group')) service = 'group';
    }

    const eduKeywords = ['wapp', 'erickson', 'art', 'practical', 'master', 'seminar'];
    const cleanServ = (service || '').toLowerCase();
    if (eduKeywords.some(kw => cleanServ.includes(kw))) {
      cat = 'education';
    }

    return { cat: cat || 'therapy', service: service || '' };
  }

  // Set up universal event delegation for booking & registration triggers across the entire site
  document.addEventListener('click', (e) => {
    const btn = e.target && (
      e.target.closest('.booking-btn') ||
      e.target.closest('[data-booking-trigger]')
    );
    if (btn) {
      if (btn.closest('#booking-modal')) return;
      e.preventDefault();
      const target = resolveBookingTarget(btn);
      openModal(target.cat, target.service);
    }
  });

  window.openBookingModal = openModal;

  // Auto-open modal if URL has booking intent or directly visiting registration.html
  const urlParams = new URLSearchParams(window.location.search);
  const isRegPage = window.location.pathname.endsWith('registration.html') || window.location.pathname.endsWith('/registration');
  const bookParam = urlParams.get('book') || urlParams.get('booking');
  const courseParam = urlParams.get('course') || urlParams.get('service') || urlParams.get('cat');

  if (bookParam || window.location.hash === '#book' || window.location.hash === '#booking') {
    const target = resolveBookingTarget();
    if (courseParam) {
      const eduKeywords = ['wapp', 'erickson', 'art', 'practical', 'master', 'seminar'];
      const isEdu = eduKeywords.some(kw => courseParam.toLowerCase().includes(kw));
      openModal(isEdu ? 'education' : target.cat, courseParam);
    } else {
      openModal(target.cat, target.service);
    }
  }

  // Close when clicking backdrop
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Esc key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}


/* ==========================================================================
   3. Blog Filters & Search Engine
   ========================================================================== */
function initBlogFilters() {
  const categoriesContainer = document.getElementById('blog-categories');
  const searchInput = document.getElementById('blog-search');
  const blogGrid = document.getElementById('blog-grid');

  if (!blogGrid) return; // Exit if not on blog page

  const posts = Array.from(blogGrid.querySelectorAll('.blog-post'));
  let currentCategory = 'all';
  let searchQuery = '';

  // Setup "No Results Found" element
  const noResultsHTML = `
    <div id="no-results-panel" class="hidden col-span-full py-20 text-center animate-fade-in">
      <span class="material-symbols-outlined text-secondary text-6xl mb-4">search_off</span>
      <h4 class="text-2xl font-headline italic text-white mb-2">შედეგები არ მოიძებნა</h4>
      <p class="text-sm text-on-surface-variant max-w-sm mx-auto">სცადეთ სხვა საკვანძო სიტყვა ან შეცვალეთ კატეგორიის ფილტრი.</p>
    </div>
  `;
  blogGrid.insertAdjacentHTML('beforeend', noResultsHTML);
  const noResultsPanel = document.getElementById('no-results-panel');

  // Filter categories clicked
  if (categoriesContainer) {
    const filters = categoriesContainer.querySelectorAll('.category-filter');
    filters.forEach(filter => {
      filter.addEventListener('click', () => {
        // Update category active state
        filters.forEach(f => {
          f.className = 'category-filter px-4 py-2 rounded-xl bg-white border border-[#D8C4B6] text-[#222222] hover:border-[#1C3D63] hover:text-[#1C3D63] transition-all cursor-pointer shadow-sm font-semibold';
        });
        filter.className = 'category-filter px-4 py-2 rounded-xl bg-[#1C3D63] text-white cursor-pointer shadow-sm font-semibold';

        currentCategory = filter.getAttribute('data-category');
        applyFilterAndSearch();
      });
    });
  }

  // Live text search typed
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      applyFilterAndSearch();
    });
  }

  function applyFilterAndSearch() {
    let visibleCount = 0;

    posts.forEach(post => {
      const postCategory = post.getAttribute('data-category');
      
      // Match text inside titles/descriptions/category fields
      const title = post.querySelector('h3').textContent.toLowerCase();
      const desc = post.querySelector('p').textContent.toLowerCase();
      const matchesSearch = title.includes(searchQuery) || desc.includes(searchQuery);
      
      // Match category state
      const matchesCategory = (currentCategory === 'all' || postCategory === currentCategory);

      if (matchesCategory && matchesSearch) {
        post.style.display = 'flex';
        post.classList.add('animate-fade-in');
        visibleCount++;
      } else {
        post.style.display = 'none';
        post.classList.remove('animate-fade-in');
      }
    });

    // Handle "no results" state
    if (visibleCount === 0) {
      noResultsPanel.classList.remove('hidden');
    } else {
      noResultsPanel.classList.add('hidden');
    }
  }
}

/* ==========================================================================
   4. Form Validation & Toast Notifications
   ========================================================================== */
function initFormValidation() {
  // Global custom validation messages in Georgian
  document.addEventListener('invalid', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
      e.target.setCustomValidity('გთხოვთ სწორად შეავსოთ ველი');
    }
  }, true);

  document.addEventListener('input', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
      e.target.setCustomValidity('');
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.tagName === 'SELECT') {
      e.target.setCustomValidity('');
    }
  });

  // Inject premium Toast Notification container to document body
  const toastHTML = `
    <div id="toast-container" class="fixed bottom-8 right-8 z-[200] transform translate-y-24 opacity-0 pointer-events-none transition-all duration-500 max-w-sm w-full">
      <div class="bg-[#FFFFFF] border border-[#D8C4B6] p-6 rounded-2xl shadow-[0_15px_40px_rgba(28,61,99,0.15)] flex items-start gap-4">
        <div class="bg-[#F4F7F7] border border-[#D8C4B6] p-2 rounded-xl text-[#E0AC6B]">
          <span class="material-symbols-outlined text-2xl" style="font-variation-settings: 'FILL' 1;">task_alt</span>
        </div>
        <div>
          <h4 class="font-headline italic text-[#1C3D63] text-lg">გაგზავნილია!</h4>
          <p class="text-xs text-[#3B5E63] mt-1" id="toast-message">შეტყობინება წარმატებით გაიგზავნა. ჩვენ მალე დაგიკავშირდებით.</p>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', toastHTML);

  const toast = document.getElementById('toast-container');
  const toastMessage = document.getElementById('toast-message');

  function showToast(message) {
    if (message) toastMessage.textContent = message;
    
    toast.classList.remove('translate-y-24', 'opacity-0', 'pointer-events-none');
    toast.classList.add('translate-y-0', 'opacity-100');

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-24', 'opacity-0', 'pointer-events-none');
    }, 4500);
  }

  // Paste your n8n webhook URL here (e.g. 'https://your-n8n-instance.com/webhook/session-booking')
  const n8nWebhookUrl = ''; 

  // Paste your Telegram Bot settings here to automatically receive bookings
  const telegramBotToken = ''; // ტოკენი ამოღებულია უსაფრთხოებისთვის — შეტყობინება n8n webhook-ით უნდა გავიდეს, არა პირდაპირ
  const telegramChatId = '443575738';   // E.g., 'YOUR_CHAT_ID'

  // Capture all forms with class 'contact-form' (excluding booking modal which has specialized handler)
  document.addEventListener('submit', (e) => {
    if (e.target && e.target.classList.contains('contact-form') && e.target.id !== 'booking-modal-form' && e.target.id !== 'booking-step2-form') {
      const form = e.target;
      if (form.id === 'registration-form') return; // Handled specially by registration.html
      
      e.preventDefault();
      
      // Parse fields dynamically
      const firstNameInput = form.querySelector('[name="first_name"]') || form.querySelector('[id*="first-name"]') || form.querySelector('input[placeholder*="სახელი"]');
      const lastNameInput = form.querySelector('[name="last_name"]') || form.querySelector('[id*="last-name"]') || form.querySelector('input[placeholder*="გვარი"]');
      const phoneInput = form.querySelector('input[type="tel"]') || form.querySelector('[name="phone"]') || form.querySelector('[id*="phone"]');
      const dateInput = form.querySelector('input[type="date"]');
      const serviceSelect = form.querySelector('select');
      const messageTextarea = form.querySelector('textarea');
      const emailInput = form.querySelector('input[type="email"]');

      // Check if this is a newsletter subscription form (no name/phone inputs, only email input)
      const isNewsletter = !firstNameInput && !lastNameInput && !phoneInput;
      if (isNewsletter) {
        const email = emailInput ? emailInput.value.trim() : '';
        if (!email) {
          showToast('გთხოვთ მიუთითოთ ელ-ფოსტა');
          if (emailInput) emailInput.focus();
          return;
        }

        // Send to Telegram if credentials are set
        if (telegramBotToken && telegramChatId) {
          const telegramMessage = `📧 *ახალი გამოწერა საიტიდან!* 📰\n\n` +
            `📧 *ელ-ფოსტა:* ${email}\n\n` +
            `🔗 *გვერდი:* ${window.location.href}`;

          fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              chat_id: telegramChatId,
              text: telegramMessage,
              parse_mode: 'Markdown'
            })
          })
          .catch(err => console.error('Error sending subscription to Telegram:', err));
        }

        showToast('მადლობა გამოწერისთვის!');
        form.reset();
        return;
      }

      // 1. Strict Validation: Name and Surname must be separate and >= 2 characters
      const firstName = firstNameInput ? firstNameInput.value.trim() : '';
      const lastName = lastNameInput ? lastNameInput.value.trim() : '';

      if (!firstName || firstName.length < 2) {
        showToast('გთხოვთ მიუთითოთ სახელი (მინიმუმ 2 ასო)');
        if (firstNameInput) firstNameInput.focus();
        return;
      }
      if (!lastName || lastName.length < 2) {
        showToast('გთხოვთ მიუთითოთ გვარი (მინიმუმ 2 ასო)');
        if (lastNameInput) lastNameInput.focus();
        return;
      }

      // 2. Strict Validation: Phone number must start with 5 and be exactly 9 digits
      if (phoneInput) {
        const phoneRaw = phoneInput.value.trim();
        let phoneClean = phoneRaw.replace(/\s+/g, '').replace(/-/g, '').replace(/\+/g, '');
        if (phoneClean.startsWith('995')) {
          phoneClean = phoneClean.substring(3);
        }
        
        if (!/^5\d{8}$/.test(phoneClean)) {
          showToast('ტელეფონის ნომერი უნდა იწყებოდეს 5-იანით და შედგებოდეს ზუსტად 9 ციფრისგან');
          phoneInput.focus();
          return;
        }
        if (/^(.)\1+$/.test(phoneClean) || /(.)\1{5,}/.test(phoneClean)) {
          showToast('გთხოვთ შეიყვანოთ სწორი ტელეფონის ნომერი');
          phoneInput.focus();
          return;
        }
      } else {
        showToast('ტელეფონის ნომერი სავალდებულოა');
        return;
      }

      // 3. Strict Validation: All visible form fields must be fully filled
      if (emailInput && !emailInput.value.trim()) {
        showToast('გთხოვთ შეავსოთ ელ-ფოსტის ველი');
        emailInput.focus();
        return;
      }
      if (dateInput && !dateInput.value) {
        showToast('გთხოვთ შეავსოთ თარიღის ველი');
        dateInput.focus();
        return;
      }
      if (messageTextarea && !messageTextarea.value.trim()) {
        showToast('გთხოვთ შეავსოთ შეტყობინების ველი');
        messageTextarea.focus();
        return;
      }

      const bookingData = {
        firstName,
        lastName,
        name: `${firstName} ${lastName}`,
        phone: phoneInput ? phoneInput.value.trim() : 'N/A',
        email: emailInput ? emailInput.value.trim() : 'N/A',
        date: dateInput ? dateInput.value : 'N/A',
        service: serviceSelect ? serviceSelect.value : 'ინდივიდუალური ფსიქოთერაპია',
        message: messageTextarea ? messageTextarea.value.trim() : '',
        timestamp: new Date().toISOString(),
        sourceUrl: window.location.href
      };

      // Meta Pixel — ლიდი (სენსიტიური დეტალების გარეშე)
      if (window.fbq) window.fbq('track', 'Lead');

      // Send to n8n webhook if configured
      if (n8nWebhookUrl && n8nWebhookUrl.trim() !== '') {
        fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bookingData)
        })
        .then(response => {
          if (!response.ok) {
            console.warn('n8n response was not ok:', response.statusText);
          }
        })
        .catch(err => {
          console.error('Error sending data to n8n:', err);
        });
      }

      // Save persistence data
      try {
        localStorage.setItem('user_first_name', bookingData.firstName);
        localStorage.setItem('user_last_name', bookingData.lastName);
        localStorage.setItem('user_phone', bookingData.phone);
        saveUnifiedUserData({
          firstName: bookingData.firstName,
          lastName: bookingData.lastName,
          fullName: `${bookingData.firstName} ${bookingData.lastName}`.trim(),
          phone: bookingData.phone,
          email: bookingData.email !== 'N/A' ? bookingData.email : ''
        });
      } catch (e) {}

      // Open inline booking payment step inside modal
      form.reset();

      if (typeof window.openBookingPaymentStep === 'function') {
        window.openBookingPaymentStep(bookingData);
      } else {
        const targetUrl = `/registration.html?pay_mobile=true&name=${encodeURIComponent(bookingData.firstName + ' ' + bookingData.lastName)}&course=${encodeURIComponent(bookingData.service)}&phone=${encodeURIComponent(bookingData.phone)}`;
        window.location.href = targetUrl;
      }
    }
  });
}

/* ==========================================================================
   5. Floating Ambient Glow Blobs
   ========================================================================== */
function initAmbientGlow() {
  const blob1 = document.createElement('div');
  blob1.className = 'glow-blob';
  blob1.style.background = 'radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(246,243,236,0) 70%)';
  blob1.style.width = '600px';
  blob1.style.height = '600px';
  blob1.style.left = '-100px';
  blob1.style.top = '100px';
  blob1.style.position = 'fixed';
  
  const blob2 = document.createElement('div');
  blob2.className = 'glow-blob';
  blob2.style.background = 'radial-gradient(circle, rgba(240,230,215,0.6) 0%, rgba(246,243,236,0) 70%)';
  blob2.style.width = '800px';
  blob2.style.height = '800px';
  blob2.style.right = '-200px';
  blob2.style.bottom = '-100px';
  blob2.style.position = 'fixed';
  
  document.body.appendChild(blob1);
  document.body.appendChild(blob2);
  
  // Dynamic smooth drift keyframes logic using JS
  let angle = 0;
  function drift() {
    angle += 0.001;
    const x1 = Math.sin(angle) * 60;
    const y1 = Math.cos(angle) * 40;
    const x2 = Math.cos(angle * 1.3) * 50;
    const y2 = Math.sin(angle * 1.3) * 70;
    
    blob1.style.transform = `translate(${x1}px, ${y1}px)`;
    blob2.style.transform = `translate(${x2}px, ${y2}px)`;
    
    requestAnimationFrame(drift);
  }
  drift();

  // Desktop mouse follow effect for golden glow (subtle and laggy/smooth)
  if (window.innerWidth > 768) {
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    const ease = 0.05;

    document.addEventListener('mousemove', (e) => {
      targetX = (e.clientX - window.innerWidth / 2) * 0.15;
      targetY = (e.clientY - window.innerHeight / 2) * 0.15;
    });

    function smoothMouseFollow() {
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;
      
      // Combine drift with mouse movement on blob1
      const driftX = Math.sin(angle) * 30;
      const driftY = Math.cos(angle) * 20;
      blob1.style.transform = `translate(${currentX + driftX}px, ${currentY + driftY}px)`;
      
      requestAnimationFrame(smoothMouseFollow);
    }
    smoothMouseFollow();
  }
}

/* ==========================================================================
   6. Reveal-on-Scroll System (Intersection Observer)
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-hidden');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target); // Trigger once
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ==========================================================================
   7. Floating Island Header Scroll Effect
   ========================================================================== */
function initFloatingNav() {
  const nav = document.getElementById('main-nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) {
        nav.classList.add('nav-scrolled');
      } else {
        nav.classList.remove('nav-scrolled');
      }
    });
    
    // Initial check
    if (window.scrollY > 30) {
      nav.classList.add('nav-scrolled');
    }
  }
}

/* ==========================================================================
   8. About Page Methodology Interactions
   ========================================================================== */
function initMethodologyInteractions() {
  const pills = document.querySelectorAll('.methodology-pill');
  const card = document.getElementById('methodology-detail-card');
  
  if (!card || pills.length === 0) return;

  const contentMap = {
    awareness: {
      title: "გაცნობიერება",
      subtitle: "Awareness & Introspection",
      icon: "psychology",
      text: "პირველი ნაბიჯი ყოველთვის შინაგანი მდგომარეობის გაცნობიერებაა. პოზიტიური ფსიქოთერაპიის პრინციპებით, ჩვენ ვაკვირდებით იმ ქვეცნობიერ პროგრამებსა და ქცევებს, რომლებიც განსაზღვრავენ ჩვენს ყოველდღიურობას. საკუთარი თავის სიღრმისეული დაკვირვება იძლევა უნიკალურ ძალას შინაგანი ტრავმების ტრანსფორმაციისთვის.",
      quote: "„სანამ ქვეცნობიერს გააცნობიერებდე, ის მართავს შენს ცხოვრებას და შენ მას ბედისწერას უწოდებ.“ — კარლ გუსტავ იუნგი"
    },
    harmony: {
      title: "ჰარმონია",
      subtitle: "Mind-Body Integration",
      icon: "balance",
      text: "სხეულისა და გონების ჰარმონიული ერთობა. ჩვენი მიდგომა ორიენტირებულია იმაზე, რომ ადამიანმა აღმოაჩინოს ემოციური წონასწორობა. ეს მიიღწევა კოგნიტური და ეგზისტენციალური პრაქტიკების სინთეზით, რაც საგრძნობლად ამცირებს შფოთვას და გვეხმარება აწმყო მომენტში დაბრუნებაში.",
      quote: "„ცხოვრება არის ბალანსი გამკლავებასა და გაშვებას შორის.“"
    },
    transformation: {
      title: "ტრანსფორმაცია",
      subtitle: "Crisis to Growth",
      icon: "history_edu",
      text: "ცვლილება გარდაუვალია, მაგრამ გაცნობიერებული ტრანსფორმაცია — შეგნებული არჩევანია. ჩვენ ვეხმარებით კლიენტებს, გადალახონ ცხოვრებისეული კრიზისული პერიოდები და გარდაქმნან დაგროვილი ემოციური ტკივილი ახალ შინაგან ძალად და შემოქმედებით რესურსად.",
      quote: "„ყოველი დიდი ტრანსფორმაცია იწყება ძველი რეალობის ქაოსით, მაგრამ მთავრდება სულიერი სიცხადით.“"
    },
    resilience: {
      title: "მდგრადობა",
      subtitle: "Mental Resilience",
      icon: "diamond",
      text: "მყარი მენტალური საყრდენის შექმნა. ჩვენი ფსიქოთერაპიის უმთავრესი მიზანია კლიენტის მენტალური ჰიგიენის დამოუკიდებელი მართვა, რათა მომავალში მან მარტივად შეძლოს ცხოვრებისეული წნეხისადმი მედეგობისა და ფსიქოლოგიური სიმტკიცის შენარჩუნება.",
      quote: "„მდგრადობა არ ნიშნავს იმას, რომ არასოდეს დაეცემი. ეს ნიშნავს იმას, რომ ყოველთვის შეძლებ წამოდგომას.“"
    }
  };

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      const type = pill.getAttribute('data-methodology');
      if (!contentMap[type]) return;
      
      // Update pills active styling
      pills.forEach(p => {
        p.classList.remove('bg-[#1C3D63]', 'text-white', 'hover:bg-[#254F7F]');
        p.classList.add('bg-white', 'text-[#222222]', 'border', 'border-[#D8C4B6]', 'hover:border-[#1C3D63]', 'hover:text-[#1C3D63]');
      });
      pill.classList.remove('bg-white', 'text-[#222222]', 'border', 'border-[#D8C4B6]', 'hover:border-[#1C3D63]', 'hover:text-[#1C3D63]');
      pill.classList.add('bg-[#1C3D63]', 'text-white', 'hover:bg-[#254F7F]');

      // Animate card transition (fade-out, change, fade-in)
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      
      setTimeout(() => {
        const item = contentMap[type];
        card.innerHTML = `
          <div class="flex items-center gap-4 mb-6">
            <span class="material-symbols-outlined text-[#E0AC6B] text-4xl" style="font-variation-settings: 'FILL' 1;">${item.icon}</span>
            <div>
              <h3 class="text-2xl font-headline text-[#1C3D63]">${item.title}</h3>
              <p class="text-xs text-[#8E8276] tracking-wider uppercase font-semibold">${item.subtitle}</p>
            </div>
          </div>
          <p class="text-[#222222] leading-relaxed text-sm md:text-base font-light mb-8">${item.text}</p>
          <div class="border-t border-[#D8C4B6] pt-6">
            <p class="text-[#E0AC6B] italic font-headline text-base md:text-lg">${item.quote}</p>
          </div>
        `;
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      }, 250);
    });
  });
}

/* ==========================================================================
   9. Contact Page FAQ Accordion
   ========================================================================== */
function initFAQAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (items.length === 0) return;

  items.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    if (trigger && content && icon) {
      trigger.addEventListener('click', () => {
        const isCollapsed = content.style.maxHeight === '' || content.style.maxHeight === '0px';

        // Collapse all others
        items.forEach(otherItem => {
          const otherContent = otherItem.querySelector('.faq-content');
          const otherIcon = otherItem.querySelector('.faq-icon');
          if (otherContent && otherContent !== content) {
            otherContent.style.maxHeight = '0px';
            otherContent.style.opacity = '0';
            otherItem.classList.remove('bg-surface-container-high/40');
            if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
          }
        });

        if (isCollapsed) {
          content.style.maxHeight = content.scrollHeight + 'px';
          content.style.opacity = '1';
          item.classList.add('bg-surface-container-high/40');
          icon.style.transform = 'rotate(180deg)';
        } else {
          content.style.maxHeight = '0px';
          content.style.opacity = '0';
          item.classList.remove('bg-surface-container-high/40');
          icon.style.transform = 'rotate(0deg)';
        }
      });
    }
  });
}

/* ==========================================================================
   10. Blog Page Quick Read Article Drawer (Modal-less Reader)
   ========================================================================== */
function initBlogQuickRead() {
  // Inject Drawer HTML with Sticky Top Control Bar and Auto-Collapsing Booking CTA
  const drawerHTML = `
    <div id="quick-read-drawer" class="fixed inset-y-0 right-0 z-[110] w-full md:w-[650px] bg-[#F4F7F7] border-l border-[#D8C4B6] shadow-2xl transform translate-x-full transition-transform duration-500 ease-out overflow-y-auto pointer-events-none flex flex-col">
      <!-- Fixed / Sticky Top Header so close button never scrolls away -->
      <div class="sticky top-0 z-30 bg-[#F4F7F7]/95 backdrop-blur-md border-b border-[#D8C4B6]/60 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs shrink-0">
        <button id="close-drawer-btn" class="text-[#1C3D63] hover:text-[#E0AC6B] transition-colors focus:outline-none flex items-center gap-1.5 cursor-pointer py-1.5 px-3 rounded-xl hover:bg-white/80 border border-transparent hover:border-[#D8C4B6]">
          <span class="material-symbols-outlined text-2xl">arrow_back</span>
          <span class="text-xs uppercase tracking-widest font-label font-bold">დაბრუნება</span>
        </button>
        <button id="close-drawer-btn-x" class="w-9 h-9 rounded-full bg-white border border-[#D8C4B6] text-[#1C3D63] hover:bg-[#1C3D63] hover:text-white flex items-center justify-center transition-all shadow-xs cursor-pointer" title="დახურვა" aria-label="დახურვა">
          <span class="material-symbols-outlined text-xl">close</span>
        </button>
      </div>

      <div class="relative p-5 sm:p-8 md:p-12 space-y-6 sm:space-y-8 flex-1">
        <div class="space-y-6">
          <div class="flex items-center gap-4 text-xs font-label uppercase tracking-widest text-[#E0AC6B] font-bold" id="drawer-meta">
            <span>თვითგანვითარება</span>
            <span class="w-1.5 h-1.5 bg-[#E0AC6B] rounded-full"></span>
            <span>15 მარტი, 2024</span>
          </div>
          
          <h2 class="text-2xl sm:text-4xl md:text-5xl font-headline italic text-[#1C3D63] leading-tight" id="drawer-title">სტატიის სათაური</h2>
          <button type="button" onclick="if(window.openAIChat) { document.getElementById('close-drawer-btn').click(); window.openAIChat(); }" class="mt-3 flex items-center justify-center gap-2 bg-white border border-[#D8C4B6] hover:bg-[#EAE5DF] hover:border-[#1C3D63] text-[#1C3D63] px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider transition-all uppercase w-full cursor-pointer shadow-sm">
            <span class="material-symbols-outlined text-sm text-[#E0AC6B]">psychology</span>
            <span>ჰკითხეთ მეტი ინტელექტუალურ ასისტენტს</span>
          </button>
          
          <div class="aspect-video w-full rounded-2xl overflow-hidden shadow-sm border border-[#D8C4B6]" id="drawer-img-container">
            <img class="w-full h-full object-cover" id="drawer-image" src="" alt="article image"/>
          </div>
          
          <div class="space-y-6 text-[#222222] font-normal leading-relaxed text-sm sm:text-base md:text-lg pr-2" id="drawer-content">
            <!-- Article content will be dynamically loaded here -->
          </div>
          
          <div class="border-t border-[#D8C4B6] pt-8 pb-4 text-center">
            <button id="drawer-booking-cta-btn" class="booking-btn bg-[#1C3D63] text-white hover:bg-[#254F7F] px-8 py-3.5 rounded-xl font-medium tracking-wide active:scale-98 transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 text-xs sm:text-sm font-label">
              <span class="material-symbols-outlined text-base text-[#E0AC6B]">calendar_month</span>
              <span>დაგვიკავშირდით სესიისთვის</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    <div id="drawer-backdrop" class="fixed inset-0 z-[105] bg-black/40 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300"></div>
  `;

  document.body.insertAdjacentHTML('beforeend', drawerHTML);

  const drawer = document.getElementById('quick-read-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const closeBtn = document.getElementById('close-drawer-btn');
  
  if (!drawer || !backdrop) return;

  const articleData = {
    fear: {
      category: "ტრანსფორმაცია",
      date: "20 მარტი, 2024",
      title: "ცვლილებების შიში და მათი მიღება",
      image: "/blog_transformation.png",
      paragraphs: [
        "ცვლილებების შიში ფსიქოლოგიაში ერთ-ერთი ყველაზე გავრცელებული და ბუნებრივი მოვლენაა. ადამიანი ევოლუციურად მიდრეკილია სტაბილურობისკენ — ნაცნობი გარემო ჩვენთვის უსაფრთხოებასთან ასოცირდება, მაშინაც კი, როდესაც ეს გარემო ტოქსიკური ან არაკომფორტულია.",
        "პოზიტიური ფსიქოთერაპიის ჭრილში, ნებისმიერი ცვლილება არის მიზეზ-შედეგობრივი ჯაჭვის ახალი რგოლი. როდესაც ჩვენ ვეწინააღმდეგებით ცვლილებებს, ჩვენ ფაქტობრივად ვბლოკავთ ენერგიის ბუნებრივ დინებას, რაც იწვევს შინაგან კრიზისს, შფოთვას და მენტალურ სტაგნაციას.",
        "როგორ გადავაქციოთ შიში ზრდის ძალად? პირველი ნაბიჯი არის იმის გაცნობიერება, რომ შიში არ არის რეალური დაბრკოლება, ის მხოლოდ სიგნალია. სიგნალი იმისა, რომ ჩვენ მივუახლოვდით კომფორტის ზონის ზღვარს. ამ ზღვრის გადალახვა კი ერთადერთი გზაა ნამდვილი პიროვნული ტრანსფორმაციისა და ახალი ჰორიზონტების აღმოჩენისთვის."
      ]
    },
    balance: {
      category: "ჰარმონია",
      date: "18 მარტი, 2024",
      title: "ბალანსი სხეულსა და გონებას შორის",
      image: "/blog_balance.png",
      paragraphs: [
        "ჩვენ ხშირად განვიხილავთ გონებასა და სხეულს როგორც ორ დამოუკიდებელ სუბსტანციას. თუმცა, თანამედროვე ფსიქოსომატიკა და ნეირობიოლოგია საპირისპიროს გვიმტკიცებს: ყოველი შინაგანი ემოცია, განსაკუთრებით კი ჩახშობილი ტკივილი, მყისიერად აისახება სხეულებრივ დონეზე კუნთოვანი დაძაბულობის ან ქრონიკული გადაღლილობის სახით.",
        "მენტალური ჰიგიენა და სხეულის მოვლა განუყოფელი ნაწილებია. მარტივი მედიტაციური პრაქტიკები, როგორიცაა გაცნობიერებული სუნთქვა (Mindful Breathing) ან სხეულის სკანირება, საშუალებას გვაძლევს აღვადგინოთ ეს დარღვეული კავშირი.",
        "ყოველდღიურად დაუთმეთ 10 წუთი სრულ სიჩუმეს. მოუსმინეთ საკუთარი სხეულის სიგნალებს ყოველგვარი შეფასებისა და განსჯის გარეშე. ეს არის უმარტივესი, მაგრამ უაღრესად ეფექტური გზა შინაგანი ბალანსისა და მენტალური ჯანმრთელობის შესანარჩუნებლად."
      ]
    },
    discovery: {
      category: "თვითგანვითარება",
      date: "12 მარტი, 2024",
      title: "ხედვის წერტილი: საკუთარი თავის აღმოჩენა",
      image: "/blog_discovery.png",
      paragraphs: [
        "ვინ ვართ ჩვენ რეალურად, როდესაც ვთავისუფლდებით სოციალური როლებისგან, პროფესიული სტატუსებისა და სხვების მოლოდინებისგან? ეს კითხვა არის ეგზისტენციალური თერაპიის ქვაკუთხედი.",
        "საკუთარი თავის შეცნობა არ ნიშნავს რაღაც ახალის გამოგონებას, ეს უფრო მეტად ჰგავს ძველი, ნამდვილი არსის არქეოლოგიურ გათხრებს. ჩვენს ქვეცნობიერში დაგროვილია უამრავი რესურსი და პასუხი, რომლებსაც ყოველდღიური ქაოსის გამო ვერ ვამჩნევთ.",
        "ინდივიდუალური თერაპიის პროცესში, ჩვენ ერთად გავდივართ ამ გზას: ვხსნით ძველ თავდაცვით მექანიზმებს, ვსწავლობთ საკუთარი სურვილების იდენტიფიცირებას და ვქმნით ცხოვრების ახალ, გაცნობიერებულ არქიტექტურას, რომელიც დაფუძნებულია ავთენტურობაზე."
      ]
    },
    carmelogic: {
      category: "ფსიქოლოგია",
      date: "10 მარტი, 2024",
      title: "პოზიტიური ფსიქოთერაპია და თანამედროვეობა",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAhrUPYKHmY8xXzLRDZHkkUuCiJTCJlAIIaWKr8KIDigCAsjyzZ62tUNFQSRGKd-TGLEzkd6khLnKOcwSRJy6Lw6dfqXy8wxC9vv9bLdbGKrA9m76Or-3j3RFo8FWnQLxuS46ruiXowRZWpKNDqTZTDiP4nVfKcr2pGi0rv3ZmQjQH6kWvQoHebEEGxv7NDf5GjsiUsWM-huzX_vE7yw_BqBTs7ZLgbWDWNJgnpjdzDQOZHJRxJgSJHealdrjShupMo94BdBChKaF3s",
      paragraphs: [
        "პოზიტიური ფსიქოთერაპია არ არის რელიგიური ან მისტიკური მიმდინარეობა. ეს არის პრაქტიკული ფსიქოთერაპიული მიდგომა, რომელიც ადამიანის შინაგანი რესურსებისა და შესაძლებლობების გაცნობიერებას ეყრდნობა.",
        "თანამედროვე სწრაფ სამყაროში ჩვენ ხშირად ვივიწყებთ ამ რესურსებს. ვმოქმედებთ იმპულსურად და შემდეგ გვიკვირს, რატომ ვაწყდებით ერთსა და იმავე პრობლემებს პირად ურთიერთობებსა თუ კარიერაში. პოზიტიური ფსიქოთერაპიის მიზანია შეგვაჩეროს და დაგვაფიქროს.",
        "როდესაც ჩვენ ვსწავლობთ ჩვენი ქცევის გაანალიზებას და ვიღებთ პასუხისმგებლობას საკუთარ არჩევანზე, ჩვენ ვწყვეტთ რეაქტიულ რეჟიმში ცხოვრებას და ვხდებით ჩვენივე ცხოვრების აქტიური და გაცნობიერებული ავტორები."
      ]
    },
    mindfulness: {
      category: "მედიტაცია",
      date: "05 მარტი, 2024",
      title: "გაცნობიერებული ყოფიერება",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCRaKQyPJJtM1kkz3WKPkp_BVhuFkb8N0eyb02EL9EAPit1yo85CzQsR-Bp9dKGVS3HligZKGmFj0NKz-xUAe-wTNlPVqC2-3QmMndRlpIGm-v8_r-1GOpQGHPD-AkeWKHN5O5oAVAFLcMq47gTw16lEwqKVTts1aPRvIX9G5dWbU-uI8YkYK5OCs3uteOwBagJSLN_d3UiVxVBJyl_bB5ocl1xzI1dPcCldoth3C3yToqDP1dB3CdlFlO0YUC8ptbroDU11A9ZYuQt",
      paragraphs: [
        "მედიტაცია ხშირად არასწორად აღიქმება როგორც გონების სრული გათიშვა ან რეალობიდან გაქცევა. სინამდვილეში, მედიტაცია არის რეალობაში დაბრუნება — აწმყო მომენტის სრული გაცნობიერება და მიღება ისეთად, როგორიც ის არის.",
        "ჩვენი გონება მუდმივად მოგზაურობს წარსულის სინანულებსა და მომავლის შფოთვებში. მინდფულნესი (გაცნობიერებული ყოფიერება) გვასწავლის ყურადღების ღუზის ჩაშვებას მიმდინარე მომენტში. ეს შეიძლება იყოს სუნთქვა, ჩაის დალევა ან უბრალოდ ნაბიჯების ხმა.",
        "ჩვენს ცენტრში ჩვენ ვასწავლით არა რთულ ასკეტურ პრაქტიკებს, არამედ მარტივ მეთოდებს, რომლებიც მარტივად ინტეგრირდება თქვენს ყოველდღიურობაში და გეხმარებათ მენტალური სიმშვიდის შენარჩუნებაში ნებისმიერ სიტუაციაში."
      ]
    },
    // Ethereal Featured post (Silence)
    silence: {
      category: "თვითგანვითარება",
      date: "15 მარტი, 2024",
      title: "სიჩუმის ხელოვნება თანამედროვე ქაოსში",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKfEgmBdC9dXdoBxf2jBq1-t8RKe4rf4HTZtxUOmbc-v65bIxMpZ7SGhXte3Dz74RuunQr1L21sR-y_OagwOwERi5HJT8EOjbpssfKx7fAa7M8JY4FWslnB5eP_JrHhEGAF0743uQFJJE2tBBOb41Sbc0xDNt6jrewjouSneoNiCmXnDOkzkRgls8nYdBO-5dLdiUnRdrMMPDQWUeZkMyXa2avuKK1hEkmn3MpKRKKy4SIT-JQojF6RfbuXhkKITvTMA3BQiqhr-T9",
      paragraphs: [
        "სიჩუმე არ არის უბრალოდ ხმის არარსებობა. ეს არის ღრმა შინაგანი სივრცე, სადაც იბადება ნამდვილი შემოქმედება და პასუხები ჩვენს ყველაზე რთულ კითხვებზე. თანამედროვე სამყაროში ჩვენ მუდმივად გარშემორტყმული ვართ საინფორმაციო ხმაურით, რაც ფიტავს ჩვენს ნერვულ სისტემას.",
        "როდესაც ჩვენ ვსწავლობთ დუმილს, ჩვენ ვხსნით კარს საკუთარი ქვეცნობიერისთვის. სიჩუმეში ვხვდებით იმ შიშებსა და სურვილებს, რომლებსაც აქამდე ხმაურის მეშვეობით ვახშობდით. ეს არის შეხვედრა საკუთარ ავთენტურ მესთან.",
        "ჩვენი თერაპიული სესიების დროს, სიჩუმეს უმნიშვნელოვანესი როლი უჭირავს. ჩვენ არ ვცდილობთ ყველა პაუზის საუბრით შევსებას. სიჩუმეში ხდება ყველაზე დიდი გაცნობიერებები, როდესაც ფიქრი წყდება და იწყება ნამდვილი ხედვა."
      ]
    }
  };

  // Intercept click on articles read-more links
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('a');
    if (trigger && (trigger.textContent.includes('გაიგე მეტი') || trigger.href.includes('blog-post-quick'))) {
      e.preventDefault();
      
      // Determine which post was clicked based on title or parent attributes
      const articleEl = trigger.closest('article') || trigger.closest('section');
      if (!articleEl) return;
      
      let key = 'silence'; // Default fallback
      const titleText = articleEl.querySelector('h2, h3').textContent;
      
      if (titleText.includes('შიში')) key = 'fear';
      else if (titleText.includes('ბალანსი')) key = 'balance';
      else if (titleText.includes('ხედვის წერტილი')) key = 'discovery';
      else if (titleText.includes('კარმალოგიკა') || titleText.includes('პოზიტიური')) key = 'carmelogic';
      else if (titleText.includes('ყოფირება') || titleText.includes('გაცნობიერებული ყოფიერება')) key = 'mindfulness';
      else if (titleText.includes('სიჩუმის')) key = 'silence';

      const data = articleData[key];
      if (data) {
        openDrawer(data);
      }
    }
  });

  function openDrawer(data) {
    // Fill Drawer content
    document.getElementById('drawer-title').textContent = data.title;
    document.getElementById('drawer-image').src = data.image;
    document.getElementById('drawer-image').alt = data.title;
    
    const metaHTML = `
      <span>${data.category}</span>
      <span class="w-1.5 h-1.5 bg-secondary rounded-full"></span>
      <span>${data.date}</span>
    `;
    document.getElementById('drawer-meta').innerHTML = metaHTML;

    const contentEl = document.getElementById('drawer-content');
    contentEl.innerHTML = data.paragraphs.map(p => `<p>${p}</p>`).join('');

    // Animate Slide In
    drawer.classList.remove('translate-x-full', 'pointer-events-none');
    backdrop.classList.remove('opacity-0', 'pointer-events-none');
    backdrop.classList.add('opacity-100');
    document.body.style.overflow = 'hidden'; // Lock main scroll
  }

  function closeDrawer() {
    drawer.classList.add('translate-x-full', 'pointer-events-none');
    backdrop.classList.remove('opacity-100');
    backdrop.classList.add('opacity-0', 'pointer-events-none');
    document.body.style.overflow = ''; // Unlock scroll
  }

  const closeBtnX = document.getElementById('close-drawer-btn-x');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (closeBtnX) closeBtnX.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  
  // Auto-collapse drawer and open booking modal when clicking booking CTA
  const drawerBookingBtn = document.getElementById('drawer-booking-cta-btn');
  if (drawerBookingBtn) {
    drawerBookingBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeDrawer();
      setTimeout(() => {
        if (window.openBookingModal) {
          window.openBookingModal('therapy', 'consultation');
        }
      }, 150);
    });
  }

  // ESC key closes drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });
}

/* ==========================================================================
   11. Ambient Background Video Scroll Scrub (Apple-Style Interaction)
   ========================================================================== */
function initVideoScrollScrub() {
  const video = document.querySelector('.ambient-video-bg video');
  if (video) {
    // 1. Pause video playback so we control it manually via scroll scrubbing
    video.pause();

    let targetTime = 0;
    let currentTime = 0;
    const ease = 0.08; // Butter-smooth LERP (Linear Interpolation) ease factor
    
    // We scale slightly and position fixed
    video.style.transform = 'translate3d(0, 0, 0) scale(1.1)';
    video.style.willChange = 'transform, currentTime';

    // 2. Listen to scroll events to calculate the target time
    window.addEventListener('scroll', () => {
      const scrollHeight = document.body.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) return;
      
      const scrollFraction = window.scrollY / scrollHeight;
      if (video.duration) {
        targetTime = scrollFraction * video.duration;
      }
    });

    // 3. Ultra high-performance animation loop (running at 60fps/120fps via RAF)
    function updateScrub() {
      if (video.duration) {
        // Interpolate time smoothly towards target
        currentTime += (targetTime - currentTime) * ease;

        // Keep values strictly within bounds
        if (currentTime < 0) currentTime = 0;
        if (currentTime > video.duration) currentTime = video.duration;

        // Only update element state if change is physically noticeable to save CPU/GPU cycles
        if (Math.abs(video.currentTime - currentTime) > 0.01) {
          video.currentTime = currentTime;
        }
      }
      requestAnimationFrame(updateScrub);
    }

    // 4. Start scrubbing loop when metadata is ready (safeguard for duration loading)
    if (video.readyState >= 1) {
      requestAnimationFrame(updateScrub);
    } else {
      video.addEventListener('loadedmetadata', () => {
        requestAnimationFrame(updateScrub);
      });
    }
  }
}

/* ==========================================================================
   12. n8n AI Chat Agent Webhook Integration (Clean Glassmorphic Chatbot)
   ========================================================================== */
function initN8nChat() {
  if (document.getElementById('n8n-chat-widget')) return;
  
  // Define n8n AI agent webhook URL
  const N8N_WEBHOOK_URL = 'https://meticulous-oyster.pikapod.net/webhook/idc-website-chat';

  // Session ID for conversation memory
  let sessionId = 'session_' + Math.random().toString(36).substring(2, 15);
  let isChatStarted = false;

  const styleHTML = `
    <style>
      #n8n-chat-messages::-webkit-scrollbar { width: 4px; }
      #n8n-chat-messages::-webkit-scrollbar-track { background: transparent; }
      #n8n-chat-messages::-webkit-scrollbar-thumb { background: #D8C4B6; border-radius: 10px; }
      #n8n-chat-messages::-webkit-scrollbar-thumb:hover { background: #1C3D63; }
      .chat-typing-dots { display: flex; align-items: center; justify-content: center; gap: 4px; width: 30px; height: 12px; }
      .chat-typing-dot { width: 5px; height: 5px; background: #E0AC6B; border-radius: 50%; opacity: 0.3; animation: typing-blink 1.4s infinite both; }
      .chat-typing-dot:nth-child(2) { animation-delay: .2s; }
      .chat-typing-dot:nth-child(3) { animation-delay: .4s; }
      @keyframes typing-blink { 0% { opacity: .3; transform: scale(1); } 20% { opacity: 1; transform: scale(1.1); } 100% { opacity: .3; transform: scale(1); } }
      @keyframes chat-glow-shimmer {
        0%, 100% {
          box-shadow: 0 10px 28px rgba(28,61,99,0.45), 0 0 14px rgba(224,172,107,0.35), 0 0 0 2px rgba(224,172,107,0.5);
          transform: scale(1);
        }
        50% {
          box-shadow: 0 16px 36px rgba(28,61,99,0.65), 0 0 26px rgba(224,172,107,0.75), 0 0 0 3px rgba(224,172,107,0.85);
          transform: scale(1.045);
        }
      }
      .glow-pulse-active {
        animation: chat-glow-shimmer 2.8s infinite ease-in-out !important;
      }
      .chat-shimmer-sweep {
        position: absolute;
        top: 0;
        left: -120%;
        width: 55%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
        transform: skewX(-25deg);
        animation: chatShimmerSweep 3s infinite ease-in-out;
        pointer-events: none;
      }
      @keyframes chatShimmerSweep {
        0% { left: -120%; }
        45%, 100% { left: 160%; }
      }
      .chat-logo-img {
        width: 44px;
        height: 44px;
        object-fit: contain;
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.45)) brightness(1.15);
        transition: transform 0.3s ease;
      }
      @media (min-width: 640px) {
        .chat-logo-img {
          width: 48px;
          height: 48px;
        }
      }
      #n8n-chat-trigger:hover .chat-logo-img {
        transform: scale(1.08);
      }
      @media (max-width: 640px) {
        #n8n-chat-widget.chat-opened {
          position: fixed !important;
          inset: 0 !important;
          width: 100vw !important;
          height: 100% !important;
          height: 100dvh !important;
          z-index: 999999 !important;
          pointer-events: auto !important;
          top: 0 !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
        }
        #n8n-chat-window.hidden {
          display: none !important;
          pointer-events: none !important;
        }
        #n8n-chat-widget.chat-opened #n8n-chat-window:not(.hidden) {
          position: fixed !important;
          inset: 0 !important;
          top: 0 !important;
          bottom: 0 !important;
          left: 0 !important;
          right: 0 !important;
          width: 100vw !important;
          max-width: 100vw !important;
          height: 100% !important;
          height: 100dvh !important;
          max-height: 100dvh !important;
          border-radius: 0 !important;
          border: none !important;
          box-shadow: none !important;
          margin: 0 !important;
          z-index: 999999 !important;
          display: flex !important;
          flex-direction: column !important;
          transform-origin: center bottom !important;
        }
        #n8n-chat-header {
          padding-top: max(0.85rem, env(safe-area-inset-top, 0px)) !important;
          padding-bottom: 0.75rem !important;
          padding-left: 1rem !important;
          padding-right: 1rem !important;
          flex-shrink: 0 !important;
        }
        #n8n-chat-start-screen,
        #n8n-chat-messages {
          flex: 1 1 0% !important;
          min-height: 0 !important;
          padding: 1rem !important;
          overflow-y: auto !important;
          -webkit-overflow-scrolling: touch !important;
        }
        #n8n-chat-form {
          padding-top: 0.75rem !important;
          padding-bottom: max(0.85rem, env(safe-area-inset-bottom, 0px)) !important;
          padding-left: 1rem !important;
          padding-right: 1rem !important;
          background: #FFFFFF !important;
          flex-shrink: 0 !important;
        }
        #n8n-chat-input {
          font-size: 16px !important;
          min-height: 46px !important;
        }
      }
    </style>
  `;

  const chatHTML = `
    ${styleHTML}
    <div id="n8n-chat-widget" class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[300] font-sans">
      <!-- Floating Action Chat Button with Static Logo & Shimmer Glow -->
      <button id="n8n-chat-trigger" class="glow-pulse-active relative overflow-hidden w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full bg-[#1C3D63] border-2 border-[#E0AC6B]/80 text-white hover:bg-[#254F7F] flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl" aria-label="IDC ასისტენტი">
        <span class="chat-shimmer-sweep"></span>
        <img src="/logo.png" alt="IDC Logo" class="chat-logo-img pointer-events-none" />
      </button>
      
      <!-- Interactive Glass Chat Window -->
      <div id="n8n-chat-window" class="hidden absolute bottom-20 right-0 w-[360px] max-w-[calc(100vw-32px)] h-[500px] max-h-[80vh] flex flex-col bg-[#FFFFFF] border border-[#D8C4B6] rounded-3xl shadow-[0_20px_50px_rgba(28,61,99,0.18)] overflow-hidden transition-all duration-300 scale-95 opacity-0 origin-bottom-right">
        
        <!-- Header -->
        <div id="n8n-chat-header" class="flex items-center justify-between px-5 py-3.5 border-b border-[#D8C4B6] bg-[#F4F7F7] shrink-0">
          <div class="flex items-center gap-3">
            <div class="relative w-10 h-10 rounded-xl bg-[#1C3D63] border border-[#E0AC6B]/80 flex items-center justify-center p-1.5 shadow-sm shrink-0">
              <img src="/logo.png" alt="IDC Logo" class="w-full h-full object-contain" />
              <div class="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
            </div>
            <div>
              <h3 class="text-sm font-bold text-[#1C3D63] font-headline">IDC ასისტენტი</h3>
              <p class="text-[10px] text-[#3B5E63] font-semibold uppercase tracking-wider">n8n AI აგენტი</p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button id="n8n-chat-restart" type="button" class="w-9 h-9 rounded-full flex items-center justify-center text-[#8E8276] hover:text-[#1C3D63] hover:bg-black/5 transition-all focus:outline-none cursor-pointer" title="თავიდან დაწყება" aria-label="თავიდან დაწყება">
              <span class="material-symbols-outlined text-xl">restart_alt</span>
            </button>
            <button id="n8n-chat-close" type="button" class="w-9 h-9 rounded-full flex items-center justify-center text-[#8E8276] hover:text-[#1C3D63] hover:bg-black/5 transition-all focus:outline-none cursor-pointer" title="დახურვა" aria-label="დახურვა">
              <span class="material-symbols-outlined text-2xl">close</span>
            </button>
          </div>
        </div>
        
        <!-- Start Screen: Only 'დაწყება' Button as Requested -->
        <div id="n8n-chat-start-screen" class="flex-grow p-6 flex flex-col items-center justify-center text-center bg-[#F4F7F7]/50 space-y-5">
          <div class="relative w-16 h-16 rounded-2xl bg-[#1C3D63] border-2 border-[#E0AC6B]/80 flex items-center justify-center p-3 shadow-md">
            <img src="/logo.png" alt="IDC Logo" class="w-full h-full object-contain" />
          </div>
          <div class="space-y-1">
            <h3 class="text-base font-bold text-[#1C3D63] font-headline">IDC ასისტენტი</h3>
            <p class="text-xs text-[#555555]">პოზიტიური ფსიქოთერაპიის საერთაშორისო ცენტრი</p>
          </div>
          <button id="n8n-chat-start-btn" type="button" class="w-full max-w-[200px] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#1C3D63] to-[#254F7F] hover:from-[#254F7F] hover:to-[#1C3D63] text-white font-bold text-sm sm:text-base border border-[#E0AC6B]/80 shadow-[0_8px_20px_rgba(28,61,99,0.25)] hover:shadow-[0_10px_25px_rgba(28,61,99,0.35)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer">
            <span class="material-symbols-outlined text-[#E0AC6B] text-xl" style="font-variation-settings: 'FILL' 1;">play_arrow</span>
            <span>დაწყება</span>
          </button>
        </div>

        <!-- Messages Area (Initially Hidden until Started) -->
        <div id="n8n-chat-messages" class="hidden flex-grow p-5 overflow-y-auto space-y-4 flex flex-col bg-[#F4F7F7]/50">
        </div>
        
        <!-- Input Form (Initially Hidden until Started) -->
        <form id="n8n-chat-form" class="hidden p-3.5 border-t border-[#D8C4B6] bg-[#FFFFFF] flex gap-2 items-center shrink-0">
          <input id="n8n-chat-input" type="text" placeholder="ჩაწერეთ შეტყობინება..." required class="flex-grow bg-[#F4F7F7] border border-[#D8C4B6] focus:border-[#1C3D63] focus:bg-[#FFFFFF] focus:outline-none rounded-xl px-4 py-2.5 text-base sm:text-sm text-[#222222] placeholder-[#8E8276] transition-colors font-medium"/>
          <button type="submit" class="w-10 h-10 rounded-xl bg-[#1C3D63] text-white hover:bg-[#254F7F] flex items-center justify-center shrink-0 cursor-pointer shadow-sm transition-all duration-300">
            <span class="material-symbols-outlined text-xl text-[#E0AC6B]" style="font-variation-settings: 'FILL' 1;">send</span>
          </button>
        </form>
        
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', chatHTML);

  const widgetContainer = document.getElementById('n8n-chat-widget');
  const triggerBtn = document.getElementById('n8n-chat-trigger');
  const chatWindow = document.getElementById('n8n-chat-window');
  const closeBtn = document.getElementById('n8n-chat-close');
  const restartBtn = document.getElementById('n8n-chat-restart');
  const startScreen = document.getElementById('n8n-chat-start-screen');
  const startBtn = document.getElementById('n8n-chat-start-btn');
  const chatForm = document.getElementById('n8n-chat-form');
  const chatInput = document.getElementById('n8n-chat-input');
  const chatMessages = document.getElementById('n8n-chat-messages');

  if (!widgetContainer || !triggerBtn || !chatWindow || !closeBtn || !chatForm || !chatInput || !chatMessages || !startScreen || !startBtn) return;

  const updateMobileChatViewport = () => {
    if (window.innerWidth <= 640 && widgetContainer.classList.contains('chat-opened')) {
      if (window.visualViewport) {
        const vpHeight = window.visualViewport.height;
        const vpTop = window.visualViewport.offsetTop;
        chatWindow.style.height = `${vpHeight}px`;
        chatWindow.style.top = `${vpTop}px`;
        chatWindow.style.bottom = 'auto';
        chatWindow.style.left = '0px';
        chatWindow.style.right = '0px';
        chatWindow.style.width = '100vw';
      } else {
        chatWindow.style.height = '100dvh';
        chatWindow.style.top = '0px';
        chatWindow.style.bottom = '0px';
        chatWindow.style.left = '0px';
        chatWindow.style.right = '0px';
        chatWindow.style.width = '100vw';
      }
      scrollChatToBottom();
    } else {
      chatWindow.style.height = '';
      chatWindow.style.top = '';
      chatWindow.style.bottom = '';
      chatWindow.style.left = '';
      chatWindow.style.right = '';
      chatWindow.style.width = '';
    }
  };

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateMobileChatViewport);
    window.visualViewport.addEventListener('scroll', updateMobileChatViewport);
  }
  window.addEventListener('resize', updateMobileChatViewport);

  chatInput.addEventListener('focus', () => {
    setTimeout(updateMobileChatViewport, 60);
    setTimeout(updateMobileChatViewport, 250);
    setTimeout(scrollChatToBottom, 300);
  });
  chatInput.addEventListener('blur', () => {
    setTimeout(updateMobileChatViewport, 60);
    setTimeout(updateMobileChatViewport, 250);
  });

  const openChat = (initialText = '') => {
    chatWindow.classList.remove('hidden');
    widgetContainer.classList.add('chat-opened');
    triggerBtn.classList.remove('glow-pulse-active');
    
    if (window.innerWidth <= 640) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      updateMobileChatViewport();
    }
    
    setTimeout(() => {
      chatWindow.style.transform = 'scale(1)';
      chatWindow.style.opacity = '1';
      
      if (initialText) {
        startChatSession(initialText);
      } else if (isChatStarted && window.innerWidth > 640) {
        chatInput.focus();
      }
      scrollChatToBottom();
    }, 10);
    triggerBtn.style.transform = 'scale(0) rotate(180deg)';
    triggerBtn.style.opacity = '0';
  };

  triggerBtn.addEventListener('click', () => {
    openChat();
  });

  const closeChat = () => {
    chatWindow.style.transform = 'scale(0.95)';
    chatWindow.style.opacity = '0';
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    setTimeout(() => {
      chatWindow.classList.add('hidden');
      widgetContainer.classList.remove('chat-opened');
      chatWindow.style.height = '';
      chatWindow.style.top = '';
      chatWindow.style.bottom = '';
      chatWindow.style.left = '';
      chatWindow.style.right = '';
      chatWindow.style.width = '';
      triggerBtn.classList.add('glow-pulse-active');
      triggerBtn.style.transform = 'scale(1) rotate(0deg)';
      triggerBtn.style.opacity = '1';
    }, 300);
  };

  closeBtn.addEventListener('click', closeChat);

  // Restart chat session
  const restartChat = () => {
    sessionId = 'session_' + Math.random().toString(36).substring(2, 15);
    isChatStarted = false;
    chatMessages.innerHTML = '';
    chatMessages.classList.add('hidden');
    chatForm.classList.add('hidden');
    startScreen.classList.remove('hidden');
    chatInput.value = '';
  };

  if (restartBtn) {
    restartBtn.addEventListener('click', restartChat);
  }

  window.openAIChat = openChat;
  window.closeAIChat = closeChat;

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && widgetContainer.classList.contains('chat-opened')) {
      closeChat();
    }
  });

  // Start chat session with n8n agent
  const startChatSession = async (messageText = 'დაწყება') => {
    if (isChatStarted) return;
    isChatStarted = true;

    startScreen.classList.add('hidden');
    chatMessages.classList.remove('hidden');
    chatForm.classList.remove('hidden');

    await sendMessageToN8n(messageText);

    if (window.innerWidth > 640) {
      chatInput.focus();
    }
  };

  // 'დაწყება' Button click handler
  startBtn.addEventListener('click', () => {
    startChatSession('დაწყება');
  });

  // Send message to n8n Webhook
  const sendMessageToN8n = async (userMessage) => {
    if (!userMessage) return;

    // Append User Message to UI
    const userMessageHTML = `
      <div class="flex flex-col gap-1 max-w-[85%] self-end items-end animate-fade-in">
        <div class="bg-gradient-to-r from-[#1C3D63] to-[#254F7F] text-[#FAF7F2] border border-[#1C3D63] px-4 py-2.5 rounded-2xl rounded-tr-none text-sm font-medium leading-relaxed shadow-[0_4px_12px_rgba(28,61,99,0.18)]">
          ${escapeHtml(userMessage)}
        </div>
        <span class="text-[9px] text-[#1C3D63] font-bold uppercase tracking-wider pr-1">თქვენ</span>
      </div>
    `;
    chatMessages.insertAdjacentHTML('beforeend', userMessageHTML);
    scrollChatToBottom();

    // Append typing indicator
    const typingIndicatorId = 'typing-' + Date.now();
    const typingHTML = `
      <div id="${typingIndicatorId}" class="flex flex-col gap-1 max-w-[80%] self-start animate-fade-in">
        <div class="bg-[#FFFFFF] border border-[#D8C4B6] text-[#222222] px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
          <div class="chat-typing-dots">
            <span class="chat-typing-dot"></span>
            <span class="chat-typing-dot"></span>
            <span class="chat-typing-dot"></span>
          </div>
        </div>
        <span class="text-[9px] text-[#1C3D63] font-bold uppercase tracking-wider pl-1">IDC ასისტენტი</span>
      </div>
    `;
    chatMessages.insertAdjacentHTML('beforeend', typingHTML);
    scrollChatToBottom();

    try {
      let botResponseText = 'სამწუხაროდ, კავშირის შეცდომაა. გთხოვთ სცადოთ მოგვიანებით.';

      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          sessionId: sessionId,
          sourceUrl: window.location.href
        })
      });

      if (response.ok) {
        const data = await response.json();
        botResponseText = data.output || data.response || data.text || (typeof data === 'string' ? data : JSON.stringify(data));
      } else {
        botResponseText = 'n8n სერვერის პასუხი შეფერხდა. გთხოვთ სცადოთ ხელახლა.';
      }

      // Remove typing indicator
      const typingEl = document.getElementById(typingIndicatorId);
      if (typingEl) typingEl.remove();

      // Append Bot Response
      const botMessageHTML = `
        <div class="flex flex-col gap-1 max-w-[85%] self-start animate-fade-in">
          <div class="flex items-center gap-2 pl-1 mb-0.5">
            <div class="w-4 h-4 rounded bg-[#1C3D63] border border-[#E0AC6B]/80 p-0.5 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="IDC" class="w-full h-full object-contain" />
            </div>
            <span class="text-[9px] text-[#1C3D63] font-bold uppercase tracking-wider">IDC ასისტენტი</span>
          </div>
          <div class="bg-[#FFFFFF] border border-[#D8C4B6] text-[#222222] px-4 py-3 rounded-2xl rounded-tl-none text-sm font-medium leading-relaxed shadow-sm">
            ${parseMarkdown(botResponseText)}
          </div>
        </div>
      `;
      chatMessages.insertAdjacentHTML('beforeend', botMessageHTML);
      scrollChatToBottom();

    } catch (err) {
      console.error('n8n integration error:', err);
      const typingEl = document.getElementById(typingIndicatorId);
      if (typingEl) typingEl.remove();

      const errorMessageHTML = `
        <div class="flex flex-col gap-1 max-w-[85%] self-start animate-fade-in text-red-600">
          <div class="bg-red-50 border border-red-200 px-4 py-3 rounded-2xl rounded-tl-none text-sm font-medium leading-relaxed shadow-sm">
            კავშირი ვერ დამყარდა n8n სერვერთან. გთხოვთ შეამოწმოთ სერვერის სტატუსი.
          </div>
          <span class="text-[9px] text-red-500 font-bold uppercase tracking-wider pl-1">სისტემური შეცდომა</span>
        </div>
      `;
      chatMessages.insertAdjacentHTML('beforeend', errorMessageHTML);
      scrollChatToBottom();
    }
  };

  // Form submit (User sends subsequent messages)
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = chatInput.value.trim();
    if (!userMessage) return;

    chatInput.value = '';
    await sendMessageToN8n(userMessage);
  });

  function scrollChatToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
  }

  function parseMarkdown(text) {
    if (typeof text !== 'string') return '';
    let html = escapeHtml(text);
    
    // Bold: **text** to <strong>text</strong>
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[#1C3D63]">$1</strong>');
    
    // Links: [Text](URL) to styled <a>
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="inline-flex items-center gap-0.5 text-[#1C3D63] hover:text-[#E0AC6B] underline decoration-[#E0AC6B]/50 transition-all font-semibold">$1<span class="material-symbols-outlined text-[10px] inline-block align-middle ml-0.5">arrow_outward</span></a>');
    
    // Bullet points: • or * to clean list items
    html = html.replace(/^[•*]\s*(.+)$/gm, '<div class="flex items-start gap-1.5 my-1"><span class="text-[#E0AC6B] text-xs leading-5">•</span><span>$1</span></div>');

    // Newlines to breaks
    html = html.replace(/\n/g, '<br/>');
    
    return html;
  }
}

/* ==========================================================================
   12. Visitor Counter Functionality
   ========================================================================== */
function initVisitorCounter() {
  const visitorCountEl = document.getElementById('visitor-count');
  if (visitorCountEl) {
    visitorCountEl.textContent = '1,280';
  }
}

/* ==========================================================================
   13. Global Form Auto-Fill & LocalStorage Persistence (Cross-Form Sync)
   ========================================================================== */
export function getUnifiedUserData() {
  let firstName = localStorage.getItem('idc_user_firstname') || localStorage.getItem('user_first_name') || '';
  let lastName = localStorage.getItem('idc_user_lastname') || localStorage.getItem('user_last_name') || '';
  let fullName = localStorage.getItem('idc_user_fullname') || '';
  let phone = localStorage.getItem('idc_user_phone') || localStorage.getItem('user_phone') || '';
  let birthDate = localStorage.getItem('idc_user_birthdate') || '';
  let birthTime = localStorage.getItem('idc_user_birthtime') || '';
  let email = localStorage.getItem('idc_user_email') || '';

  // Check saved_profiles (from cosmic / balance models) if any key is missing
  if (!fullName || !phone || !birthDate) {
    try {
      const stored = localStorage.getItem('saved_profiles');
      if (stored) {
        const list = JSON.parse(stored);
        if (Array.isArray(list) && list.length > 0) {
          const p = list[0];
          if (!firstName && p.name) firstName = p.name;
          if (!lastName && p.surname) lastName = p.surname;
          if (!phone && p.phone) phone = p.phone;
          if (!birthDate && p.year && p.month && p.day) {
            birthDate = `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
          }
          if (!birthTime && p.birthTime) birthTime = p.birthTime;
        }
      }
    } catch (e) {}
  }

  // Synthesize fullName <-> firstName + lastName
  if (!fullName && (firstName || lastName)) {
    fullName = `${firstName} ${lastName}`.trim();
  } else if (fullName && (!firstName || !lastName)) {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length > 1) {
      if (!firstName) firstName = parts[0];
      if (!lastName) lastName = parts.slice(1).join(' ');
    } else if (parts.length === 1 && !firstName) {
      firstName = parts[0];
    }
  }

  return { firstName, lastName, fullName, phone, birthDate, birthTime, email };
}

export function saveUnifiedUserData(data) {
  if (!data) return;
  
  if (data.fullName) {
    const fn = data.fullName.trim();
    localStorage.setItem('idc_user_fullname', fn);
    const parts = fn.split(/\s+/);
    if (parts.length > 1) {
      localStorage.setItem('idc_user_firstname', parts[0]);
      localStorage.setItem('user_first_name', parts[0]);
      localStorage.setItem('idc_user_lastname', parts.slice(1).join(' '));
      localStorage.setItem('user_last_name', parts.slice(1).join(' '));
    } else if (parts.length === 1) {
      localStorage.setItem('idc_user_firstname', parts[0]);
      localStorage.setItem('user_first_name', parts[0]);
    }
  }

  if (data.firstName) {
    const f = data.firstName.trim();
    localStorage.setItem('idc_user_firstname', f);
    localStorage.setItem('user_first_name', f);
  }

  if (data.lastName) {
    const l = data.lastName.trim();
    localStorage.setItem('idc_user_lastname', l);
    localStorage.setItem('user_last_name', l);
  }

  if (data.firstName || data.lastName) {
    const first = data.firstName || localStorage.getItem('idc_user_firstname') || '';
    const last = data.lastName || localStorage.getItem('idc_user_lastname') || '';
    const combined = `${first} ${last}`.trim();
    if (combined) {
      localStorage.setItem('idc_user_fullname', combined);
    }
  }

  if (data.phone) {
    const p = data.phone.trim();
    localStorage.setItem('idc_user_phone', p);
    localStorage.setItem('user_phone', p);
  }

  if (data.birthDate) {
    localStorage.setItem('idc_user_birthdate', data.birthDate.trim());
  }

  if (data.birthTime) {
    localStorage.setItem('idc_user_birthtime', data.birthTime.trim());
  }

  if (data.email) {
    localStorage.setItem('idc_user_email', data.email.trim());
  }
}

function initFormPersistence() {
  const populateFields = () => {
    const data = getUnifiedUserData();

    document.querySelectorAll('input, select, textarea').forEach(el => {
      // Don't overwrite if element already has a user-entered value
      if (el.value && el.value.trim() !== '') return;
      if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button' || el.type === 'radio' || el.type === 'checkbox') return;

      const id = (el.id || '').toLowerCase();
      const name = (el.name || '').toLowerCase();
      const placeholder = (el.placeholder || '').toLowerCase();
      const key = `${id} ${name} ${placeholder}`;

      // 1. Full Name fields (e.g. reg-name, booking-client-name, name="full_name", etc.)
      const isFullName = id === 'reg-name' || id === 'booking-client-name' || name === 'full_name' || name === 'client_name' ||
        key.includes('fullname') || key.includes('full-name') || key.includes('full_name') ||
        (key.includes('სახელი') && key.includes('გვარი'));

      if (isFullName) {
        if (data.fullName) {
          el.value = data.fullName;
        }
        return;
      }

      // 2. First Name fields (e.g. name="first_name", id="profile-name", placeholder="სახელი")
      const isFirstName = name === 'first_name' || name === 'firstname' || id === 'profile-name' ||
        id === 'first_name' || id === 'first-name' || key.includes('first_name') || key.includes('firstname') ||
        (key.includes('სახელი') && !key.includes('გვარი'));

      if (isFirstName) {
        if (data.firstName) {
          el.value = data.firstName;
        }
        return;
      }

      // 3. Last Name fields (e.g. name="last_name", id="profile-surname", placeholder="გვარი")
      const isLastName = name === 'last_name' || name === 'lastname' || id === 'profile-surname' ||
        id === 'last_name' || id === 'last-name' || key.includes('last_name') || key.includes('lastname') ||
        key.includes('გვარი') || key.includes('surname');

      if (isLastName) {
        if (data.lastName) {
          el.value = data.lastName;
        }
        return;
      }

      // 4. Phone fields (e.g. name="phone", id="reg-phone", id="profile-phone", id="booking-client-phone")
      const isPhone = el.type === 'tel' || name === 'phone' || id === 'reg-phone' || id === 'profile-phone' ||
        id === 'booking-client-phone' || key.includes('phone') || key.includes('ტელ') || key.includes('mobile');

      if (isPhone) {
        if (data.phone) {
          el.value = data.phone;
        }
        return;
      }

      // 5. Date of Birth fields (e.g. id="reg-dob", name="birth_date", etc.)
      const isBirthDate = id === 'reg-dob' || name === 'birth_date' || name === 'birthdate' ||
        key.includes('birthdate') || key.includes('birth_date') || key.includes('დაბადებ');

      if (isBirthDate) {
        if (data.birthDate) {
          el.value = data.birthDate;
        }
        return;
      }

      // 6. Email fields
      const isEmail = el.type === 'email' || key.includes('email') || key.includes('mail') || key.includes('ფოსტა');
      if (isEmail) {
        if (data.email) {
          el.value = data.email;
        }
        return;
      }
    });
  };

  // Populate immediately on init & retry as dynamic elements render
  populateFields();
  setTimeout(populateFields, 100);
  setTimeout(populateFields, 300);
  setTimeout(populateFields, 800);

  // Global listener: Save input values into unified storage as user types or changes fields
  const handleInputChange = (e) => {
    const el = e.target;
    if (!el || !el.tagName || !['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return;
    if (el.type === 'password' || el.type === 'submit' || el.type === 'button') return;

    const val = el.value ? el.value.trim() : '';
    if (!val) return;

    const id = (el.id || '').toLowerCase();
    const name = (el.name || '').toLowerCase();
    const placeholder = (el.placeholder || '').toLowerCase();
    const key = `${id} ${name} ${placeholder}`;

    if (id === 'reg-name' || id === 'booking-client-name' || name === 'full_name' || name === 'client_name' ||
        (key.includes('სახელი') && key.includes('გვარი'))) {
      saveUnifiedUserData({ fullName: val });
    } else if (name === 'first_name' || id === 'profile-name' || (key.includes('სახელი') && !key.includes('გვარი'))) {
      saveUnifiedUserData({ firstName: val });
    } else if (name === 'last_name' || id === 'profile-surname' || key.includes('გვარი') || key.includes('surname')) {
      saveUnifiedUserData({ lastName: val });
    } else if (el.type === 'tel' || key.includes('phone') || key.includes('ტელ')) {
      saveUnifiedUserData({ phone: val });
    } else if (id === 'reg-dob' || key.includes('birthdate') || key.includes('birth_date') || key.includes('დაბადებ')) {
      saveUnifiedUserData({ birthDate: val });
    } else if (el.type === 'email' || key.includes('email') || key.includes('mail')) {
      saveUnifiedUserData({ email: val });
    }
  };

  document.addEventListener('input', handleInputChange);
  document.addEventListener('change', handleInputChange);

  // Re-populate when booking modal or any interactive accordion/step opens
  document.addEventListener('click', (e) => {
    if (e.target && (
      e.target.classList.contains('booking-btn') || 
      e.target.closest('.booking-btn') || 
      e.target.id === 'modal-booking-next' ||
      e.target.closest('#booking-modal-form')
    )) {
      setTimeout(populateFields, 50);
      setTimeout(populateFields, 200);
    }
  });
}

/* ==========================================================================
   Hero Section Feather Frame Slider Functionality
   ========================================================================== */
function initHeroSlider() {
  const slider = document.getElementById('hero-slider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.slider-slide');
  const dots = document.querySelectorAll('.slider-dot');
  const prevBtn = document.getElementById('slider-prev-btn');
  const nextBtn = document.getElementById('slider-next-btn');
  if (!slides || slides.length === 0) return;

  let currentIndex = 0;
  let timer = null;
  const intervalTime = 4500;

  function showSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    currentIndex = index;

    slides.forEach((slide, i) => {
      if (i === currentIndex) {
        slide.classList.remove('opacity-0', 'pointer-events-none', 'z-0');
        slide.classList.add('opacity-100', 'z-10');
      } else {
        slide.classList.remove('opacity-100', 'z-10');
        slide.classList.add('opacity-0', 'pointer-events-none', 'z-0');
      }
    });

    dots.forEach((dot, i) => {
      if (i === currentIndex) {
        dot.classList.remove('w-2', 'bg-white/70');
        dot.classList.add('w-7', 'bg-[#E0AC6B]');
      } else {
        dot.classList.remove('w-7', 'bg-[#E0AC6B]');
        dot.classList.add('w-2', 'bg-white/70');
      }
    });
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  function startAutoPlay() {
    stopAutoPlay();
    timer = setInterval(nextSlide, intervalTime);
  }

  function stopAutoPlay() {
    if (timer) clearInterval(timer);
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      nextSlide();
      startAutoPlay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prevSlide();
      startAutoPlay();
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(dot.getAttribute('data-index') || '0', 10);
      showSlide(idx);
      startAutoPlay();
    });
  });

  // Touch Swipe for Mobile
  let touchStartX = 0;
  let touchEndX = 0;
  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    stopAutoPlay();
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 45) {
      nextSlide();
    } else if (touchEndX - touchStartX > 45) {
      prevSlide();
    }
    startAutoPlay();
  }, { passive: true });

  slider.addEventListener('mouseenter', stopAutoPlay);
  slider.addEventListener('mouseleave', startAutoPlay);

  // Keyboard Arrow Keys Navigation (ArrowLeft / ArrowRight)
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable) {
      return;
    }
    if (e.key === 'ArrowRight') {
      nextSlide();
      startAutoPlay();
    } else if (e.key === 'ArrowLeft') {
      prevSlide();
      startAutoPlay();
    }
  });

  showSlide(0);
  startAutoPlay();
}

/* ==========================================================================
   16. Horizontal Switcher Bar Wheel & Drag Smooth Scrolling
   ========================================================================== */
function initHorizontalSwitcher() {
  const bars = document.querySelectorAll('.horizontal-switcher-bar');
  bars.forEach(bar => {
    // Mouse wheel horizontal scrolling
    bar.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        bar.scrollBy({ left: e.deltaY * 2.5, behavior: 'smooth' });
      }
    }, { passive: false });

    // Click & Drag horizontal scrolling
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    bar.addEventListener('mousedown', (e) => {
      isDown = true;
      bar.classList.add('cursor-grabbing');
      startX = e.pageX - bar.offsetLeft;
      scrollLeft = bar.scrollLeft;
    });

    const stopDrag = () => {
      isDown = false;
      bar.classList.remove('cursor-grabbing');
    };

    bar.addEventListener('mouseleave', stopDrag);
    bar.addEventListener('mouseup', stopDrag);

    bar.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - bar.offsetLeft;
      const walk = (x - startX) * 1.8;
      bar.scrollLeft = scrollLeft - walk;
    });

    // Arrow controls (if present in wrapper)
    const wrapper = bar.closest('.switcher-wrapper') || bar.parentElement;
    if (wrapper) {
      const prevBtn = wrapper.querySelector('.switcher-btn-prev');
      const nextBtn = wrapper.querySelector('.switcher-btn-next');
      if (prevBtn) {
        prevBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          bar.scrollBy({ left: -260, behavior: 'smooth' });
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          bar.scrollBy({ left: 260, behavior: 'smooth' });
        });
      }
    }

    // Ensure initial alignment at start without any involuntary jumping
    bar.scrollLeft = 0;
  });
}


