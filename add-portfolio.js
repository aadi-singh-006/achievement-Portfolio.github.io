// add-portfolio.js — stepper + preview + local save
document.addEventListener('DOMContentLoaded', function(){
  const steps = [...document.querySelectorAll('.step')];
  const stepSections = [...document.querySelectorAll('.form-step')];
  const progressBar = document.getElementById('progressBar');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  let current = 0;

  function updateUI(){
    steps.forEach((s,i)=>{
      s.classList.toggle('active', i===current);
      s.classList.toggle('complete', i<current);
    });
    stepSections.forEach(sec => sec.style.display = (parseInt(sec.dataset.step,10)-1===current) ? 'block' : 'none');
    const pct = (current)/(steps.length-1) * 100;
    progressBar.style.width = pct + '%';
    prevBtn.style.display = current===0 ? 'none' : 'inline-block';
    nextBtn.textContent = (current===steps.length-1) ? 'Submit' : 'Next';       
  }


  // initial
  updateUI();

  prevBtn.addEventListener('click', ()=>{
    if(current>0) current--;
    updateUI();
  });

  nextBtn.addEventListener('click', ()=>{
    if(current < steps.length-1){
      // simple validation examples:
      if(!validateStep(current)) return;
      current++;
      if (current === 4) updateReviewSection();
      updateUI();
    } else {
      if(!validateStep(current)) return;
      // gather data and save to localStorage (demo)
      const data = gatherForm();
      localStorage.setItem("portfolio_submission", JSON.stringify(gatherForm()));
      alert('Portfolio submitted (demo). Data saved in localStorage.');
      // redirect to portfolio or clear
      window.location.href = 'portfolio.html';
    }
  });

  // allow clicking step to jump (optional)
  steps.forEach((s,i)=> s.addEventListener('click', ()=>{ current = i; updateUI(); }));

  // file upload preview
  const fileInput = document.getElementById('fileInput');
  const previews = document.getElementById('previews');
  fileInput.addEventListener('change', function(){
    previews.innerHTML = '';
    const files = Array.from(this.files).slice(0,5);
    files.forEach(file=>{
      if(file.type.startsWith('image/')){
        const img = document.createElement('img');
        img.className = 'preview-thumb';
        img.alt = file.name;
        const reader = new FileReader();
        reader.onload = e => img.src = e.target.result;
        reader.readAsDataURL(file);
        previews.appendChild(img);
      } else {
        const el = document.createElement('div');
        el.textContent = file.name;
        el.style.padding = '8px';
        el.style.background = '#f2f2f2';
        el.style.borderRadius = '8px';
        previews.appendChild(el);
      }
    });
  });

  // small validators for steps (extend as needed)
  function validateStep(stepIndex){
    // step 4 (profile) require email + name
    if(stepIndex===3){
      const email = document.getElementById('email').value.trim();
      const name = document.getElementById('fullname').value.trim();
      if(!email || !name){ alert('Please enter your name and email to continue.'); return false; }
    }
    return true;
  }

  function gatherForm(){
    const type = document.querySelector('input[name="showcaseType"]:checked')?.value || '';
    const template = document.querySelector('input[name="template"]:checked')?.value || '';
    const skills = [...document.querySelectorAll('.skill-input')].map(i=>i.value).filter(Boolean);
    const name = document.getElementById('fullname').value.trim();
    const email = document.getElementById('email').value.trim();
    const files = Array.from(document.getElementById('fileInput').files).map(f=>f.name);
    return { type, template, skills, name, email, files, savedAt:Date.now() };
  }

  // expose gather for debugging
  window.gatherForm = gatherForm;
});

/* ------------ TEMPLATE PREVIEW MODAL LOGIC ------------ */

const templateModal = document.getElementById("templateModal");
const modalClose = document.getElementById("modalClose");
const modalTitle = document.getElementById("modalTitle");
const modalImage = document.getElementById("modalImage");
const modalDesc = document.getElementById("modalDesc");

// Template preview information
const templateInfo = {
  clean: {
    title: "Clean Template",
    img: "https://source.unsplash.com/600x400/?white,minimal", 
    desc: "A modern clean layout showcasing your projects and experience."
  },
  modern: {
    title: "Modern Template",
    img: "https://source.unsplash.com/600x400/?tech,design",
    desc: "Bold, modern sections with strong visual hierarchy and style."
  },
  creative: {
    title: "Creative Template",
    img: "https://source.unsplash.com/600x400/?gradient,abstract",
    desc: "A creative and expressive layout with personality and animations."
  }
};

