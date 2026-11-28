
const booking = document.querySelector('.booking-dialog');
document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => booking.showModal()));
const photo = document.querySelector('.gallery-dialog');
const shots = [...document.querySelectorAll('.shot')];
const photoImage = photo.querySelector('img');
let currentPhoto = 0;
function showPhoto(index) {
  currentPhoto = (index + shots.length) % shots.length;
  const image = shots[currentPhoto].querySelector('img');
  photoImage.src = image.src;
  photoImage.alt = image.alt;
  photo.querySelector('#photo-index').textContent = (currentPhoto + 1) + ' / ' + shots.length;
}
shots.forEach((shot, index) => shot.addEventListener('click', () => {
  showPhoto(index);
  photo.showModal();
}));
photo.querySelectorAll('[data-photo-step]').forEach(button => button.addEventListener('click', () => showPhoto(currentPhoto + Number(button.dataset.photoStep))));
photo.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});
const reviews = JSON.parse(document.getElementById('review-data').textContent);
const reviewList = document.getElementById('review-list');
const reviewSort = document.getElementById('review-sort');
const more = document.getElementById('review-more');
const progress = document.getElementById('review-progress');
const pageSize = 8;
const formatDate = new Intl.DateTimeFormat('ru-RU', {day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Moscow'});
const byDate = (a,b) => b.date.localeCompare(a.date);
const order = {
  newest: byDate,
  oldest: (a,b) => byDate(b,a),
  highest: (a,b) => b.rating - a.rating || byDate(a,b),
  lowest: (a,b) => a.rating - b.rating || byDate(a,b)
};
let ordered = [];
let shown = 0;
function appendReviews() {
  const batch = document.createDocumentFragment();
  for (const review of ordered.slice(shown, shown + pageSize)) {
    const card = document.createElement('article');
    const head = document.createElement('div');
    head.className = 'review-head';
    const author = document.createElement('strong');
    author.textContent = review.name;
    const date = document.createElement('time');
    date.dateTime = review.date;
    date.textContent = formatDate.format(new Date(review.date));
    head.append(author, date);
    const stars = document.createElement('p');
    stars.className = 'review-stars';
    stars.setAttribute('aria-label', 'Оценка ' + review.rating + ' из 5');
    stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    const body = document.createElement('p');
    body.textContent = review.text;
    card.append(head, stars, body);
    batch.append(card);
  }
  shown = Math.min(shown + pageSize, ordered.length);
  reviewList.append(batch);
  progress.textContent = 'Показано ' + shown + ' из ' + ordered.length;
  more.hidden = shown >= ordered.length;
}
function resetReviews() {
  ordered = [...reviews].sort(order[reviewSort.value]);
  shown = 0;
  reviewList.replaceChildren();
  appendReviews();
}
more.addEventListener('click', appendReviews);
reviewSort.addEventListener('change', resetReviews);
resetReviews();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0 });
  document.querySelectorAll('.reveal').forEach(element => {
    if (element.getBoundingClientRect().top > innerHeight) element.classList.add('pending');
    observer.observe(element);
  });
}

