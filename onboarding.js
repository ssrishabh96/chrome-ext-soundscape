// SoundScape — Onboarding Script

let currentStep = 1;
const totalSteps = 3;

function nextStep() {
  if (currentStep >= totalSteps) return;
  document.getElementById(`step${currentStep}`).classList.remove('active');
  currentStep++;
  document.getElementById(`step${currentStep}`).classList.add('active');
  updateDots();
}

function goToStep(step) {
  document.getElementById(`step${currentStep}`).classList.remove('active');
  currentStep = step;
  document.getElementById(`step${currentStep}`).classList.add('active');
  updateDots();
}

function updateDots() {
  document.querySelectorAll('.dot').forEach(dot => {
    const s = parseInt(dot.dataset.step);
    dot.classList.toggle('active', s === currentStep);
  });
}

function finishOnboarding() {
  // Mark onboarding complete
  chrome.storage.local.set({ onboarded: true });

  // Open the side panel in a new tab
  window.close();
}

// Dot clicks
document.querySelectorAll('.dot').forEach(dot => {
  dot.addEventListener('click', () => {
    goToStep(parseInt(dot.dataset.step));
  });
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'Enter') {
    if (currentStep < totalSteps) {
      nextStep();
    } else {
      finishOnboarding();
    }
  } else if (e.key === 'ArrowLeft' && currentStep > 1) {
    goToStep(currentStep - 1);
  }
});
