document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => nav.classList.toggle("open"));
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => nav.classList.remove("open"))
    );
  }

  const path = window.location.pathname.replace(/\/index\.html$/, "/");
  document.querySelectorAll(".main-nav a[data-nav]").forEach((a) => {
    if (a.getAttribute("href") === path) a.classList.add("active");
  });

  const stickyBar = document.querySelector(".sticky-apply");
  if (stickyBar && path !== "/apply/") {
    window.addEventListener("scroll", () => {
      stickyBar.classList.toggle("show", window.scrollY > 400);
    });
  }

  document.querySelectorAll(".accordion-item").forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    const panel = item.querySelector(".accordion-panel");
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".accordion-trigger").forEach((t) => {
        t.setAttribute("aria-expanded", "false");
        t.closest(".accordion-item").querySelector(".accordion-panel").style.maxHeight = null;
      });
      if (!isOpen) {
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  const form = document.getElementById("apply-form");
  if (form) {
    const fileInput = document.getElementById("resume");
    const fileDrop = document.getElementById("file-drop");
    const fileLabel = document.getElementById("file-drop-label");
    const status = document.getElementById("form-status");
    const submitBtn = form.querySelector('button[type="submit"]');
    const MAX_BYTES = 4 * 1024 * 1024;

    fileDrop.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (!file) return;
      if (file.type !== "application/pdf") {
        status.textContent = "Please upload a PDF file.";
        status.className = "form-status error";
        fileInput.value = "";
        return;
      }
      if (file.size > MAX_BYTES) {
        status.textContent = "Resume must be 4MB or smaller.";
        status.className = "form-status error";
        fileInput.value = "";
        return;
      }
      fileLabel.textContent = file.name;
      fileDrop.classList.add("has-file");
      status.className = "form-status";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.className = "form-status";
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";

      try {
        const res = await fetch("/api/apply", {
          method: "POST",
          body: new FormData(form),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Something went wrong. Please try again.");
        }
        form.reset();
        fileLabel.textContent = "Click to upload your resume";
        fileDrop.classList.remove("has-file");
        status.textContent = "Application received — we'll be in touch if you're selected.";
        status.className = "form-status success";
      } catch (err) {
        status.textContent = err.message || "Something went wrong. Please try again.";
        status.className = "form-status error";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Application";
      }
    });
  }
});
