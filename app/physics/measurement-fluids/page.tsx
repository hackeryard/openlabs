import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/physics/measurement-fluids`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Measurement, Density & Fluid Pressure Lab")}&subject=physics`;

export const metadata: Metadata = {
  title: "Measurement, Density & Fluid Pressure Lab (Classes 6–11) | OpenLabs",
  description:
    "Interactive virtual physics lab for SI units, Eureka volume displacement, floating vs. sinking density, Archimedes buoyancy force, and hydrostatic pressure P = rho g h.",
  keywords: [
    "measurement and density virtual lab",
    "archimedes principle online simulation",
    "hydrostatic fluid pressure P = rho g h lab",
    "class 6 class 8 class 9 class 11 physics practical",
    "eureka displacement volume density experiment",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Measurement, Density & Fluid Pressure Lab — OpenLabs",
    description:
      "Measure mass, volume, density, upthrust, and hydrostatic pressure interactively across Classes 6 to 11.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Measurement, Density & Fluid Pressure Simulation" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Measurement, Density & Fluid Pressure Lab | OpenLabs",
    description: "Interactive buoyancy, density tank, and hydrostatic pressure lab for Classes 6–11.",
    images: [OG_IMAGE],
  },
};

export default function MeasurementFluidsLandingPage() {
  return (
    <STEMExperimentLanding
      subject="physics"
      subjectLabel="Physics"
      slug="measurement-fluids"
      title="Measurement, Density & Fluid Pressure Lab"
      description="Virtual physics studio covering SI units, volume displacement, floating vs. sinking density, Archimedes buoyancy, and Pascal hydrostatic depth pressure across Classes 6–11."
      heroDescription="Switch seamlessly from Class 6 SI measurement and Eureka cylinder volume displacement to Class 8 fluid pressure and Class 9–11 Archimedes upthrust and continuity diagnostics."
      quickAnswer="Density (rho = m / V) governs whether a submerged object floats or sinks relative to fluid density, while hydrostatic pressure increases linearly with depth according to P = rho * g * h and Archimedes upward buoyant force equals rho_fluid * V_displaced * g."
      theory="Every quantitative physics investigation begins with accurate measurement and dimensional consistency. For solids and liquids, mass density rho = m / V determines whether an object floats or sinks in a fluid of density rho_f. According to Archimedes' principle, a submerged or floating body experiences an upward buoyant force F_b = rho_f V_disp g equal to the weight of fluid displaced. Inside a static fluid column, gauge pressure increases linearly with depth according to P = rho g h."
      formula="P = rho * g * h   |   F_b = rho_fluid * V_displaced * g"
      formulaLabel="Hydrostatic Pressure & Buoyancy"
      launchUrl="/labs/physics/measurement-fluids"
      accent={{ primary: "#0284c7", secondary: "#0ea5e9", warm: "#f59e0b" }}
      heroImageUrl="/images/school-measurement-fluids.svg"
      visualLabel="Density Tank & Hydrostatic Manometer"
      visualDetail="Drop test blocks into adjustable-density fluids, read displaced cylinder levels, and inspect live upthrust vs. weight vectors."
      kickerBadges={["Classes 6–11", "Physics Practical", "Archimedes & Fluids"]}
      classLevels={[6, 8, 9, 11]}
      keyVariables={[
        { symbol: "rho", meaning: "Material or fluid mass density (m / V)", unit: "kg/m^3 or g/cm^3" },
        { symbol: "F_b", meaning: "Upward buoyant force equal to displaced fluid weight", unit: "N (Newtons)" },
        { symbol: "P", meaning: "Hydrostatic gauge pressure at depth h", unit: "Pa (N/m^2)" },
        { symbol: "h", meaning: "Vertical fluid depth below free surface", unit: "m (meters)" },
      ]}
      howToSteps={[
        { title: "Select Your Grade Mode", text: "Choose Class 6, 8, 9, or 11 inside SchoolLabShell to focus on units, fluid pressure, or buoyancy." },
        { title: "Measure Mass & Volume", text: "Submerge wood, aluminum, iron, or custom blocks to read Eureka water displacement in mL/cm^3." },
        { title: "Compare Upthrust vs. Weight", text: "Change liquid density from oil to brine or mercury and watch equilibrium submersion update live." },
        { title: "Probe Depth Pressure", text: "Move the depth sensor down the column to verify linear P = rho * g * h scaling and finish the quiz." },
      ]}
      learningObjectives={[
        "Convert between CGS and SI units for length, mass, volume, and density.",
        "Determine the volume of irregular solids using water displacement in a graduated cylinder.",
        "Predict floating, neutral suspension, and sinking from solid vs. liquid density ratios.",
        "Verify Archimedes' principle by comparing apparent weight loss with displaced fluid weight.",
        "Measure how hydrostatic gauge pressure scales with depth, fluid density, and gravity.",
      ]}
      applications={[
        "Naval architecture, ship Plimsoll lines, and submarine ballast tanks.",
        "Hydrometers used to check milk purity, battery electrolyte, and antifreeze concentration.",
        "Dam wall thickness engineering and municipal water-tower pressure design.",
        "High-precision metrology and laboratory volumetric calibration.",
      ]}
      faqs={[
        {
          question: "Which classes can use the Measurement, Density & Fluid Pressure Lab?",
          answer:
            "The lab adapts across Classes 6, 8, 9, and 11 via the level selector: Class 6 focuses on SI units and displacement, Class 8 covers force and fluid pressure, Class 9 explores Archimedes' principle and relative density, and Class 11 investigates hydrostatic manometry and mechanical fluid properties.",
        },
        {
          question: "Why does a steel ship float even though solid steel sinks?",
          answer:
            "A ship's hollow hull encloses a large air volume, making its average density (total mass divided by total enclosed volume) lower than water's density of 1000 kg/m^3.",
        },
        {
          question: "Does hydrostatic pressure depend on container shape or only vertical depth?",
          answer:
            "For an incompressible static fluid of uniform density, gauge pressure P = rho * g * h depends strictly on vertical depth h, fluid density rho, and gravity g — not the vessel's cross-sectional shape (the hydrostatic paradox).",
        },
        {
          question: "How is relative density calculated and what are its units?",
          answer:
            "Relative density (specific gravity) is the ratio of a substance's density to water's density at 4 deg C. Because it is a dimensionless ratio of identical quantities, relative density has no units.",
        },
      ]}
      relatedExperiments={[
        { title: "Force, Friction & Newton's Laws Studio", href: "/physics/force-friction-newton", description: "Explore inertia, F = ma, static vs. kinetic friction, and action-reaction pairs." },
        { title: "Heat, Temperature & Calorimetry Lab", href: "/physics/heat-calorimetry", description: "Compare conduction, convection, radiation, and specific heat mixing." },
      ]}
    />
  );
}
