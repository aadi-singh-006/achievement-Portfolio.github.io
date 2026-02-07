// Add this at top or merge with existing file
(function(){
  // add ready class after small delay to show entrance animation
  document.addEventListener('DOMContentLoaded', function(){
    const card = document.getElementById('auth-card');
    if(card){
      setTimeout(()=> card.classList.add('is-ready'), 120); // entrance
    }
  });

  // helper: show toast (if you already have one, this will reuse it)
  window.showToast = function(msg, ms=1900){
    let t = document.getElementById('toast');
    if(!t){
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    t.style.opacity = '1';
    t.style.transition = 'opacity .36s ease';
    setTimeout(()=>{
      t.style.opacity='0';
      setTimeout(()=> t.style.display='none', 360);
    }, ms);
  };

  // option: small success pulse animation
  window.successPulse = function(){
    const card = document.getElementById('auth-card');
    if(!card) return;
    card.animate([
      { boxShadow: getComputedStyle(card).boxShadow },
      { boxShadow: '0 40px 100px rgba(77,168,255,0.20)' },
      { boxShadow: getComputedStyle(card).boxShadow }
    ], { duration: 700, easing: 'ease-out' });
  };
})();

/* ---------------------------
   TAB SWITCHING (REQUIRED)
---------------------------- */

// get tab buttons
const tabLogin = document.getElementById("tab-login");
const tabSignup = document.getElementById("tab-signup");

// get forms
const formLogin = document.getElementById("form-login");
const formSignup = document.getElementById("form-signup");

// switch to LOGIN tab
function showLogin() {
  tabLogin.classList.add("active");
  tabSignup.classList.remove("active");

  formLogin.classList.remove("hidden");
  formSignup.classList.add("hidden");
}

// switch to SIGNUP tab
function showSignup() {
  tabSignup.classList.add("active");
  tabLogin.classList.remove("active");

  formSignup.classList.remove("hidden");
  formLogin.classList.add("hidden");
}

// attach event listeners
tabLogin.addEventListener("click", showLogin);
tabSignup.addEventListener("click", showSignup);

/* ---------------------------
   SIGNUP SUBMIT HANDLER
---------------------------- */

document.getElementById("form-signup").addEventListener("submit", function(e){
  e.preventDefault();

  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const pass = document.getElementById("signup-password").value.trim();

  if(name && email && pass.length >= 6){
    localStorage.setItem("portfolio_user_name", name);
    localStorage.setItem("portfolio_user_email", email);

    showToast("Account created — redirecting...");
    successPulse();

    setTimeout(()=> window.location.href = "index.html", 900);
  } else {
    showToast("Please fill all fields correctly");
  }

  window.addEventListener("load", () => {
  const video = document.querySelector(".video-background");
  if (video) {
    video.muted = true;
    video.play().catch(() => {
      // Fallback: play on first click
      document.addEventListener("click", () => video.play(), { once: true });
    });
  }
});
});
