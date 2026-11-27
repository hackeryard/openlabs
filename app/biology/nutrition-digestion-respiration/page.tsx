import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/biology/nutrition-digestion-respiration`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Nutrition, Digestion & Respiration Lab")}&subject=biology`;

export const metadata: Metadata = {
  title: "Nutrition, Digestion & Respiration Lab (Classes 6–11) | OpenLabs",
  description:
    "Interactive human & animal physiology lab for food nutrient assays (iodine starch, Benedict sugar, Biuret protein), digestive organ enzymes, aerobic vs. anaerobic respiration, and lung spirometry.",
  keywords: [
    "iodine starch benedict biuret food test virtual lab",
    "human digestive system enzyme pH simulation",
    "aerobic vs anaerobic respiration 38 ATP lab",
    "lung spirometry tidal volume vital capacity class 10 class 11",
    "nutrition digestion respiration biology practical",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Nutrition, Digestion & Respiration Lab — OpenLabs",
    description:
      "Run biochemical food tests, follow pH-dependent digestion across stomach and intestine, and measure tidal breathing vs. VO2 exercise spikes.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Nutrition, Digestion & Respiration Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nutrition, Digestion & Respiration Lab | OpenLabs",
    description: "Interactive nutrient reagents, gut enzyme pH curves, and pulmonary spirometry lab.",
    images: [OG_IMAGE],
  },
};

export default function NutritionDigestionRespirationLandingPage() {
  return (
    <STEMExperimentLanding
      subject="biology"
      subjectLabel="Biology"
      slug="nutrition-digestion-respiration"
      title="Nutrition, Digestion & Respiration Lab"
      description="School life-sciences physiology bench covering food biochemical tests (starch, glucose, protein, fats), human digestive enzyme pH optima, and cellular/pulmonary respiration."
      heroDescription="Drop iodine, Benedict's, and Biuret reagents onto everyday foods, adjust gut lumen pH from mouth (6.8) to stomach (2.0) to duodenum (8.0), and record breath-volume spirometry across rest and sprint states."
      quickAnswer="Food macromolecules hydrolyze sequentially along site-specific gut pH zones (amylase at pH 6.8, gastric pepsin at pH 2.0, trypsin/lipase at pH 8.0) into glucose oxidized aerobically to ~38 ATP per molecule while lungs regulate O2/CO2 ventilation."
      theory="Heterotrophic nutrition converts insoluble macromolecules into absorbable monomers through sequential mechanical and enzymatic hydrolysis: salivary amylase cleaves starch at neutral pH, gastric pepsin cleaves proteins in acidic HCl (pH ~1.8–2.5), bile salts emulsify lipids, and pancreatic enzymes complete absorption across small-intestinal villi. Absorbed glucose is oxidized aerobically to yield ~36–38 ATP per glucose or anaerobically to lactate in fatigued muscle (2 ATP)."
      formula="C_6 H_12 O_6 + 6 O_2 -> 6 CO_2 + 6 H_2 O + ~38 ATP"
      formulaLabel="Aerobic Cellular Respiration"
      launchUrl="/labs/biology/nutrition-digestion-respiration"
      accent={{ primary: "#e11d48", secondary: "#f97316", warm: "#eab308" }}
      heroImageUrl="/images/school-nutrition-digestion-respiration.svg"
      visualLabel="Food Reagent Rack, Gut Track & Lung Spirometer"
      visualDetail="Compare positive/negative food nutrient assays, optimal enzyme activity profiles, and inspiratory/expiratory tidal volumes."
      kickerBadges={["Classes 6–11", "Human Physiology", "Biochemistry & Breathing"]}
      classLevels={[6, 7, 10, 11]}
      keyVariables={[
        { symbol: "pH_opt", meaning: "Optimal digestive enzyme lumen acidity (2.0 pepsin, 6.8 amylase, 8.0 trypsin)", unit: "pH units" },
        { symbol: "TV / VC", meaning: "Tidal volume (~500 mL) and Vital capacity (~4600 mL)", unit: "mL" },
        { symbol: "ATP", meaning: "Cellular energy yield per glucose (38 aerobic vs 2 anaerobic)", unit: "mol ATP / mol glucose" },
      ]}
      howToSteps={[
        { title: "Test Food Nutrient Presence", text: "Add iodine (blue-black for starch), Benedict's (brick-red reducing sugar), and Biuret (violet protein)." },
        { title: "Track Enzyme Activity Across pH", text: "Slide lumen pH from 1.5 to 9.0 to inspect why salivary amylase halts in stomach HCl while pepsin activates." },
        { title: "Compare Aerobic vs Fermentation ATP", text: "Switch oxygen availability on vs off to observe lactate or ethanol/CO2 production." },
        { title: "Inspect Exercise Spirometry", text: "Switch activity from resting to sprinting to watch tidal volume and breathing frequency spike." },
      ]}
      learningObjectives={[
        "Perform virtual iodine, Benedict's, Biuret, and Sudan/grease-spot food assays.",
        "Map mouth, stomach, small intestine, liver, and pancreas functions with enzyme pH optima.",
        "Contrast ATP yield and byproducts of aerobic respiration, yeast fermentation, and muscle lactate.",
        "Measure tidal volume, vital capacity, and respiratory rate response during exercise.",
      ]}
      applications={[
        "Clinical nutritional deficiency screening and glycemic diet planning.",
        "Pulmonary spirometry diagnostics for asthma, COPD, and sports endurance.",
        "Industrial food enzyme processing and baking yeast fermentation.",
      ]}
      faqs={[
        {
          question: "Why does amylase stop working once food reaches the stomach?",
          answer:
            "Stomach hydrochloric acid drops lumen pH near 2.0, denaturing salivary amylase (whose optimum is near pH 6.8) while activating acidic pepsinogen into pepsin.",
        },
        {
          question: "What role does liver bile play if it contains no digestive enzymes?",
          answer:
            "Bile salts emulsify large dietary fat globules into microscopic droplets, dramatically increasing surface area for pancreatic lipase hydrolysis, while neutralizing acidic stomach chyme.",
        },
        {
          question: "Why do sprinting muscles feel temporary fatigue and cramping?",
          answer:
            "When oxygen delivery cannot match intense contraction demand, muscle cells run anaerobic glycolysis producing 2 ATP and accumulating lactic acid (oxygen debt).",
        },
        {
          question: "Which indicator reagent detects protein vs starch in foods?",
          answer:
            "Iodine turns deep blue-black in the presence of coiled amylose starch helices, whereas alkaline Biuret copper(II) reagent turns violet upon binding peptide bonds in proteins.",
        },
      ]}
      relatedExperiments={[
        { title: "Cardiovascular Physiology Lab", href: "/biology/heart-cardiac-cycle", description: "Inspect cardiac cycle ECG waves, double circulation, and blood oxygen delivery." },
        { title: "Enzyme Kinetics Lab", href: "/biology/enzyme-kinetics", description: "Fit Michaelis-Menten Vmax and Km curves across inhibitors." },
      ]}
    />
  );
}
