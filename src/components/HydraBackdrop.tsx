import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Sparkles, Type, X } from 'lucide-react';
import { HYDRA_PRESETS } from '../lib/hydraPatches';

interface HydraBackdropProps {
  active: boolean;
  liveText: string;
  pulseSignal: number;
  onExit: () => void;
}

export function HydraBackdrop({
  active,
  liveText,
  pulseSignal,
  onExit,
}: HydraBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hydraRef = useRef<any>(null);
  const pulseValRef = useRef<number>(0);

  const [presetIdx, setPresetIdx] = useState(0);
  const [feedText, setFeedText] = useState(true);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // Bump reactive pulse whenever user types/clicks
  useEffect(() => {
    if (!active) return;
    pulseValRef.current = Math.min(1.2, pulseValRef.current + 0.55);
  }, [pulseSignal, active]);

  // Smooth exponential pulse decay
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const decay = () => {
      pulseValRef.current *= 0.92;
      if (pulseValRef.current < 0.002) pulseValRef.current = 0;
      raf = requestAnimationFrame(decay);
    };
    raf = requestAnimationFrame(decay);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  // Render live BriiCoder message onto offscreen canvas for Hydra s0 input
  useEffect(() => {
    if (!active) return;
    let off = textCanvasRef.current;
    if (!off) {
      off = document.createElement('canvas');
      off.width = 1024;
      off.height = 512;
      textCanvasRef.current = off;
    }
    const ctx = off.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      if (!off) return;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, off.width, off.height);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const display = (liveText.trim() || '☆ BRIICODER ☆').slice(0, 48);
      const size = display.length > 22 ? 64 : 96;
      ctx.font = `400 ${size}px "BriiCoder", monospace`;
      ctx.fillText(display, off.width / 2, off.height / 2);
    };

    document.fonts.ready.then(draw);
    draw();
  }, [liveText, active]);

  // Initialize lazy-loaded hydra-synth instance
  useEffect(() => {
    if (!active) return;
    let disposed = false;
    setStatus('loading');

    (async () => {
      try {
        const mod = await import('hydra-synth');
        if (disposed || !canvasRef.current) return;

        const HydraCtor = mod.default;
        const canvas = canvasRef.current;
        const w = Math.min(window.innerWidth, 1280);
        const h = Math.min(window.innerHeight, 720);
        canvas.width = w;
        canvas.height = h;

        const hydra = new HydraCtor({
          canvas,
          width: w,
          height: h,
          makeGlobal: false,
          detectAudio: false,
          numSources: 2,
          numOutputs: 4,
        });

        if (disposed) {
          try {
            hydra.hush();
            hydra.regl?.destroy?.();
          } catch {
            // ignore teardown error
          }
          return;
        }

        hydraRef.current = hydra;

        // Bind offscreen BriiCoder text canvas to s0
        if (!textCanvasRef.current) {
          const off = document.createElement('canvas');
          off.width = 1024;
          off.height = 512;
          textCanvasRef.current = off;
        }
        hydra.synth.s0.init({ src: textCanvasRef.current });

        setStatus('ready');
      } catch (err) {
        console.error('Hydra init error:', err);
        if (!disposed) setStatus('error');
      }
    })();

    const onResize = () => {
      if (!hydraRef.current || !canvasRef.current) return;
      const w = Math.min(window.innerWidth, 1280);
      const h = Math.min(window.innerHeight, 720);
      hydraRef.current.setResolution(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      if (hydraRef.current) {
        try {
          hydraRef.current.hush();
          hydraRef.current.regl?.destroy?.();
        } catch {
          // ignore teardown errors
        }
        hydraRef.current = null;
      }
    };
  }, [active]);

  // Apply chosen preset whenever ready, presetIdx, or feedText changes
  useEffect(() => {
    if (!active || status !== 'ready' || !hydraRef.current) return;
    const preset = HYDRA_PRESETS[presetIdx];
    try {
      preset.apply(hydraRef.current.synth, {
        getPulse: () => pulseValRef.current,
        feedText,
      });
      if (paused) {
        hydraRef.current.synth.speed = 0;
      }
    } catch (err) {
      console.error('Hydra preset error:', err);
    }
  }, [active, status, presetIdx, feedText, paused]);

  if (!active) return null;

  return (
    <>
      <div className="hydra-backdrop-wrap" aria-hidden="true">
        <canvas ref={canvasRef} className="hydra-canvas" />
        <div className="hydra-scanlines" />
      </div>

      <div className="hydra-dock" role="region" aria-label="Hydra Synth Controls">
        <span className="hydra-dock-label">
          <Sparkles size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
          HYDRA
        </span>

        {HYDRA_PRESETS.map((preset, idx) => (
          <button
            key={preset.id}
            type="button"
            className={`btn btn-sm ${idx === presetIdx ? 'btn-primary' : ''}`}
            onClick={() => setPresetIdx(idx)}
            title={preset.description}
          >
            {preset.name}
          </button>
        ))}

        <button
          type="button"
          className={`btn btn-sm ${feedText ? 'btn-primary' : ''}`}
          onClick={() => setFeedText((v) => !v)}
          title="Pipe your live BriiCoder message into Hydra s0"
        >
          <Type size={13} />
          <span>{feedText ? 'Text → s0: ON' : 'Text → s0: OFF'}</span>
        </button>

        <button
          type="button"
          className="btn btn-sm btn-icon"
          onClick={() => setPaused((p) => !p)}
          title={paused ? 'Resume shader' : 'Pause shader'}
          aria-label={paused ? 'Resume shader' : 'Pause shader'}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>

        <button
          type="button"
          className="btn btn-sm btn-icon"
          onClick={onExit}
          title="Exit Hydra Mode"
          aria-label="Exit Hydra Mode"
        >
          <X size={14} />
        </button>
      </div>
    </>
  );
}
