const NODE_CHOICES = [
  { id: "origin", label: "Origin Core" },
  { id: "career", label: "Career Pivot" },
  { id: "health", label: "Health Signal" },
  { id: "venture", label: "Venture Arc" },
  { id: "family", label: "Family Path" },
  { id: "wealth", label: "Capital Flow" },
  { id: "research", label: "Innovation Lab" }
];

function Dashboard({ audioLevel, hasStarted, selectedNode, onActivatePulse, onNodeSelect }) {
  return (
    <div className="dashboard-shell glass-panel">
      <div className="dashboard-copy">
        <span className="story-eyebrow">Dashboard</span>
        <h2>NeuroSphere Command Layer</h2>
        <p>
          A glassmorphism cockpit where decision intelligence turns into action. Every control is
          alive, reactive, and designed to feel like product cinema rather than a template UI.
        </p>
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-panel dashboard-analytics">
          <header>
            <span>Live Analytics</span>
            <strong>{hasStarted ? "Simulation Active" : "Awaiting Launch"}</strong>
          </header>
          <div className="metric-list">
            <article className="metric-card">
              <span>Decision Accuracy</span>
              <strong>98%</strong>
            </article>
            <article className="metric-card">
              <span>Future Paths Generated</span>
              <strong>12,847,221</strong>
            </article>
            <article className="metric-card">
              <span>Opportunity Delta</span>
              <strong>+184%</strong>
            </article>
          </div>
        </section>

        <section className="dashboard-panel dashboard-graph">
          <header>
            <span>Node Focus</span>
            <strong>{selectedNode}</strong>
          </header>
          <div className="node-grid">
            {NODE_CHOICES.map((node) => (
              <button
                key={node.id}
                type="button"
                className={`node-button ${selectedNode === node.id ? "is-active" : ""}`}
                onClick={() => {
                  onNodeSelect(node.id);
                  onActivatePulse();
                }}
              >
                {node.label}
              </button>
            ))}
          </div>
        </section>

        <section className="dashboard-panel dashboard-signal">
          <header>
            <span>Signal Reactivity</span>
            <strong>{Math.round((0.62 + audioLevel * 0.38) * 100)}%</strong>
          </header>
          <div className="signal-bars" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, index) => (
              <span
                key={`bar-${index}`}
                style={{
                  height: `${35 + ((index % 6) + audioLevel * 18) * 8}%`
                }}
              />
            ))}
          </div>
        </section>

        <section className="dashboard-panel dashboard-actions">
          <header>
            <span>Action Layer</span>
            <strong>Hands-on Demo</strong>
          </header>
          <div className="action-cluster">
            <button type="button" className="neon-button" onClick={onActivatePulse}>
              Simulate Breakthrough
            </button>
            <button type="button" className="ghost-button" onClick={onActivatePulse}>
              Expand Opportunity Map
            </button>
            <button type="button" className="ghost-button" onClick={onActivatePulse}>
              Lock Highest-Confidence Path
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
