(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const closeNav = () => {
    nav?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  toggle?.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    nav?.classList.toggle("open", !expanded);
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNav();
  });
  document.addEventListener("click", (event) => {
    if (nav?.classList.contains("open") && !nav.contains(event.target) && !toggle?.contains(event.target)) {
      closeNav();
    }
  });

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    if (!track || !track.children.length) return;
    const cards = [...track.children];
    const dots = carousel.querySelector(".carousel-dots");
    const previous = carousel.querySelector(".carousel-prev");
    const next = carousel.querySelector(".carousel-next");

    const cardStep = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return Math.max(1, cards[0].getBoundingClientRect().width + gap);
    };
    const pageCount = () => Math.max(1, Math.round((track.scrollWidth - track.clientWidth) / cardStep()) + 1);
    const currentPage = () => Math.min(pageCount() - 1, Math.round(track.scrollLeft / cardStep()));

    const renderDots = () => {
      if (!dots) return;
      const count = pageCount();
      dots.replaceChildren(...Array.from({ length: count }, (_, index) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
        dot.setAttribute("aria-current", String(index === currentPage()));
        dot.addEventListener("click", () => track.scrollTo({ left: Math.min(index * cardStep(), track.scrollWidth - track.clientWidth), behavior: "smooth" }));
        return dot;
      }));
    };

    const syncDots = () => dots?.querySelectorAll("button").forEach((dot, index) => {
      dot.setAttribute("aria-current", String(index === currentPage()));
    });

    previous?.addEventListener("click", () => track.scrollBy({ left: -cardStep(), behavior: "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: cardStep(), behavior: "smooth" }));
    track.addEventListener("scroll", syncDots, { passive: true });
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); track.scrollBy({ left: cardStep(), behavior: "smooth" }); }
      if (event.key === "ArrowLeft") { event.preventDefault(); track.scrollBy({ left: -cardStep(), behavior: "smooth" }); }
    });

    let activePointerId = null;
    let dragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let suppressClick = false;

    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || event.button !== 0 || event.target.closest("a, button")) return;
      activePointerId = event.pointerId;
      dragStartX = event.clientX;
      dragStartScroll = track.scrollLeft;
    });
    track.addEventListener("pointermove", (event) => {
      if (activePointerId !== event.pointerId) return;
      const deltaX = event.clientX - dragStartX;
      if (!dragging) {
        if (Math.abs(deltaX) < 5) return;
        dragging = true;
        suppressClick = true;
        track.classList.add("dragging");
        track.style.scrollSnapType = "none";
        track.style.scrollBehavior = "auto";
        track.setPointerCapture(event.pointerId);
      }
      track.scrollLeft = dragStartScroll - deltaX;
    });
    const endDrag = (event) => {
      if (activePointerId !== event.pointerId) return;
      activePointerId = null;
      if (!dragging) return;
      dragging = false;
      track.classList.remove("dragging");
      track.style.scrollSnapType = "";
      track.style.scrollBehavior = "";
      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }
      setTimeout(() => { suppressClick = false; }, 0);
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("click", (event) => {
      if (suppressClick) event.preventDefault();
    }, true);

    new ResizeObserver(renderDots).observe(track);
    renderDots();
  });

  const initInfiniteMarquee = (containerSelector, trackSelector, groupSelector, evenUnitCopies = false) => {
    document.querySelectorAll(containerSelector).forEach((container) => {
      const track = container.querySelector(trackSelector);
      const group = container.querySelector(groupSelector);
      if (!track || !group || !group.children.length) return;

      const originals = [...group.children].map((node) => node.cloneNode(true));
      let cloneGroup = null;

      const syncMarqueeCopies = () => {
        if (cloneGroup) {
          cloneGroup.remove();
          cloneGroup = null;
        }
        group.replaceChildren(...originals.map((node) => node.cloneNode(true)));
        const unitWidth = group.getBoundingClientRect().width;
        if (unitWidth > 0 && container.clientWidth > 0) {
          let copiesNeeded = Math.max(1, Math.ceil(container.clientWidth / unitWidth));
          if (evenUnitCopies && originals.length % 2 === 1 && copiesNeeded % 2 === 1) {
            copiesNeeded += 1;
          }
          for (let i = 1; i < copiesNeeded; i++) {
            originals.forEach((card) => {
              const dup = card.cloneNode(true);
              dup.setAttribute("aria-hidden", "true");
              group.appendChild(dup);
            });
          }
        }
        cloneGroup = group.cloneNode(true);
        cloneGroup.setAttribute("aria-hidden", "true");
        track.appendChild(cloneGroup);
      };

      let lastWidth = 0;
      new ResizeObserver(() => {
        const w = container.clientWidth;
        if (w > 0 && w !== lastWidth) {
          lastWidth = w;
          syncMarqueeCopies();
        }
      }).observe(container);
      syncMarqueeCopies();
    });
  };

  initInfiniteMarquee(".client-marquee-row", ".client-marquee-track", ".client-marquee-group");
  initInfiniteMarquee(".testimonial-marquee", ".testimonial-track", ".testimonial-group");
  initInfiniteMarquee(".team-marquee", ".team-marquee-track", ".team-marquee-group", true);

  document.querySelectorAll(".video-card video").forEach((video) => {
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.play().catch(() => {});
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
