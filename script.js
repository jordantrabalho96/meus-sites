const form = document.getElementById('cvForm');
const preview = document.getElementById('cvPreview');
const templateSelect = document.getElementById('templateSelect');
const themeToggle = document.getElementById('themeToggle');
const downloadBtn = document.getElementById('downloadBtn');
const printBtn = document.getElementById('printBtn');
const photoUpload = document.getElementById('photoUpload');
const improveSummaryBtn = document.getElementById('improveSummaryBtn');

const dynamicLists = {
  experience: document.getElementById('experienceList'),
  education: document.getElementById('educationList'),
  projects: document.getElementById('projectsList')
};

let state = {
  fullName: '',
  headline: '',
  email: '',
  phone: '',
  linkedin: '',
  summary: '',
  skills: '',
  languages: '',
  template: 'minimal',
  photo: '',
  experience: [],
  education: [],
  projects: []
};

const createItem = (type, data = {}) => {
  const wrapper = document.createElement('div');
  wrapper.className = 'repeatable-item';

  const fieldsByType = {
    experience: [
      { name: 'role', placeholder: 'Cargo' },
      { name: 'company', placeholder: 'Empresa' },
      { name: 'period', placeholder: 'Período' },
      { name: 'description', placeholder: 'Descrição', tag: 'textarea' }
    ],
    education: [
      { name: 'course', placeholder: 'Curso' },
      { name: 'institution', placeholder: 'Instituição' },
      { name: 'period', placeholder: 'Período' }
    ],
    projects: [
      { name: 'name', placeholder: 'Nome do projeto' },
      { name: 'description', placeholder: 'Descrição', tag: 'textarea' },
      { name: 'link', placeholder: 'Link (opcional)' }
    ]
  };

  wrapper.innerHTML = `<button class="remove-item" type="button" aria-label="Remover item">×</button>`;

  fieldsByType[type].forEach((field) => {
    const input = document.createElement(field.tag === 'textarea' ? 'textarea' : 'input');
    input.placeholder = field.placeholder;
    input.dataset.field = field.name;
    input.value = data[field.name] || '';
    wrapper.appendChild(input);
  });

  wrapper.querySelector('.remove-item').addEventListener('click', () => {
    wrapper.remove();
    syncStateFromForm();
  });

  wrapper.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('input', syncStateFromForm);
  });

  dynamicLists[type].appendChild(wrapper);
};

const collectDynamic = (type) => {
  return [...dynamicLists[type].querySelectorAll('.repeatable-item')].map((item) => {
    const record = {};
    item.querySelectorAll('input, textarea').forEach((input) => {
      record[input.dataset.field] = input.value.trim();
    });
    return record;
  });
};

const renderPreview = () => {
  preview.className = `cv-preview template-${state.template}`;

  const listMarkup = (items, mapper) =>
    items
      .filter((item) => Object.values(item).some((v) => v))
      .map(mapper)
      .join('') || '<p>Sem dados preenchidos.</p>';

  preview.innerHTML = `
    <header class="cv-header">
      <div>
        <h2>${state.fullName || 'Seu nome'}</h2>
        <p><strong>${state.headline || 'Objetivo profissional'}</strong></p>
        <p>${state.email || 'email@exemplo.com'} • ${state.phone || '(00) 00000-0000'}</p>
        <p>${state.linkedin || ''}</p>
      </div>
      ${state.photo ? `<img class="cv-photo" src="${state.photo}" alt="Foto de perfil" />` : ''}
    </header>

    <section class="cv-section">
      <h4>Resumo</h4>
      <p>${state.summary || 'Resumo profissional aparecerá aqui.'}</p>
    </section>

    <section class="cv-section">
      <h4>Experiência</h4>
      ${listMarkup(
        state.experience,
        (x) => `<div class="cv-item"><strong>${x.role || ''}</strong> - ${x.company || ''} <em>${x.period || ''}</em><br/>${x.description || ''}</div>`
      )}
    </section>

    <section class="cv-section">
      <h4>Formação</h4>
      ${listMarkup(
        state.education,
        (x) => `<div class="cv-item"><strong>${x.course || ''}</strong> - ${x.institution || ''} <em>${x.period || ''}</em></div>`
      )}
    </section>

    <section class="cv-section">
      <h4>Habilidades</h4>
      <p>${state.skills || 'Adicione suas habilidades.'}</p>
    </section>

    <section class="cv-section">
      <h4>Idiomas</h4>
      <p>${state.languages || 'Adicione seus idiomas.'}</p>
    </section>

    <section class="cv-section">
      <h4>Projetos</h4>
      ${listMarkup(
        state.projects,
        (x) => `<div class="cv-item"><strong>${x.name || ''}</strong><br/>${x.description || ''} ${x.link ? `<br/><a href="${x.link}">${x.link}</a>` : ''}</div>`
      )}
    </section>
  `;
};

