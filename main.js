const commissionDialog = document.querySelector('.commission-dialog');
const commissionForm = document.querySelector('#commission-form');
const workGrid = document.querySelector('.work-grid');
const workCards = [];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const emptyState = document.querySelector('.empty-state');
const lightboxDialog = document.querySelector('.lightbox-dialog');
const lightboxImage = lightboxDialog.querySelector('.lightbox-image');
const imageExtensions = ['png', 'jpg', 'jpeg', 'webp'];
let activeFilter = 'all';
let activeGalleryCards = [];
let activeWorkIndex = 0;

for (const category of ['chibi', 'realistic']) {
  for (let index = 1; index <= 6; index += 1) {
    const card = document.createElement('button');
    const imageFrame = document.createElement('span');
    const image = document.createElement('img');
    const imageNumber = String(index).padStart(2, '0');

    card.className = 'work-card';
    card.type = 'button';
    card.dataset.category = category;
    card.hidden = true;
    imageFrame.className = 'work-image';
    image.dataset.imageBase = `works/${category}/${imageNumber}`;
    image.alt = `${category === 'chibi' ? 'Q版' : '正比插圖'}作品 ${index}`;
    imageFrame.append(image);
    card.append(imageFrame);
    workGrid.append(card);
    workCards.push(card);
  }
}

function updateGallery() {
  let visibleCount = 0;
  activeGalleryCards = [];

  for (const card of workCards) {
    const isVisible = card.dataset.ready === 'true'
      && (activeFilter === 'all' || card.dataset.category === activeFilter);
    card.hidden = !isVisible;
    visibleCount += Number(isVisible);
    if (isVisible) activeGalleryCards.push(card);
  }

  emptyState.hidden = visibleCount > 0;
}

function showWork(index) {
  activeWorkIndex = (index + activeGalleryCards.length) % activeGalleryCards.length;
  const thumbnail = activeGalleryCards[activeWorkIndex].querySelector('img');
  lightboxImage.src = thumbnail.currentSrc || thumbnail.src;
  lightboxImage.alt = thumbnail.alt;
}

function loadLocalImage(image, onLoaded) {
  let extensionIndex = 0;

  const tryNextExtension = () => {
    if (extensionIndex >= imageExtensions.length) {
      onLoaded(false);
      return;
    }

    image.onerror = tryNextExtension;
    image.onload = () => onLoaded(true);
    image.src = `${image.dataset.imageBase}.${imageExtensions[extensionIndex]}`;
    extensionIndex += 1;
  };

  tryNextExtension();
}

for (const card of workCards) {
  const image = card.querySelector('img');
  loadLocalImage(image, (isLoaded) => {
    if (isLoaded) {
      card.dataset.ready = 'true';
      card.addEventListener('click', () => {
        showWork(activeGalleryCards.indexOf(card));
        lightboxDialog.showModal();
      });
    } else {
      card.remove();
    }

    updateGallery();
  });
}

for (const image of document.querySelectorAll('[data-image-base^="works/featured/"]')) {
  loadLocalImage(image, (isLoaded) => {
    if (isLoaded) {
      image.hidden = false;
      image.parentElement.classList.add('has-image');
    } else {
      image.remove();
    }
  });
}

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;

    for (const filterButton of filterButtons) {
      const isActive = filterButton === button;
      filterButton.classList.toggle('is-active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    }

    updateGallery();
  });
}

document.querySelector('[data-close-lightbox]').addEventListener('click', () => lightboxDialog.close());
for (const stepButton of lightboxDialog.querySelectorAll('[data-step]')) {
  stepButton.addEventListener('click', () => showWork(activeWorkIndex + Number(stepButton.dataset.step)));
}
lightboxDialog.addEventListener('click', (event) => {
  if (event.target === lightboxDialog) lightboxDialog.close();
});

document.querySelector('[data-open-commission]').addEventListener('click', () => commissionDialog.showModal());
document.querySelector('[data-close-dialog]').addEventListener('click', () => commissionDialog.close());
commissionDialog.addEventListener('click', (event) => {
  if (event.target === commissionDialog) commissionDialog.close();
});

commissionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(commissionForm);
  const subject = encodeURIComponent(`插畫委託洽詢｜${formData.get('name')}`);
  const body = encodeURIComponent([
    `稱呼：${formData.get('name')}`,
    `聯絡信箱：${formData.get('email')}`,
    `委託類型：${formData.get('project')}`,
    '',
    '需求描述：',
    formData.get('details'),
  ].join('\n'));

  window.location.href = `mailto:your@email.com?subject=${subject}&body=${body}`;
  commissionForm.querySelector('.form-note').textContent = '郵件草稿已準備好，請檢查收件地址後寄出。';
});

