import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/chemistry/states-mixtures-separation`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("States of Matter, Mixtures & Separation Lab")}&subject=chemistry`;

export const metadata: Metadata = {
  title: "States of Matter, Mixtures & Separation Lab (Classes 6–9) | OpenLabs",
  description:
    "Interactive school chemistry studio for solid/liquid/gas particle motion, pure substances vs. mixtures, Tyndall scattering, filtration, evaporation, centrifugation, and fractional distillation.",
  keywords: [
    "states of matter separation virtual lab",
    "tyndall effect colloid solution suspension simulator",
    "paper chromatography Rf value online experiment",
    "fractional distillation separating funnel chemistry lab",
    "class 6 class 9 science separation of mixtures",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "States of Matter, Mixtures & Separation Lab — OpenLabs",
    description:
      "Heat particles across phase boundaries and separate sand-salt, ink, immiscible liquids, and miscible mixtures interactively.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "States of Matter & Mixture Separation Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "States of Matter, Mixtures & Separation Lab | OpenLabs",
    description: "Interactive particle states, Tyndall laser testing, chromatography, and distillation lab.",
    images: [OG_IMAGE],
  },
};

export default function StatesMixturesSeparationLandingPage() {
  return (
    <STEMExperimentLanding
      subject="chemistry"
      subjectLabel="Chemistry"
      slug="states-mixtures-separation"
      title="States of Matter, Mixtures & Separation Lab"
      description="School chemistry workbench for particle kinetic states, physical vs. chemical changes, Tyndall colloid testing, and multi-stage mixture separation apparatus."
      heroDescription="Simulate solid lattice vibration, liquid flow, and gas diffusion with temperature control, shine a laser for Tyndall scattering, and run filtration, separating funnel, chromatography, or distillation."
      quickAnswer="Matter transitions between solid, liquid, and gas as thermal kinetic energy overcomes intermolecular forces, while heterogeneous and homogeneous mixtures separate by exploiting particle size, density, solubility, adsorption, or boiling point differences."
      theory="Matter exists in solid, liquid, and gaseous states determined by the balance between thermal kinetic energy and intermolecular attraction. Mixtures combine components physically without fixed stoichiometry and can be separated using physical property differences: particle size (sieving, filtration), boiling point (evaporation, distillation), density/immiscibility (decantation, separating funnel, centrifugation), magnetic susceptibility, or differential adsorption (paper chromatography)."
      formula="R_f = d_solute / d_solvent   |   Delta T_bp >= 25 K (Simple) vs < 25 K (Fractional)"
      formulaLabel="Chromatography Retention & Distillation Rule"
      launchUrl="/labs/chemistry/states-mixtures-separation"
      accent={{ primary: "#0891b2", secondary: "#0284c7", warm: "#f59e0b" }}
      heroImageUrl="/images/school-states-mixtures-separation.svg"
      visualLabel="Particle Chamber & Separation Apparatus"
      visualDetail="Compare true solutions, colloids, and suspensions via laser beam scattering and run step-by-step separation techniques."
      kickerBadges={["Classes 6–9", "Matter & Mixtures", "Separation Techniques"]}
      classLevels={[6, 7, 8, 9]}
      keyVariables={[
        { symbol: "T", meaning: "Sample temperature shifting kinetic speed across melting/boiling points", unit: "deg C or K" },
        { symbol: "R_f", meaning: "Chromatography retention factor (dye travel / solvent front)", unit: "0 to 1 (ratio)" },
        { symbol: "d_bp", meaning: "Boiling point gap deciding simple vs. fractional column distillation", unit: "K or deg C" },
      ]}
      howToSteps={[
        { title: "Vary Particle Chamber Heat", text: "Raise temperature from sub-zero ice through liquid melting and vigorous gaseous diffusion." },
        { title: "Shine Tyndall Laser Beam", text: "Compare sugar solution, milk colloid, and chalk suspension to inspect beam visibility and settling." },
        { title: "Select Mixture & Apparatus", text: "Pick sand-salt water, oil-water, black ink, or acetone-water and run filtration, funnel, or distillation." },
        { title: "Compute R_f Retention Value", text: "Measure spot distance divided by solvent front height to verify dye identity." },
      ]}
      learningObjectives={[
        "Relate compressibility, rigidity, and diffusion rate to particle spacing across states.",
        "Classify true solutions, colloids, and suspensions using stability and the Tyndall effect.",
        "Select optimal separation apparatus for insoluble, volatile, immiscible, and miscible mixtures.",
        "Compute paper chromatography R_f values to identify ink dyes.",
      ]}
      applications={[
        "Municipal drinking water clarification, coagulation, and sand-bed filtration.",
        "Petroleum fractional distillation towers separating LPG, petrol, diesel, and bitumen.",
        "Clinical blood plasma centrifugation and forensic dye chromatography.",
        "Desalination and sea-salt crystallization.",
      ]}
      faqs={[
        {
          question: "How is a colloid distinguished from a true solution?",
          answer:
            "Both pass through ordinary filter paper without settling, but colloidal particles (1–1000 nm) scatter a visible beam of light — the Tyndall effect — whereas true solutions do not.",
        },
        {
          question: "When must you use fractional distillation instead of simple distillation?",
          answer:
            "When separating miscible liquids whose boiling points differ by less than 25 K (for instance ethanol and water), a fractionating column with glass beads provides repeated condensation-vaporization plates.",
        },
        {
          question: "Which technique separates immiscible liquids like kerosene oil and water?",
          answer:
            "A separating funnel exploits density layering so the denser lower water phase drains cleanly via the stopcock while the lighter oil phase stays above.",
        },
        {
          question: "Why is crystallization preferred over evaporation to dryness for sugar or copper sulfate?",
          answer:
            "Heating a solution completely dry can char heat-sensitive solutes like sugar and traps soluble impurities, whereas cooling a saturated solution grows pure crystals.",
        },
      ]}
      relatedExperiments={[
        { title: "Ideal Gas & Kinetic Theory Lab", href: "/chemistry/gas-laws", description: "Examine Maxwell-Boltzmann speed distributions and piston pressure laws." },
        { title: "Acids, Bases, Indicators & pH Lab", href: "/chemistry/acids-bases-ph", description: "Test natural and universal indicators across common household solutions." },
      ]}
    />
  );
}
