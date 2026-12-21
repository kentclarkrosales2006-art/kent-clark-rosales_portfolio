const $ = (selector) => document.querySelector(selector);

async function loadPortfolio() {
  const loading = $("#loading");
  const error = $("#error");
  const content = $("#portfolioContent");
  try {
    const response = await fetch("data/portfolio.json");
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const data = await response.json();
    renderPortfolio(data);
    loading.hidden = true;
    content.hidden = false;
    setupInteractions(data.projects);
  } catch (err) {
    console.error("Unable to load portfolio data:", err);
    loading.hidden = true;
    error.hidden = false;
  }
}

function renderPortfolio(data) {
  const person = data.personalInfo;
  $("#heroName").textContent = person.name;
  $("#heroRole").textContent = person.role;
  $("#heroTagline").textContent = person.tagline;
  $("#heroPhoto").src = person.profileImage;
  $("#heroPhoto").alt = `Portrait of ${person.name}`;
  $("#aboutText").textContent = person.about;
  $("#goalText").textContent = person.goals;
  $("#interests").innerHTML = person.interests.map(item => `<span class="tag">${escapeHTML(item)}</span>`).join("");

  $("#skillsGrid").innerHTML = data.skills.map(skill => `
    <article class="skill-card"><h3>${escapeHTML(skill.category)}</h3>
      <ul>${skill.items.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
    </article>`).join("");

  renderProjects(data.projects);
  $("#educationList").innerHTML = data.education.map(item => `
    <article class="education-card"><h3>${escapeHTML(item.institution)}</h3>
      <p class="program">${escapeHTML(item.program)}</p><p><strong>${escapeHTML(item.dates)}</strong></p>
      <p>${escapeHTML(item.description)}</p></article>`).join("");

  $("#socialLinks").innerHTML = data.socialLinks.map(link =>
    `<a href="${safeURL(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)} ↗</a>`
  ).join("");
  $("#footerText").textContent = data.footer.copyright;
}

function renderProjects(projects) {
  $("#projectsGrid").innerHTML = projects.map(project => `
    <article class="project-card">
      <img src="${safeURL(project.image)}" alt="${escapeHTML(project.alt)}" loading="lazy">
      <div class="project-body"><span class="project-type">${escapeHTML(project.type)}</span>
        <h3>${escapeHTML(project.title)}</h3><p>${escapeHTML(project.description)}</p>
        <div class="project-tags">${project.technologies.map(tech => `<span class="tag">${escapeHTML(tech)}</span>`).join("")}</div>
        <a class="project-link" href="${safeURL(project.link)}" target="_blank" rel="noopener noreferrer">View project on GitHub ↗</a>
      </div>
    </article>`).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function safeURL(value) {
  const url = String(value);
  if (/^(https?:\/\/|images\/)/i.test(url)) return escapeHTML(url);
  return "#";
}

function setupInteractions(projects) {
  const menu = $("#menuToggle");
  const nav = $("#primaryNav");
  menu.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(opened));
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false");
  }));

  $("#themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("light");
    const isLight = document.body.classList.contains("light");
    $("#themeToggle").setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  });

  $("#projectSearch").addEventListener("input", event => {
    const term = event.target.value.trim().toLowerCase();
    const filtered = projects.filter(project =>
      [project.title, project.description, project.type, ...project.technologies].join(" ").toLowerCase().includes(term)
    );
    renderProjects(filtered);
    $("#noProjects").hidden = filtered.length !== 0;
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...nav.querySelectorAll("a")];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) navLinks.forEach(link => {
        if (link.getAttribute("href") === `#${entry.target.id}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, {rootMargin: "-35% 0px -55% 0px"});
  sections.forEach(section => observer.observe(section));

  const topButton = document.createElement("button");
  topButton.type = "button"; topButton.className = "back-top"; topButton.textContent = "↑";
  topButton.setAttribute("aria-label", "Back to top");
  Object.assign(topButton.style, {position:"fixed",right:"20px",bottom:"20px",width:"44px",height:"44px",borderRadius:"50%",border:"1px solid var(--line)",background:"var(--accent)",color:"#071225",fontSize:"1.3rem",fontWeight:"bold",cursor:"pointer",display:"none",zIndex:"5"});
  document.body.append(topButton);
  topButton.addEventListener("click", () => window.scrollTo({top:0,behavior:"smooth"}));
  window.addEventListener("scroll", () => { topButton.style.display = window.scrollY > 450 ? "block" : "none"; }, {passive:true});
}

loadPortfolio();
