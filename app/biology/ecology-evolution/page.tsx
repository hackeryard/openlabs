import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/biology/ecology-evolution`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Ecology, Food Webs, Crop Science & Evolution Lab")}&subject=biology`;

export const metadata: Metadata = {
  title: "Ecology, Food Webs, Crop Science & Evolution Lab (Classes 6–12) | OpenLabs",
  description:
    "Interactive ecology and biodiversity simulator covering 10% trophic energy pyramids, food web removal cascades, exponential/logistic growth models, NPK crop soil yield, and natural selection.",
  keywords: [
    "trophic 10 percent energy pyramid virtual lab",
    "logistic vs exponential population growth simulator",
    "food web ecological cascade biology class 10 class 12",
    "crop production NPK irrigation simulator class 8",
    "natural selection peppermint moth evolution simulation",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Ecology, Food Webs, Crop Science & Evolution Lab — OpenLabs",
    description:
      "Measure Lindeman 10% trophic energy pyramids, test keystone species loss, compare logistic carrying capacity K, and evolve allele frequencies.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Ecology, Food Webs & Evolution Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ecology, Food Webs, Crop Science & Evolution Lab | OpenLabs",
    description: "Interactive 10% energy pyramid, NPK crop optimizer, logistic K curves, and selection lab.",
    images: [OG_IMAGE],
  },
};

export default function EcologyEvolutionLandingPage() {
  return (
    <STEMExperimentLanding
      subject="biology"
      subjectLabel="Biology"
      slug="ecology-evolution"
      title="Ecology, Food Webs, Crop Science & Evolution Lab"
      description="Multi-grade ecological and evolutionary workbench spanning Class 6–8 habitat adaptation & sustainable agriculture, Class 10 10% energy pyramids & heredity, and Class 12 logistic populations."
      heroDescription="Trace solar biomass through trophic pyramids, perturb food-web species to watch trophic cascades, balance NPK + drip irrigation crop plots, and simulate Darwinian natural selection across generations."
      quickAnswer="Roughly 10% of chemical energy transfers upward across each trophic level, population growth levels off at carrying capacity K via dN/dt = rN(1 - N/K), and differential survival shifts heritable trait frequencies across generations."
      theory="In ecosystems, producers capture roughly 1% of incident sunlight as net primary productivity, and according to Lindeman's 10% law, only ~10% of chemical energy transfers to each successive trophic level while the rest dissipates as metabolic heat. Population size N(t) grows exponentially when resources are unlimited (dN/dt = r N) and flattens toward carrying capacity K under Verhulst logistic regulation dN/dt = r N (1 - N/K). Differential survival alters heritable allele frequencies across generations via natural selection."
      formula="dN/dt = r * N * (1 - N / K)   |   E_(n+1) = 0.10 * E_n"
      formulaLabel="Logistic Growth & Lindeman 10% Energy Law"
      launchUrl="/labs/biology/ecology-evolution"
      accent={{ primary: "#15803d", secondary: "#65a30d", warm: "#d97706" }}
      heroImageUrl="/images/school-ecology-evolution.svg"
      visualLabel="Trophic Pyramid, Population Plot & Selection Sim"
      visualDetail="Switch between 10% Trophic Pyramids, NPK Crop Irrigation Optimizer, Logistic Carrying Capacity Curves, and Natural Selection."
      kickerBadges={["Classes 6–12", "Ecology & Evolution", "Sustainable Agriculture"]}
      classLevels={[6, 8, 9, 10, 12]}
      keyVariables={[
        { symbol: "E_n", meaning: "Available biomass energy at trophic level n (90% heat loss)", unit: "kJ or kcal" },
        { symbol: "r", meaning: "Intrinsic per-capita growth rate (b - d)", unit: "year^-1" },
        { symbol: "K", meaning: "Environment carrying capacity stabilizing logistic S-curve", unit: "individuals" },
      ]}
      howToSteps={[
        { title: "Construct Energy Pyramid", text: "Set incident solar flux and verify 1% producer capture plus 10% step transfers to apex carnivores." },
        { title: "Trigger Food-Web Perturbation", text: "Remove frogs or snakes to predict herbivore blooms and plant depletion cascades." },
        { title: "Optimize Sustainable Crop Plot", text: "Balance Nitrogen/Phosphorus/Potassium nutrients and drip vs flood irrigation to maximize soil sustainability." },
        { title: "Simulate Population & Selection", text: "Compare J vs logistic S-curves and run environmental predation shifts across 20 generations." },
      ]}
      learningObjectives={[
        "Construct biomass and 10% energy pyramids across producers and apex consumers.",
        "Predict trophic cascades and biomagnification when food-web links are disrupted.",
        "Distinguish exponential J-curves from logistic S-curves governed by carrying capacity K.",
        "Observe selective pressure shifting trait frequencies across generations.",
      ]}
      applications={[
        "Precision NPK fertilization, crop rotation, and water-saving drip irrigation.",
        "Wildlife conservation reserve sizing and invasive species impact modeling.",
        "Antibiotic resistance stewardship and industrial melanism case studies.",
      ]}
      faqs={[
        {
          question: "Why do terrestrial food chains rarely exceed four or five trophic levels?",
          answer:
            "Because ~90% of energy is lost at every trophic transfer step as heat and respiration, usable energy becomes too sparse to sustain a viable sixth-level predator population.",
        },
        {
          question: "What causes biomagnification in aquatic food chains?",
          answer:
            "Non-biodegradable fat-soluble toxins like DDT accumulate inside organism tissues and concentrate up to tenfold at every trophic step from plankton to fish-eating birds.",
        },
        {
          question: "How is Verhulst logistic growth different from unchecked exponential growth?",
          answer:
            "Logistic growth multiplies r*N by environmental resistance (1 - N/K), smoothly slowing net population increase to zero as population N reaches carrying capacity K.",
        },
        {
          question: "Why does crop rotation with legumes reduce nitrogen fertilizer dependence?",
          answer:
            "Legume roots host Rhizobium bacteria that replenish soil nitrates naturally while breaking single-crop pest cycles.",
        },
      ]}
      relatedExperiments={[
        { title: "Mendelian Monohybrid Inheritance Lab", href: "/biology/genetics/monohybrid", description: "Simulate allele segregation, F2 ratios, and Punnett inheritance." },
        { title: "Pedigree & Heredity Analyzer", href: "/biology/genetics/pedigree", description: "Trace autosomal and X-linked genetic traits across generations." },
      ]}
    />
  );
}
