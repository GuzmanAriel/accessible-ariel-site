import type { CSSProperties } from "react";
import RevealObserver from "@/components/utility/RevealObserver";
import tutorialsData from "@/content/tutorials.json";
const thumbnailUrl = "/images/accessibility-header.jpg";
const animatedPortrait = "/images/animated-portrait.png";
const introDelay = { "--reveal-delay": "0.1s" } as CSSProperties;

export default function Home() {
  return (
    <div className="home-page">
      <section id="intro" className="section section-bg-img section-bg-overlay section-bottom-rise">
        <div
          className="bg"
          style={{
            background: `url(${thumbnailUrl})`,
          }}
        ></div>
        <div className="section-inner">
          <div className="container">
            <div className="intro">
              <div className="heading">
                <i data-intro="down" style={introDelay} className="fa fa-4x fa-hand-peace-o"></i>
                <h1 data-intro="zoom">
                  <span className="name">
                    Accessible <span className="fn">Ariel</span>
                  </span>
                  <span className="animated-letters category">
                    <b className="is-visible">Developer</b>
                    <b>Advocate</b>
                    <b>Creator</b>
                  </span>
                </h1>
                <div className="separator"></div>
              </div>

              <div data-intro="up" style={introDelay}>
                <a
                  href="https://www.youtube.com/channel/UCXyWMPTSpyTtSslAKMQmWqg"
                  className="btn btn-bordered btn-go"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit my channel
                </a>
              </div>
            </div>
          </div>
        </div>
        <canvas id="particles"></canvas>
      </section>

      <section
        id="about"
        className="portfolio-about section section-bg-light section-top-rise section-bottom-rise"
      >
        <div className="section-inner">
          <div className="container">
            <div className="heading">
              <h2>About</h2>
              <div className="separator"></div>
            </div>

            <div className="row gap-20">
              <div data-reveal="left">
                <div className="site-photo">
                  <img
                    src={animatedPortrait}
                    width="250"
                    height="250"
                    alt="Photo"
                    className="photo"
                  />
                </div>
              </div>
              <div data-reveal="right">
                <h3>Exploring accessible frontend development</h3>
                <p>
                  Accessible Ariel is a platform focused on building accessible UI components with
                  real-world examples, WCAG guidance, and developer-friendly tutorials. Each
                  component includes breakdowns of accessibility best practices, keyboard
                  interactions, screen reader behavior, and implementation details, along with
                  linked YouTube tutorials that walk through the process step-by-step. This project
                  is not just about teaching accessibility — it is also about continuing to learn,
                  experiment, and improve as I build alongside the developer community. My goal is
                  to help make accessibility more approachable and practical for everyday frontend
                  development.
                </p>
                <ul className="social-nav">
                  <li>
                    <a
                      href="https://github.com/GuzmanAriel"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa fa-github" aria-hidden="true"></i>
                      <span className="sr-only">GitHub</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/ariel-guzman-6bbb9797/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa fa-linkedin" aria-hidden="true"></i>
                      <span className="sr-only">LinkedIn</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.youtube.com/@AccessibleAriel4"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <i className="fa-brands fa-youtube" aria-hidden="true"></i>
                      <span className="sr-only">YouTube</span>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="tutorials"
        className="section section-bg-dark section-top-rise section-bottom-rise"
      >
        <div className="section-inner">
          <div className="container">
            <div className="heading">
              <h2>Tutorials</h2>
              <div className="separator"></div>
            </div>

            <div className="tutorial">
              {tutorialsData.tutorials.map((tutorial) => (
                <div className="tutorial-item" key={tutorial.title}>
                  <div className="icon-b" data-reveal="fade">
                    <i className={tutorial.icon}></i>
                  </div>
                  <div className="tutorial-item-inner" data-reveal="right">
                    <h3>{tutorial.title}</h3>
                    <p>{tutorial.description}</p>
                    <div className="tutorial-actions">
                      <a
                        className="btn btn-s"
                        href={tutorial.rulesLink.href}
                        aria-label={tutorial.rulesLink.ariaLabel}
                      >
                        {tutorial.rulesLink.label ?? "Read The Rules"}
                      </a>
                      {tutorial.youTubeLink && (
                        <a
                          className="btn btn-s"
                          href={tutorial.youTubeLink.href}
                          aria-label={tutorial.youTubeLink.ariaLabel}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Watch Tutorial
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <a className="btn" href="/tutorials" aria-label="Go to Tutorials Page">
                Tutorials Page
              </a>
            </div>
          </div>
        </div>
      </section>
      <RevealObserver />
    </div>
  );
}
