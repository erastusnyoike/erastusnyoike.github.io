/* Shared navigation, page interactions, transcript tools, project filters, and contact prefill. */
(function () {
  function qs(s, root) { return (root || document).querySelector(s); }
  function qsa(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }

  function toast(msg) {
    var t = qs("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }
  window.EGN_TOAST = toast;

  // Redirect legacy single-page hash links from "/" to their new dedicated pages
  if (location.pathname === "/" || location.pathname === "/index.html") {
    var hashMap = {
      "#transcript": "/transcript/",
      "#work": "/research/",
      "#capstone": "/capstone/",
      "#services": "/services/",
      "#process": "/services/#process",
      "#background": "/credentials/",
      "#skills": "/credentials/#skills",
      "#contact": "/contact/"
    };
    if (hashMap[location.hash]) {
      location.replace(hashMap[location.hash]);
      return;
    }
  }

  // Year in footer
  var yr = qs("#yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Active navigation indicator
  var normPath = location.pathname.replace(/index\.html$/, "");
  if (!normPath.endsWith("/")) normPath += "/";
  qsa("#navLinks a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("mailto:")) return;
    if (a.classList.contains("btn")) return;
    var normHref = href.split("#")[0];
    if (!normHref.endsWith("/")) normHref += "/";
    if (normHref === normPath) a.setAttribute("aria-current", "page");
  });

  // Mobile menu
  var hamb = qs("#hambBtn");
  if (hamb) {
    hamb.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
      hamb.setAttribute("aria-expanded", document.body.classList.contains("nav-open") ? "true" : "false");
    });
  }
  qsa("#navLinks a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  });

  // Scroll to top
  var toTop = qs("#toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.classList.toggle("show", window.scrollY > 520);
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Optional LinkedIn row
  var liRow = qs("#liRow");
  var liLink = qs("#liLink");
  if (liRow && liLink) {
    try {
      var u = localStorage.getItem("egn_li_url");
      if (u) {
        liLink.href = u;
        liLink.textContent = u.replace(/^https?:\/\//, "");
        liRow.style.display = "flex";
      }
    } catch (e) {}
  }

  // Transcript tabs + search + CSV export
  var tabBtns = qsa(".ttab-btn");
  if (tabBtns.length) {
    tabBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        tabBtns.forEach(function (x) {
          x.classList.remove("on");
          x.setAttribute("aria-selected", "false");
        });
        qsa(".ttab-panel").forEach(function (p) { p.classList.remove("on"); });
        b.classList.add("on");
        b.setAttribute("aria-selected", "true");
        var target = qs("#ttab-" + b.getAttribute("data-ttab"));
        if (target) target.classList.add("on");
        filterTranscriptRows();
      });
    });
  }

  var trSearch = qs("#transcriptSearch");
  function filterTranscriptRows() {
    if (!trSearch) return;
    var q = trSearch.value.trim().toLowerCase();
    var panel = qs(".ttab-panel.on");
    if (!panel) return;
    qsa("tbody tr", panel).forEach(function (tr) {
      if (tr.classList.contains("sub") || tr.classList.contains("tot") || tr.classList.contains("note")) {
        tr.style.display = q ? "none" : "";
        return;
      }
      tr.style.display = !q || tr.textContent.toLowerCase().indexOf(q) > -1 ? "" : "none";
    });
  }
  if (trSearch) trSearch.addEventListener("input", filterTranscriptRows);

  var csvBtn = qs("#downloadTranscriptCsv");
  if (csvBtn && window.EGN_PROFILE && window.EGN_PROFILE.transcriptRows) {
    csvBtn.addEventListener("click", function () {
      var headers = ["Institution", "Program", "Period", "Code", "Course / Paper", "Hours / Credits", "Grade / Result"];
      var esc = function (v) {
        var s = String(v == null ? "" : v).replace(/"/g, '""');
        return /[",\n]/.test(s) ? '"' + s + '"' : s;
      };
      var lines = [headers.map(esc).join(",")].concat(
        window.EGN_PROFILE.transcriptRows.map(function (r) { return r.map(esc).join(","); })
      );
      var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "Erastus_Nyoike_Academic_Record.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast("Downloaded Erastus_Nyoike_Academic_Record.csv");
    });
  }

  // Research page category filter
  var filterBtns = qsa(".filter-btn[data-filter]");
  if (filterBtns.length) {
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        filterBtns.forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        qsa("#projectGrid [data-cat]").forEach(function (card) {
          var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
          card.classList.toggle("hidden", f !== "all" && cats.indexOf(f) === -1);
        });
      });
    });
  }

  // Contact form prefill from ?service= query parameter
  var cf = qs("#contactForm");
  if (cf) {
    var params = new URLSearchParams(location.search);
    var svc = params.get("service");
    var sel = qs("#cfService");
    if (svc && sel) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === svc || sel.options[i].text === svc) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
    cf.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = qs("#cfName").value.trim();
      var em = qs("#cfEmail").value.trim();
      var sv = (sel && sel.value) || "General enquiry";
      var ms = qs("#cfMsg").value.trim();
      var subject = encodeURIComponent("Project Enquiry: " + sv + " — from " + n);
      var body = encodeURIComponent("Name: " + n + "\nEmail: " + em + "\nService: " + sv + "\n\n" + ms);
      window.location.href = "mailto:actuarynyoike@gmail.com?subject=" + subject + "&body=" + body;
      toast("Opening your email client… thank you!");
    });
  }
})();
