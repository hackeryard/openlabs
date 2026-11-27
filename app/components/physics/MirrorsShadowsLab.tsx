"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

type Mode = "shadows" | "plane_prism" | "spherical_eye";

function defaultModeForClass(cls: SchoolClassLevel): Mode {
  if (cls === 6) return "shadows";
  if (cls === 7 || cls === 8) return "plane_prism";
  return "spherical_eye";
}

export default function MirrorsShadowsLab() {
  const [modeOverride, setModeOverride] = useState<Mode | null>(null);

  // Class 6 Shadow & Pinhole
  const [lampDistCm, setLampDistCm] = useState(30);
  const [objHeightCm, setObjHeightCm] = useState(8);
  const [material, setMaterial] = useState<"opaque" | "translucent" | "transparent">("opaque");

  // Class 7-8 Plane mirror & Prism
  const [incidentDeg, setIncidentDeg] = useState(35);
  const [mirrorCount, setMirrorCount] = useState(2);

  // Class 10 Spherical Mirror & Eye
  const [mirrorType, setMirrorType] = useState<"concave" | "convex">("concave");
  const [focalCm, setFocalCm] = useState(20);
  const [objDistCm, setObjDistCm] = useState(35);
  const [eyeCondition, setEyeCondition] = useState<"normal" | "myopia" | "hypermetropia">("myopia");
  const [useCorrection, setUseCorrection] = useState(true);

  const shadowHeightCm = useMemo(() => {
    const screenDist = 80;
    return (objHeightCm * screenDist) / Math.max(10, lampDistCm);
  }, [lampDistCm, objHeightCm]);

  const fSigned = mirrorType === "concave" ? -focalCm : focalCm;
  const uSigned = -objDistCm;
  const vSigned = useMemo(() => {
    const denom = 1 / fSigned - 1 / uSigned;
    if (Math.abs(denom) < 1e-6) return Infinity;
    return 1 / denom;
  }, [fSigned, uSigned]);
  const magnification = Number.isFinite(vSigned) ? -vSigned / uSigned : Infinity;

  const handleReset = () => {
    setModeOverride(null);
    setLampDistCm(30);
    setObjHeightCm(8);
    setMaterial("opaque");
    setIncidentDeg(35);
    setMirrorType("concave");
    setFocalCm(20);
    setObjDistCm(35);
    setEyeCondition("myopia");
    setUseCorrection(true);
  };

  return (
    <SchoolLabShell
      labId="physics/mirrors-shadows"
      title="Light, Shadows, Spherical Mirrors & Human Eye Lab"
      subject="physics"
      type="simulation"
      topic="Shadows, Reflection, Mirrors & Eye Optics"
      supportedClasses={[6, 7, 8, 10]}
      defaultClass={6}
      estimatedMinutes={15}
      materials={["Point Light Source", "Opaque/Translucent Screens", "Pinhole Box", "Plane & Spherical Mirrors", "Glass Prism", "Eye Lens Model"]}
      variables={{
        independent: "Light distance, material opacity, incidence angle, or mirror focal length",
        dependent: "Shadow height, reflected angle, image distance v, and magnification m",
        controlled: "Screen plane distance (80 cm) and standard index of refraction",
      }}
      challengeParams={{
        imageDist: Number.isFinite(vSigned) ? Number(vSigned.toFixed(1)) : 999,
        magnification: Number.isFinite(magnification) ? Number(magnification.toFixed(2)) : 999,
        reflectedAngle: incidentDeg,
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Explore transparent/translucent/opaque shadows, shadow size vs light distance, and pinhole inversion.",
          objectives: [
            "Classify materials as transparent, translucent, or opaque based on shadow formation.",
            "Observe how bringing an object closer to a light source enlarges its shadow.",
          ],
          procedureSteps: [
            "Set material to Opaque and slide Light Distance closer from 60 cm to 15 cm.",
            "Switch to Translucent and Transparent to compare shadow darkness.",
          ],
          explanation:
            "Light travels in straight lines (rectilinear propagation). Opaque objects block light completely to cast sharp dark shadows, while translucent objects cast faint shadows and transparent objects allow light through.",
          realWorldApps: ["Solar & lunar eclipses", "Sundials", "Pinhole photography"],
          formulas: ["Shadow Magnification = Screen Distance / Lamp-to-Object Distance"],
          quiz: [
            {
              question: "What happens to a shadow on a wall when you move your hand closer to the flashlight?",
              options: ["The shadow becomes larger", "The shadow disappears", "The shadow shrinks", "Light bends around it"],
              correctIndex: 0,
              explanation: "Moving closer to the point light source blocks a wider cone of rays, enlarging the shadow.",
            },
          ],
        },
        7: {
          focusSummary: "Verify the law of reflection (θi = θr) and explore periscope mirror bounces.",
          objectives: [
            "Confirm that angle of incidence equals angle of reflection for plane mirrors.",
          ],
          procedureSteps: [
            "Open Plane Mirrors & Prism mode and adjust Incident Angle from 10° to 75°.",
          ],
          explanation:
            "Plane mirrors reflect light rays at the exact same angle to the normal at which they strike (θi = θr). Two mirrors angled at 45° form a periscope.",
          realWorldApps: ["Submarine periscopes", "Kaleidoscopes", "Rear-view mirrors"],
          formulas: ["∠i = ∠r"],
          quiz: [
            {
              question: "If a ray strikes a plane mirror at 35° to the normal, what is the angle of reflection?",
              options: ["35°", "55°", "70°", "90°"],
              correctIndex: 0,
              explanation: "By the law of reflection, ∠r = ∠i = 35°.",
            },
          ],
        },
        8: {
          focusSummary: "Observe multiple mirror reflections and white-light dispersion through a prism.",
          objectives: [
            "Compute image count formed by two mirrors at angle θ: N = (360/θ) - 1.",
            "Observe how a prism separates white light into its 7-color spectrum.",
          ],
          procedureSteps: [
            "Increase mirror bounce count and inspect the ROYGBIV dispersion prism fan.",
          ],
          explanation:
            "Different wavelengths travel at slightly different speeds inside glass, bending violet more than red (dispersion).",
          realWorldApps: ["Rainbows", "Optical spectrometers", "Barber-shop multiple mirrors"],
          formulas: ["N_images = (360° / θ) − 1"],
          quiz: [
            {
              question: "Which color bends the most when white light passes through a glass prism?",
              options: ["Violet", "Red", "Green", "Yellow"],
              correctIndex: 0,
              explanation: "Violet has the shortest visible wavelength and highest refractive index in glass, so it deviates most.",
            },
          ],
        },
        10: {
          focusSummary: "Verify the Mirror Equation (1/f = 1/v + 1/u), magnification, and Myopia/Hypermetropia eye correction.",
          objectives: [
            "Compute real vs virtual image position and magnification for concave and convex mirrors.",
            "Select concave (diverging) vs convex (converging) spectacles for Myopia and Hypermetropia.",
          ],
          procedureSteps: [
            "Move the object across 2F and F in front of a concave mirror and verify 1/f = 1/v + 1/u.",
            "Toggle Corrective Spectacle Lens on Myopia and Hypermetropia eye models.",
          ],
          explanation:
            "Using the New Cartesian sign convention, concave mirrors form inverted real images beyond F and magnified upright virtual images inside F. Myopia (nearsightedness) focuses ahead of the retina and requires a concave lens; Hypermetropia focuses behind the retina and requires a convex lens.",
          realWorldApps: ["Car convex side mirrors", "Solar concentrators & telescopes", "Corrective eyeglasses"],
          formulas: ["1/f = 1/v + 1/u", "m = −v / u"],
          quiz: [
            {
              question: "Which type of mirror always forms a diminished, upright, virtual image regardless of object distance?",
              options: ["Convex mirror", "Concave mirror", "Plane mirror", "Parabolic concave mirror"],
              correctIndex: 0,
              explanation: "A convex mirror diverges rays and always produces an upright, virtual, diminished image.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || defaultModeForClass(activeClass);
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "shadows", label: "Shadows & Pinhole (Cl 6)" },
                { id: "plane_prism", label: "Plane Mirror & Prism (Cl 7–8)" },
                { id: "spherical_eye", label: "Spherical Mirrors & Eye (Cl 10)" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeOverride(m.id as Mode)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    mode === m.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === "shadows" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Shadow Theater &amp; Material Opacity
                  </h2>
                  <svg viewBox="0 0 420 200" className="w-full h-52 rounded-xl border border-border bg-slate-950">
                    <circle cx="40" cy="100" r="12" fill="#facc15" />
                    <line x1="40" y1="100" x2="380" y2={100 - Math.min(85, shadowHeightCm * 2)} stroke="#fde047" strokeWidth="1.5" strokeDasharray="4 4" />
                    <line x1="40" y1="100" x2="380" y2={100 + Math.min(85, shadowHeightCm * 2)} stroke="#fde047" strokeWidth="1.5" strokeDasharray="4 4" />
                    <rect
                      x={40 + lampDistCm * 3}
                      y={100 - objHeightCm * 2}
                      width="12"
                      height={objHeightCm * 4}
                      fill={material === "opaque" ? "#475569" : material === "translucent" ? "rgba(148,163,184,0.45)" : "rgba(56,189,248,0.2)"}
                      stroke="#94a3b8"
                    />
                    <rect x="380" y="15" width="8" height="170" fill="#e2e8f0" />
                    {material !== "transparent" && (
                      <rect
                        x="379"
                        y={100 - Math.min(80, shadowHeightCm * 2)}
                        width="10"
                        height={Math.min(160, shadowHeightCm * 4)}
                        fill={material === "opaque" ? "#020617" : "rgba(2,6,23,0.45)"}
                      />
                    )}
                  </svg>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Material</div>
                      <div className="font-black capitalize">{material}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Shadow Height</div>
                      <div className="font-black text-primary">
                        {material === "transparent" ? "None (0 cm)" : `${shadowHeightCm.toFixed(1)} cm`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Pinhole Image</div>
                      <div className="font-black">Real &amp; Inverted</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Light &amp; Object Controls</h3>
                  <div className="flex gap-1.5">
                    {(["opaque", "translucent", "transparent"] as const).map((mat) => (
                      <button key={mat} type="button" onClick={() => setMaterial(mat)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${material === mat ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {mat}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Lamp-to-Object Distance ({lampDistCm} cm)</span>
                    <input type="range" min={15} max={70} step={1} value={lampDistCm} onChange={(e) => setLampDistCm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Object Height ({objHeightCm} cm)</span>
                    <input type="range" min={3} max={15} step={1} value={objHeightCm} onChange={(e) => setObjHeightCm(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            )}

            {mode === "plane_prism" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Law of Reflection &amp; Prism Dispersion
                  </h2>
                  <svg viewBox="0 0 400 200" className="w-full h-52 rounded-xl border border-border bg-slate-950">
                    <line x1="40" y1="165" x2="360" y2="165" stroke="#38bdf8" strokeWidth="4" />
                    <line x1="200" y1="30" x2="200" y2="165" stroke="#64748b" strokeDasharray="4 4" />
                    <line x1={200 - Math.sin((incidentDeg * Math.PI) / 180) * 140} y1={165 - Math.cos((incidentDeg * Math.PI) / 180) * 140} x2="200" y2="165" stroke="#facc15" strokeWidth="2.5" />
                    <line x1="200" y1="165" x2={200 + Math.sin((incidentDeg * Math.PI) / 180) * 140} y2={165 - Math.cos((incidentDeg * Math.PI) / 180) * 140} stroke="#4ade80" strokeWidth="2.5" />
                    <text x="120" y="60" fill="#facc15" fontSize="11" fontWeight="bold">∠i = {incidentDeg}°</text>
                    <text x="235" y="60" fill="#4ade80" fontSize="11" fontWeight="bold">∠r = {incidentDeg}°</text>
                  </svg>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Plane Mirror Reflection</div>
                      <div className="font-black">∠i = ∠r = {incidentDeg}°</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Mirrors at {Math.round(180 / mirrorCount)}°</div>
                      <div className="font-black text-primary">{Math.max(1, mirrorCount * 2 - 1)} Multiple Images</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Reflection &amp; Dispersion Controls</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Incident Angle ∠i ({incidentDeg}°)</span>
                    <input type="range" min={10} max={75} step={1} value={incidentDeg} onChange={(e) => setIncidentDeg(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Kaleidoscope Symmetry Factor ({mirrorCount})</span>
                    <input type="range" min={1} max={6} step={1} value={mirrorCount} onChange={(e) => setMirrorCount(Number(e.target.value))} className="w-full" />
                  </label>
                  <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-1.5">
                    <p className="font-bold">Prism Dispersion Order (Least → Most Deviated):</p>
                    <div className="flex gap-1">
                      {["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#6366f1", "#a855f7"].map((c) => (
                        <span key={c} className="h-3 flex-1 rounded" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === "spherical_eye" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Spherical Mirror Formula &amp; Human Eye Defects
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Focal Length f</div>
                      <div className="font-black">{fSigned} cm</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Object u</div>
                      <div className="font-black">{uSigned} cm</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Image v</div>
                      <div className="font-black text-primary">
                        {Number.isFinite(vSigned) ? `${vSigned.toFixed(1)} cm` : "At Infinity"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Magnification m</div>
                      <div className="font-black text-emerald-500">
                        {Number.isFinite(magnification) ? `${magnification.toFixed(2)}×` : "∞"}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2 text-xs">
                    <p className="font-bold text-foreground">
                      Image Nature:{" "}
                      <span className="text-primary">
                        {!Number.isFinite(vSigned)
                          ? "Formed at Infinity (Object at F)"
                          : vSigned < 0
                          ? `Real & Inverted (${Math.abs(magnification) > 1 ? "Magnified" : "Diminished"})`
                          : "Virtual & Upright"}
                      </span>
                    </p>
                    <hr className="border-border/60" />
                    <p className="font-bold text-foreground">
                      Eye Focus Status ({eyeCondition.toUpperCase()}):{" "}
                      <span className="text-emerald-500">
                        {eyeCondition === "normal" || useCorrection
                          ? "Focused sharply ON Retina"
                          : eyeCondition === "myopia"
                          ? "Focused IN FRONT of Retina (Needs Concave Lens)"
                          : "Focused BEHIND Retina (Needs Convex Lens)"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Mirror &amp; Eye Controls</h3>
                  <div className="flex gap-2">
                    {(["concave", "convex"] as const).map((t) => (
                      <button key={t} type="button" onClick={() => setMirrorType(t)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${mirrorType === t ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {t} Mirror
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Focal Length |f| ({focalCm} cm)</span>
                    <input type="range" min={10} max={40} step={1} value={focalCm} onChange={(e) => setFocalCm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Object Distance |u| ({objDistCm} cm)</span>
                    <input type="range" min={5} max={80} step={1} value={objDistCm} onChange={(e) => setObjDistCm(Number(e.target.value))} className="w-full" />
                  </label>

                  <div className="space-y-2 pt-2 border-t border-border/60">
                    <span className="text-xs font-bold block">Human Eye Vision Defect</span>
                    <div className="flex gap-1.5">
                      {(["normal", "myopia", "hypermetropia"] as const).map((cond) => (
                        <button key={cond} type="button" onClick={() => setEyeCondition(cond)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border capitalize cursor-pointer ${eyeCondition === cond ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                          {cond}
                        </button>
                      ))}
                    </div>
                    {eyeCondition !== "normal" && (
                      <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                        <input type="checkbox" checked={useCorrection} onChange={(e) => setUseCorrection(e.target.checked)} />
                        <span>Apply Corrective {eyeCondition === "myopia" ? "Concave (−)" : "Convex (+)"} Lens</span>
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </SchoolLabShell>
  );
}
