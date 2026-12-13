import { useEffect, useRef, useState } from 'react';

export default function PlasmaCursor() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;

    document.body.classList.add('plasma-cursor-on');
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: target.x, y: target.y };
    let rafId;

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);
      const el = e.target instanceof Element ? e.target.closest('[data-plasma]') : null;
      setLabel(el ? el.getAttribute('data-plasma') || '' : '');
    };
    const onLeave = () => setVisible(false);

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove('plasma-cursor-on');
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`plasma-cursor ${label ? 'has-label' : ''} ${!visible ? 'is-hidden' : ''}`}
      aria-hidden="true"
    >
      {label}
    </div>
  );
}
