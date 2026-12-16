const projectGrid = document.querySelector('#projectGrid');
const projectStatus = document.querySelector('#projectStatus');
const projectModal = document.querySelector('#projectModal');
let lastFocusedElement = null;

function safeUrl(value, fallback = '#') {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  try {
    const parsed = new URL(value, window.location.href);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : fallback;
  } catch {
    return fallback;
  }
}

function makeProjectCard(project) {
  const categoryValue = String(project.category || 'static');
  const article = document.createElement('article');
  article.className = 'project-card reveal';
  article.dataset.category = categoryValue;

  article.dataset.tech = project.tech || '';
  article.dataset.link = project.link && project.link !== '#' ? safeUrl(project.link) : '';
  const visual = document.createElement('div');
  visual.className = 'project-card__visual';
  visual.setAttribute('aria-hidden', 'true');
  const symbol = document.createElement('span');
  symbol.textContent = (project.title || 'WORK').split(/\s+/).slice(0, 2).map((word) => word.slice(0, 1)).join('').toUpperCase();
  visual.appendChild(symbol);

  const content = document.createElement('div');
  content.className = 'project-card__body';
  const category = document.createElement('p');
  category.className = 'project-card__meta';
  category.textContent = categoryValue.replaceAll('-', ' ').toUpperCase();
  const title = document.createElement('h2');
  title.textContent = project.title || 'Untitled project';
  const description = document.createElement('p');
  description.textContent = project.description || '';
  const tech = document.createElement('p');
  tech.className = 'project-card__tech';
  tech.textContent = project.tech || '';
  content.append(category, title, description, tech);
  const projectUrl = safeUrl(project.link);
  if (project.link && project.link !== '#' && projectUrl !== '#') {
    const link = document.createElement('a');
    link.className = 'project-external-link';
    link.href = projectUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'View project';
    content.appendChild(link);
  }
  const preview = document.createElement('button');
  preview.className = 'project-preview';
  preview.type = 'button';
  preview.dataset.preview = '';
  preview.textContent = 'Preview details';
  content.appendChild(preview);

  article.append(visual, content);
  return article;
}

function applyProjectFilter(filter) {
  const cards = [...projectGrid.querySelectorAll('.project-card')];
  let visible = 0;
  cards.forEach((card) => {
    const matches = filter === 'all' || card.dataset.category === filter;
    card.hidden = !matches;
    if (matches) visible += 1;
  });
  projectStatus.textContent = visible ? `${visible} project${visible === 1 ? '' : 's'} shown.` : 'No projects in this category yet.';
}

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    applyProjectFilter(button.dataset.filter);
  });
});

function openProjectModal(card, trigger) {
  lastFocusedElement = trigger;
  const category = card.querySelector('.project-card__meta');
  const title = card.querySelector('h2');
  const paragraphs = card.querySelectorAll('.project-card__body > p:not(.project-card__meta):not(.project-card__tech)');
  const modalVisual = document.querySelector('#modalVisual');
  modalVisual.replaceChildren();
  const visualText = document.createElement('span');
  visualText.textContent = card.querySelector('.project-card__visual')?.textContent || 'WORK';
  modalVisual.appendChild(visualText);
  document.querySelector('#modalCategory').textContent = category?.textContent || '';
  document.querySelector('#modalTitle').textContent = title?.textContent || '';
  document.querySelector('#modalDescription').textContent = [...paragraphs].map((item) => item.textContent).join(' ');
  document.querySelector('#modalTech').textContent = card.dataset.tech ? `TECH: ${card.dataset.tech}` : '';

  const cardLink = card.querySelector('a[href]');
  const modalLink = document.querySelector('#modalLink');
  const projectLink = cardLink?.href || card.dataset.link;
  if (projectLink && projectLink !== '#' && safeUrl(projectLink) !== '#') {
    modalLink.href = safeUrl(projectLink);
    modalLink.hidden = false;
  } else {
    modalLink.hidden = true;
  }

  projectModal.hidden = false;
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  projectModal.querySelector('.portfolio-modal__dialog').focus();
}

function closeProjectModal() {
  if (projectModal.hidden) return;
  projectModal.hidden = true;
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  lastFocusedElement?.focus();
}

projectGrid.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-preview]');
  if (!trigger) return;
  const card = trigger.closest('.project-card');
  if (card) openProjectModal(card, trigger);
});

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', closeProjectModal);
});
document.addEventListener('keydown', (event) => {
  if (projectModal.hidden) return;
  if (event.key === 'Escape') {
    closeProjectModal();
    return;
  }
  if (event.key === 'Tab') {
    const focusable = [...projectModal.querySelectorAll('button:not([hidden]):not([tabindex="-1"]), a[href]:not([hidden])')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) {
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

async function loadProjects() {
  try {
    const response = await fetch('/api/projects', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Project service is unavailable.');
    const projects = await response.json();
    if (!Array.isArray(projects) || projects.length === 0) return;
    projectGrid.replaceChildren(...projects.map(makeProjectCard));
    window.observeReveals?.(projectGrid);
    window.enableCardTilt?.(projectGrid);
    const activeFilter = document.querySelector('[data-filter].active')?.dataset.filter || 'all';
    applyProjectFilter(activeFilter);
  } catch {
    // Keep the authored static project visible on static hosts or when the API is offline.
  }
}

applyProjectFilter('all');
loadProjects();