// When clicking a template, open modal
document.querySelectorAll(".template input").forEach(input => {
  input.addEventListener("click", () => {
    const t = templateInfo[input.value];

    modalTitle.textContent = t.title;
    modalImage.style.backgroundImage = `url('${t.img}')`;
    modalDesc.textContent = t.desc;

    templateModal.style.display = "flex";
  });
});

// Close modal
modalClose.addEventListener("click", () => {
  templateModal.style.display = "none";
});

// Close when clicking outside box
templateModal.addEventListener("click", (e) => {
  if(e.target === templateModal){
    templateModal.style.display = "none";
  }
});

document.querySelectorAll(".template-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const selected = btn.dataset.template;
    localStorage.setItem("selected_template", selected);
    alert(selected.toUpperCase() + " template selected!");
  });
});


// ------- Dynamic Skills + Icons + Auto Suggest ------- //

const skillsList = document.getElementById("skillsList");
const addSkillBtn = document.getElementById("addSkillBtn");

// Mapping icons for skills
const skillIcons = {
  "java": "☕",
  "python": "🐍",
  "react": "⚛",
  "javascript": "🟨",
  "c++": "➕",
  "html": "📄",
  "css": "🎨",
  "sql": "🛢",
  "node": "🌿"
};

const suggestions = Object.keys(skillIcons);

function createSkillItem() {

  const skillItem = document.createElement("div");
  skillItem.classList.add("skill-item");

  skillItem.innerHTML = `
    <div class="skill-icon">⚙️</div>

    <div class="skill-input-box">
      <input type="text" class="skill-input" placeholder="Type a skill...">

      <div class="suggest-box" style="display:none;"></div>

      <div class="level-select">
        <label><input type="radio" name="lvl${Date.now()}" value="Beginner"> Beginner</label>
        <label><input type="radio" name="lvl${Date.now()}" value="Intermediate" checked> Intermediate</label>
        <label><input type="radio" name="lvl${Date.now()}" value="Expert"> Expert</label>
      </div>
    </div>

    <button class="remove-skill">❌</button>
  `;

  const input = skillItem.querySelector(".skill-input");
  const iconBox = skillItem.querySelector(".skill-icon");
  const suggestBox = skillItem.querySelector(".suggest-box");

  // Auto-suggest logic
  input.addEventListener("input", () => {
    const value = input.value.toLowerCase();
    suggestBox.innerHTML = "";
    suggestBox.style.display = "none";

    if (value.length === 0) return;

    const filtered = suggestions.filter(skill => skill.startsWith(value));

    if (filtered.length === 0) return;

    filtered.forEach(skill => {
      const item = document.createElement("div");
      item.classList.add("suggest-item");
      item.textContent = skill;
      item.addEventListener("click", () => {
        input.value = skill;
        iconBox.textContent = skillIcons[skill] || "🔧";
        suggestBox.style.display = "none";
      });
      suggestBox.appendChild(item);
    });

    suggestBox.style.display = "block";
  });

  // Remove skill
  skillItem.querySelector(".remove-skill").onclick = () => skillItem.remove();

  // Add to list
  skillsList.appendChild(skillItem);
}

// Add new skill
addSkillBtn.addEventListener("click", () => {
  createSkillItem();
});

// Start with 2 empty skill fields at beginning
createSkillItem();
createSkillItem();


// ===== Avatar preview for Step 4 =====
(function(){
  const avatarInput = document.getElementById('avatarInput');
  const avatarPreview = document.getElementById('avatarPreview');
  const removeBtn = document.getElementById('removeAvatar');

  if(!avatarInput || !avatarPreview) return;

  avatarInput.addEventListener('change', function(e){
    const f = this.files && this.files[0];
    if(!f) return;
    const reader = new FileReader();
    reader.onload = function(ev){ avatarPreview.src = ev.target.result; };
    reader.readAsDataURL(f);
  });

  removeBtn && removeBtn.addEventListener('click', function(e){
    e.preventDefault();
    avatarPreview.src = 'https://placehold.co/160x160/cccccc/ffffff?text=+'; // placeholder
    avatarInput.value = '';
  });
})();


