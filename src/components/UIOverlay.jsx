import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const sections = [
  {
    id: "hero",
    number: "01",
    eyebrow: "Hackathon Launchpad",
    title: "Startup Innovation Weboreel",
    description:
      "An immersive 3D story deck built to pitch the next wave of AI-native startups with cinematic motion, depth, and momentum.",
    cta: "Scroll To Explore"
  },
  {
    id: "problem",
    number: "02",
    eyebrow: "Problem Statement",
    title: "Innovation stalls when founders drown in fragmented insight.",
    description:
      "Startups lose velocity because research, validation, market signals, and execution planning live in disconnected tools and static slides."
  },
  {
    id: "solution",
    number: "03",
    eyebrow: "Solution",
    title: "Meet NovaForge, an AI co-founder engine for startup execution.",
    description:
      "NovaForge transforms raw ideas into validated roadmaps, live market intelligence, MVP blueprints, and investor-ready narratives through one adaptive intelligence layer."
  },
  {
    id: "future",
    number: "04",
    eyebrow: "Future Vision",
    title: "From startup studio to autonomous innovation ecosystem.",
    description:
      "The platform grows into a real-time venture operating system that predicts market whitespace, coordinates teams, and continuously optimizes product-market fit."
  }
];

function UIOverlay() {
  const overlayRef = useRef(null);

  useEffect(() => {
    const container = overlayRef.current;
    if (!container) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    const cards = container.querySelectorAll(".story-card");
    const hero = container.querySelector(".hero-panel");
    const progressLine = container.querySelector(".progress-line span");
    const heroTitle = container.querySelector(".hero-copy h1");
    const heroBody = container.querySelector(".hero-copy p");
    const heroMetrics = container.querySelectorAll(".metric-pill");
    const navItems = container.querySelectorAll(".floating-nav a");

    const revealTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    revealTimeline
      .fromTo(
        hero,
        { opacity: 0, y: 30, filter: "blur(12px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.15 }
      )
      .fromTo(
        cards,
        { opacity: 0, y: 48, filter: "blur(10px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.9,
          stagger: 0.16
        },
        0.24
      )
      .fromTo(
        [heroTitle, heroBody, ...heroMetrics],
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.08 },
        0.18
      );

    mm.add("(min-width: 768px)", () => {
      gsap.to(progressLine, {
        scaleY: 1,
        ease: "none",
        transformOrigin: "top center",
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6
        }
      });

      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          {
            y: 90,
            opacity: 0.28,
            scale: 0.94,
            rotateX: -10
          },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            rotateX: 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              end: "center 50%",
              scrub: 0.9
            }
          }
        );

        ScrollTrigger.create({
          trigger: card,
          start: "top center",
          end: "bottom center",
          onToggle: ({ isActive }) => {
            navItems[index]?.classList.toggle("is-active", isActive);
          }
        });
      });
    });

    mm.add("(max-width: 767px)", () => {
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { y: 40, opacity: 0.45 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              toggleActions: "play none none reverse"
            }
          }
        );

        ScrollTrigger.create({
          trigger: card,
          start: "top center",
          end: "bottom center",
          onToggle: ({ isActive }) => {
            navItems[index]?.classList.toggle("is-active", isActive);
          }
        });
      });
    });

    return () => {
      revealTimeline.kill();
      mm.revert();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <main ref={overlayRef} className="ui-overlay">
      <aside className="floating-nav glass-panel" aria-label="Story progress">
        <div className="progress-line">
          <span />
        </div>
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            <span>{section.number}</span>
            {section.eyebrow}
          </a>
        ))}
      </aside>

      <section className="hero-panel">
        <div className="glass-chip">Startup Innovation Intro</div>
        <div className="hero-copy">
          <h1>Startup Innovation Weboreel</h1>
          <p>
            A futuristic scroll-driven pitch experience designed to make bold startup ideas feel
            tangible, cinematic, and investment-ready.
          </p>
        </div>
        <div className="metrics-row">
          <div className="metric-pill">
            <strong>360 Deg</strong>
            Immersive background
          </div>
          <div className="metric-pill">
            <strong>AI</strong>
            Startup storytelling
          </div>
          <div className="metric-pill">
            <strong>Live</strong>
            Motion-driven pitch
          </div>
        </div>
        <div className="hero-actions">
          <a className="neon-button" href="#problem">
            Enter The Story
          </a>
          <a className="ghost-button" href="#future">
            See The Vision
          </a>
        </div>
      </section>

      <section className="story-stack">
        {sections.map((section) => (
          <article key={section.id} id={section.id} className="story-card">
            <div className="card-meta">
              <span className="card-number">{section.number}</span>
              <span className="card-eyebrow">{section.eyebrow}</span>
            </div>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
            {section.cta ? <span className="card-hint">{section.cta}</span> : null}
          </article>
        ))}
      </section>
    </main>
  );
}

export default UIOverlay;
