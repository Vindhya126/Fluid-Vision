import backgroundImage from "../../assets/FluidVision Water Quality Dashboard.jpg";
import fluidVisionLogo from "../../assets/Logo.png";
import "./LandingPage.css";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="landing-page"
    style={{
    background: `linear-gradient(to bottom, rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.5)), url(${backgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    }}>

<header className="landing-header">
  <a href="#home" className="brand">
  <img
    src={fluidVisionLogo}
    alt="FluidVision water drop logo"
    className=" entrance entrance--logo brand-logo"
  />
  <span className="entrance entrance--logo">FluidVision</span>
</a>

  <nav className="header-nav">
   
  </nav>



<div className="header-actions">
  <Link
    to="/login"
    className="btn btn-outline entrance entrance--login"
  >
    Login
  </Link>

  <Link
    to="/register"
    className="btn btn-primary entrance entrance--register"
  >
    Register
  </Link>
</div>




</header>



{/* Hero Section */}
<main className="hero-section" id="home">
  <section className="hero-content">

    <h1 className="hero-title entrance entrance--title">
      <span className="hero-title">FluidVision</span>
      <div className="hero-accent" />
      <span className="hero-subtitle">
        IoT &amp; Machine Learning Based Water
        <br className="desktop-break" />
        Quality Monitoring and Decision Support
      </span>
    </h1>
  </section>


<div className="hero-bottom-action">
  <p className="entrance entrance--title">
    Smarter insights for better water quality.
  </p>

  <Link
    to="/register"
    className="btn btn-primary btn-get-started entrance entrance--cta"
  >
    Get Started <span aria-hidden="true">→</span>
  </Link>
</div>

</main>

    </div>
  );
}
