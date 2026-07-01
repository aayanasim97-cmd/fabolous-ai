import React from 'react';

export default function SolarSystemBg({ animationsEnabled = true }) {
  return (
    <div className={`solar-system-bg ${!animationsEnabled ? 'animations-disabled' : ''}`}>
      <div className="stars-layer"></div>
      <div className="sun"></div>
      
      <div className="orbit orbit-mercury">
        <div className="planet planet-mercury"></div>
      </div>
      <div className="orbit orbit-venus">
        <div className="planet planet-venus"></div>
      </div>
      <div className="orbit orbit-earth">
        <div className="planet planet-earth"></div>
      </div>
      <div className="orbit orbit-mars">
        <div className="planet planet-mars"></div>
      </div>
      <div className="orbit orbit-jupiter">
        <div className="planet planet-jupiter"></div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Animations Disabled Performance Mode */
        .solar-system-bg.animations-disabled .orbit,
        .solar-system-bg.animations-disabled .sun {
          animation: none !important;
        }

        .solar-system-bg {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          z-index: -2;
          overflow: hidden;
          background: var(--bg-base);
          pointer-events: none;
          transition: background 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          --star-color: #ffffff;
          --star-opacity: 0.25;
          --orbit-color: rgba(255, 255, 255, 0.03);
          --sun-glow-1: rgba(255, 140, 0, 0.4);
          --sun-glow-2: rgba(255, 208, 0, 0.3);
          --sun-glow-3: rgba(255, 60, 0, 0.1);
        }

        /* Light Theme Overrides */
        [data-theme='light'] .solar-system-bg {
          --star-color: #4f46e5;
          --star-opacity: 0.08;
          --orbit-color: rgba(79, 70, 229, 0.08);
          --sun-glow-1: rgba(255, 140, 0, 0.15);
          --sun-glow-2: rgba(255, 208, 0, 0.1);
          --sun-glow-3: rgba(255, 60, 0, 0.02);
        }

        /* Neon Theme Overrides */
        [data-theme='neon'] .solar-system-bg {
          --star-color: #00f5ff;
          --star-opacity: 0.35;
          --orbit-color: rgba(217, 70, 239, 0.18);
          --sun-glow-1: rgba(255, 0, 127, 0.5);
          --sun-glow-2: rgba(0, 245, 255, 0.3);
          --sun-glow-3: rgba(217, 70, 239, 0.15);
        }

        /* Tiny stars background texture */
        .stars-layer {
          position: absolute;
          width: 100%;
          height: 100%;
          background-image: 
            radial-gradient(1px 1px at 20px 30px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 150px 50px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(1px 1px at 80px 220px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(2px 2px at 290px 110px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(1px 1px at 450px 400px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 700px 180px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(2px 2px at 900px 320px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(1px 1px at 1150px 600px, var(--star-color), rgba(0,0,0,0)),
            radial-gradient(2px 2px at 1300px 150px, var(--star-color), rgba(0,0,0,0));
          background-repeat: repeat;
          background-size: 800px 800px;
          opacity: var(--star-opacity);
          transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .sun {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: radial-gradient(circle, #fff7d9 0%, #ffd000 30%, #ff8c00 70%, #ff3c00 100%);
          transform: translate(-50%, -50%);
          box-shadow: 
            0 0 30px var(--sun-glow-1),
            0 0 80px var(--sun-glow-2),
            0 0 150px var(--sun-glow-3);
          animation: pulse 4s ease-in-out infinite alternate;
          transition: box-shadow 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes pulse {
          from { transform: translate(-50%, -50%) scale(0.96); opacity: 0.9; }
          to { transform: translate(-50%, -50%) scale(1.04); opacity: 1; }
        }

        /* Orbit Ring base */
        .orbit {
          position: absolute;
          top: 50%;
          left: 50%;
          border: 1px dashed var(--orbit-color);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
          transition: border-color 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Planet nodes */
        .planet {
          position: absolute;
          border-radius: 50%;
          top: 0;
          left: 50%;
          transform: translate(-50%, -50%);
        }

        /* Orbits sizes & animations */
        .orbit-mercury {
          width: 140px;
          height: 140px;
          animation: rotate-orbit 10s linear infinite;
        }
        .planet-mercury {
          width: 6px;
          height: 6px;
          background: #9ca3af;
          box-shadow: 0 0 4px #9ca3af;
        }

        .orbit-venus {
          width: 220px;
          height: 220px;
          animation: rotate-orbit 18s linear infinite;
        }
        .planet-venus {
          width: 10px;
          height: 10px;
          background: #eab308;
          box-shadow: 0 0 6px rgba(234, 179, 8, 0.4);
        }

        .orbit-earth {
          width: 310px;
          height: 310px;
          animation: rotate-orbit 30s linear infinite;
        }
        .planet-earth {
          width: 12px;
          height: 12px;
          background: #3b82f6;
          box-shadow: 0 0 8px rgba(59, 130, 246, 0.5);
        }

        .orbit-mars {
          width: 410px;
          height: 410px;
          animation: rotate-orbit 42s linear infinite;
        }
        .planet-mars {
          width: 9px;
          height: 9px;
          background: #ef4444;
          box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);
        }

        .orbit-jupiter {
          width: 540px;
          height: 540px;
          animation: rotate-orbit 75s linear infinite;
        }
        .planet-jupiter {
          width: 22px;
          height: 22px;
          background: radial-gradient(circle, #f59e0b 0%, #b45309 100%);
          box-shadow: 0 0 10px rgba(245, 158, 11, 0.3);
        }

        @keyframes rotate-orbit {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
      `}} />
    </div>
  );
}
