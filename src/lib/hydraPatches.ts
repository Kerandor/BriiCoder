/**
 * Kerandor-inspired Hydra-Synth visual presets for Secret Glitch Mode.
 * Styled directly after Kerandor/Internet-Kids/hydraz patches
 * (glitch_sheet.js, rgb_scan_kaleid.js, colorama feedback loops).
 */

export interface HydraPreset {
  id: string;
  name: string;
  description: string;
  apply: (
    synth: Record<string, any>,
    opts: { getPulse: () => number; feedText: boolean }
  ) => void;
}

export const HYDRA_PRESETS: HydraPreset[] = [
  {
    id: 'glitch-sheet',
    name: 'Glitch Sheet',
    description: 'Cyan/magenta feedback kaleid & repeating shape interference',
    apply: (h, { getPulse, feedText }) => {
      const { noise, gradient, src, shape, osc, voronoi, s0, o0, o1, o2, o3, render } = h;
      h.speed = 0.55;

      noise(3, 0.35)
        .mask(gradient().r())
        .colorama(() => 0.08 + getPulse() * 0.12)
        .out(o0);

      src(o0)
        .modulateRotate(noise(5, 0.15), () => 0.015 + getPulse() * 0.05)
        .hue(0.03)
        .diff(
          shape(3, 0.45, 0.8)
            .repeat(12, 12)
            .mult(osc(180, -0.02, 4))
            .rotate(({ time }: { time: number }) => (time * 0.15) % 360)
            .scrollX(-0.4, 0.08)
            .scrollY(0.4, -0.08)
            .color(0.05, 0.9, 1)
            .layer(voronoi(24, 0.04, 180).kaleid(5).luma(0.25))
        )
        .out(o1);

      let chain = src(o1)
        .add(noise(1.5, 0.25), 0.25)
        .kaleid(6)
        .modulate(noise(2, 0.25), () => 0.04 + getPulse() * 0.08)
        .modulateScale(noise(2, 0.12), () => 0.06 + getPulse() * 0.12)
        .scale(0.85)
        .rotate(-0.4, 0.04)
        .colorama(0.02)
        .contrast(1.35)
        .brightness(-0.12);

      if (feedText) {
        chain = chain
          .blend(
            src(s0)
              .modulate(noise(3, 0.3), () => 0.02 + getPulse() * 0.08)
              .color(0.2, 1, 1)
              .scrollX(0, 0.04),
            0.55
          );
      }

      chain.out(o2);
      src(o2).blend(src(o3), 0.35).out(o3);
      render(o3);
    },
  },
  {
    id: 'rgb-scan',
    name: 'RGB Scan Kaleid',
    description: 'Scanline pixel modulation & shifting chromatic thresholds',
    apply: (h, { getPulse, feedText }) => {
      const { noise, gradient, osc, shape, src, solid, voronoi, s0, o0, o1, o2, o3, render } = h;
      h.speed = 0.45;

      noise(3, 0.3)
        .mask(gradient().r())
        .colorama(0.01)
        .out(o0);

      src(o0)
        .modulateRotate(noise(4, 0.12), 0.02)
        .hue(0.04)
        .diff(
          shape(2, 0.5, 0.9)
            .repeat(10, 10)
            .mult(osc(140, -0.02, 6))
            .scrollX(-0.5, 0.1)
            .color(0.1, 0.95, 1)
            .layer(voronoi(30, 0.02, 240).kaleid(5).luma(0.2))
        )
        .out(o2);

      noise(2, 0.25)
        .thresh(0.55, 0.25)
        .add(
          gradient(0)
            .r()
            .modulateScrollY(osc(0.35), 4, 0.04)
            .modulatePixelate(noise(18, 0.3), () => 60 + getPulse() * 80)
            .thresh(0.45, 0.15)
        )
        .rotate(-0.8, 0.03)
        .modulate(osc(8), () => 0.04 + getPulse() * 0.09)
        .scale(0.92)
        .out(o1);

      let outChain = src(o2)
        .mask(o1)
        .add(src(o2).mult(solid(0.35, 0.12, 0.45)), 0.45)
        .kaleid(5)
        .colorama(() => 0.03 + getPulse() * 0.1)
        .brightness(-0.08);

      if (feedText) {
        outChain = outChain.layer(
          src(s0)
            .modulatePixelate(noise(8, 0.2), () => 90 - getPulse() * 55)
            .luma(0.2)
            .color(0.98, 0.45, 0.82)
        );
      }

      outChain.out(o3);
      render(o3);
    },
  },
  {
    id: 'cipher-melt',
    name: 'Cipher Melt',
    description: 'Liquid neon ribbons that ripple directly with your typing',
    apply: (h, { getPulse, feedText }) => {
      const { osc, noise, src, s0, o0, o1, render } = h;
      h.speed = 0.5;

      let base = osc(10, 0.08, 1.4)
        .rotate(0.4, 0.05)
        .modulate(noise(2.8, 0.18), () => 0.35 + getPulse() * 0.45)
        .color(0.18, 0.85, 0.98)
        .add(
          osc(6, -0.06, 1.8)
            .rotate(-0.7)
            .modulateScale(noise(3, 0.2), 0.3)
            .color(0.95, 0.3, 0.68),
          0.55
        )
        .contrast(1.2)
        .brightness(-0.18);

      if (feedText) {
        base = base.blend(
          src(s0)
            .scale(() => 1.02 + getPulse() * 0.08)
            .modulate(noise(4, 0.25), () => 0.03 + getPulse() * 0.1)
            .color(0.4, 1, 0.95),
          0.62
        );
      }

      base.out(o0);
      src(o0)
        .blend(src(o1).scale(1.008).rotate(0.004), 0.55)
        .out(o1);
      render(o1);
    },
  },
  {
    id: 'feedback-drift',
    name: 'Feedback Drift',
    description: 'Hypnotic slow-breathing CRT feedback tunnel',
    apply: (h, { getPulse, feedText }) => {
      const { osc, shape, noise, src, s0, o0, o1, render } = h;
      h.speed = 0.4;

      let core = shape(4, 0.35, 0.35)
        .repeat(3, 3)
        .rotate(0, 0.06)
        .mult(osc(14, 0.1, 1.6))
        .color(0.2, 0.95, 0.9)
        .diff(
          shape(6, 0.28, 0.2)
            .scale(() => 1 + getPulse() * 0.3)
            .color(0.95, 0.35, 0.78)
        );

      if (feedText) {
        core = core.layer(
          src(s0)
            .luma(0.15)
            .color(0.25, 0.95, 1)
        );
      }

      core.out(o0);
      src(o1)
        .scale(() => 1.015 + getPulse() * 0.03)
        .modulateRotate(noise(2, 0.08), 0.03)
        .hue(0.015)
        .blend(src(o0), 0.32)
        .out(o1);
      render(o1);
    },
  },
];
