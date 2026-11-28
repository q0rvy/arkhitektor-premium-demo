
import {readFileSync,writeFileSync} from 'node:fs';
const html = readFileSync('../arkhitektor-premium-demo.html','utf8');
const script = '<script>' + (() => {
  const reviewSort = document.querySelector('#review-sort');
  const first = () => document.querySelector('#review-list article');
  const change = value => {
    reviewSort.value = value;
    reviewSort.dispatchEvent(new Event('change'));
  };
  const newest = first().querySelector('time').dateTime;
  change('oldest');
  const oldest = first().querySelector('time').dateTime;
  change('lowest');
  const low = first().querySelector('.review-stars').textContent;
  change('highest');
  const high = first().querySelector('.review-stars').textContent;
  const more = document.querySelector('#review-more');
  for (let i=0; i<40 && !more.hidden; i++) more.click();
  document.querySelector('[data-book]').click();
  const bookingOpen = document.querySelector('.booking-dialog').open;
  document.querySelector('.booking-dialog .button').click();
  const bookingClosed = !document.querySelector('.booking-dialog').open;
  document.querySelectorAll('.shot')[9].click();
  const gallery = document.querySelector('.gallery-dialog');
  const photoOpen = gallery.open && document.querySelector('#photo-index').textContent === '10 / 10';
  gallery.querySelector('[data-photo-step="1"]').click();
  const next = document.querySelector('#photo-index').textContent === '1 / 10';
  gallery.close();
  const ok = newest > oldest && low === '★☆☆☆☆' && high === '★★★★★'
    && document.querySelectorAll('#review-list article').length === 245 && more.hidden
    && bookingOpen && bookingClosed && photoOpen && next
    && document.querySelectorAll('#price dt').length === 51
    && [...document.querySelectorAll('[href]')].every(link => link.getAttribute('href').startsWith('#'));
  document.body.dataset.demoCheck = ok ? 'pass' : 'fail';
}).toString();
writeFileSync('qa.html',html.replace('</body>',script.replace('<script>', '<script>(') + ')();</script></body>'));

