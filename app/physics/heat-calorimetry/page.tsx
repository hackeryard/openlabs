import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/physics/heat-calorimetry`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Heat, Temperature & Calorimetry Lab")}&subject=physics`;

export const metadata: Metadata = {
  title: "Heat, Temperature & Calorimetry Lab (Classes 7–11) | OpenLabs",
  description:
    "Interactive virtual thermal physics lab for thermometer scale conversion, conduction/convection/radiation heat transfer, specific heat mixing calorimetry, and latent heat heating curves.",
  keywords: [
    "calorimetry virtual physics lab",
    "specific heat capacity experiment online",
    "latent heat heating curve ice to steam",
    "conduction convection radiation simulation class 7",
    "thermal equilibrium m1 c1 deltaT lab",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Heat, Temperature & Calorimetry Lab — OpenLabs",
    description:
      "Mix hot and cold bodies in a calorimeter, compare thermal conductors, and inspect ice-to-steam phase plateaus.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Heat, Temperature & Calorimetry Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Heat, Temperature & Calorimetry Lab | OpenLabs",
    description: "Interactive calorimeter mixing, heat transfer bar comparison, and phase plateau lab.",
    images: [OG_IMAGE],
  },
};

export default function HeatCalorimetryLandingPage() {
  return (
    <STEMExperimentLanding
      subject="physics"
      subjectLabel="Physics"
      slug="heat-calorimetry"
      title="Heat, Temperature & Calorimetry Lab"
      description="Thermal physics studio spanning Celsius/Fahrenheit/Kelvin thermometry, heat transfer modes, method-of-mixtures calorimetry, and latent heat phase-change curves."
      heroDescription="Mix heated metal blocks with water in an insulated calorimeter, test metal vs. wood conductivity bars, and follow the flat temperature plateaus of melting and boiling."
      quickAnswer="Sensible heating follows Q = m * c * deltaT while phase transitions consume latent heat Q = m * L at constant temperature; in an isolated calorimeter, heat lost by the hot sample equals heat gained by cooler water."
      theory="Temperature measures average microscopic translational kinetic energy, whereas heat Q is thermal energy transferred across a temperature difference. In an isolated calorimeter, energy lost by the hot sample equals energy gained by the cold water and vessel: m_1 c_1 (T_1 - T_f) = m_2 c_2 (T_f - T_2). During phase changes at constant pressure, supplied latent heat Q = m L breaks intermolecular bonds without raising temperature."
      formula="Q = m * c * deltaT   |   Q = m * L"
      formulaLabel="Sensible Heat & Latent Heat"
      launchUrl="/labs/physics/heat-calorimetry"
      accent={{ primary: "#dc2626", secondary: "#f97316", warm: "#facc15" }}
      heroImageUrl="/images/school-heat-calorimetry.svg"
      visualLabel="Calorimeter & Phase Heating Curve"
      visualDetail="Simulate insulated mixing equilibrium, thermal conduction rates across metals, and solid-liquid-gas phase plateaus."
      kickerBadges={["Classes 7–11", "Thermal Physics", "Calorimetry"]}
      classLevels={[7, 8, 11]}
      keyVariables={[
        { symbol: "Q", meaning: "Thermal energy transferred across system boundary", unit: "J (Joules)" },
        { symbol: "c", meaning: "Specific heat capacity per unit mass per kelvin", unit: "J/(kg*K)" },
        { symbol: "L_f / L_v", meaning: "Latent heat of fusion or vaporization", unit: "J/kg" },
        { symbol: "T_f", meaning: "Final thermal equilibrium mixing temperature", unit: "deg C or K" },
      ]}
      howToSteps={[
        { title: "Select Thermal Experiment Tab", text: "Choose Thermometry & Heat Transfer, Method-of-Mixtures Calorimetry, or Phase Heating Curve." },
        { title: "Configure Sample & Coolant Masses", text: "Set mass, initial temperature, and material specific heat capacity for metal and water." },
        { title: "Observe Equilibrium Convergence", text: "Watch energy exchange equalize T_f while total isolated thermal energy remains conserved." },
        { title: "Inspect Phase Plateaus", text: "Supply constant wattage to ice at -20 deg C and log isothermal melting (0 deg C) and boiling (100 deg C) steps." },
      ]}
      learningObjectives={[
        "Convert temperatures accurately across Celsius, Kelvin, and Fahrenheit scales.",
        "Compare conduction, convection currents, and thermal radiation rates.",
        "Calculate final equilibrium temperature using the principle of calorimetry.",
        "Interpret flat melting and boiling plateaus on a temperature vs. heat graph.",
      ]}
      applications={[
        "Vacuum thermos flasks minimizing conduction, convection, and radiation simultaneously.",
        "Engine cooling systems and why high specific heat water is an effective coolant.",
        "Steam burn severity vs. boiling water due to latent heat of vaporization.",
        "Metallurgical quenching and building thermal insulation design.",
      ]}
      faqs={[
        {
          question: "Why does temperature stay constant while ice melts or water boils?",
          answer:
            "All added thermal energy goes into increasing molecular potential energy to break crystal lattice bonds (fusion) or separate liquid molecules into vapor (vaporization) rather than increasing kinetic energy.",
        },
        {
          question: "Why does water heat up more slowly than metals like copper or iron?",
          answer:
            "Water has a remarkably high specific heat capacity (4186 J/(kg*K))—over ten times copper's (385 J/(kg*K))—meaning each kilogram absorbs much more heat per degree rise.",
        },
        {
          question: "How is Kelvin related to Celsius in physics calorimetry problems?",
          answer:
            "T(K) = T(deg C) + 273.15. Because one kelvin equals one Celsius step in magnitude, temperature differences deltaT are numerically identical on both scales.",
        },
        {
          question: "Why do vacuum flasks use silvered inner walls?",
          answer:
            "Silvered low-emissivity surfaces reflect infrared thermal radiation back inward or outward, while the vacuum gap eliminates conduction and convection.",
        },
      ]}
      relatedExperiments={[
        { title: "Thermodynamics & Ideal Gas Lab", href: "/physics/thermodynamics", description: "Investigate Carnot cycles, PV diagrams, and adiabatic expansion." },
        { title: "States of Matter & Separation Lab", href: "/chemistry/states-mixtures-separation", description: "Explore particle spacing and distillation separation." },
      ]}
    />
  );
}
