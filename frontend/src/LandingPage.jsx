
import "./LandingPage.css";

export default function LandingPage({ onGetStarted }) {
  return (
    <main className="tb-landing">
      {/* Decorative background */}
      <div className="tb-bg-orb tb-bg-orb-top" />
      <div className="tb-bg-orb tb-bg-orb-bottom" />
      <div className="tb-bg-dots tb-dots-top" />
      <div className="tb-bg-dots tb-dots-bottom" />

      {/* NAVBAR */}
      <nav className="tb-nav">
        <a href="#home" className="tb-brand">
          <img
            src="/tradebridgelogo.jpeg"
            alt="TradeBridge Logo"
            className="tb-logo-image"
          />
        </a>

        <div className="tb-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        <button className="tb-nav-login" onClick={onGetStarted}>
          Admin Login
          <span>→</span>
        </button>
      </nav>

      {/* HERO SECTION */}
      <section className="tb-hero" id="home">
        <div className="tb-hero-content">
          <div className="tb-tagline">
            <span className="tb-tagline-line" />
            CONNECT <i>·</i> TRADE <i>·</i> GROW
          </div>

          <h1>
            Connecting
            <br />
            Businesses.
            <br />
            <span>Growing Together.</span>
          </h1>

          <p className="tb-hero-description">
            A smarter way to connect distributors and retailers.
            Manage products, inventory and orders — all in one
            place with TradeBridge.
          </p>

          <button className="tb-primary-btn" onClick={onGetStarted}>
            Get Started
            <span>→</span>
          </button>
        </div>

        {/* HERO VISUAL */}
        <div className="tb-visual">
          <div className="tb-visual-halo" />
          <div className="tb-visual-ring tb-ring-one" />
          <div className="tb-visual-ring tb-ring-two" />

          <div className="tb-business-scene" id="how-it-work">

            {/* RETAILER */}
            <div className="tb-business tb-retailer">
              <div className="tb-role-label">
                <span className="tb-role-icon">♙</span>
                Retailer
              </div>

              <div className="tb-store">
                <div className="tb-store-roof">
                  <div className="tb-store-awning">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                </div>

                <div className="tb-store-body">
                  <div className="tb-store-window">
                    <div className="tb-store-shelf" />
                    <div className="tb-store-shelf" />
                    <div className="tb-store-products">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>

                  <div className="tb-store-door">
                    <div className="tb-door-knob" />
                  </div>
                </div>

                <div className="tb-store-base" />
              </div>
            </div>

            {/* CONNECTING BRIDGE */}
            <div className="tb-bridge-connection">
              <div className="tb-bridge-arc">
                <span className="tb-bridge-arrow">↗</span>
              </div>
              <div className="tb-bridge-dot tb-bridge-dot-one" />
              <div className="tb-bridge-dot tb-bridge-dot-two" />
            </div>

            {/* DISTRIBUTOR */}
            <div className="tb-business tb-distributor">
              <div className="tb-role-label">
                <span className="tb-role-icon">▣</span>
                Distributor
              </div>

              <div className="tb-warehouse">
                <div className="tb-warehouse-roof">
                  <div className="tb-roof-line" />
                </div>

                <div className="tb-warehouse-body">
                  <div className="tb-warehouse-door tb-warehouse-door-left">
                    <div className="tb-door-panel" />
                    <div className="tb-door-panel" />
                  </div>

                  <div className="tb-warehouse-door tb-warehouse-door-right">
                    <div className="tb-door-panel" />
                    <div className="tb-door-panel" />
                  </div>
                </div>

                <div className="tb-warehouse-base" />
              </div>

              {/* Boxes */}
              <div className="tb-box tb-box-one">
                <div className="tb-box-top" />
              </div>

              <div className="tb-box tb-box-two">
                <div className="tb-box-top" />
              </div>
            </div>
          </div>

          {/* Floating labels */}
          <div className="tb-float tb-float-inventory">
            <span className="tb-float-dot" />
            Smart Inventory
          </div>

          <div className="tb-float tb-float-connections">
            <span className="tb-float-check">✓</span>
            Better Connections
          </div>
        </div>
      </section>

      {/* TRUST / BENEFITS STRIP */}
      <section className="tb-trust-strip" id="features">
        <div className="tb-trust-item">
          <div className="tb-trust-icon">
            <svg viewBox="0 0 48 48" fill="none">
              <path
                d="M5 19L17 8L28 19"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 17V36H24V17"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M28 25L35 19L43 25"
                stroke="#F0A23B"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M32 24V36H42V24"
                stroke="#F0A23B"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div>
            <h3>Trusted Network</h3>
            <p>of Partners</p>
          </div>
        </div>

        <div className="tb-trust-separator" />

        <div className="tb-trust-item">
          <div className="tb-trust-icon">
            <svg viewBox="0 0 48 48" fill="none">
              <path
                d="M24 5L40 11V22C40 32 33 39 24 43C15 39 8 32 8 22V11L24 5Z"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M16 24L22 30L33 18"
                stroke="#F0A23B"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div>
            <h3>Secure & Reliable</h3>
            <p>Transactions</p>
          </div>
        </div>

        <div className="tb-trust-separator" />

        <div className="tb-trust-item">
          <div className="tb-trust-icon">
            <svg viewBox="0 0 48 48" fill="none">
              <path
                d="M7 39H41"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M11 34V26H19V34"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M23 34V18H31V34"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M35 34V9H41V34"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              <path
                d="M8 18L19 12L28 14L39 5"
                stroke="#F0A23B"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M32 5H39V12"
                stroke="#F0A23B"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div>
            <h3>Grow Your</h3>
            <p>Business</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="tb-footer" id="about">
        <span>© 2026 TradeBridge</span>
        <span>CONNECT · TRADE · GROW</span>
      </footer>
    </main>
  );
}
