# Worked example: ring-run (space-flight comparison)

The reference: 10.04 s, 1876x1030, 24 fps (241 frames), AAC 32 kHz stereo. Two browser games side by side, both "fly through the ring station core": a chase-camera fighter, a ring station in front of a planet and the same sci-fi HUD. A title and a build-time counter sit over each panel.

## Breakdown and stack

- **Panels:** three.js WebGL scenes with an HTML/CSS HUD (Inter labels, a monospace face for numbers), screen-recorded. Both games share the same HUD layout and the same reticle path, so they came from the same prompt.
- **Composite:** a video editor placed two 900x900 recordings with 20 px rounded corners at x = 30 and 946, y = 100. The title is bold dark sans, about 47 px; the counter is bold green, about 34 px.
- **Counters:** minutes.seconds, linear from 0 at 0.088 s to the final value at 9.543 s (A 18:00 = 1080 s, B 29:00 = 1740 s). Read from 41 strips 0.25 s apart; 0.47 → 1.16 is 47 s → 76 s.
- **Sound:** no music. An engine rumble bed (about −32 dB rms) with whoosh bursts at 2.3, 4.45, 5.4, 6.35, 7.25, 8.05 s and a swell at 9.05–9.75 s. Mean −27.2 dB, peak −8.5 dB.

## Measurements that drove the build

| What | How it was measured | Value |
|---|---|---|
| Mission clock | real time from the first frame | A 01:23.00, B 01:11.40 at t = 0 |
| Speed / energy / shield | stacked crops every 0.25 s, read once | tables in `data.js` |
| Distance to the core | readout; equals the integral of speed (km/h ÷ 3.6) | A 2083 m, B 2247 m at t = 0 |
| Station size | bracket size × distance ÷ focal | A outer ring 550 m, core disc about 220 m, hole 40 m |
| Planet | `fit_planet.py` at 9.5 s (camera looking straight ahead) | dir (−0.14, −0.53, −0.84), 54.1° (A); rms 0.15° |
| Alert blink | red pixels in the banner, per frame | on 7.72–7.80, 7.97–8.13, 8.30–8.47, 8.64–8.80 s |
| Success banner | green pixels, per frame | first frame 9.333 s |

## Passes (blurred SSIM; stills at 0.5 / 5 / 9.5 s, whole frame)

| Pass | Change | 0.5 s | 5 s | 9.5 s |
|---|---|---|---|---|
| 2 | first build with measured colours | 0.663 | 0.622 | 0.732 |
| 3 | stations scaled from the readouts | 0.658 | 0.623 | 0.722 |
| 5 | planet from the limb fit, ships raised | 0.675 | 0.651 | 0.750 |
| 7 | ship poses fitted (symmetric) | 0.683 | 0.659 | 0.763 |
| 8 | camera fitted every 0.25 s with smoothing | 0.731 | 0.678 | 0.753 |
| 13 | banded station B; panel B camera fitted with distance fixed to the readout | 0.733 | 0.692 | 0.763 |

Full videos, all frames:

| Version | Whole frame | Panel A | Panel B |
|---|---|---|---|
| v1 (pass 13) | 0.835 | 0.801 | 0.695 |
| v2 (thicker ring A; funnel, wider wings and larger ship A tried and reverted) | 0.835 | 0.801 | 0.695 |
| v3 (fitted colour grade on panel A, exposure 1.3 on panel B, dimmer engine glows) | 0.837 | 0.806 | 0.695 |
| v4 (sky-and-planet reflections, film-look pass, open station B, shuttle solved from the camera, B camera refit) | 0.839 | 0.817 | 0.700 |
| v5 (darker ship B, wide warm sky and fine clouds on panel B) | 0.842 | 0.817 | 0.703 |
| v6 (station B layout fitted with `fit.mjs model`, B camera refit) | 0.843 | 0.817 | 0.708 |
| v7 (hand-built models: detailed ship A, station A ring wall and cargo on a solved path, station B measured four-ring layout, original detailed ship B) | 0.847 | 0.818 | 0.707 |
| v8 (dark hole lip on station B, then `autoloop.sh`: 2 rounds, converged, kept one station B layout refit) | 0.850 | 0.818 | 0.714 |

Per second (v2), whole frame: 0.842 0.831 0.830 0.818 0.804 0.836 0.840 0.850 0.863 0.866. Panel A: 0.811 0.792 0.792 0.765 0.768 0.794 0.808 0.822 0.829 0.858. Panel B: 0.707 0.700 0.695 0.674 0.635 0.686 0.690 0.707 0.753 0.756. The weakest seconds (3–4) are the close approach, where the reference's fine station detail fills the frame.

## What did not help (measured, then reverted)

- Ship A scaled up 13% to match its apparent size: −0.003 to −0.010 per still. The fit's distance was already right.
- Station B as a funnel (outer bands nearer the camera): −0.01 to −0.04 on panel B, even after refitting the camera.
- Ship B with wings spanning the full panel width: −0.01 everywhere. Straight bars do not line up with diagonal wings.
- The colour grade on panel B, with or without its brightness map: −0.01 to −0.03 from 0.5 to 7 s (brightening a dark station loses contrast). Exposure 1.3 at render time helped a little instead; 1.6 did not.
- A rounded fuselage and panel-line wings on ship A: −0.002 each. Kept the box fuselage.
- Two extra rings on station B (5 instead of 3): −0.004 on B. An even, single-tone core disc on station A: −0.007 on A.
- Refitting panel A's grade after the film-look pass: no change. Refitting panel A's camera with the distance fixed: −0.007 (panel A keeps its free-distance fit; panel B is better fixed).
- Thin stacked sub-rings in station B's wide bands: closest to the eye, but −0.017 on B even after a camera refit (kept behind `SUBRINGS`, off).
- An unconstrained layout fit: it grew the core to 395 m and one band to 474 m wide, a dark disc that lowers the pixel error and looks nothing like rings. `fit.mjs model` now clamps the layout.
- A free distance in the camera fit: on panel B it pulled the camera 120–240 m back to hide the station mismatch, and the hole never opened. Fix the distance to the readout (`--keys az,el,yaw,pitch,roll`).

## Hand-built models (v7)

Each model was built from 1.5x crops of the reference, then its pose or layout refitted and kept only if the panel held its score (or lost at most 0.005 and was clearly closer by eye).

- **Ship A:** rounded fuselage with stepped spine, rear recess with two ports and a lamp, two-tone nacelles, wide wings with a panel grid and blue-grey tips, wingtip cannons with navigation lights. Score level (0.7178).
- **Station A:** continuous ring wall with greebles, block core, cargo hauler placed by casting rays through the fitted camera. 0.7188. A flat textured core (-0.04 before tuning), block teeth round the core (-0.009), a core 100 m forward of the ring and brighter materials (-0.025) were all reverted.
- **Station B:** layout measured at 1 s and 6 s (166 m core, 46 m hole, bands at 233/316/436 m, heavy lit ring at 572 m). -0.006, kept because it is clearly closer by eye than the fitted layout's chunky blocks.
- **Ship B:** an original twin-deck interceptor (panelled hull, parallel swept wings, banded pods, wingtip barrels). Level once darkened.

## What still differs

- **Rendering:** the reference panels look photographic: film-like light, fine greebles and grain. These procedural models are clean.
- **Panel B's ship:** the reference flies a recognisable film starfighter. The remake uses an original four-engine design on purpose, which costs about 0.05–0.1 on that panel.
- **Titles:** neutral labels ("Build A", "Build B") replace the model names on purpose. The counters match.