// --- Continue card click: advance to Step 2 by triggering global next button ---
(function(){
  const cont = document.getElementById('continueCard');
  if(!cont) return;

  function triggerNext() {
    // prefer the global nextBtn if present
    const globalNext = document.getElementById('nextBtn') || document.querySelector('.form-actions .btn-next');
    if(globalNext) {
      globalNext.click();
      return;
    }

    // fallback: try to fire the stepper's next function if present
    if(typeof goToNextStep === 'function') {
      goToNextStep();
      return;
    }
  }

  cont.addEventListener('click', triggerNext);
  cont.addEventListener('keydown', function(e){
    if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerNext(); }
  });
})();

/* ---------- Template selection & live preview logic ---------- */

(function(){
  // helpers to read current user data from form
  function getUserData(){
    const name = (document.getElementById('fullname') || {}).value || '';
    const email = (document.getElementById('email') || {}).value || '';
    const phone = (document.getElementById('phone') || {}).value || '';
    const univ = (document.getElementById('univ') || {}).value || '';
    const grad = (document.getElementById('grad') || {}).value || '';
    // collect skills text
    const skills = Array.from(document.querySelectorAll('#skillsList .skill-item .skill-input'))
      .map(i=>i.value.trim())
      .filter(Boolean);
    return { name, email, phone, univ, grad, skills };
  }

  // small renderer functions for each template type
  const renderers = {
    clean: (data) => {
      return `
        <div class="template-preview">
          <div class="tp-left">
            <h1 style="margin:0 0 8px;font-size:28px;">${escape(data.name || 'Your name')}</h1>
            <p style="color:#556;margin:0 0 14px">${escape(data.univ || '')} • Grad ${escape(data.grad||'')}</p>
            <h4 style="margin:12px 0 6px">Contact</h4>
            <div>${escape(data.email)} · ${escape(data.phone)}</div>
            <h4 style="margin:18px 0 8px">Skills</h4>
            <ul style="margin:0; padding-left:18px">${data.skills.slice(0,6).map(s=>`<li>${escape(s)}</li>`).join('')}</ul>
          </div>
          <div class="tp-right" style="padding-left:12px;border-left:1px solid #eee">
            <div style="background:#f6f8fb;padding:12px;border-radius:8px;text-align:center">
              <strong>Clean</strong><div style="font-size:12px;color:#888">Template</div>
            </div>
          </div>
        </div>
      `;
    },
    creative: (data) => {
      return `
        <div class="template-preview">
          <div class="tp-left" style="background:linear-gradient(135deg,#ffe7f3,#e7f3ff); padding:14px;border-radius:8px;">
            <h1 style="margin:0 0 8px;font-size:30px;color:#0b254b">${escape(data.name || 'Your name')}</h1>
            <p style="color:#234;margin:0 0 12px">${escape(data.univ || '')}</p>
            <div style="margin-top:12px">
              <strong>Skills</strong>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
                ${data.skills.slice(0,8).map(s=>`<span style="background:#fff;padding:6px 10px;border-radius:999px;font-size:13px">${escape(s)}</span>`).join('')}
              </div>
            </div>
          </div>
          <div class="tp-right">
            <img src="https://source.unsplash.com/320x200/?art,design" style="width:100%;border-radius:8px;display:block"/>
          </div>
        </div>
      `;
    },
    minimal: (data) => {
      return `
        <div class="template-preview" style="font-family:system-ui, -apple-system, 'Segoe UI'; color:#111">
          <div class="tp-left">
            <h2 style="margin:0 0 6px;font-weight:700">${escape(data.name||'Your name')}</h2>
            <p style="margin:0 0 10px;color:#666">${escape(data.univ||'')} — ${escape(data.grad||'')}</p>
            <hr style="border:none;height:1px;background:#eee; margin:12px 0">
            <div style="font-size:14px;color:#333">${escape(data.email||'')} • ${escape(data.phone||'')}</div>
            <h4 style="margin-top:14px">Top skills</h4>
            <ol style="padding-left:18px;margin:6px 0">${data.skills.slice(0,6).map(s=>`<li>${escape(s)}</li>`).join('')}</ol>
          </div>
        </div>
      `;
    }
  };

  // very small safe escape to prevent markup injection in preview
  function escape(s){ return (''+s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // modal controls
  const modal = document.getElementById('templatePreviewModal');
  const modalContent = document.getElementById('templatePreviewContent');
  const previewClose = document.getElementById('previewClose');
  const useTemplate = document.getElementById('useTemplate');

  function openPreview(type){
    const data = getUserData();
    const renderer = renderers[type];
    modalContent.innerHTML = renderer ? renderer(data) : '<div>No preview</div>';
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden','false');

    // store preview chosen type on useTemplate button
    useTemplate.dataset.template = type;
  }

  function closePreview(){
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden','true');
    modalContent.innerHTML = '';
  }

  // event listeners: preview buttons
  document.addEventListener('click', function(e){
    const p = e.target.closest('.preview-btn');
    if(p){
      const t = p.dataset.template;
      openPreview(t);
    }
  });

  previewClose && previewClose.addEventListener('click', closePreview);
  modal && modal.addEventListener('click', function(e){ if(e.target === modal) closePreview(); });

  // selecting a template (direct select-button or from preview)
  document.addEventListener('click', function(e){
    const s = e.target.closest('.select-btn');
    if(s){
      const chosen = s.dataset.template;
      localStorage.setItem('selected_template', chosen);
      // small UI feedback: highlight selected card
      document.querySelectorAll('.template-card').forEach(c=>c.style.outline='none');
      const card = document.querySelector(`.template-card[data-template="${chosen}"]`);
      if(card) card.style.outline = '3px solid rgba(30,100,255,0.18)';
      alert((chosen||'') .toUpperCase() + ' template selected!');
    }
  });

  // "Use this template" inside preview — sets selection and closes
  useTemplate && useTemplate.addEventListener('click', function(){
    const chosen = this.dataset.template;
    if(chosen){
      localStorage.setItem('selected_template', chosen);
      // visual feedback
      document.querySelectorAll('.template-card').forEach(c=>c.style.outline='none');
      const card = document.querySelector(`.template-card[data-template="${chosen}"]`);
      if(card) card.style.outline = '3px solid rgba(30,100,255,0.18)';
    }
    closePreview();
    // optional — move to next step
    const globalNext = document.getElementById('nextBtn') || document.querySelector('.form-actions .btn-next');
    if(globalNext) globalNext.click();
  });

  // keyboard: press 1/2/3 to open previews quickly
  document.addEventListener('keydown', function(e){
    if(e.key === '1') openPreview('clean');
    if(e.key === '2') openPreview('creative');
    if(e.key === '3') openPreview('minimal');
  });

})();

// Connect alternate bottom buttons (by class) to the main prev/next handlers.
// We keep these as a fallback in case other markup refers to .prev-btn/.next-btn.
const bottomPrev = document.querySelector(".prev-btn");
const bottomNext = document.querySelector(".next-btn");

// If IDs exist, prevBtn/nextBtn (used above) will already be bound.
// These listeners just forward clicks to those handlers.
if (bottomPrev && typeof prevBtn !== 'undefined' && prevBtn !== null) {
  bottomPrev.addEventListener("click", (e) => {
    e.preventDefault();
    prevBtn.click();
  });
}
if (bottomNext && typeof nextBtn !== 'undefined' && nextBtn !== null) {
  bottomNext.addEventListener("click", (e) => {
    e.preventDefault();
    nextBtn.click();
  });
}



function updateReview() {
    document.getElementById("reviewType").innerText = portfolioData.type || "-";
    document.getElementById("reviewTemplate").innerText = portfolioData.template || "-";

    document.getElementById("reviewName").innerText = portfolioData.fullName || "-";
    document.getElementById("reviewEmail").innerText = portfolioData.email || "-";

    // Skills list
    document.getElementById("reviewSkills").innerText =
        portfolioData.skills?.length > 0 ? portfolioData.skills.join(", ") : "-";

    // Files (certificate uploads)
    if (portfolioData.files && portfolioData.files.length > 0) {
        document.getElementById("reviewFiles").innerText =
            portfolioData.files.map(f => f.name).join(", ");
    } else {
        document.getElementById("reviewFiles").innerText = "-";
    }
}

// ---------- FIX STEP 6 REVIEW SECTION ---------- //

function updateReviewSection() {
    const data = gatherForm();   // get latest user inputs

    document.getElementById("reviewType").innerText =
        data.type || "-";

    document.getElementById("reviewTemplate").innerText =
        data.template || "-";

    document.getElementById("reviewName").innerText =
        data.name || "-";

    document.getElementById("reviewEmail").innerText =
        data.email || "-";

    document.getElementById("reviewSkills").innerText =
        (data.skills && data.skills.length > 0)
        ? data.skills.join(", ")
        : "-";

    document.getElementById("reviewFiles").innerText =
        (data.files && data.files.length > 0)
        ? data.files.join(", ")
        : "-";
}



document.querySelectorAll(".step").forEach(step => {
    step.style.pointerEvents = "auto";
});