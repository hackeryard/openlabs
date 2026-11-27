import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/chemistry/acids-bases-ph`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Acids, Bases, Indicators & pH Lab")}&subject=chemistry`;

export const metadata: Metadata = {
  title: "Acids, Bases, Indicators & pH Lab (Classes 7–11) | OpenLabs",
  description:
    "Interactive school chemistry lab for litmus, turmeric, China rose, phenolphthalein, universal indicator pH scale, neutralization reactions, and acidic vs. basic salt hydrolysis.",
  keywords: [
    "acids bases natural indicators virtual lab",
    "litmus turmeric china rose pH experiment",
    "universal indicator pH scale class 10 chemistry",
    "neutralization reaction salt hydrolysis simulation",
    "pH dilution online chemistry lab",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Acids, Bases, Indicators & pH Lab — OpenLabs",
    description:
      "Dip natural and synthetic indicators into household and laboratory reagents and explore pH neutralization curves.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Acids, Bases & pH Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Acids, Bases, Indicators & pH Lab | OpenLabs",
    description: "Interactive litmus, turmeric, universal pH scale, and salt neutralization chemistry lab.",
    images: [OG_IMAGE],
  },
};

export default function AcidsBasesPhLandingPage() {
  return (
    <STEMExperimentLanding
      subject="chemistry"
      subjectLabel="Chemistry"
      slug="acids-bases-ph"
      title="Acids, Bases, Indicators & pH Lab"
      description="Multi-grade acid-base indicator, pH scale, and salt-chemistry laboratory from Class 7 natural litmus/turmeric tests to Class 10–11 neutralization and dilution pH calculations."
      heroDescription="Test lemon juice, baking soda, soap, vinegar, milk of magnesia, HCl, and NaOH using red/blue litmus, turmeric, China rose, phenolphthalein, and universal pH paper."
      quickAnswer="Aqueous acidity is measured logarithmically by pH = -log10[H+]: acids register pH < 7 and turn blue litmus red, neutral water is pH 7, and bases measure pH > 7 while turning turmeric reddish-brown and phenolphthalein pink."
      theory="Acids release hydronium ions (H3O+) in aqueous solution while bases yield hydroxide ions (OH-). Solution acidity is quantified logarithmically as pH = -log10[H+], spanning 0 (strongly acidic) through 7 (neutral pure water at 298 K) to 14 (strongly basic). Mixing an acid and base yields salt plus water via exothermic neutralization, while natural indicators undergo structural protonation color shifts across characteristic pH ranges."
      formula="pH = -log10[H+]   |   pH + pOH = 14 (at 25 deg C)"
      formulaLabel="Sorensen pH Definition & Water Auto-Ionization"
      launchUrl="/labs/chemistry/acids-bases-ph"
      accent={{ primary: "#db2777", secondary: "#7c3aed", warm: "#eab308" }}
      heroImageUrl="/images/school-acids-bases-ph.svg"
      visualLabel="Multi-Indicator Spot Plate & pH Meter"
      visualDetail="Drop samples onto test tubes, observe litmus/turmeric/China rose/phenolphthalein shifts, and dilute solutions to watch pH converge toward 7."
      kickerBadges={["Classes 7–11", "Acid-Base Chemistry", "Natural & Lab Indicators"]}
      classLevels={[7, 10, 11]}
      keyVariables={[
        { symbol: "[H+]", meaning: "Hydronium hydrogen ion molar concentration", unit: "mol/L (M)" },
        { symbol: "pH", meaning: "Negative base-10 logarithm of hydrogen ion activity", unit: "0 to 14 scale" },
        { symbol: "K_w", meaning: "Ionic product of water ([H+][OH-] = 10^-14 at 298 K)", unit: "mol^2/L^2" },
      ]}
      howToSteps={[
        { title: "Select Household or Lab Sample", text: "Pick lemon juice, vinegar, soap solution, baking soda, NaOH, or dilute HCl." },
        { title: "Apply Natural & Lab Indicators", text: "Observe color changes across Blue/Red Litmus, Turmeric, China Rose, Phenolphthalein, and pH Paper." },
        { title: "Perform Ten-Fold Dilution", text: "Dilute strong vs weak acids 10x step-by-step and watch pH approach—never cross—pH 7." },
        { title: "Mix Neutralization Salts", text: "Combine strong/weak acid-base pairs to inspect salt hydrolysis pH (neutral, acidic, or basic)." },
      ]}
      learningObjectives={[
        "Identify acidic, basic, and neutral substances using natural plant indicators.",
        "Predict logarithmic pH changes upon ten-fold aqueous dilution.",
        "Write balanced neutralization equations and classify acidic, basic, and neutral salts.",
        "Relate pH to soil fertility, tooth enamel decay, antacids, and acid rain.",
      ]}
      applications={[
        "Agricultural soil pH testing and quicklime/organic compost amendment.",
        "Stomach antacid relief using mild bases like magnesium hydroxide.",
        "Chlor-alkali industry, baking powder CO2 leavening, and plaster of Paris.",
        "Aquarium and wastewater pH compliance monitoring.",
      ]}
      faqs={[
        {
          question: "How is this lab different from OpenLabs' Volumetric Titration Lab?",
          answer:
            "Volumetric Titration focuses on burette drop-by-drop equivalence endpoints for strong/weak analytical titrations, while this lab focuses on qualitative natural/synthetic indicators, everyday samples, dilution pH behavior, and salt types for Classes 7–11.",
        },
        {
          question: "Why does turmeric stain turn red when washed with soap?",
          answer:
            "Turmeric contains curcumin, a natural indicator that remains bright yellow in neutral/acidic media and shifts deep reddish-brown in alkaline soap solution.",
        },
        {
          question: "Can diluting an acid with water ever make its pH greater than 7?",
          answer:
            "No. Adding pure water (pH 7) decreases [H+] concentration asymptotically toward 10^-7 M, so the pH of an acid rises toward 7 without becoming basic.",
        },
        {
          question: "Why should concentrated sulfuric acid always be added to water slowly instead of water to acid?",
          answer:
            "Dissolving concentrated acid in water is strongly exothermic; adding water onto bulk acid concentrates heat at the surface, causing violent steam splashing.",
        },
      ]}
      relatedExperiments={[
        { title: "Acid-Base Volumetric Titration", href: "/chemistry/titration", description: "Perform quantitative burette titrations with live equivalence curves." },
        { title: "Electrochemistry & Cells Lab", href: "/chemistry/electrochemistry", description: "Explore half-cell redox potentials and Nernst equations." },
      ]}
    />
  );
}
