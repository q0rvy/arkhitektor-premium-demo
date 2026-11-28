
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read = (path) => readFileSync(path,'utf8').replace(/^\uFEFF/, '');
const replace = (html, pattern, value) => {
  if (!pattern.test(html)) throw Error('Template section missing: ' + pattern);
  return html.replace(pattern, () => value);
};
const fontBlocks = [...read('fonts.css').matchAll(/\/\* (cyrillic|latin) \*\/\s*(@font-face\s*\{[^}]+\})/g)]
  .map(([, ,block]) => block).filter(block => !block.includes('font-weight: 600;'));
if (fontBlocks.length !== 6) throw Error('Expected six font subsets, received ' + fontBlocks.length);
const fonts = fontBlocks.map(block => block.replace(/url\((https:\/\/[^)]+)\)/, (_, url) => {
  const bytes = execFileSync('curl.exe',['-fsSL','--max-time','14',url],{windowsHide:true});
  if (bytes.subarray(0,4).toString() !== 'wOF2') throw Error('Invalid font');
  return 'url(data:font/woff2;base64,' + bytes.toString('base64') + ')';
})).join('\n');
const alt = [
  'Вход в барбершоп на бульваре Мира', 'Барберские кресла и рабочие места',
  'Барбер работает ножницами', 'Мастер у зеркала', 'Команда барбершопа',
  'Работа барбера у кресла', 'Уход за бородой', 'Бритьё в барберском кресле',
  'Мастер готовится к стрижке', 'Мужская стрижка, вид сбоку'
];
function photo(file) {
  const bytes = readFileSync(file);
  if (bytes[0] !== 255 || bytes[1] !== 216) throw Error('Invalid JPEG: ' + file);
  return 'data:image/jpeg;base64,' + bytes.toString('base64');
}
const gallery = alt.map((label,i) => '<button class="shot" type="button" aria-label="Открыть фото: ' + label + '"><img src="' + photo('gallery-' + (i + 1) + '.jpg') + '" alt="' + label + '" loading="lazy" decoding="async"><b aria-hidden="true">+</b></button>').join('\n');
const reviews = readdirSync('.').filter(file => /^reviews-\d+\.json$/.test(file))
  .flatMap(file => JSON.parse(read(file)));
if (reviews.length !== 245) throw Error('Wrong review count: ' + reviews.length);
const reviewBoard = '<div class="review-board reveal"><div class="review-controls"><label for="review-sort">Сортировка отзывов</label><select id="review-sort"><option value="newest">Сначала новые</option><option value="oldest">Сначала старые</option><option value="highest">Сначала высокие оценки</option><option value="lowest">Сначала низкие оценки</option></select></div><div id="review-list" class="review-list"></div><div class="review-show"><button type="button" class="outline" id="review-more">Показать ещё</button><small id="review-progress" role="status"></small></div></div>';
const dialogs = '<dialog class="booking-dialog" aria-labelledby="booking-title"><button class="close" data-close type="button" aria-label="Закрыть">×</button><p class="label"><span></span>Онлайн-запись</p><h2 id="booking-title">Это демо сайта</h2><p>Функция выбора времени и онлайн-записи пока недоступна.</p><button class="button" data-close type="button" autofocus>Понятно</button></dialog>'
 + '<dialog class="gallery-dialog" aria-label="Галерея барбершопа"><button class="close" data-close type="button" aria-label="Закрыть фото">×</button><img alt=""><div class="gallery-actions"><button type="button" data-photo-step="-1" aria-label="Предыдущее фото">←</button><span id="photo-index" aria-live="polite"></span><button type="button" data-photo-step="1" aria-label="Следующее фото">→</button></div></dialog>';
let html = read('../arkhitektor-premium/dist/index.html');
const oldCss = read('../arkhitektor-premium/dist/style.css').replace(/^@import[^\n]*\n/, '');
const css = fonts + '\n' + oldCss + '\n' + read('offline.css');
html = replace(html, /<link rel="stylesheet"[^>]*>\s*<script[^>]*><\/script>/,
  '<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src data:; font-src data:; style-src &#39;unsafe-inline&#39;; script-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;"><style>' + css + '</style>');
html = html.replaceAll(/<a class="(outline|button)" href="https:\/\/n372509\.yclients\.ru\/"[^>]*>([^<]+)<\/a>/g,
  (_, style,label) => '<button type="button" class="' + style + '" data-book>' + label + '</button>');
html = html.replaceAll(/<a class="text-link" href="https:\/\/yandex\.ru[^"]*"[^>]*>[^<]+<\/a>/g,'');
html = replace(html, /src="assets\/hero\.jpg"/, 'src="' + photo('hero.jpg') + '"');
html = replace(html, /<div class="menu reveal">[\s\S]+?(?=\s*<\/section>)/, '<div class="menu reveal">' + read('price.html') + '</div>');
html = html.replace('Выберите услугу и удобное время в онлайн-записи.', '51 позиция, от стрижек и ухода до подарочных сертификатов.');
html = replace(html, /<div class="gallery-grid reveal">[\s\S]+?<\/div>/, '<div class="gallery-grid reveal">' + gallery + '</div>');
html = replace(html, /<div class="review reveal">[\s\S]+?(?=\s*<\/section>)/, reviewBoard);
html = html.replace('358 оценок на Яндекс Картах', '358 оценок · 245 отзывов');
html = html.replace('<a href="tel:+79627402020">+7 (962) 740-20-20</a>', '<span class="phone">+7 (962) 740-20-20</span>');
html = replace(html, /<span>Демо сайта · <a[\s\S]*?<\/a><\/span>/, '<span>Демо сайта</span>');
const data = JSON.stringify(reviews).replaceAll('<','\\u003c');
const licenses = ['cormorant-OFL.txt','manrope-OFL.txt'].map(read).join('\n\n').replaceAll('--','—');
html = replace(html, /<dialog[\s\S]+?<\/dialog>/,
  dialogs + '\n<!--\n' + licenses + '\n-->\n<script type="application/json" id="review-data">' + data + '</script><script>' + read('offline.js') + '</script>');
if (/(?:href|src)="https?:|@import|tel:/i.test(html.replace(/address a\[href\^="tel:"\]/g,''))) throw Error('Unexpected external link or asset');
writeFileSync('../arkhitektor-premium-demo.html',html);
console.log(JSON.stringify({reviews:reviews.length,services:(html.match(/<dt>/g)||[]).length,photos:(html.match(/class="shot"/g)||[]).length,bookingButtons:(html.match(/data-book>/g)||[]).length,bytes:Buffer.byteLength(html)}));

