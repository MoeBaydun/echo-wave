import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUpRight, ArrowUp } from 'lucide-react';
import WaveTerrain3D from './components/WaveTerrain3D';
import PlasmaCursor from './components/PlasmaCursor';
import { HIGHLIGHTS, ITEMS } from './data/experienceData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenisRef.current = lenis;

    const onScroll = ({ progress, scroll }) => {
      ScrollTrigger.update();
      setScrolled(scroll > 36);
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    lenis.on('scroll', onScroll);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.wave-in', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'expo.out',
        clearProps: 'transform',
      });

      gsap.fromTo(
        '.kinetic-a',
        { xPercent: -6 },
        {
          xPercent: -30,
          ease: 'none',
          scrollTrigger: { trigger: '.kinetic-band', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        }
      );

      gsap.fromTo(
        '.kinetic-b',
        { xPercent: -26 },
        {
          xPercent: -2,
          ease: 'none',
          scrollTrigger: { trigger: '.kinetic-band', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        }
      );

      gsap.from('.tilt-card', {
        y: 44,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.highlights-grid', start: 'top 82%', once: true },
      });

      gsap.from('.eq-row', {
        x: -24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.eq-list', start: 'top 84%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const jump = (id) => lenisRef.current?.scrollTo(id, { offset: -20, duration: 1.05 });

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(e.currentTarget, {
      rotateY: x * 12,
      rotateX: -y * 10,
      transformPerspective: 900,
      duration: 0.35,
      ease: 'power2.out',
    });
  };

  const handleCardLeave = (e) => {
    gsap.to(e.currentTarget, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.65,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  return (
    <div ref={rootRef}>
      <WaveTerrain3D />
      <div ref={progressRef} className="plasma-progress" aria-hidden="true" />
      <PlasmaCursor />

      <header className={`wave-header ${scrolled ? 'is-scrolled' : ''}`}>
        <button type="button" className="wave-brand" onClick={() => jump('#hero')} data-plasma="HOME">
          YOUR BRAND
        </button>

        <ul className="wave-nav">
          <li><button type="button" className="wave-nav-link" onClick={() => jump('#highlights')} data-plasma="VIEW">Highlights</button></li>
          <li><button type="button" className="wave-nav-link" onClick={() => jump('#lineup')} data-plasma="LISTEN">Schedule</button></li>
          <li><button type="button" className="wave-nav-link" onClick={() => jump('#join')} data-plasma="JOIN">Connect</button></li>
        </ul>

        <button type="button" className="plasma-btn" onClick={() => jump('#join')} data-plasma="JOIN">
          <span>Get Access</span>
          <ArrowUpRight size={14} />
        </button>
      </header>

      <main className="wave-main">
        {/* Section 1: Hero */}
        <section id="hero" className="wave-hero">
          <span className="wave-eyebrow wave-in">Spatial Web · 3D Experience</span>
          <h1 className="wave-hero-title wave-in">
            Feel the <span className="grad">signal</span> in motion.
          </h1>
          <p className="wave-hero-sub wave-in">
            A vibrant dark landing page template built for events, creative studios, audio
            projects, and interactive product launches. Move your pointer to ripple the 3D terrain.
          </p>
          <div className="wave-hero-actions wave-in">
            <button type="button" className="plasma-btn" onClick={() => jump('#highlights')} data-plasma="EXPLORE">
              <span>Explore Experience</span>
              <ArrowUpRight size={15} />
            </button>
            <button type="button" className="plasma-btn is-ghost" onClick={() => jump('#lineup')} data-plasma="PREVIEW">
              <span>View Schedule</span>
            </button>
          </div>
        </section>

        {/* Section 2: Opposing Kinetic Headlines */}
        <section className="kinetic-band" aria-hidden="true">
          <div className="kinetic-line kinetic-a">
            SOUND · MOTION · SPACE · INTERACTION · SOUND · MOTION · SPACE ·
          </div>
          <div className="kinetic-line is-outline kinetic-b">
            DARK MODE · 3D WEB · CREATIVE DESIGN · DARK MODE · 3D WEB ·
          </div>
        </section>

        {/* Section 3: 3D Tilted Highlights */}
        <section id="highlights" className="highlights-band">
          <div className="wave-wrap">
            <span className="wave-eyebrow">01 — Highlights</span>
            <h2 className="wave-h2">Crafted to stand out.</h2>

            <div className="highlights-grid">
              {HIGHLIGHTS.map((h) => (
                <article
                  key={h.num}
                  className="tilt-card"
                  onMouseMove={handleCardMove}
                  onMouseLeave={handleCardLeave}
                  data-plasma="EXPLORE"
                >
                  <span className="tilt-num">{h.num}</span>
                  <div>
                    <h3 className="tilt-title">{h.title}</h3>
                    <p className="tilt-desc">{h.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Equalizer Hover Rows */}
        <section id="lineup" className="lineup-band">
          <div className="wave-wrap">
            <span className="wave-eyebrow">02 — Schedule / Tracks</span>
            <h2 className="wave-h2">Interactive lineup.</h2>

            <div className="eq-list">
              {ITEMS.map((item) => (
                <div key={item.num} className="eq-row" data-plasma="PREVIEW">
                  <span className="eq-index">{item.num}</span>
                  <span className="eq-title">{item.title}</span>
                  <span className="eq-meta">{item.meta}</span>
                  <div className="eq-bars" aria-hidden="true">
                    <span /><span /><span /><span />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 5: Footer */}
        <footer id="join" className="wave-footer">
          <div className="wave-wrap">
            <span className="wave-eyebrow">03 — Connect</span>
            <h2 className="wave-h2">Ready to launch?</h2>
            <p className="wave-hero-sub" style={{ margin: '18px auto 34px' }}>
              Replace this call-to-action with your ticket link, contact form, or studio email.
            </p>
            <a href="mailto:hello@example.com" className="plasma-btn" data-plasma="JOIN">
              <span>hello@example.com</span>
              <ArrowUpRight size={15} />
            </a>

            <div className="wave-footer-bottom">
              <span>© 2026 Your Brand — Spatial Experience Template</span>
              <button type="button" className="plasma-btn is-ghost" style={{ padding: '10px 18px' }} onClick={() => jump('#hero')} data-plasma="TOP">
                <span>Top</span>
                <ArrowUp size={13} />
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
