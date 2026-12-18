import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const desktop = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches && window.innerWidth > 800;

// Card placement for the pinned work carousel, relative to the active card (mirrors the reference).
function cardState(offset: number): gsap.TweenVars {
  const mobile = window.innerWidth <= 900;
  if (offset === 0) return { top: mobile ? "38%" : "25%", scale: 1, opacity: 1, pointerEvents: "auto" };
  if (offset === -1) return { top: "-10%", scale: 0.3, opacity: 0.4, pointerEvents: "none" };
  if (offset <= -2) return { top: "-25%", scale: 0, opacity: 0, pointerEvents: "none" };
  if (offset === 1) return { top: mobile ? "68%" : "60%", scale: 0.3, opacity: 0.4, pointerEvents: "none" };
  return { top: "82%", scale: 0.1, opacity: 0.1, pointerEvents: "none" };
}

type Options = { lenis: Lenis; onWorkIndex: (index: number) => void };

export function initMotion({ lenis, onWorkIndex }: Options) {
  const cleanups: (() => void)[] = [];
  const listen = <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void, options?: AddEventListenerOptions) => {
    window.addEventListener(type, handler, options);
    cleanups.push(() => window.removeEventListener(type, handler, options));
  };
  lenis.on("scroll", ScrollTrigger.update);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = gsap.context(() => {
    // ---------- Work: pinned card carousel ----------
    const cards = gsap.utils.toArray<HTMLElement>(".work-card");
    const count = cards.length;
    const ring = document.querySelector<SVGCircleElement>(".work-progress circle");
    const counter = document.querySelector<HTMLElement>(".work-progress span");
    const backdrop = document.querySelector<HTMLImageElement>(".work-backdrop");
    const circumference = 2 * Math.PI * 35;
    if (ring) gsap.set(ring, { strokeDasharray: circumference, strokeDashoffset: circumference });
    if (backdrop) gsap.set(backdrop, { opacity: 0.55 });
    cards.forEach((card, i) => gsap.set(card, { ...cardState(i), zIndex: count - i }));
    let current = 0;
    const setActive = (index: number) => {
      if (index === current) return;
      current = index;
      onWorkIndex(index);
      const image = cards[index]?.querySelector("img");
      if (backdrop && image) {
        if (reduceMotion) {
          backdrop.src = image.src;
          gsap.set(backdrop, { opacity: 0.55 });
          return;
        }
        gsap.to(backdrop, {
          opacity: 0,
          duration: 0.25,
          overwrite: "auto",
          onComplete: () => {
            backdrop.src = image.src;
            gsap.to(backdrop, { opacity: 0.55, duration: 0.6 });
          },
        });
      }
    };
    ScrollTrigger.create({
      trigger: ".work",
      start: "top top",
      end: "bottom bottom",
      onLeaveBack: () => setActive(0),
      onUpdate(self) {
        const position = Math.min(self.progress * count, count - 0.0001);
        const index = Math.floor(position);
        cards.forEach((card, i) => {
          const nextState = cardState(i - index);
          if (reduceMotion) gsap.set(card, nextState);
          else gsap.to(card, { ...nextState, duration: 0.6, ease: "power3.out", overwrite: true });
        });
        setActive(index);
        if (ring) ring.style.strokeDashoffset = String(circumference * (1 - (position - index)));
        if (counter) counter.textContent = String(index + 1).padStart(2, "0");
      },
    });

    if (reduceMotion) {
      gsap.set(".site-nav .char > span, .ledger .char > span, .services .char > span, .fall-copy .word > span", { yPercent: 0 });
      gsap.set(".fall-panel", { yPercent: 0, scale: 1, width: "100vw", height: "100vh" });
      gsap.set(".fall-panel .paper-tear", { scaleY: 1 });
      gsap.set(".uiux", { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(".split-left", { xPercent: -100 });
      gsap.set(".split-right", { xPercent: 100 });
      gsap.set(".awards-track", { yPercent: -58, x: () => window.innerWidth * 0.06 });
      return;
    }

    // ---------- Intro, played once the preloader is dismissed ----------
    gsap.set(".site-nav .char > span, .ledger .char > span", { yPercent: 110 });
    gsap.set(".ledger .plus", { scale: 0, rotation: -180 });
    const intro = gsap.timeline({ paused: true, delay: 0.8 })
      .to(".site-nav .char > span", { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: { amount: 0.8 } })
      .to(".ledger .char > span", { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.03 }, "<0.2")
      .to(".ledger .plus", { scale: 1, rotation: 0, duration: 1, ease: "power3.out", stagger: 0.08 }, "<");
    const experience = document.querySelector(".experience");
    const playIntro = () => {
      if (!experience?.classList.contains("is-started") || intro.progress() > 0) return;
      intro.play();
      observer.disconnect();
    };
    const observer = new MutationObserver(playIntro);
    if (experience) observer.observe(experience, { attributes: true, attributeFilter: ["class"] });
    playIntro();
    cleanups.push(() => observer.disconnect());

    // Nav letters drop away while scrolling down and return on scroll up, after 3s idle, or at the footer.
    let navTimer = 0;
    const showNav = () => gsap.to(".site-nav .char > span", { yPercent: 0, duration: 0.35, ease: "power3.out", overwrite: true });
    const hideNav = () => gsap.to(".site-nav .char > span", { yPercent: 110, duration: 0.35, ease: "power3.out", overwrite: true });
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate(self) {
        if (intro.progress() < 1) return;
        window.clearTimeout(navTimer);
        if (self.direction === 1 && self.progress < 0.97) hideNav();
        else showNav();
        navTimer = window.setTimeout(showNav, 3000);
      },
    });
    cleanups.push(() => window.clearTimeout(navTimer));

    // "This will Feel Different": letters assemble from random points as the section arrives.
    gsap.from(".feel-title .char", {
      opacity: 0,
      scale: 0.5,
      transformOrigin: "50% 100%",
      duration: 1.2,
      ease: "power3.out",
      stagger: { each: 0.05, from: "random" },
      scrollTrigger: { trigger: ".about", start: "top 50%", toggleActions: "play none none reverse" },
    });

    // Logo card spins continuously and speeds up on hover.
    const logo = document.querySelector<HTMLElement>(".logo-card");
    if (logo) {
      const spinLogo = gsap.to(logo, { rotationY: "+=360", duration: 8, ease: "none", repeat: -1 });
      const fast = () => gsap.to(spinLogo, { timeScale: 6, duration: 0.4, ease: "power3.out" });
      const slow = () => gsap.to(spinLogo, { timeScale: 1, duration: 1.2, ease: "power3.out" });
      logo.addEventListener("mouseenter", fast);
      logo.addEventListener("mouseleave", slow);
      cleanups.push(() => {
        logo.removeEventListener("mouseenter", fast);
        logo.removeEventListener("mouseleave", slow);
      });
    }

    // ---------- Services: drawn room, rising words, floating tiles, and the "fall" panel that rises over it ----------
    const room = gsap.utils.toArray<SVGGeometryElement>(".services .room *").filter((el) => typeof el.getTotalLength === "function");
    room.forEach((el) => {
      const length = el.getTotalLength();
      gsap.set(el, { strokeDasharray: length, strokeDashoffset: length });
    });
    gsap.set(".services .char > span", { yPercent: 120 });
    gsap.set(".services-legacy .char > span", { yPercent: 0 });
    gsap.set(".fall-panel", { yPercent: 100, scale: 0.3 });
    gsap.set(".fall-panel .paper-tear", { scaleY: 2.6 });
    gsap.set(".fall-panel .paper-tear.is-bottom", { rotation: 180 });
    gsap.set(".fall-copy .word > span", { yPercent: 120 });

    gsap.set(".services-intro-heading", { xPercent: 55 });
    gsap.timeline({ scrollTrigger: { trigger: ".services-intro", start: "top 85%", end: "bottom top", scrub: true } })
      .to(".services-intro-heading", { xPercent: 0, ease: "none" }, 0)
      .to(".services-intro-heading .char", { fontSize: "14.5vw", stagger: 0.06, ease: "none" }, 0);

    gsap.from(".services-legacy .char", {
      scale: 0.25,
      stagger: 0.06,
      ease: "none",
      scrollTrigger: { trigger: ".services", start: "top bottom", end: "top top", scrub: true },
    });

    const services = gsap.timeline({ scrollTrigger: { trigger: ".services", start: "top top", end: "bottom bottom", scrub: 0.7 } });
    // The reference sequences these beats end-to-end: first the room is drawn, then Legacy leaves,
    // then each skill word gets its own non-overlapping hold before the fall panel covers everything.
    services.to(room, { strokeDashoffset: 0, duration: 3, stagger: 0.11 }, 0);
    services.to(".services-legacy .char > span", { yPercent: -130, duration: 1, delay: 0.5, stagger: 0.1 });
    const serviceEls = gsap.utils.toArray<HTMLElement>(".service");
    serviceEls.forEach((service, index) => {
      const word = service.querySelectorAll(".services-word .char > span");
      const items = service.querySelectorAll("li .char > span");
      services.to(word, { yPercent: 0, duration: 1, stagger: 0.03, ease: "power4.out" });
      services.to(items, { yPercent: 0, duration: 0.6, stagger: 0.04 }, "<");
      if (index < serviceEls.length - 1) {
        services.to(word, { yPercent: -120, duration: 1, stagger: 0.02 }, "+=0.35");
        services.to(items, { yPercent: -120, duration: 1, stagger: 0.02 }, "<");
      } else {
        services.to({}, { duration: 0.35 });
      }
    });
    services.to(".fall-panel", { yPercent: 0, duration: 2 });
    services.to(".fall-panel", { scale: 1, width: "100vw", height: "100vh", duration: 0.6 });
    services.to(".fall-panel .paper-tear", { scaleY: 1, duration: 0.6 });
    services.to(".fall-copy .word > span", { yPercent: 0, duration: 0.6, stagger: 0.04 }, "-=0.2");
    services.to({}, { duration: 1.1 });

    gsap.timeline({ scrollTrigger: { trigger: ".services", start: "top top", end: "70% bottom", scrub: 1 } })
      .to(".uiux", { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.08, ease: "power3.out" }, 0)
      .fromTo(".uiux img", { yPercent: 25 }, { yPercent: -25, stagger: 0.08, ease: "none" }, 0);

    // ---------- Text reveals ----------
    gsap.utils.toArray<HTMLElement>(".fact").forEach((fact) => {
      gsap.timeline({ scrollTrigger: { trigger: fact, start: "top center", once: true } })
        .from(fact.querySelectorAll("strong .char"), { opacity: 0, y: 50, filter: "blur(4px)", duration: 1.4, ease: "expo.out", stagger: { each: 0.04, from: "random" } })
        .from(fact.querySelectorAll("div .word"), { opacity: 0, y: 20, filter: "blur(4px)", duration: 1, ease: "power4.out", stagger: { each: 0.05, from: "random" } }, "-=0.8");
    });
    gsap.utils.toArray<HTMLElement>("[data-words]").forEach((el) => {
      gsap.from(el.querySelectorAll(".word"), {
        y: 50,
        opacity: 0,
        filter: "blur(2px)",
        duration: 1.4,
        stagger: { each: 0.05, from: "random" },
        ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
    gsap.from(".ending h2 .char", {
      y: 150,
      opacity: 0,
      rotateX: -90,
      scale: 0.7,
      filter: "blur(4px)",
      color: "#990000",
      duration: 0.8,
      stagger: 0.01,
      ease: "expo.out",
      scrollTrigger: { trigger: ".ending", start: "top 75%" },
    });

    // Process: tall parallax portrait with steps that rise in one by one.
    gsap.fromTo(".process-image", { scale: 1.25, yPercent: 6 }, { scale: 1, yPercent: -6, ease: "none", scrollTrigger: { trigger: ".process", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.utils.toArray<HTMLElement>(".process-step").forEach((step) => {
      gsap.timeline({ scrollTrigger: { trigger: step, start: "top 82%", toggleActions: "play none none reverse" } })
        .from(step, { y: window.innerWidth > 900 ? 110 : 40, opacity: 0, duration: 0.8, ease: "power4.out" })
        .from(step.querySelectorAll("h3 .word > span"), { yPercent: 120, opacity: 0, filter: "blur(4px)", stagger: 0.05, duration: 0.5, ease: "power4.out" }, "-=0.4")
        .from(step.querySelectorAll("p .word > span"), { yPercent: 120, opacity: 0, stagger: 0.015, duration: 0.4, ease: "power3.out" }, "-=0.35");
    });

    // Journal: the middle card starts high and settles into the row.
    if (window.innerWidth > 900) {
      gsap.fromTo(".post:nth-child(2)", { yPercent: -90 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".journal", start: "top 10%", end: "120% bottom", scrub: true } });
    }

    // Education: curtain opens, milestone cards glide past, curtain closes.
    const track = document.querySelector<HTMLElement>(".awards-track");
    if (track) {
      gsap.set(track, { yPercent: -58 });
      gsap.timeline({ scrollTrigger: { trigger: ".awards", start: "top top", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true } })
        .to(".split-left", { xPercent: -100, ease: "none", duration: 1 }, 0)
        .to(".split-right", { xPercent: 100, ease: "none", duration: 1 }, 0)
        .fromTo(track, { x: () => window.innerWidth }, { x: () => window.innerWidth * 0.5 - track.scrollWidth, ease: "none", duration: 3 }, 0.6)
        .to(".split-left", { xPercent: 0, ease: "none", duration: 1 }, 3.4)
        .to(".split-right", { xPercent: 0, ease: "none", duration: 1 }, 3.4);
    }
  });
  cleanups.push(() => ctx.revert());

  // Plus icons in the ledger spin with scroll velocity.
  let lastY = window.scrollY;
  let spin = 0;
  const pluses = document.querySelectorAll<SVGElement>(".ledger .plus");
  listen("scroll", () => {
    spin += (window.scrollY - lastY) * 0.3;
    lastY = window.scrollY;
    gsap.set(pluses, { rotation: spin });
  });

  // "Let's Connect": magnetic on hover, slides away while scrolling down.
  const connect = document.querySelector<HTMLElement>(".connect");
  if (connect) {
    let lastScroll = window.scrollY;
    listen("scroll", () => {
      const y = window.scrollY;
      gsap.to(connect, { xPercent: y > lastScroll && y > 100 ? 300 : 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      lastScroll = y;
    });
    const onMove = (event: MouseEvent) => {
      const rect = connect.getBoundingClientRect();
      gsap.to(connect, { x: (event.clientX - rect.left - rect.width / 2) * 0.2, y: (event.clientY - rect.top - rect.height / 2) * 0.2, duration: 0.4, ease: "power3.out" });
    };
    const onLeave = () => gsap.to(connect, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
    connect.addEventListener("mousemove", onMove);
    connect.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      connect.removeEventListener("mousemove", onMove);
      connect.removeEventListener("mouseleave", onLeave);
    });
  }

  if (desktop()) {
    // Floating service tiles follow the cursor with a 3D tilt.
    const tiles = document.querySelector<HTMLElement>(".pictures-services");
    const pointer = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
    listen("mousemove", (event) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
    });
    const tick = () => {
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      if (tiles) {
        gsap.set(tiles, {
          x: (pointer.x - innerWidth / 2) * 0.35,
          y: (pointer.y - innerHeight / 2) * 0.35,
          rotationY: gsap.utils.mapRange(0, innerWidth, -45, 45, pointer.x),
          rotationX: gsap.utils.mapRange(0, innerHeight, 25, -25, pointer.y),
          transformPerspective: 1200,
          force3D: true,
        });
      }
    };
    gsap.ticker.add(tick);
    cleanups.push(() => gsap.ticker.remove(tick));

    // Journey article panel: the close button follows the cursor while the full-screen panel is open.
    listen("mousemove", (event) => {
      const button = document.querySelector<HTMLElement>(".article.is-open .panel-close");
      if (!button) return;
      const homeX = window.innerWidth * 0.97 - button.offsetWidth / 2;
      const homeY = 28 + button.offsetHeight / 2;
      gsap.to(button, { x: event.clientX - homeX, y: event.clientY - homeY, duration: 0.3, ease: "power3.out", overwrite: "auto" });
    });
  }

  const refresh = () => ScrollTrigger.refresh();
  window.setTimeout(refresh, 300);
  document.fonts?.ready.then(refresh);

  return () => {
    lenis.off("scroll", ScrollTrigger.update);
    cleanups.forEach((cleanup) => cleanup());
  };
}
