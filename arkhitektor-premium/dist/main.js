const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(next) {
  tabs.forEach(tab => {
    const active = tab === next;
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    const options = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(options, event.key)) return;
    event.preventDefault();
    const next = tabs[(options[event.key] + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});
const reviews = [...document.querySelectorAll('.review blockquote')];
let current = 0;
document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
  reviews[current].hidden = true;
  current = (current + Number(button.dataset.step) + reviews.length) % reviews.length;
  reviews[current].hidden = false;
  document.getElementById('review-counter').textContent = (current + 1) + ' / ' + reviews.length;
}));
const dialog = document.querySelector('dialog');
const enlarged = dialog.querySelector('img');
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  enlarged.src = button.dataset.photo;
  enlarged.alt = button.dataset.caption;
  dialog.showModal();
}));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(element => {
    if (element.getBoundingClientRect().top > innerHeight) element.classList.add('pending');
    observer.observe(element);
  });
}
