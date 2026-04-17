import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const sections = [
  {
    id: "hero",
    number: "01",
    eyebrow: "Immersive Intro",
    title: "Welcome to Aethera, the AI-powered life decision engine.",
    description:
      "Aethera simulates futures before humans commit to them, turning ambition, uncertainty, and market complexity into cinematic clarity.",
    detail: "Interactive film / startup reveal"
  },
  {
    id: "problem",
    number: "02",
    eyebrow: "The Problem",
    title: "Modern life choices feel chaotic, fragmented, and emotionally expensive.",
    description:
      "People face career pivots, health tradeoffs, relocation risk, and financial pressure without a system that can model consequences in real time.",
    detail: "Glitch state / overload"
  },
  {
    id: "solution",
    number: "03",
    eyebrow: "The Solution",
    title: "Aethera turns complexity into an intelligent decision cockpit.",
    description:
      "It fuses personal context, predictive AI, and adaptive simulations into a calm interface that recommends next moves with confidence scores and scenario projections.",
    detail: "Futuristic interface / clean signal"
  },
  {
    id: "future",
    number: "04",
    eyebrow: "Future Vision",
    title: "From personal guidance to a living innovation lab for humanity.",
    description:
      "Every decision improves the intelligence layer, evolving Aethera into a global system that anticipates opportunity, reduces regret, and expands possibility.",
    detail: "Infinite scale / cosmic finale"
  }
];

function UIOverlay({ hasStarted, activeSection, audioLevel, onStart, onSectionChange, onPulse }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    const container = overlayRef.current;
    if (!container) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    const hero = container.querySelector(".hero-panel");
    const cards = Array.from(container.querySelectorAll(".story-card"));
    const navItems = Array.from(container.querySelectorAll(".floating-nav a"));
    const progressLine = container.querySelector(".progress-line span");

    const introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    introTimeline
      .fromTo(
        ".hero-kicker, .hero-panel h1, .hero-panel p, .hero-actions, .hero-dashboard",
        { y: 32, opacity: 0, filter: "blur(12px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.1,
          stagger: 0.1
        }
      )
      .fromTo(
        cards,
        { y: 60, opacity: 0.2, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 1, stagger: 0.16 },
        0.2
      );

    const cardTriggers = cards.map((card, index) =>
      ScrollTrigger.create({
        trigger: card,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => onSectionChange(sections[index].id),
        onEnterBack: () => onSectionChange(sections[index].id),
        onToggle: ({ isActive }) => {
          navItems[index]?.classList.toggle("is-active", isActive);
        }
      })
    );

    mm.add("(min-width: 768px)", () => {
      gsap.to(progressLine, {
        scaleY: 1,
        transformOrigin: "top center",
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8
        }
      });

      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.3, y: 120, scale: 0.92, rotateX: -12 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateX: 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              end: "center 48%",
              scrub: 0.9
            }
          }
        );
      });

      gsap.to(hero, {
        yPercent: 18,
        opacity: 0.4,
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: 0.9
        }
      });
    });

    mm.add("(max-width: 767px)", () => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.5, y: 40 },
          {
            opacity: 1,
            y: 0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });
    });

    return () => {
      introTimeline.kill();
      cardTriggers.forEach((trigger) => trigger.kill());
      mm.revert();
    };
  }, [onSectionChange]);

  return (
    <main
      ref={overlayRef}
      className={`ui-overlay section-${activeSection} ${hasStarted ? "is-started" : "is-idle"}`}
      style={{ "--audio-reactivity": 1 + audioLevel * 0.9 }}
    >
      <aside className="floating-nav glass-panel" aria-label="Story progress">
        <div className="progress-line">
          <span />
        </div>
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className={activeSection === section.id ? "is-active" : ""}
            onClick={() => onPulse()}
          >
            <span>{section.number}</span>
            {section.eyebrow}
          </a>
        ))}
      </aside>

      <section id="hero" className="hero-panel">
        <span className="hero-kicker glass-chip">Cinematic Startup Weboreel</span>
        <div className="hero-copy">
          <h1>
            The future does not need
            <br />
            more choices.
            <br />
            It needs orchestration.
          </h1>
          <p>
            Aethera is a premium AI decision engine that visualizes pathways across life,
            startups, careers, and innovation. Scroll to move through the story like a short
            interactive film.
          </p>
        </div>

        <div className="hero-actions">
          <button type="button" className="neon-button" onClick={onStart}>
            Start Experience
          </button>
          <a className="ghost-button" href="#problem" onClick={() => onPulse()}>
            Enter Story Arc
          </a>
        </div>

        <div className="hero-dashboard">
          <div className="dashboard-card">
            <span>Decision Intelligence</span>
            <strong>14.2M futures modeled</strong>
          </div>
          <div className="dashboard-card">
            <span>Signal State</span>
            <strong>Clarity Index 94%</strong>
          </div>
          <div className="dashboard-card">
            <span>Mode</span>
            <strong>{hasStarted ? "Live Simulation" : "Standby Atmosphere"}</strong>
          </div>
        </div>
      </section>

      <section className="story-stack">
        {sections.slice(1).map((section) => (
          <article
            key={section.id}
            id={section.id}
            className={`story-card story-card-${section.id}`}
            onClick={onPulse}
          >
            <div className="card-meta">
              <span className="card-number">{section.number}</span>
              <div>
                <span className="card-eyebrow">{section.eyebrow}</span>
                <span className="card-detail">{section.detail}</span>
              </div>
            </div>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
          </article>
        ))}

        <section className="ending-panel glass-panel" onClick={onPulse}>
          <span className="card-eyebrow">Finale</span>
          <h2>Zooming out from one decision to an infinite universe of possibility.</h2>
          <p>
            The final camera move expands beyond the product and frames Aethera as a platform for
            human progress. The result feels less like a slide deck and more like a premium launch
            film.
          </p>
        </section>
      </section>
    </main>
  );
}

export default UIOverlay;
