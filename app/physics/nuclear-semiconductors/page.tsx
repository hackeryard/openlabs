import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/physics/nuclear-semiconductors`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Nuclear Physics & Semiconductors Lab")}&subject=physics`;

export const metadata: Metadata = {
  title: "Nuclear Physics & Semiconductors Lab (Class 12) | OpenLabs",
  description:
    "Interactive Class 12 physics lab covering nuclear binding energy curve, exponential radioactive decay N(t), p-n junction diode I-V characteristics, and full-wave rectifier ripple.",
  keywords: [
    "class 12 semiconductor diode virtual lab",
    "p-n junction i-v characteristic curve simulation",
    "radioactive half life decay simulation",
    "nuclear binding energy per nucleon curve",
    "full wave rectifier capacitor filter oscilloscope lab",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Nuclear Physics & Semiconductors Lab — OpenLabs",
    description:
      "Simulate radioactive half-life decay, mass defect binding energy, forward/reverse diode I-V curves, and rectifier waveforms.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Nuclear Physics & Semiconductors Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nuclear Physics & Semiconductors Lab | OpenLabs",
    description: "Interactive Class 12 nuclear decay kinetics and p-n diode rectifier oscilloscope lab.",
    images: [OG_IMAGE],
  },
};

export default function NuclearSemiconductorsLandingPage() {
  return (
    <STEMExperimentLanding
      subject="physics"
      subjectLabel="Physics"
      slug="nuclear-semiconductors"
      title="Nuclear Physics & Semiconductors Lab"
      description="Higher-secondary Class 12 physics workbench combining radioactive decay kinetics, nuclear mass-defect binding energy, and p-n junction diode / rectifier electronics."
      heroDescription="Track live isotope half-life decay curves, inspect why Iron-56 sits near the binding energy peak, bias Silicon or Germanium p-n junctions, and view oscilloscope rectifier ripple."
      quickAnswer="Radioactive isotopes decay exponentially with half-life T_1/2 = ln(2)/lambda while p-n junction diodes conduct steeply above barrier knee voltages (0.7 V for Si, 0.3 V for Ge) to convert alternating current into filtered DC."
      theory="Atomic nuclei are bound by the strong nuclear force; the mass defect delta_m between constituent nucleons and the bound nucleus corresponds to binding energy BE = delta_m c^2. Unstable isotopes undergo stochastic alpha, beta, or gamma decay at rate N(t) = N_0 e^(-lambda t) with half-life T_1/2 = ln(2)/lambda. In semiconductor electronics, doping forms a p-n depletion barrier that conducts steeply above the threshold knee voltage (0.7 V for Si, 0.3 V for Ge) under forward bias and blocks current under reverse bias until breakdown."
      formula="N(t) = N_0 * e^(-lambda * t)   |   I = I_0 * (e^(qV / n k T) - 1)"
      formulaLabel="Radioactive Decay & Shockley Diode Equation"
      launchUrl="/labs/physics/nuclear-semiconductors"
      accent={{ primary: "#10b981", secondary: "#06b6d4", warm: "#a855f7" }}
      heroImageUrl="/images/school-nuclear-semiconductors.svg"
      visualLabel="Half-Life Counter & Diode Oscilloscope"
      visualDetail="Switch between Radioactive Isotope Decay, Nuclear Binding Curve, and Forward/Reverse p-n Diode & Rectifier Modes."
      kickerBadges={["Class 12", "Modern Physics", "Semiconductor Electronics"]}
      classLevels={[12]}
      keyVariables={[
        { symbol: "lambda / T_1/2", meaning: "Decay constant and radioactive half-life (0.693 / lambda)", unit: "s^-1 / s or yr" },
        { symbol: "BE / A", meaning: "Nuclear binding energy per nucleon", unit: "MeV" },
        { symbol: "V_knee", meaning: "Forward threshold barrier voltage (Si ~0.7 V, Ge ~0.3 V)", unit: "V (Volts)" },
        { symbol: "V_r", meaning: "Peak-to-peak rectifier ripple voltage", unit: "V (Volts)" },
      ]}
      howToSteps={[
        { title: "Measure Isotope Half-Life", text: "Track undecayed nuclei N(t) over elapsed time and verify N drops to N0/2 after each T_1/2." },
        { title: "Inspect Binding Energy Peaks", text: "Compare light H-2/He-4 fusion release vs heavy U-235 fission toward Fe-56 stability." },
        { title: "Sweep Diode Forward & Reverse Bias", text: "Plot Si vs Ge I-V curves to locate threshold knee voltage and microampere reverse leakage." },
        { title: "Smooth Rectifier Oscilloscope Output", text: "Toggle half-wave vs full-wave bridge rectification and adjust filter capacitor value." },
      ]}
      learningObjectives={[
        "Calculate remaining nuclei, activity, and mean life from half-life constants.",
        "Explain why both light-element fusion and heavy-element fission release energy.",
        "Measure barrier knee voltage and reverse saturation current for Si and Ge diodes.",
        "Compare half-wave vs. full-wave bridge rectification with capacitor smoothing.",
      ]}
      applications={[
        "Radiocarbon dating, medical PET/SPECT tracers, and nuclear power generation.",
        "AC-to-DC power adapters, solar photovoltaic cells, LEDs, and Zener voltage regulators.",
        "Digital logic CMOS fabrication and solar radiation detectors.",
      ]}
      faqs={[
        {
          question: "Why does full-wave rectification produce double the ripple frequency?",
          answer:
            "A full-wave bridge conducts during both positive and negative AC half-cycles, producing 2*f pulses per second (e.g., 100 Hz for 50 Hz mains) so capacitor filter smoothing is far easier.",
        },
        {
          question: "Why does Silicon require 0.7 V forward bias while Germanium conducts near 0.3 V?",
          answer:
            "Silicon has a wider energy band gap (1.1 eV vs 0.67 eV for Germanium), creating a higher built-in depletion barrier potential that forward bias must overcome.",
        },
        {
          question: "Why do heavy nuclei like Uranium-235 release energy during fission?",
          answer:
            "Their binding energy per nucleon (~7.6 MeV) is lower than middle-mass daughter nuclei (~8.5 MeV); splitting yields tighter-bound products and converts mass defect into kinetic energy.",
        },
        {
          question: "Does temperature speed up radioactive decay half-life?",
          answer:
            "No. Nuclear decay is governed by strong/weak forces inside the nucleus and stays completely independent of temperature, pressure, or chemical bonding.",
        },
      ]}
      relatedExperiments={[
        { title: "Photoelectric Effect & Atomic Spectra", href: "/physics/photoelectric-effect", description: "Measure Planck's constant, threshold frequency, and stopping potential." },
        { title: "Logic Gates & Boolean Algebra Lab", href: "/computer-science/logic-gates", description: "Connect semiconductor switches to digital AND, OR, XOR, and flip-flop circuits." },
      ]}
    />
  );
}
