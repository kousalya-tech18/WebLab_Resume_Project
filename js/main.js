/* ==========================================================================
   Personal Resume & Bio-Data Website — Interactive Module (jQuery + JS)
   ========================================================================== */

// Apply saved theme immediately to prevent flash of wrong theme
(function initSavedTheme() {
  try {
    var saved = localStorage.getItem("portfolio-theme");
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch (err) {
    // Ignore storage errors in restricted contexts
  }
})();

// Toast notification helper (pure JS so both jQuery and fallback can use it)
function showToast(message) {
  var toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 2600);
}

// Primary jQuery application
if (typeof window.jQuery !== "undefined") {
  jQuery(function ($) {
    "use strict";

    var $doc = $(document);
    var $win = $(window);
    var $root = $(document.documentElement);

    // 1. Sample-data banner dismissal
    var $banner = $(".sample-banner");
    try {
      if (localStorage.getItem("portfolio-banner-dismissed") === "1") {
        $banner.hide();
      }
    } catch (err) {}

    $("#dismiss-banner").on("click", function () {
      $banner.slideUp(200);
      try {
        localStorage.setItem("portfolio-banner-dismissed", "1");
      } catch (err) {}
    });

    // 2. Highlight active navigation link
    var currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    $(".nav-links a").each(function () {
      var href = ($(this).attr("href") || "").toLowerCase();
      if (href === currentPage || (currentPage === "" && href === "index.html")) {
        $(this).addClass("active").attr("aria-current", "page");
      }
    });

    // 3. Responsive mobile navigation toggle
    var $menuToggle = $("#menu-toggle");
    var $navLinks = $("#nav-links");

    $menuToggle.on("click", function () {
      var isOpen = $navLinks.toggleClass("open").hasClass("open");
      $(this).attr("aria-expanded", String(isOpen));
    });

    $navLinks.on("click", "a", function () {
      if ($win.width() <= 768) {
        $navLinks.removeClass("open");
        $menuToggle.attr("aria-expanded", "false");
      }
    });

    // 4. Theme switcher (Light / Dark)
    $("#theme-toggle").on("click", function () {
      var next = $root.attr("data-theme") === "dark" ? "light" : "dark";
      $root.attr("data-theme", next);
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch (err) {}
      showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
    });

    // 5. Dynamic copyright year
    $(".current-year").text(new Date().getFullYear());

    // 6. Scroll-to-top button
    var $scrollTopBtn = $("#scroll-top-btn");
    $win.on("scroll", function () {
      if ($win.scrollTop() > 280) {
        $scrollTopBtn.fadeIn(180).css("display", "inline-flex");
      } else {
        $scrollTopBtn.fadeOut(180);
      }
    });

    $scrollTopBtn.on("click", function () {
      $("html, body").animate({ scrollTop: 0 }, 420);
    });

    // 7. Print button (Resume & Bio-Data)
    $doc.on("click", "[data-action='print']", function () {
      window.print();
    });

    // 8. Copy-to-clipboard buttons (Email / Phone / Link)
    $doc.on("click", "[data-copy]", function () {
      var text = $(this).data("copy");
      var label = $(this).data("copy-label") || "Copied to clipboard";
      if (!text) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(String(text)).then(
          function () {
            showToast(label + ": " + text);
          },
          function () {
            showToast(String(text));
          }
        );
      } else {
        var $temp = $("<input>").val(String(text)).appendTo("body").select();
        try {
          document.execCommand("copy");
          showToast(label + ": " + text);
        } catch (err) {
          showToast(String(text));
        }
        $temp.remove();
      }
    });

    // 9. Animate skill progress bars
    function animateSkillBars() {
      $(".progress-fill").each(function () {
        var $bar = $(this);
        var level = $bar.data("level");
        if (level !== undefined && !$bar.hasClass("is-animated")) {
          var rect = this.getBoundingClientRect();
          if (rect.top < window.innerHeight + 60) {
            $bar.addClass("is-animated").css("width", level + "%");
          }
        }
      });
    }

    if ($(".progress-fill").length) {
      setTimeout(animateSkillBars, 120);
      $win.on("scroll resize", animateSkillBars);
    }

    // 10. Resume skill category filter
    $("[data-skill-filter]").on("click", function () {
      var category = $(this).data("skill-filter");
      $(this).addClass("active").siblings("[data-skill-filter]").removeClass("active");

      var $items = $(".skill-item");
      if (category === "all") {
        $items.stop(true, true).fadeIn(200);
      } else {
        $items.each(function () {
          var $el = $(this);
          if ($el.data("category") === category) {
            $el.stop(true, true).fadeIn(200);
          } else {
            $el.stop(true, true).fadeOut(150);
          }
        });
      }
    });

    // 11. Collapsible resume sections
    $("[data-toggle-section]").on("click", function () {
      var targetSelector = $(this).data("toggle-section");
      var $target = $(targetSelector);
      var $btn = $(this);
      $target.slideToggle(220, function () {
        var isVisible = $target.is(":visible");
        $btn.text(isVisible ? "Hide" : "Show").attr("aria-expanded", String(isVisible));
      });
    });

    // 12. Resume Table of Contents Scrollspy
    var $tocLinks = $(".toc-list a[href^='#']");
    if ($tocLinks.length) {
      $win.on("scroll", function () {
        var scrollPos = $win.scrollTop() + 140;
        var currentId = "";
        $tocLinks.each(function () {
          var id = $(this).attr("href");
          var $sec = $(id);
          if ($sec.length && $sec.offset().top <= scrollPos) {
            currentId = id;
          }
        });
        if (currentId) {
          $tocLinks.removeClass("active");
          $tocLinks.filter("[href='" + currentId + "']").addClass("active");
        }
      });
    }

    // 13. Projects page: Category filter + live search
    var $projectCards = $(".project-card[data-category]");
    var activeProjectCategory = "all";

    function filterProjects() {
      var query = ($("#project-search").val() || "").toLowerCase().trim();
      var visibleCount = 0;

      $projectCards.each(function () {
        var $card = $(this);
        var cat = $card.data("category");
        var text = $card.text().toLowerCase();
        var matchesCat = activeProjectCategory === "all" || cat === activeProjectCategory;
        var matchesSearch = !query || text.indexOf(query) !== -1;

        if (matchesCat && matchesSearch) {
          $card.stop(true, true).fadeIn(180);
          visibleCount++;
        } else {
          $card.stop(true, true).hide();
        }
      });

      $("#projects-count").text(
        visibleCount + (visibleCount === 1 ? " project shown" : " projects shown")
      );
      $("#projects-empty").toggle(visibleCount === 0);
    }

    $("[data-project-filter]").on("click", function () {
      activeProjectCategory = $(this).data("project-filter");
      $(this).addClass("active").siblings("[data-project-filter]").removeClass("active");
      filterProjects();
    });

    $("#project-search").on("input", filterProjects);

    // 14. Project detail modal
    var $modal = $("#project-modal");

    function closeModal() {
      $modal.removeClass("is-open").attr("aria-hidden", "true");
      $("body").css("overflow", "");
    }

    $doc.on("click", "[data-open-modal]", function () {
      var $btn = $(this);
      var $card = $btn.closest(".project-card");
      var title = $card.find("h3").text();
      var year = $card.find(".project-year").text();
      var desc = $card.data("details") || $card.find("p").first().text();
      var stack = $card.data("stack") || "";
      var role = $card.data("role") || "Lead Developer";
      var outcome = $card.data("outcome") || "";

      $("#modal-title").text(title);
      $("#modal-year").text(year);
      $("#modal-role").text(role);
      $("#modal-desc").text(desc);
      $("#modal-outcome").text(outcome);

      var $stackList = $("#modal-stack").empty();
      if (stack) {
        String(stack)
          .split(",")
          .forEach(function (item) {
            $("<li>").addClass("tag tag-accent").text($.trim(item)).appendTo($stackList);
          });
      }

      $modal.addClass("is-open").attr("aria-hidden", "false");
      $("body").css("overflow", "hidden");
      $modal.find(".modal-close").trigger("focus");
    });

    $modal.on("click", ".modal-close", closeModal);
    $modal.on("click", function (e) {
      if (e.target === this) closeModal();
    });
    $doc.on("keydown", function (e) {
      if (e.key === "Escape") {
        if ($modal.hasClass("is-open")) {
          closeModal();
        }
        if ($certModal.hasClass("is-open")) {
          closeCertModal();
        }
      }
    });

    // 14b. Certificate lightbox modal
    var $certModal = $("#cert-modal");

    function closeCertModal() {
      $certModal.removeClass("is-open").attr("aria-hidden", "true");
      $("body").css("overflow", "");
    }

    $doc.on("click", "[data-open-cert]", function () {
      var $card = $(this).closest(".cert-card");
      var imgSrc = $card.find("img").attr("src") || "";
      var imgAlt = $card.find("img").attr("alt") || "Certificate image";
      var title = $card.find("h3").text();
      var issuer = $card.find(".cert-issuer").text();
      var date = $card.find(".cert-date").text();

      $("#cert-modal-title").text(title);
      $("#cert-modal-issuer").text(issuer);
      $("#cert-modal-date").text(date);
      $("#cert-modal-img").attr({ src: imgSrc, alt: imgAlt });
      $("#cert-modal-open-link").attr("href", imgSrc);

      $certModal.addClass("is-open").attr("aria-hidden", "false");
      $("body").css("overflow", "hidden");
      $certModal.find(".modal-close").trigger("focus");
    });

    $certModal.on("click", ".modal-close", closeCertModal);
    $certModal.on("click", function (e) {
      if (e.target === this) closeCertModal();
    });
    $doc.on("keydown", ".cert-thumb[role='button']", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        $(this).trigger("click");
      }
    });

    // 15. Contact form validation, character counter & demo submission
    var $form = $("#contact-form");
    var $msgInput = $("#contact-message");
    var $charCount = $("#char-count");
    var MAX_MSG = 600;

    if ($msgInput.length && $charCount.length) {
      $msgInput.on("input", function () {
        var len = $(this).val().length;
        $charCount.text(len + " / " + MAX_MSG + " characters");
      });
    }

    function setFieldError($field, message) {
      var $err = $field.closest(".form-group").find(".field-error");
      if (message) {
        $field.addClass("is-invalid").attr("aria-invalid", "true");
        $err.text(message);
        return false;
      }
      $field.removeClass("is-invalid").removeAttr("aria-invalid");
      $err.text("");
      return true;
    }

    $form.on("submit", function (e) {
      e.preventDefault();

      var $name = $("#contact-name");
      var $email = $("#contact-email");
      var $phone = $("#contact-phone");
      var $subject = $("#contact-subject");
      var $message = $("#contact-message");
      var $feedback = $("#form-feedback");

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var phoneVal = $.trim($phone.val());
      var phoneRegex = /^[+\d\s()-]{7,20}$/;

      var ok = true;
      ok = setFieldError(
        $name,
        $.trim($name.val()).length < 2 ? "Please enter your full name (at least 2 characters)." : ""
      ) && ok;

      ok = setFieldError(
        $email,
        !emailRegex.test($.trim($email.val())) ? "Please enter a valid email address." : ""
      ) && ok;

      ok = setFieldError(
        $phone,
        phoneVal && !phoneRegex.test(phoneVal) ? "Please enter a valid phone number or leave blank." : ""
      ) && ok;

      ok = setFieldError(
        $subject,
        !$subject.val() ? "Please select a subject for your message." : ""
      ) && ok;

      ok = setFieldError(
        $message,
        $.trim($message.val()).length < 10 ? "Message must be at least 10 characters long." : ""
      ) && ok;

      if (!ok) {
        $feedback
          .removeClass("success")
          .addClass("error")
          .text("Please fix the highlighted fields above and try again.")
          .fadeIn(180);
        return;
      }

      var senderName = $.trim($name.val());
      $feedback
        .removeClass("error")
        .addClass("success")
        .html(
          "<strong>Message validated and recorded (demo mode).</strong> Thank you, " +
            $("<div>").text(senderName).html() +
            ". To receive real emails after hosting, connect this form to Formspree, Netlify Forms, or your email endpoint."
        )
        .fadeIn(220);

      $form[0].reset();
      $charCount.text("0 / " + MAX_MSG + " characters");
      showToast("Form submitted successfully");
    });

    // Clear error highlight as user edits a field
    $form.on("input change", "input, select, textarea", function () {
      var $field = $(this);
      if ($field.hasClass("is-invalid")) {
        setFieldError($field, "");
      }
    });

    // 16. Bio-Data quick download summary (.txt)
    $("#download-biodata-txt").on("click", function () {
      var lines = [];
      lines.push("BIO-DATA");
      lines.push("========================================");
      $(".biodata-block").each(function () {
        var heading = $.trim($(this).find(".biodata-heading").text());
        if (!heading || heading === "Declaration") return;
        lines.push("");
        lines.push(heading.toUpperCase());
        lines.push("----------------------------------------");
        $(this)
          .find(".dl-row")
          .each(function () {
            var k = $.trim($(this).find("dt").text());
            var v = $.trim($(this).find("dd").text());
            lines.push(k + ": " + v);
          });
      });
      var blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "biodata.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Downloaded biodata.txt");
    });
  });
} else {
  // Minimal vanilla JS fallback if the jQuery CDN is unreachable offline
  document.addEventListener("DOMContentLoaded", function () {
    var themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var root = document.documentElement;
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("portfolio-theme", next); } catch (err) {}
      });
    }

    var menuBtn = document.getElementById("menu-toggle");
    var navLinks = document.getElementById("nav-links");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", function () {
        navLinks.classList.toggle("open");
      });
    }

    document.querySelectorAll(".progress-fill").forEach(function (bar) {
      var lvl = bar.getAttribute("data-level");
      if (lvl) bar.style.width = lvl + "%";
    });

    document.querySelectorAll("[data-action='print']").forEach(function (btn) {
      btn.addEventListener("click", function () { window.print(); });
    });

    document.querySelectorAll(".current-year").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    // Offline fallback for Certificate Lightbox Modal
    var certModal = document.getElementById("cert-modal");
    if (certModal) {
      var closeCert = function () {
        certModal.classList.remove("is-open");
        certModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      };
      document.querySelectorAll("[data-open-cert]").forEach(function (el) {
        el.addEventListener("click", function () {
          var card = el.closest(".cert-card");
          if (!card) return;
          var img = card.querySelector("img");
          var titleEl = card.querySelector("h3");
          var issuerEl = card.querySelector(".cert-issuer");
          var dateEl = card.querySelector(".cert-date");
          var src = img ? img.getAttribute("src") : "";
          document.getElementById("cert-modal-title").textContent = titleEl ? titleEl.textContent : "";
          document.getElementById("cert-modal-issuer").textContent = issuerEl ? issuerEl.textContent : "";
          document.getElementById("cert-modal-date").textContent = dateEl ? dateEl.textContent : "";
          var modalImg = document.getElementById("cert-modal-img");
          modalImg.setAttribute("src", src);
          modalImg.setAttribute("alt", img ? img.getAttribute("alt") : "Certificate");
          document.getElementById("cert-modal-open-link").setAttribute("href", src);
          certModal.classList.add("is-open");
          certModal.setAttribute("aria-hidden", "false");
          document.body.style.overflow = "hidden";
        });
      });
      var closeBtn = certModal.querySelector(".modal-close");
      if (closeBtn) closeBtn.addEventListener("click", closeCert);
      certModal.addEventListener("click", function (e) {
        if (e.target === certModal) closeCert();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && certModal.classList.contains("is-open")) closeCert();
      });
    }
  });
}
