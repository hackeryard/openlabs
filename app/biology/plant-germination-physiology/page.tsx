import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/biology/plant-germination-physiology`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Plant Physiology, Germination & Transpiration Lab")}&subject=biology`;

export const metadata: Metadata = {
  title: "Plant Physiology, Germination & Transpiration Lab (Classes 6–12) | OpenLabs",
  description:
    "Interactive school botany lab for bean seed germination requirements, root hair xylem water ascent, phototropism/auxin bending, stomatal transpiration, and plant PGR hormones.",
  keywords: [
    "seed germination virtual experiment class 6",
    "ganong potometer transpiration rate biology lab",
    "auxin phototropism plant hormone simulation",
    "stomata guard cell opening closing virtual lab",
    "xylem phloem transport plant physiology",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Plant Physiology, Germination & Transpiration Lab — OpenLabs",
    description:
      "Test water, warmth, and oxygen for seed germination, track potometer transpiration rates, and visualize auxin phototropic bending.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Plant Physiology & Germination Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Plant Physiology, Germination & Transpiration Lab | OpenLabs",
    description: "Interactive seed germination incubator, potometer transpiration, and auxin tropism lab.",
    images: [OG_IMAGE],
  },
};

export default function PlantGerminationPhysiologyLandingPage() {
  return (
    <STEMExperimentLanding
      subject="biology"
      subjectLabel="Biology"
      slug="plant-germination-physiology"
      title="Plant Physiology, Germination & Transpiration Lab"
      description="School botany studio spanning Class 6 seed structure & leaf venation, Class 7–10 xylem transpiration pull, and Class 11–12 auxin phototropism & phytohormones."
      heroDescription="Toggle water, oxygen, and temperature chambers to trigger dicot seed germination, run a Ganong's potometer bubble trace, and shine directional blue light on coleoptiles to watch auxin redistribution."
      quickAnswer="Seed germination requires water, oxygen, and suitable warmth to reactivate the embryo; later, evaporative transpiration from stomata creates cohesion-tension xylem pull, while unilateral blue light redistributes auxin to bend stems toward light."
      theory="Dormant embryos inside seeds resume mitotic growth during germination only when imbibed with water at suitable temperature and dissolved oxygen. Once seedlings establish vascular tissue, solar-driven leaf transpiration creates negative hydrostatic xylem tension that pulls mineral sap upward along cohesive water columns. Directional blue light shifts indole-3-acetic acid (auxin) toward the shaded stem flank, loosening cell walls there so shoots bend toward light."
      formula="Net Uptake = Transpiration Loss - Root Pressure Guttation"
      formulaLabel="Transpiration-Cohesion-Tension Transport"
      launchUrl="/labs/biology/plant-germination-physiology"
      accent={{ primary: "#16a34a", secondary: "#22c55e", warm: "#eab308" }}
      heroImageUrl="/images/school-plant-germination-physiology.svg"
      visualLabel="Seedling Chamber, Potometer & Tropism Rig"
      visualDetail="Explore seed germination variables, humidity/wind/light effects on transpiration rate, and phytohormone growth responses."
      kickerBadges={["Classes 6–12", "Plant Biology", "Transpiration & Auxin"]}
      classLevels={[6, 7, 10, 11, 12]}
      keyVariables={[
        { symbol: "T_opt", meaning: "Optimal germination warmth range (20–30 deg C)", unit: "deg C" },
        { symbol: "E", meaning: "Transpiration rate measured by potometer bubble speed", unit: "mm/min" },
        { symbol: "RH", meaning: "Relative ambient humidity inversely affecting water loss", unit: "%" },
        { symbol: "IAA", meaning: "Indole-3-acetic acid (Auxin) lateral growth gradient", unit: "relative conc." },
      ]}
      howToSteps={[
        { title: "Run Germination Controls", text: "Test wet+warm+oxygen seeds against dry, refrigerated, or submerged control jars." },
        { title: "Measure Potometer Bubble Shift", text: "Adjust wind fan speed, light irradiance, and humidity to quantify leaf transpiration pull." },
        { title: "Inspect Guard Cell Turgor", text: "Compare sunlit K+ ion stomatal opening against water-stressed ABA closure." },
        { title: "Test Coleoptile Phototropism", text: "Illuminate shoots asymmetrically and watch shaded-flank auxin drive curvature." },
      ]}
      learningObjectives={[
        "Identify water, oxygen, and warmth as necessary germination triggers across Classes 6–7.",
        "Measure how humidity, wind speed, temperature, and light shift potometer transpiration rate.",
        "Contrast xylem unidirectional water ascent with phloem bidirectional sucrose translocation.",
        "Explain phototropism and gravitropism via asymmetric auxin elongation.",
      ]}
      applications={[
        "Seed viability germination testing and climate-controlled greenhouse irrigation.",
        "Synthetic auxin rooting powders, dwarfing gibberellin antagonists, and ethylene fruit ripening.",
        "Drought-resilient crop breeding focused on stomatal conductance.",
      ]}
      faqs={[
        {
          question: "How is this different from OpenLabs' Photosynthesis lab?",
          answer:
            "The Photosynthesis lab models chloroplast light reactions, chlorophyll absorption, and Calvin cycle O2/glucose rates, while this lab covers seed germination, root-to-leaf xylem transpiration transport, stomatal mechanics, and auxin plant tropisms.",
        },
        {
          question: "Why does wind increase transpiration while high humidity slows it down?",
          answer:
            "Wind sweeps saturated water vapor away from the leaf boundary layer to maintain a steep diffusion gradient, whereas humid air already holds high water vapor, reducing evaporation rate.",
        },
        {
          question: "Why do shoots bend toward light during phototropism?",
          answer:
            "Auxin migrates laterally toward the shaded side of the shoot tip, stimulating cell wall loosening and faster elongation there so the stem curves toward illumination.",
        },
        {
          question: "Why do seeds generally fail to germinate when completely submerged in deep standing water?",
          answer:
            "Waterlogged soil starves the embryo of dissolved oxygen required for aerobic respiration ATP synthesis needed to power germination growth.",
        },
      ]}
      relatedExperiments={[
        { title: "Photosynthesis & Light Reactions Lab", href: "/biology/photosynthesis", description: "Test light wavelength, CO2 concentration, and temperature on O2 bubble output." },
        { title: "Plant & Animal Cell Structure Lab", href: "/biology/cell", description: "Inspect central vacuoles, cell walls, chloroplasts, and organelles." },
      ]}
    />
  );
}
