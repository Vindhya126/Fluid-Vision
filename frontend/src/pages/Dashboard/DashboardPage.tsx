import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import fluidVisionLogo from "../../assets/Logo.png";
import backgroundImage from "../../assets/FluidVision Water Quality Dashboard.jpg";
import { getReadings, type ReadingResponse } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import "./DashboardPage.css";

function formatDate(timestamp: string): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function DashboardPage() {
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [readings, setReadings] = useState<ReadingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  const loadReadings = async () => {
    try {
      setLoading(true);
      const data = await getReadings({ limit: 10 });
      setReadings(data.readings);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load readings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadReadings();
  }, []);

  // Latest 3 readings for the Recent Samples section
  const latestReadings = readings.slice(0, 3);

  // Compute stats from readings
  const stats = [
    {
      icon: "⌕",
      value: total.toString(),
      label: "Samples Analysed",
      detail: "Total water samples tested",
      style: "teal",
    },
    {
      icon: "↗",
      value: readings.length > 0 ? formatDate(readings[0].timestamp) : "—",
      label: "Latest Sample",
      detail: readings.length > 0 ? "Most recent reading" : "No samples yet",
      style: "blue",
    },
    {
      icon: "✔",
      value: readings.filter((r) => r.values.pH >= 6.5 && r.values.pH <= 8.5).length.toString(),
      label: "Safe pH Range",
      detail: "Samples with pH 6.5-8.5",
      style: "aqua",
    },
    {
      icon: "⚠",
      value: readings.filter((r) => r.values.pH < 6.5 || r.values.pH > 8.5).length.toString(),
      label: "Needs Attention",
      detail: "Samples outside safe pH range",
      style: "gold",
    },
  ];

  const userName = user?.full_name || "User";

  return (
    <main
      className="dashboard-page"
      style={{
        backgroundImage: `linear-gradient(
      to bottom,
      rgba(5, 27, 35, 0.18),
      rgba(4, 25, 34, 0.38)
    ), url(${backgroundImage})`,
      }}
    >
      <div className="dashboard-shell">
        {/* LEFT SIDEBAR */}
        <aside className="dashboard-sidebar">
          <Link to="/" className="dashboard-brand">
            <img
              src={fluidVisionLogo}
              alt="FluidVision Logo"
              className="brand-logo"
            />
            <span className="dashboard-brand-copy">
              <span>FluidVision</span>
              <small>Water Quality Monitoring</small>
            </span>
          </Link>

          <nav className="dashboard-nav" aria-label="Main navigation">
            {navigation.map((item) => {
              const isAddSample = item.label === "Add Sample";

              if (isAddSample) {
                return (
                  <Link
                    key={item.label}
                    to="/add-sample"
                    className="dashboard-nav-item"
                  >
                    <span className="dashboard-nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <button
                  key={item.label}
                  type="button"
                  className={`dashboard-nav-item ${
                    item.active ? "active" : ""
                  }`}
                  onClick={() => {
                    if (!item.active) {
                      alert(`${item.label} page will be added next.`);
                    }
                  }}
                >
                  <span className="dashboard-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.active && <span className="dashboard-nav-indicator" />}
                </button>
              );
            })}
          </nav>

          <div className="dashboard-sidebar-footer">
            <span className="dashboard-status-dot" />
            <span>
              <strong>System Status</strong>
              
            </span>
          </div>
        </aside>

        {/* MAIN DASHBOARD */}
        <section className="dashboard-main">
          <header className="dashboard-topbar">
            <div className="dashboard-mobile-brand">
              💧 FluidVision
            </div>

            <div className="dashboard-profile-wrap">
              <button
                type="button"
                className="dashboard-profile"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((open) => !open)}
              >
                <span className="dashboard-avatar">
                  <span className="avatar-head" />
                  <span className="avatar-body" />
                </span>

                <span className="dashboard-profile-text">
                  <strong>{userName}</strong>
                  <small>Student</small>
                </span>

                <span className="dashboard-chevron">
                  {profileOpen ? "⌃" : "⌄"}
                </span>
              </button>

              {profileOpen && (
                <div className="dashboard-profile-menu">
                  <strong>{userName}</strong>
                  <span>{user?.email}</span>
                  <button
                    type="button"
                    onClick={() =>
                      alert("Profile details will be connected later.")
                    }
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      // logout() handles navigation via useAuth
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </header>

          <div className="dashboard-welcome">
            <p className="dashboard-eyebrow">YOUR WATER QUALITY OVERVIEW</p>
            <h1>
              Greetings, {userName.split(" ")[0]}! <span>👋</span>
            </h1>
            <p>
              Monitor water quality and predict its condition with ease.
            </p>
          </div>

          {/* SUMMARY CARDS */}
          <section className="dashboard-stats" aria-label="Sample statistics">
            {stats.map((stat) => (
              <article className="dashboard-stat-card" key={stat.label}>
                <div className={`dashboard-stat-icon ${stat.style}`}>
                  {stat.icon}
                </div>

                <div className="dashboard-stat-content">
                  <strong className="dashboard-stat-value">{stat.value}</strong>
                  <h2>{stat.label}</h2>
                  <p>{stat.detail}</p>
                </div>
              </article>
            ))}
          </section>

          {/* ADD SAMPLE CALL TO ACTION */}
          <section className="dashboard-add-card">
            <div className="dashboard-add-icon">▤</div>

            <div className="dashboard-add-copy">
              <h2>Add New Water Sample</h2>
              <p>
                Enter water quality parameters manually to get a prediction.
              </p>
            </div>

            <Link to="/add-sample" className="dashboard-predict-button">
              <span className="predict-plus">+</span>
              <span>Add Sample & Predict</span>
              <span className="predict-arrow">→</span>
            </Link>
          </section>

          {/* LOWER DASHBOARD PANELS */}
          <section className="dashboard-bottom-grid">
            <article className="dashboard-glass-panel dashboard-recent-samples">
              <header className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-panel-icon">◷</span>
                  <h2>Recent Samples</h2>
                </div>
              </header>

              {loading ? (
                <div className="dashboard-empty-state">
                  <span className="dashboard-empty-icon">⏳</span>
                  <strong>Loading...</strong>
                  <p>Fetching samples from database.</p>
                </div>
              ) : error ? (
                <div className="dashboard-empty-state">
                  <span className="dashboard-empty-icon">⚠</span>
                  <strong>Error loading samples</strong>
                  <p>{error}</p>
                </div>
              ) : readings.length === 0 ? (
                <div className="dashboard-empty-state">
                  <span className="dashboard-empty-icon">▤</span>
                  <strong>No samples yet</strong>
                  <p>Your analysed samples will appear here.</p>
                </div>
              ) : (
                <>
                  <div className="dashboard-readings-list dashboard-readings-scroll">
                    {latestReadings.map((reading) => (
                      <div key={reading.reading_id} className="dashboard-reading-item">
                        <div className="dashboard-reading-info">
                          <div className="dashboard-reading-config">Config {reading.config}</div>
                          <div className="dashboard-reading-params">
                            pH: {reading.values.pH} • TDS: {reading.values.TDS} • EC: {reading.values.EC} •
                            Turbidity: {reading.values.turbidity}
                          </div>
                          <div className="dashboard-reading-meta">
                            <span>{reading.source === "sensor" ? "📡" : "✏️"} {reading.source}</span>
                            {reading.device_id && <span>Device: {reading.device_id}</span>}
                            <span>{formatDate(reading.timestamp)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="dashboard-view-all-wrapper">
                    <Link to="/add-sample" className="dashboard-view-all">
                      View All →
                    </Link>
                  </div>
                </>
              )}
            </article>

            <article className="dashboard-glass-panel">
              <header className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-panel-icon">▥</span>
                  <h2>Water Quality Insights</h2>
                </div>
              </header>

              <div className="dashboard-insights">
                <svg
                  className="dashboard-wave"
                  viewBox="0 0 500 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0,58 C35,18 55,85 100,55 S150,28 190,56 S245,70 280,42 S330,17 370,52 S430,78 465,42 S490,45 500,35"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M0,70 C60,50 90,82 140,62 S210,42 255,67 S325,77 370,59 S440,44 500,65"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    opacity="0.4"
                  />
                </svg>

                {readings.length > 0 ? (
                  <>
                    <strong>{readings.length} sample(s) in database</strong>
                    <p>Graphs and trends will be shown here.</p>
                  </>
                ) : (
                  <>
                    <strong>Start analysing samples to see insights</strong>
                    <p>Graphs and trends will be shown here.</p>
                  </>
                )}
              </div>
            </article>
          </section>

          <footer className="dashboard-footer">
            FLUIDVISION <span>·</span> AI WATER QUALITY MONITORING
          </footer>
        </section>
      </div>
    </main>
  );
}

const navigation = [
  { icon: "⌂", label: "Dashboard", active: true },
  { icon: "⚗", label: "Add Sample", active: false },
  { icon: "▤", label: "Prediction History", active: false },
  { icon: "▧", label: "Reports", active: false },
  { icon: "⚙", label: "Settings", active: false },
];

export default DashboardPage;
