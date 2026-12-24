"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

export default function PlantGerminationPhysiologyLab() {
  const [modeOverride, setModeOverride] = useState<"germination" | "stomata_tropism" | null>(null);

  // Class 6 Germination
  const [waterPct, setWaterPct] = useState(65);
  const [tempC, setTempC] = useState(25);
  const [darkness, setDarkness] = useState(false);
  const [days, setDays] = useState(5);

  // Class 7-11 Stomata, Transpiration & Tropism
  const [humidityPct, setHumidityPct] = useState(40);
  const [windSpeed, setWindSpeed] = useState(4);
  const [lightAngle, setLightAngle] = useState(35); // -60 left to +60 right

  const germSuccess = waterPct >= 30 && waterPct <= 85 && tempC >= 15 && tempC <= 35;
  const radicleMm = useMemo(() => {
    if (!germSuccess) return 0;
    const rate = Math.min(1, waterPct / 70) * Math.max(0.3, 1 - Math.abs(tempC - 25) / 20);
    return Math.round(days * 6.5 * rate);
  }, [days, germSuccess, tempC, waterPct]);
  const plumuleMm = useMemo(() => (days >= 3 && germSuccess ? Math.round(radicleMm * 0.75) : 0), [days, germSuccess, radicleMm]);

  const stomataOpenPct = darkness ? 15 : Math.max(20, Math.min(100, 95 - (humidityPct < 20 ? 30 : 0)));
  const transpirationRate = useMemo(() => {
    const vpd = Math.max(0.1, (100 - humidityPct) / 100);
    return (stomataOpenPct / 100) * vpd * (1 + windSpeed * 0.25) * 12;
  }, [humidityPct, stomataOpenPct, windSpeed]);

  const handleReset = () => {
    setModeOverride(null);
    setWaterPct(65);
    setTempC(25);
    setDarkness(false);
    setDays(5);
    setHumidityPct(40);
    setWindSpeed(4);
    setLightAngle(35);
  };

  return (
    <SchoolLabShell
      labId="biology/plant-germination-physiology"
      title="Seed Germination, Stomata, Transpiration & Tropisms Lab"
      subject="biology"
      type="simulation"
      topic="Plant Structure, Germination, Transpiration & Plant Hormones"
      supportedClasses={[6, 7, 8, 10, 11]}
      defaultClass={6}
      estimatedMinutes={15}
      materials={["Petri Dish & Cotton", "Bean Seeds", "Potometer", "Stomata Microscope Slide", "Directional Lamp"]}
      variables={{
        independent: "Moisture %, temperature, light/darkness, humidity, wind, or directional light angle",
        dependent: "Radicle/plumule growth (mm), stomatal aperture %, and transpiration rate (mL/hr)",
        controlled: "Healthy viable dicot seeds and leaf surface area",
      }}
      safetyNote="Virtual botany lab: observe plant growth and hormone responses safely without handling toxic chemical sprays."
      challengeParams={{
        radicleMm,
        transpirationRate: Number(transpirationRate.toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Inspect plant parts (root, stem, leaf, flower) and germinate seeds under controlled water, warmth, and light.",
          objectives: [
            "Observe radicle (root) and plumule (shoot) emergence across germination days.",
            "Determine why dry or freezing conditions prevent seed germination.",
          ],
          procedureSteps: [
            "Set Moisture to 65%, Temperature to 25°C, and advance Incubation Days from 1 to 7.",
            "Test Waterlogged (95%) or Dry (10%) conditions and compare germination outcomes.",
          ],
          explanation:
            "Seeds require moisture, warmth, and oxygen to activate enzymes that digest stored cotyledon food. Notice that seeds still germinate in darkness initially, though leaves later turn pale without light.",
          realWorldApps: ["Crop sowing seasons", "Seed bank storage (dry & cold)", "Hydroponic sprouting"],
          formulas: ["Germination needs: Water + Oxygen + Optimal Temperature (15–35°C)"],
          quiz: [
            {
              question: "Which part emerges first from a germinating bean seed?",
              options: ["Radicle (embryonic root)", "Flower petal", "Mature fruit", "Pollen grain"],
              correctIndex: 0,
              explanation: "The radicle emerges first to anchor the seedling and absorb water.",
            },
          ],
        },
        7: {
          focusSummary: "Examine leaf stomata guard cells and water transport from roots to stems.",
          objectives: ["Relate stomatal opening to gas exchange and water vapor loss."],
          procedureSteps: ["Switch to Stomata & Transpiration mode and adjust light/darkness and humidity."],
          explanation: "Guard cells swell with water in daylight to open stomata for CO₂ entry and water vapor release.",
          realWorldApps: ["Drought-resistant desert cacti opening stomata at night"],
          formulas: ["CO₂ enters & H₂O exits via stomata"],
          quiz: [
            {
              question: "Which specialized cells control the opening and closing of leaf stomata?",
              options: ["Guard cells", "Red blood cells", "Neurons", "Root hairs"],
              correctIndex: 0,
              explanation: "Kidney-shaped guard cells regulate stomatal pore width via turgor pressure.",
            },
          ],
        },
        8: {
          focusSummary: "Measure potometer transpiration rates and explore plant reproduction & pollination.",
          objectives: ["Test how wind and low humidity accelerate transpiration pull."],
          procedureSteps: ["Increase wind speed and lower air humidity in Stomata & Transpiration mode."],
          explanation: "Dry, windy air steepens the water vapor diffusion gradient outside the leaf, accelerating transpiration.",
          realWorldApps: ["Greenhouse humidity control", "Forest water cycle"],
          formulas: ["Transpiration ↑ as Wind ↑ and Humidity ↓"],
          quiz: [
            {
              question: "Which condition causes the FASTEST rate of transpiration from leaves?",
              options: ["Warm, windy, low-humidity day", "Cold, still, 95% humid night", "Dark sealed jar", "Submerged underwater"],
              correctIndex: 0,
              explanation: "Low humidity and wind sweep away moisture around stomata, accelerating evaporation.",
            },
          ],
        },
        10: {
          focusSummary: "Observe Auxin-mediated phototropism and plant directional growth.",
          objectives: ["Explain why shaded stem cells elongate faster under Auxin hormone redistribution."],
          procedureSteps: ["Move Directional Lamp Angle left or right and watch the stem tip curve toward light."],
          explanation:
            "Auxin migrates to the shaded side of the shoot tip, stimulating faster cell elongation there so the stem bends toward sunlight (positive phototropism).",
          realWorldApps: ["Indoor window plant leaning", "Agricultural hormone rooting powders"],
          formulas: ["Phototropism: Auxin accumulates on shaded side → bends toward light"],
          quiz: [
            {
              question: "Why does a plant shoot bend toward sunlight coming from one side?",
              options: [
                "Auxin accumulates on the shaded side, causing those cells to elongate faster",
                "Light pushes the stem mechanically",
                "Roots pull the top over",
                "Gravity pulls leaves sideways",
              ],
              correctIndex: 0,
              explanation: "Differential auxin distribution promotes faster elongation on the darker side.",
            },
          ],
        },
        11: {
          focusSummary: "Quantify transpiration pull and plant hormone interactions (Auxins, Gibberellins, Cytokinins, ABA).",
          objectives: ["Analyze vapor pressure deficit and hormonal regulation of stomatal closure."],
          procedureSteps: ["Compare transpiration rates under open vs ABA-closed dark stomata."],
          explanation:
            "Abscisic acid (ABA) triggers K⁺ efflux from guard cells during drought stress, closing stomata to conserve water, while auxins and gibberellins drive stem elongation.",
          realWorldApps: ["Precision irrigation scheduling"],
          formulas: ["Transpiration Pull ∝ Vapor Pressure Deficit × Conductance"],
          quiz: [
            {
              question: "Which plant hormone signals guard cells to close stomata during drought stress?",
              options: ["Abscisic acid (ABA)", "Auxin", "Ethylene", "Gibberellin"],
              correctIndex: 0,
              explanation: "ABA is the stress hormone that closes stomata to minimize water loss.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 6 ? "germination" : "stomata_tropism");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "germination", label: "Seed Germination Incubator (Cl 6)" },
                { id: "stomata_tropism", label: "Stomata, Transpiration & Tropism (Cl 7–11)" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeOverride(m.id as any)}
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

            {mode === "germination" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Seed Germination Chamber (Day {days})
                  </h2>
                  <div className="h-52 rounded-xl border border-border bg-muted/30 flex flex-col items-center justify-center gap-3 p-4">
                    <div className="relative flex flex-col items-center">
                      {plumuleMm > 0 && (
                        <div className={`w-2 rounded-t-full transition-all ${darkness ? "bg-amber-200" : "bg-emerald-500"}`} style={{ height: `${Math.min(70, plumuleMm * 1.5)}px` }} />
                      )}
                      <div className="w-10 h-7 rounded-full bg-amber-700 border-2 border-amber-900 flex items-center justify-center text-[10px] text-white font-bold">
                        Seed
                      </div>
                      {radicleMm > 0 && (
                        <div className="w-1.5 bg-amber-300 rounded-b-full transition-all" style={{ height: `${Math.min(70, radicleMm * 1.5)}px` }} />
                      )}
                    </div>
                    <span className={`text-xs font-black ${germSuccess ? "text-emerald-500" : "text-rose-500"}`}>
                      {germSuccess
                        ? darkness
                          ? "Germinating (Etiolated pale shoot in darkness)"
                          : "Healthy Germination Active!"
                        : waterPct < 30
                        ? "Dormant — Insufficient Water"
                        : waterPct > 85
                        ? "Rotting — Waterlogged (Low Oxygen)"
                        : "Dormant — Temperature Out of Range"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Radicle (Root)</div>
                      <div className="font-black text-foreground">{radicleMm} mm</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Plumule (Shoot)</div>
                      <div className="font-black text-emerald-500">{plumuleMm} mm</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Incubation Day</div>
                      <div className="font-black">Day {days}</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Incubation Time (Day {days})</span>
                    <input type="range" min={1} max={7} step={1} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Cotton Moisture ({waterPct}%)</span>
                    <input type="range" min={0} max={100} step={5} value={waterPct} onChange={(e) => setWaterPct(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Incubator Temperature ({tempC}°C)</span>
                    <input type="range" min={5} max={45} step={1} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input type="checkbox" checked={darkness} onChange={(e) => setDarkness(e.target.checked)} />
                    <span>Place Inside Dark Cupboard</span>
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Stomatal Aperture, Transpiration &amp; Auxin Phototropism
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Stomata Aperture</div>
                      <div className="font-black text-emerald-500">{stomataOpenPct}% Open</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Transpiration Rate</div>
                      <div className="font-black text-primary">{transpirationRate.toFixed(1)} mL/hr</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Auxin Stem Tilt</div>
                      <div className="font-black">{Math.round(lightAngle * 0.6)}° toward lamp</div>
                    </div>
                  </div>
                  <div className="h-36 rounded-xl border border-border bg-muted/30 flex items-end justify-center p-4">
                    <div
                      className="w-4 h-24 rounded-t-full bg-emerald-600 origin-bottom transition-transform duration-300"
                      style={{ transform: `rotate(${lightAngle * 0.6}deg)` }}
                    />
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Air Humidity ({humidityPct}%)</span>
                    <input type="range" min={10} max={95} step={5} value={humidityPct} onChange={(e) => setHumidityPct(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Wind Speed ({windSpeed} m/s)</span>
                    <input type="range" min={0} max={10} step={1} value={windSpeed} onChange={(e) => setWindSpeed(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Directional Light Angle ({lightAngle}°)</span>
                    <input type="range" min={-60} max={60} step={5} value={lightAngle} onChange={(e) => setLightAngle(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input type="checkbox" checked={darkness} onChange={(e) => setDarkness(e.target.checked)} />
                    <span>Darkness (Closes Stomata)</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </SchoolLabShell>
  );
}