const validateForm = () => {
  let isValid = true;
  form.querySelectorAll('[required]').forEach((input) => {
    const empty = !input.value.trim();
    input.classList.toggle('error', empty);
    if (empty) isValid = false;
  });
  return isValid;
};

const syncStateFromForm = () => {
  const data = new FormData(form);
  Object.keys(state).forEach((key) => {
    if (['experience', 'education', 'projects', 'photo'].includes(key)) return;
    if (data.has(key)) state[key] = data.get(key).toString().trim();
  });

  state.experience = collectDynamic('experience');
  state.education = collectDynamic('education');
  state.projects = collectDynamic('projects');

  saveToStorage();
  renderPreview();
};

const saveToStorage = () => {
  localStorage.setItem('cvStudioData', JSON.stringify(state));
  localStorage.setItem('cvStudioTheme', document.body.classList.contains('dark') ? 'dark' : 'light');
};

const loadFromStorage = () => {
  const saved = localStorage.getItem('cvStudioData');
  const savedTheme = localStorage.getItem('cvStudioTheme');

  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️ Modo claro';
  }

  if (!saved) {
    createItem('experience');
    createItem('education');
    return;
  }

  state = { ...state, ...JSON.parse(saved) };
  Object.entries(state).forEach(([key, value]) => {
    const input = form.elements.namedItem(key);
    if (input && typeof value === 'string') input.value = value;
  });

  ['experience', 'education', 'projects'].forEach((group) => {
    dynamicLists[group].innerHTML = '';
    if (state[group].length) {
      state[group].forEach((item) => createItem(group, item));
    } else if (group !== 'projects') {
      createItem(group);
    }
  });

  templateSelect.value = state.template;
  renderPreview();
};

const downloadPDF = async () => {
  if (!validateForm()) {
    alert('Preencha os campos obrigatórios antes de baixar o PDF.');
    return;
  }

  const canvas = await html2canvas(preview, { scale: 2, useCORS: true });
  const imageData = canvas.toDataURL('image/png');
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const width = 210;
  const height = (canvas.height * width) / canvas.width;
  pdf.addImage(imageData, 'PNG', 0, 0, width, height);
  pdf.save(`${(state.fullName || 'curriculo').replaceAll(' ', '_')}.pdf`);
};

const improveSummary = () => {
  const summaryInput = form.elements.namedItem('summary');
  const text = summaryInput.value.trim();

  if (!text) {
    summaryInput.value = 'Profissional dedicado(a), com foco em resultados, colaboração em equipe e melhoria contínua. Experiência em ambientes dinâmicos e compromisso com excelência.';
  } else {
    summaryInput.value = `${text.replace(/\.$/, '')}. Atuação orientada por metas, comunicação clara e foco na entrega de valor ao negócio.`;
  }

  syncStateFromForm();
};

document.querySelectorAll('[data-add]').forEach((btn) => {
  btn.addEventListener('click', () => {
    createItem(btn.dataset.add);
    syncStateFromForm();
  });
});

form.addEventListener('input', syncStateFromForm);
templateSelect.addEventListener('change', syncStateFromForm);

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️ Modo claro' : '🌙 Modo escuro';
  saveToStorage();
});

photoUpload.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.photo = reader.result.toString();
    saveToStorage();
    renderPreview();
  };
  reader.readAsDataURL(file);
});

improveSummaryBtn.addEventListener('click', improveSummary);
downloadBtn.addEventListener('click', downloadPDF);
printBtn.addEventListener('click', () => window.print());

loadFromStorage();
syncStateFromForm();
