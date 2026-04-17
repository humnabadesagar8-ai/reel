import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Dashboard from "./Dashboard";

gsap.registerPlugin(ScrollTrigger);

const STORY_SECTIONS = [
  {
    id: "intro",
    number: "01",
    eyebrow: "Intro",
    title: "Every decision creates a new universe",
    description:
      "NeuroSphere turns uncertainty into a cinematic intelligence layer, modeling millions of possible futures across life, health, work, and innovation."
  },
  {
    id: "problem",
    number: "02",
    eyebrow: "Problem",
    title: "Humans are forced to navigate life through noise, not signal.",
    description:
      "Career pivots, funding pressure, family tradeoffs, and health uncertainty collide at once. The result is paralysis, regret, and reactive decisions."
  },
  {
    id: "solution",
    number: "03",
    eyebrow: "Solution",
    title: "NeuroSphere maps complexity into a living neural universe.",
    description:
      "Its AI engine transforms chaos into connected decision nodes, forecasting outcomes and surfacing the highest-upside path in real time."
  },
  {
    id: "dashboard",
    number: "04",
    eyebrow: "Dashboard",
    title: "A product interface built like mission control for your future.",
    description:
      "The command layer reveals predictive confidence, path generation, and live opportunity scanning inside a premium glass cockpit."
  },
  {
    id: "future",
    number: "05",
    eyebrow: "Future Vision",
    title: "From one human choice to a universe-scale innovation engine.",
    description:
      "As the camera pulls outward, NeuroSphere becomes a platform for civilization design, not just personal productivity."
  }
];

function UIOverlay({
  activeSection,
  audioLevel,
  hasStarted,
  selectedNode,
  onActivatePulse,
  onNodeSelect,
  onSectionChange,
  onStart
}) {
  const overlayRef = useRef(null);

  useEffect(() => {
    const container = overlayRef.current;
    if (!container) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    const cards = Array.from(container.querySelectorAll("[data-story-card]"));
    const navItems = Array.from(container.querySelectorAll(".story-nav-link"));
    const introItems = container.querySelectorAll(".intro-kicker, .intro-title, .intro-copy, .intro-actions, .intro-stats");

    const introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
    introTimeline.fromTo(
      introItems,
      { opacity: 0, y: 36, filter: "blur(14px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.05, stagger: 0.11 }
    );

    const triggers = STORY_SECTIONS.map((section) =>
      ScrollTrigger.create({
        trigger: `#${section.id}`,
        start: "top center",
        end: "bottom center",
        onEnter: () => onSectionChange(section.id),
        onEnterBack: () => onSectionChange(section.id)
      })
    );

    mm.add("(min-width: 900px)", () => {
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0.24, y: 120, rotateX: -14, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              end: "top 36%",
              scrub: 0.7,
              onUpdate: ({ progress }) => {
                navItems[index + 1]?.classList.toggle("is-active", progress > 0.2 && progress < 1);
              }
            }
          }
        );
      });

      gsap.to(".story-progress-fill", {
        scaleY: 1,
        ease: "none",
        transformOrigin: "top center",
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8
        }
      });
    });

    mm.add("(max-width: 899px)", () => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.45, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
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
      mm.revert();
      triggers.forEach((trigger) => trigger.kill());
    };
  }, [onSectionChange]);

  return (
    <main
      ref={overlayRef}
      className={`ui-overlay section-${activeSection}`}
      style={{ "--audio-reactivity": 1 + audioLevel * 0.75 }}
    >
      <aside className="story-nav glass-panel" aria-label="Story navigation">
        <div className="story-progress">
          <span className="story-progress-fill" />
        </div>
        {STORY_SECTIONS.map((section) => (
          <a
            key={section.id}
            className={`story-nav-link ${activeSection === section.id ? "is-active" : ""}`}
            href={`#${section.id}`}
            onClick={() => onActivatePulse()}
          >
            <span>{section.number}</span>
            {section.eyebrow}
          </a>
        ))}
      </aside>

      <section id="intro" className="intro-stage">
        <div className="intro-panel glass-panel">
          <span className="intro-kicker">NeuroSphere / AI Decision & Innovation Engine</span>
          <h1 className="intro-title">Every decision creates a new universe</h1>
          <p className="intro-copy">
            An immersive product film for a billion-dollar future company. Scroll through a 3D
            neural cosmos where AI translates uncertainty into momentum, clarity, and breakthrough
            decisions.
          </p>

          <div className="intro-actions">
            <button type="button" className="neon-button" onClick={onStart}>
              Start Experience
            </button>
            <a className="ghost-button" href="#solution" onClick={() => onActivatePulse()}>
              View AI Universe
            </a>
          </div>

          <div className="intro-stats">
            <article className="stat-chip">
              <span>Decision Accuracy</span>
              <strong>98%</strong>
            </article>
            <article className="stat-chip">
              <span>Future Paths Generated</span>
              <strong>12.8M</strong>
            </article>
            <article className="stat-chip">
              <span>Selected Node</span>
              <strong>{selectedNode}</strong>
            </article>
          </div>
        </div>
      </section>

      <section className="story-stack">
        {STORY_SECTIONS.slice(1, 3).map((section) => (
          <article
            key={section.id}
            id={section.id}
            className={`story-card story-card-${section.id} glass-panel`}
            data-story-card="true"
            onClick={() => onActivatePulse()}
          >
            <div className="story-head">
              <span className="story-number">{section.number}</span>
              <div>
                <span className="story-eyebrow">{section.eyebrow}</span>
                <span className="story-meta">Cinematic narrative state</span>
              </div>
            </div>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
          </article>
        ))}

        <section id="dashboard" className="dashboard-stage" data-story-card="true">
          <Dashboard
            audioLevel={audioLevel}
            hasStarted={hasStarted}
            selectedNode={selectedNode}
            onActivatePulse={onActivatePulse}
            onNodeSelect={onNodeSelect}
          />
        </section>

        <article
          id="future"
          className="story-card story-card-future glass-panel"
          data-story-card="true"
          onClick={() => onActivatePulse()}
        >
          <div className="story-head">
            <span className="story-number">05</span>
            <div>
              <span className="story-eyebrow">Future Vision</span>
              <span className="story-meta">Final expansion sequence</span>
            </div>
          </div>
          <h2>When intelligence compounds, one human choice becomes a species-scale advantage.</h2>
          <p>
            The ending sequence expands the decision graph into an infinite luminous field. It
            frames NeuroSphere as the operating system for life design, startup invention, and
            coordinated human progress.
          </p>
          <div className="future-burst" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </article>
      </section>
    </main>
  );
}

export default UIOverlay;
