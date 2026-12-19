/* =========================================================================
   Portfolio d'Ernest Afaton · page d'accueil
   Langue (français / anglais), thème, menu, filtres, copie de l'email,
   apparition au défilement et derniers articles du Journal.
   Le français est écrit dans la page ; l'anglais est dans le dictionnaire EN ci-dessous.
   ========================================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var LANG_KEY = "ernest-lang"; // même réglage que la version jeu

  var EN = {
    "meta.title": "Ernest Afaton · Developer portfolio",
    "meta.description": "Portfolio of Ernest Afaton, second-year Computer Science Bachelor's student at EPSI Lyon (France): web and mobile apps, systems and networks, IoT. Looking for a 2-month internship.",

    "skip": "Skip to content",
    "logo.label": "Back to the top of the page",
    "logo.sub": "Portfolio · Lyon",
    "nav.label": "Main navigation",
    "nav.home": "Home",
    "nav.about": "About",
    "nav.skills": "Skills",
    "nav.projects": "Projects",
    "nav.path": "Background",
    "nav.certs": "Certifications",
    "nav.journal": "Journal",
    "nav.elsewhere": "Elsewhere",
    "nav.contact": "Contact",
    "theme.label": "Switch theme",
    "header.3d": "3D version",
    "cv.label": "Open my resume (PDF)",
    "cv.btn": "My resume (PDF)",

    "hero.card": "Profile",
    "hero.status": "Available for a 2-month internship",
    "hero.hello": "Hi, I'm",
    "hero.role": "Web and mobile developer · Systems and networks · IoT",
    "hero.lead": "Second-year Computer Science Bachelor's student at EPSI Lyon, France. I build complete apps, set up infrastructure and prototype connected devices.",
    "hero.contact": "Contact me",
    "stats.label": "A few numbers",
    "stats.projects": "projects",
    "stats.certs": "certificates earned",
    "stats.iotNum": "2<sup>nd</sup>",
    "stats.iot": "National IoT Workshop",
    "stats.nasNum": "99.9%",
    "stats.nas": "NAS uptime during my internship",

    "about.eyebrow": "01 · About",
    "about.title": "Understand how things work, then <em>build</em> them.",
    "about.workT": "How I work",
    "about.work": "Curious, thorough and independent. I was <strong>Scrum Master</strong> on 4 team projects, and I write about what I build in my Journal.",
    "about.seekT": "What I'm looking for",
    "about.seek": "A <strong>2-month internship</strong> in software development or systems and networks. I speak French (native) and English (B2).",
    "about.loveT": "What I love",
    "about.love1": "Chess",
    "about.love2": "Football",
    "about.love3": "3D printing",
    "about.love4": "AI",
    "about.chess": "Challenge me at chess",
    "facts.seekLong": "A 2-month internship, in software development or systems and networks",
    "about.p1": "I'm in the second year of a Computer Science Bachelor's at EPSI Lyon, in the <strong>software design and development</strong> track, and I'm also preparing the <strong>BTS SIO, SLAM option</strong> (a French national IT diploma, 2027 exams).",
    "about.p2": "I have built several complete apps on my own (web, mobile, SaaS), and during my internship I developed a business platform and deployed a full system infrastructure by myself.",
    "about.p3": "I like going down the layers: from a PHP framework written without any library to a containerized NAS server reachable from anywhere. I'm looking for an internship to put these skills to work for a team.",
    "facts.label": "At a glance",
    "facts.edu": "Education",
    "facts.eduV": "CS Bachelor's, year 2 · EPSI Lyon",
    "facts.track": "Track",
    "facts.trackV": "Software design and development",
    "facts.dipl": "Diploma",
    "facts.diplV": "BTS SIO SLAM · 2027 exams",
    "facts.seek": "Looking for",
    "facts.lang": "Languages",
    "facts.langV": "French (native) · English (B2)",
    "facts.city": "City",

    "skills.eyebrow": "02 · Skills",
    "skills.title": "From code to infrastructure.",
    "sk.web": "Web development",
    "sk.webT": "Complete apps, from back end to interface.",
    "sk.cs": "C# and .NET",
    "sk.csT": "The game version of this portfolio is written in C# with Blazor WebAssembly.",
    "sk.mobile": "Mobile and cross-platform",
    "sk.mobileT": "Android, and iPhone and desktop through the web, with offline mode.",
    "sk.sync": "Sync",
    "sk.back": "Back end and data",
    "sk.backT": "SQL databases, REST APIs, authentication, payments.",
    "sk.net": "Systems and networks",
    "sk.netT": "Directory services, high availability, monitoring, containers.",
    "sk.iot": "IoT and embedded",
    "sk.iotT": "Sensors, boards and physical prototyping.",
    "sk.print": "3D printing",
    "sk.tools": "Methods and tools",
    "sk.toolsT": "Teamwork, quality and continuous delivery.",
    "sk.tests": "Unit testing",

    "exp.eyebrow": "03 · Experience",
    "exp.title": "Internship.",
    "exp.role": "Developer intern / Fablab assistant",
    "exp.when": "April - June 2026",
    "exp.l1": "<strong>InfraHub</strong>, built in 2 weeks: a ticketing platform for students, with role-based access control and automatic incident escalation.",
    "exp.l2": "<strong>Self-hosted NAS</strong> designed, deployed and run on my own, with <strong>99.9%</strong> measured uptime.",
    "exp.l3": "<strong>Scrum Master</strong> on 4 team projects.",
    "exp.org": "MyDil · Digital Innovation Lab · first-year internship",
    "exp.nasT": "The NAS, step by step",
    "exp.nas1": "<strong>OpenMediaVault</strong>, a Linux distribution built for network storage: disks, shares and users managed from a web interface.",
    "exp.nas2": "One <strong>Docker container</strong> per service, described in a Docker Compose file: each service can be updated or redeployed without touching the others.",
    "exp.nas3": "<strong>Nextcloud</strong> as a private cloud: files reachable from a browser or a phone, while the data stays on the machine.",
    "exp.nas4": "<strong>Tailscale</strong> (WireGuard) for remote access: an encrypted private network, without opening a single port on the router.",
    "exp.nasRead": "Read the full article (FR)",

    "proj.eyebrow": "04 · Projects",
    "proj.title": "What I've built.",
    "proj.filter": "Filter projects",
    "proj.all": "All",
    "proj.perso": "Personal",
    "proj.school": "School",
    "proj.prev": "Previous project",
    "proj.next": "Next project",
    "proj.list": "List of projects, scroll to browse",
    "proj.hint": "Swipe, scroll or use the arrows to browse the projects.",
    "p.more": "More details",
    "p.article": "Read the article (FR)",
    "p.ecopayM1": "Families pay with Mobile Money.",
    "p.ecopayM2": "Automatic reminders to parents.",
    "p.ecopayM3": "Balance tracking and exports for the school office.",
    "p.boutikM1": "Every device keeps its own database (SQLite): the interface never depends on the network.",
    "p.boutikM2": "PowerSync sends the sales to Supabase (PostgreSQL) as soon as the connection is back.",
    "p.boutikM3": "Receipt printing and credit tracking for each customer.",
    "p.boutikM4": "Expo for Android, a web version for iPhone and desktop, tests with Vitest.",
    "p.worldM1": "16 places to explore, 5 bosses to fight with questions about my projects, 16 achievements to unlock.",
    "p.worldM2": "The game rules (battles, bosses, questions) are a C# library tested with xUnit.",
    "p.cascadeM1": "32 visual challenges and 8 arena bots, from 820 to 2,280 Elo.",
    "p.cascadeM2": "XP, Elo ranks, badges, a daily challenge, an online lobby and a leaderboard.",
    "p.readmeM1": "One command to generate the file.",
    "p.readmeM2": "It regenerates without losing what was written by hand.",
    "p.hiveM1": "A character and a house on a shared map.",
    "p.hiveM2": "AI assistants with a role, rules and a budget.",
    "p.hiveM3": "Agile-style teamwork, with human approval.",
    "p.ecopayPill": "In testing · 5 testers",
    "p.metricsPill": "In testing",
    "p.ecopay": "A SaaS platform that manages and collects school fees for private schools in West Africa (7 countries), with Mobile Money payments and automatic reminders to parents.",
    "p.site": "Visit the site",
    "p.overview": "Overview",
    "p.boutikKind": "Mobile · Web",
    "p.boutikPill": "In testing · 4 shops",
    "p.boutik": "Checkout, stock and credit sales for small shops, on Android, and on iPhone and desktop through the web. Works offline and syncs automatically as soon as the network is back.",
    "p.worldKind": "3D game · C#",
    "p.worldPill": "Live",
    "p.worldName": "Ernest's World",
    "p.world": "The game version of this portfolio: a 3D island with 16 places, 5 bosses, a blog and a newsletter.",
    "p.play": "Play",
    "p.repo": "Repository",
    "p.metricsKind": "AI · Web",
    "p.metrics": "An AI coach that guides faceless content creation (YouTube, TikTok).",
    "p.cascadeKind": "Educational game",
    "p.cascade": "Learn CSS by playing: 1,050 levels, 25 lessons, visual challenges, duels against bots and an Elo leaderboard.",
    "p.readme": "Generates a complete README.md from a project's files. 12 ecosystems, zero dependencies, 100% offline.",
    "p.website": "Website",
    "p.hivePill": "In design",
    "p.hive": "A 3D world where every user has a house and AI assistants that work together to deliver tasks.",
    "p.shadow": "A web communication app.",
    "p.nasPill": "To be redeployed",
    "p.nasName": "Self-hosted NAS",
    "p.nas": "A school computer turned into a NAS server: file sharing, private cloud, services isolated in containers and encrypted remote access without opening any port.",
    "p.netKind": "Networks",
    "p.netName": "Network labs",
    "p.net": "Gateway high availability, outbound traffic filtering, asset and incident management, domain administration.",
    "p.nfcPill": "2nd place",
    "p.nfcName": "NFC reading box",
    "p.nfc": "National IoT Workshop, as a team: NFC tag reading on a Raspberry Pi, Arduino-driven servo motors, Tkinter interface at startup.",
    "p.wonkaName": "“Wonka” PHP framework",
    "p.wonka": "A website rebuilt on a framework written without any library, based on a structured architecture and configuration.",
    "p.todo": "A multi-user task management app.",
    "p.evalKind": "Year 2 assessment",
    "p.evalName": "Event calendar",
    "p.eval": "Entities, forms and security added to an existing mockup.",
    "p.part1": "Part 1",
    "p.part2": "Part 2",
    "p.budgetName": "Student Budget",
    "p.budget": "Expense tracking with unit tests.",
    "p.rpgKind": "Web game",
    "p.rpg": "A small browser RPG built around the DOM and events.",

    "edu.eyebrow": "05 · Education",
    "edu.title": "Education, diplomas and certifications.",
    "edu.t1when": "2025 - 2028 · ongoing",
    "edu.t1": "Bachelor's in Computer Science",
    "edu.t1sub": "EPSI Lyon · 2nd year, software design and development track",
    "edu.t2when": "2027 exams",
    "edu.t2": "BTS SIO, SLAM option",
    "edu.t2sub": "French national diploma in software and business applications · prepared at EPSI Lyon",
    "edu.t3when": "April - June 2026",
    "edu.t3": "Internship at MyDil",
    "edu.t3sub": "Developer / Fablab assistant",
    "edu.t4": "Scientific baccalaureate",
    "edu.t4sub": "With honors · La Prospérité, Benin",
    "edu.modules": "Second-year modules",
    "edu.m1": "Development",
    "edu.m1t": "PHP framework, Symfony, Angular, JavaScript, OOP in Python, business application",
    "edu.m2": "Design",
    "edu.m2t": "UML modeling (use cases, sequences), database design and operation",
    "edu.m3": "Systems and networks",
    "edu.m3t": "Active Directory, HSRP / VRRP high availability, Squid proxy, incident management with GLPI",
    "edu.m4": "Cross-disciplinary",
    "edu.m4t": "Management, technical English, IoT workshop",
    "edu.btsT": "The BTS SIO SLAM exams",
    "edu.bts1": "Application design and development",
    "edu.bts2": "IT service support and delivery",
    "edu.bts3": "Cybersecurity of IT services",
    "edu.bts4": "Mathematics for computer science",
    "edu.bts5": "Economics, law and management",

    "certs.title": "Certifications and awards",
    "certs.sub": "10 certificates earned in November 2026, each one verifiable in one click, then my awards and diplomas.",
    "cert.verify": "Verify",
    "cert.view": "View the certificate",
    "cert.d13": "Nov 13, 2026",
    "cert.d14": "Nov 14, 2026",
    "cert.d17": "Nov 17, 2026",
    "cert.d18": "Nov 18, 2026",
    "certs.linkedin": "See the certificates on LinkedIn",
    "cert.id": "ID",
    "cg.anth": "6 certificates earned · AI, agents and developer tools · November 2026",
    "cg.n6": "6 certificates",
    "cg.n4": "4 certificates",
    "cg.n3": "3 items",
    "ca.api": "Building applications with the Claude API.",
    "ca.code": "Coding with Claude Code, Anthropic's coding assistant.",
    "ca.mcp": "MCP: the protocol that connects AI models to tools and data.",
    "ca.evals": "Measuring the quality of an AI model's answers with evaluations.",
    "ca.limits": "What AI models can do, and where they fall short.",
    "ca.teams": "Making people and AI agents work well together.",
    "cg.li": "4 certificates earned · programming, project management, entrepreneurship · November 2026",
    "cl.prog": "Programming fundamentals, whatever the language (course in French).",
    "cl.progS1": "Programming",
    "cl.progS2": "Programming basics",
    "cl.capm": "Practice exam for PMI's CAPM® project management certification (in French).",
    "cl.capmS1": "Project management",
    "cl.startup": "Launching a startup with limited resources (course in French).",
    "cl.startupS1": "Entrepreneurship",
    "cl.attention": "AI and the human brain: staying in control of your attention (course in French).",
    "cl.attS1": "Prioritization",
    "cl.attS2": "Brain training",
    "cg.awards": "Awards and diplomas",
    "cg.awardsSub": "A competition, a diploma in progress and the baccalaureate",
    "c.second": "2nd place",
    "c.iotName": "National IoT Workshop",
    "c.iotOrg": "EPSI · national workshop, team project",
    "c.iot": "NFC reading box: tag reading on a Raspberry Pi, Arduino-driven servo motors, Tkinter interface.",
    "c.session": "2027 exams",
    "c.btsName": "BTS SIO, SLAM option",
    "c.btsOrg": "French national diploma · RNCP level 5 certification",
    "c.bts": "Application design and development, IT service support, cybersecurity.",
    "c.obtained": "Earned",
    "c.bacName": "Scientific baccalaureate",
    "c.bacOrg": "With honors · 2025",
    "c.bac": "La Prospérité, Benin.",

    "blog.eyebrow": "06 · Journal",
    "blog.title": "What I write.",
    "blog.sub": "Articles about my projects: how they work and what I learned.",
    "blog.loading": "Loading articles…",
    "blog.all": "All articles",

    "more.eyebrow": "07 · Elsewhere",
    "more.title": "Other ways to <em>discover</em> me.",
    "more.sub": "Three separate sites, each with its own world: a 3D version and a game version of this portfolio, and a page about my love of chess.",
    "v3d.alt": "The 3D kingdom seen from the sky at sunset",
    "v3d.meta": "3D version · Blender and Three.js",
    "v3d.title": "The <em>3D</em> kingdom",
    "v3d.text": "A walled kingdom on a floating island, modeled and lit in Blender. A guided tour as you scroll, or a free walk through the buildings.",
    "v3d.cta": "Visit",
    "vjeu.meta": "Game version · C# and Blazor",
    "game.name": "Ernest's World",
    "game.alt": "The 3D island of Ernest's portfolio, seen from above",
    "game.img": "site/ile-en.webp",
    "vjeu.text": "16 places to explore, 5 bosses to fight with questions about my projects, 16 achievements to unlock.",
    "gameSec.cta": "Play",
    "hob.alt": "Chessboards nested inside the squares of a bigger chessboard, endlessly",
    "hob.meta": "Hobbies · Real-time 3D game",
    "hob.name": "Check and <em>Abyss</em>",
    "hob.text": "A small black-and-white 3D game: a king runs endlessly across a giant chessboard, dodges checks and fights the pieces as bosses, solo or in a score duel.",
    "hob.cta": "Fall in",

    "contact.eyebrow": "08 · Contact",
    "contact.title": "Have an internship to offer? <em>Let's talk.</em>",
    "contact.text": "I'm looking for a 2-month internship in software development or systems and networks. The easiest way to reach me is by email or on LinkedIn.",
    "contact.mail": "Send an email",
    "contact.copy": "Copy",

    "footer.cv": "Resume (PDF)",
    "footer.play": "Game version",
    "footer.3d": "3D version",
    "footer.hobbies": "Hobbies",
    "footer.journal": "Journal",
    "footer.source": "Source code",
    "footer.top": "Back to top"
  };

  /* Petits textes écrits par le script lui-même */
  var UI = {
    fr: {
      copied: "Copié !", copyFail: "Copie impossible", copy: "Copier",
      menuOpen: "Ouvrir le menu", menuClose: "Fermer le menu",
      minutes: "min de lecture", noPosts: "Les premiers articles arrivent bientôt.",
      postsError: "Impossible de charger les articles pour le moment.", inFrench: ""
    },
    en: {
      copied: "Copied!", copyFail: "Can't copy", copy: "Copy",
      menuOpen: "Open the menu", menuClose: "Close the menu",
      minutes: "min read", noPosts: "The first articles are coming soon.",
      postsError: "The articles can't be loaded right now.",
      inFrench: "The articles are written in French. Your browser can translate them (right-click, then “Translate to English”)."
    }
  };

  var current = root.getAttribute("data-lang") === "en" ? "en" : "fr";
  var frHtml = new WeakMap();   // texte français d'origine de chaque élément traduit
  var frAttrs = new WeakMap();  // attributs français d'origine (aria-label, title, alt…)
  var frMeta = { title: document.title, description: "" };
  var metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) frMeta.description = metaDescription.getAttribute("content");

  function t(key) { return UI[current][key]; }

  function applyLanguage(lang) {
    current = lang === "en" ? "en" : "fr";
    var en = current === "en";

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (!frHtml.has(el)) frHtml.set(el, el.innerHTML);
      var value = en ? EN[el.getAttribute("data-i18n")] : null;
      el.innerHTML = value != null ? value : frHtml.get(el);
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var saved = frAttrs.get(el);
      if (!saved) { saved = {}; frAttrs.set(el, saved); }
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split("="), attr = parts[0].trim(), key = (parts[1] || "").trim();
        if (!(attr in saved)) saved[attr] = el.getAttribute(attr) || "";
        var value = en ? EN[key] : null;
        el.setAttribute(attr, value != null ? value : saved[attr]);
      });
    });

    document.title = en ? EN["meta.title"] : frMeta.title;
    if (metaDescription) metaDescription.setAttribute("content", en ? EN["meta.description"] : frMeta.description);
    root.lang = current;
    root.setAttribute("data-lang", current);
    root.classList.remove("i18n-pending");

    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-set-lang") === current ? "true" : "false");
    });

    renderPosts();
  }

  /* ------------------------------------------------------------ langue */

  document.querySelectorAll("[data-set-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      var lang = button.getAttribute("data-set-lang");
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* navigation privée */ }
      if (lang !== current) applyLanguage(lang);
    });
  });

  /* ------------------------------------------------------------- thème */

  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next === "light" ? "#f3eee5" : "#12100e");
      try { localStorage.setItem("theme", next); } catch (e) { /* navigation privée */ }
    });
  }

  /* ------------------------------------- menu : l'onglet de la section lue */

  var menuList = document.querySelector(".nav ul");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  // La formation n'a pas d'onglet à elle : elle fait partie du « Parcours », avec l'expérience
  var alias = { formation: "experience" };
  var certs = document.getElementById("certifications");

  function setCurrent(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-current", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      // Sur téléphone, les onglets défilent : on garde l'onglet actif visible
      if (on && menuList && menuList.scrollWidth > menuList.clientWidth) {
        menuList.scrollTo({ left: Math.max(0, a.offsetLeft - 24), behavior: "smooth" });
      }
    });
  }

  if ("IntersectionObserver" in window && navLinks.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(alias[entry.target.id] || entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["accueil", "apropos", "competences", "experience", "projets", "formation", "journal", "ailleurs", "contact"].forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
    // Les certifications sont dans la formation, mais ont leur propre onglet : on l'allume en les lisant
    var certsZone = certs && certs.parentNode;
    if (certs) {
      var certsSpy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { if (entry.isIntersecting) setCurrent("certifications"); });
      }, { rootMargin: "-45% 0px -50% 0px" });
      certsSpy.observe(certs);
      if (certsZone) certsZone.querySelectorAll(".cert-group, .certs-more").forEach(function (el) { certsSpy.observe(el); });
    }
  }

  /* ----------------------------------------------- sections dépliantes */

  // Ce qui apparaît en dépliant une section s'affiche tout de suite, sans attendre l'animation au défilement
  document.querySelectorAll("details").forEach(function (box) {
    box.addEventListener("toggle", function () {
      if (box.open) box.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
    });
  });

  /* -------------------------------------------------- apparition douce */

  var revealed = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); reveal.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealed.forEach(function (el) { reveal.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------------------------------------------- filtres projets */

  var filters = document.querySelectorAll(".filter");
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-filter");
      filters.forEach(function (b) {
        var on = b === button;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      document.querySelectorAll(".project").forEach(function (card) {
        var show = value === "tous" || card.getAttribute("data-cat") === value;
        card.hidden = !show;
        if (show) card.classList.add("is-visible");
      });
      if (track) track.scrollLeft = 0;
      updateCarousel();
    });
  });

  /* ------------------------------------------- carrousel des projets */

  var track = document.getElementById("projets-liste");
  var prevButton = document.getElementById("projet-prec");
  var nextButton = document.getElementById("projet-suiv");
  var currentOut = document.getElementById("projet-courant");
  var totalOut = document.getElementById("projet-total");
  var bar = document.getElementById("projet-barre");

  function visibleCards() {
    return track ? Array.prototype.filter.call(track.children, function (card) { return !card.hidden; }) : [];
  }

  // Le pas d'un défilement : la largeur d'une carte et de l'espace qui la suit
  function cardStep() {
    var cards = visibleCards();
    return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function updateCarousel() {
    if (!track) return;
    var cards = visibleCards();
    var max = track.scrollWidth - track.clientWidth;
    var atEnd = track.scrollLeft >= max - 2;
    var index = atEnd ? cards.length : Math.round(track.scrollLeft / Math.max(1, cardStep())) + 1;
    if (currentOut) currentOut.textContent = pad(Math.max(1, Math.min(cards.length, index)));
    if (totalOut) totalOut.textContent = pad(cards.length);
    if (prevButton) prevButton.disabled = track.scrollLeft <= 2;
    if (nextButton) nextButton.disabled = atEnd;
    // La barre montre la part des projets déjà vue
    if (bar) bar.style.width = (track.scrollWidth > 0 ? Math.min(100, (track.scrollLeft + track.clientWidth) / track.scrollWidth * 100) : 100) + "%";
  }

  if (track) {
    var frame = 0;
    track.addEventListener("scroll", function () {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateCarousel);
    }, { passive: true });
    window.addEventListener("resize", updateCarousel);
    if (prevButton) prevButton.addEventListener("click", function () { track.scrollBy({ left: -cardStep(), behavior: "smooth" }); });
    if (nextButton) nextButton.addEventListener("click", function () { track.scrollBy({ left: cardStep(), behavior: "smooth" }); });

    // Les cartes hors de l'écran (à droite) apparaissent avec le carrousel, pas une à une
    if ("IntersectionObserver" in window) {
      var showCards = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        Array.prototype.forEach.call(track.children, function (card) { card.classList.add("is-visible"); });
        showCards.disconnect();
      }, { rootMargin: "0px 0px -8% 0px" });
      showCards.observe(track);
    }
    updateCarousel();
  }

  /* ------------------------------------------------------- copie email */

  var copyButton = document.getElementById("copy-mail");
  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var label = copyButton.querySelector(".copy-label");
      var mail = copyButton.getAttribute("data-mail");
      var done = function (ok) {
        label.textContent = ok ? t("copied") : t("copyFail");
        setTimeout(function () { label.textContent = t("copy"); }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  }

  /* -------------------------------------------- préchargement du jeu */

  var prefetched = false;
  function prefetchGame() {
    if (prefetched) return;
    prefetched = true;
    var link = document.createElement("link");
    link.rel = "prefetch";
    link.href = "jeu/";
    document.head.appendChild(link);
  }
  document.querySelectorAll(".play-link").forEach(function (a) {
    a.addEventListener("pointerenter", prefetchGame, { once: true });
    a.addEventListener("focus", prefetchGame, { once: true });
  });

  /* --------------------------------------------- derniers articles */

  var posts = null;      // null : pas encore chargés ; [] : aucun ; false : erreur
  var postsBox = document.getElementById("posts");

  function formatDate(iso) {
    try {
      return new Intl.DateTimeFormat(current === "en" ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" })
        .format(new Date(iso + "T12:00:00"));
    } catch (e) { return iso; }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function renderPosts() {
    if (!postsBox || posts === null) return;
    postsBox.textContent = "";
    if (posts === false || posts.length === 0) {
      postsBox.appendChild(el("p", "muted", posts === false ? t("postsError") : t("noPosts")));
      return;
    }
    if (current === "en") {
      var note = el("p", "lang-note", t("inFrench"));
      note.style.gridColumn = "1 / -1";
      postsBox.appendChild(note);
    }
    posts.slice(0, 3).forEach(function (post) {
      var card = el("a", "card post");
      card.href = "journal/" + encodeURIComponent(post.slug);
      card.setAttribute("hreflang", "fr");
      card.appendChild(el("span", "post-meta", formatDate(post.date) + " · " + post.readingMinutes + " " + t("minutes")));
      var title = el("h3", null, post.title);
      title.lang = "fr";
      card.appendChild(title);
      var summary = el("p", null, post.summary);
      summary.lang = "fr";
      card.appendChild(summary);
      var tags = el("span", "post-tags");
      (post.tags || []).forEach(function (tag) { tags.appendChild(el("span", null, "#" + tag)); });
      card.appendChild(tags);
      postsBox.appendChild(card);
    });
  }

  if (postsBox && window.fetch) {
    fetch("posts/index.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (list) {
        posts = (list || []).filter(function (p) { return !p.draft; })
          .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
        renderPosts();
      })
      .catch(function () { posts = false; renderPosts(); });
  }

  /* ---------------------------------------------------------- divers */

  var year = document.getElementById("annee");
  if (year) year.textContent = String(new Date().getFullYear());

  applyLanguage(current);
})();
