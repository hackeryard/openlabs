import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/chemistry/stoichiometry-kinetics`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Stoichiometry, Equations & Kinetics Lab")}&subject=chemistry`;

export const metadata: Metadata = {
  title: "Stoichiometry, Equations & Kinetics Lab (Classes 8–12) | OpenLabs",
  description:
    "Interactive chemistry studio for equation balancing, mole-ratio limiting reagent calculations, reaction types (combination, displacement, redox), and first/second-order rate kinetics.",
  keywords: [
    "chemical equation balancer virtual lab",
    "limiting reagent stoichiometry simulator",
    "arrhenius reaction kinetics catalyst virtual experiment",
    "combination decomposition displacement redox reactions lab",
    "class 10 class 12 chemistry stoichiometry kinetics",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Stoichiometry, Equations & Kinetics Lab — OpenLabs",
    description:
      "Balance equations visually, identify limiting reagents, and measure Arrhenius temperature/catalyst rate effects.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Stoichiometry & Kinetics Chemistry Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stoichiometry, Equations & Kinetics Lab | OpenLabs",
    description: "Balance equations, find limiting reactants, and explore Arrhenius kinetics interactively.",
    images: [OG_IMAGE],
  },
};

export default function StoichiometryKineticsLandingPage() {
  return (
    <STEMExperimentLanding
      subject="chemistry"
      subjectLabel="Chemistry"
      slug="stoichiometry-kinetics"
      title="Stoichiometry, Equations & Kinetics Lab"
      description="Integrated chemical arithmetic and reaction kinetics studio covering atom-conserving balancing, limiting reactant yields, reaction classification, and Arrhenius rate profiles."
      heroDescription="Adjust reactant mole quantities to spot limiting vs. excess reagents, classify combination, decomposition, and double-displacement reactions, and test temperature, concentration, and catalyst rate curves."
      quickAnswer="Balanced chemical equations conserve mass and elemental atoms to set fixed mole ratios, the limiting reagent caps theoretical product yield, and reaction velocity rises exponentially with temperature or catalyst lowering of activation energy E_a."
      theory="In every chemical transformation, mass and elemental atom counts are strictly conserved. Dividing available moles by stoichiometric coefficients determines the limiting reagent that caps theoretical product yield. How quickly equilibrium is approached depends on chemical kinetics: Rate = k [A]^m [B]^n, where rate constant k = A e^(-E_a / R T) rises exponentially with temperature and when catalysts provide an alternative lower activation-energy pathway."
      formula="Rate = k * [A]^m * [B]^n   |   k = A * exp(-E_a / R T)"
      formulaLabel="Rate Law & Arrhenius Equation"
      launchUrl="/labs/chemistry/stoichiometry-kinetics"
      accent={{ primary: "#059669", secondary: "#0d9488", warm: "#f97316" }}
      heroImageUrl="/images/school-stoichiometry-kinetics.svg"
      visualLabel="Limiting Reagent & Activation Energy Curve"
      visualDetail="Inspect atom-count bar balances, leftover reactant particles, zero/first-order concentration decay, and catalyst barrier shifts."
      kickerBadges={["Classes 8–12", "Stoichiometry", "Chemical Kinetics"]}
      classLevels={[8, 9, 10, 11, 12]}
      keyVariables={[
        { symbol: "n = m / M", meaning: "Molar quantity calculated from sample mass and molar mass", unit: "mol" },
        { symbol: "k", meaning: "Temperature-dependent reaction rate constant", unit: "s^-1 (1st order)" },
        { symbol: "E_a", meaning: "Activation energy threshold barrier", unit: "kJ/mol" },
        { symbol: "t_1/2", meaning: "Reaction half-life (0.693 / k for 1st order)", unit: "s or min" },
      ]}
      howToSteps={[
        { title: "Balance Atom Tallies", text: "Step stoichiometric coefficients until reactant and product atom bars equalize across every element." },
        { title: "Spot the Limiting Reagent", text: "Vary initial reactant moles and check which species exhausts completely first." },
        { title: "Classify Reaction Mechanism", text: "Inspect combination, decomposition, displacement, precipitation, and redox electron shifts." },
        { title: "Test Arrhenius & Catalyst Curves", text: "Raise temperature T or toggle catalyst mode to watch E_a drop and rate constant k climb." },
      ]}
      learningObjectives={[
        "Verify conservation of atoms and molar mass across balanced chemical equations.",
        "Determine the limiting reagent, theoretical yield, and percent yield.",
        "Classify reactions into combination, decomposition, displacement, and redox types.",
        "Deduce reaction order, half-life dependence, and activation energy shifts.",
      ]}
      applications={[
        "Industrial Haber ammonia synthesis catalyst and temperature optimization.",
        "Pharmaceutical shelf-life expiration forecasting using first-order kinetics.",
        "Airbag sodium azide gas-generation stoichiometry.",
        "Metal reactivity extraction and corrosion prevention.",
      ]}
      faqs={[
        {
          question: "Does a catalyst change the enthalpy change delta_H or equilibrium constant K?",
          answer:
            "No. A catalyst lowers activation energy E_a equally for forward and reverse pathways, speeding up equilibrium attainment without altering delta_H or K.",
        },
        {
          question: "How do you identify the limiting reagent when reactant masses are given?",
          answer:
            "Convert each mass to moles, then divide by its balanced stoichiometric coefficient. Whichever reactant produces the smallest mole-to-coefficient ratio limits the maximum product yield.",
        },
        {
          question: "Why is a first-order reaction half-life independent of initial concentration?",
          answer:
            "For first-order kinetics t_1/2 = ln(2)/k, because halving concentration halves reaction rate proportionally, leaving the fractional decay interval constant.",
        },
        {
          question: "What happens if an excess reactant is added while the limiting reagent runs out?",
          answer:
            "Product formation halts once the limiting reagent is consumed; the extra reactant simply remains unreacted at the end of the reaction.",
        },
      ]}
      relatedExperiments={[
        { title: "Gas Laws & Kinetic Theory Lab", href: "/chemistry/gas-laws", description: "Examine collision frequency and Maxwell-Boltzmann thermal energy distribution." },
        { title: "Electrochemistry & Nernst Cell Lab", href: "/chemistry/electrochemistry", description: "Measure half-cell potentials and redox electron transfer." },
      ]}
    />
  );
}
