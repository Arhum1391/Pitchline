import { useEffect } from 'react';

export default function Stage() {
  useEffect(() => {
    let frame = 0;
    function onMove(e) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      });
    }
    window.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <div className="stage-pitch" />
      <div className="stage-lines" />
      <div className="floodlight left" />
      <div className="floodlight right" />
      <div className="stage-spot" />
      <div className="stage-grain" />
    </div>
  );
}
