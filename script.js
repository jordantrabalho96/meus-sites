const form = document.getElementById("wizardForm");
const steps = Array.from(document.querySelectorAll(".form-step"));
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
let currentStep = 0;

const previewMap = {
  name: "previewName",
  role: "previewRole",
  location: "previewLocation",
  company: "previewCompany",
  results: "previewResults",
  skills: "previewSkills",
  objective: "previewObjective",
};

const defaultPreview = {
  previewName: "Seu nome aqui",
  previewRole: "Cargo desejado",
  previewLocation: "Cidade/Estado",
  previewCompany: "Última empresa",
  previewResults: "Resultados principais aparecerão aqui.",
  previewSkills: "Habilidades principais",
  previewObjective: "Objetivo profissional",
};

const updateStep = () => {
  steps.forEach((step, index) => {
    step.classList.toggle("active", index === currentStep);
  });
  prevBtn.disabled = currentStep === 0;
  nextBtn.textContent = currentStep === steps.length - 1 ? "Finalizar" : "Próximo";
};

const updatePreview = (field, value) => {
  const previewId = previewMap[field];
  if (!previewId) return;
  const previewElement = document.getElementById(previewId);
  previewElement.textContent = value.trim() || defaultPreview[previewId];
};

form.addEventListener("input", (event) => {
  if (event.target.name) {
    updatePreview(event.target.name, event.target.value);
  }
});

nextBtn.addEventListener("click", () => {
  const currentFields = steps[currentStep].querySelectorAll("input, textarea");
  const allValid = Array.from(currentFields).every((field) => field.reportValidity());
  if (!allValid) return;

  if (currentStep < steps.length - 1) {
    currentStep += 1;
    updateStep();
  } else {
    form.reset();
    Object.entries(defaultPreview).forEach(([id, value]) => {
      document.getElementById(id).textContent = value;
    });
    currentStep = 0;
    updateStep();
  }
});

prevBtn.addEventListener("click", () => {
  if (currentStep > 0) {
    currentStep -= 1;
    updateStep();
  }
});

updateStep();
