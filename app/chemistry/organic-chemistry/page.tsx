import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/chemistry/organic-chemistry`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Organic Chemistry & Functional Groups Lab")}&subject=chemistry`;

export const metadata: Metadata = {
  title: "Organic Chemistry & Functional Groups Lab (Classes 10–12) | OpenLabs",
  description:
    "Interactive organic chemistry studio covering homologous series (alkanes, alkenes, alkynes, alcohols, carboxylic acids), IUPAC naming, structural isomers, and SN1/SN2/addition/esterification reactions.",
  keywords: [
    "organic chemistry functional groups virtual lab",
    "iupac nomenclature structural isomers builder",
    "homologous series alkanes alkenes alcohols class 10",
    "bromine water esterification tollens test simulation",
    "sn1 vs sn2 mechanism class 12 chemistry lab",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Organic Chemistry & Functional Groups Lab — OpenLabs",
    description:
      "Build carbon chains, inspect functional groups, test bromine water and Tollens' silver mirror, and trace organic reaction pathways.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Organic Chemistry Functional Groups Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Organic Chemistry & Functional Groups Lab | OpenLabs",
    description: "Interactive carbon chain builder, IUPAC isomer finder, and organic qualitative analysis lab.",
    images: [OG_IMAGE],
  },
};

export default function OrganicChemistryLandingPage() {
  return (
    <STEMExperimentLanding
      subject="chemistry"
      subjectLabel="Chemistry"
      slug="organic-chemistry"
      title="Organic Chemistry & Functional Groups Lab"
      description="Carbon and functional-group workbench spanning Class 10 homologous series & ethanol/ethanoic acid chemistry to Class 11–12 IUPAC nomenclature, isomerism, and nucleophilic/electrophilic tests."
      heroDescription="Assemble C1–C6 carbon skeletons with -OH, -CHO, -CO-, -COOH, or -COO- groups, count chain isomers, and run virtual bromine-water, Lucas, Tollens', and esterification tests."
      quickAnswer="Carbon's tetravalency and catenation build homologous series differing by -CH2- units, where characteristic functional groups govern IUPAC naming, structural isomer count, wet qualitative tests, and SN1/SN2 substitution kinetics."
      theory="Carbon's tetravalency and unmatched catenation allow linear, branched, and cyclic molecules grouped into homologous families differing by -CH2- units. Functional groups govern chemical reactivity: alkenes decolorize bromine water by electrophilic addition; primary/secondary alcohols oxidize under KMnO4/K2Cr2O7; carboxylic acids react with alcohols under acid catalysis to produce fragrant esters; and haloalkanes undergo competing SN1 carbocation vs. SN2 concerted backside displacement."
      formula="Alkanes: C_n H_(2n+2)   |   Alkenes: C_n H_(2n)   |   Alkynes: C_n H_(2n-2)"
      formulaLabel="Hydrocarbon Homologous Formulas"
      launchUrl="/labs/chemistry/organic-chemistry"
      accent={{ primary: "#9333ea", secondary: "#6366f1", warm: "#f59e0b" }}
      heroImageUrl="/images/school-organic-chemistry.svg"
      visualLabel="Functional Group & Qualitative Assay Bench"
      visualDetail="Interactive homologous builder, isomer explorer, qualitative wet-test tubes (Br2 water, NaHCO3, Tollens'), and SN1/SN2 energy diagram."
      kickerBadges={["Classes 10–12", "Organic Chemistry", "IUPAC & Mechanisms"]}
      classLevels={[10, 11, 12]}
      keyVariables={[
        { symbol: "n", meaning: "Carbon chain backbone length (Meth-, Eth-, Prop-, But-)", unit: "C1 to C6" },
        { symbol: "DOU", meaning: "Degree of unsaturation (rings + pi bonds)", unit: "integer" },
        { symbol: "SN1 / SN2", meaning: "Unimolecular 2-step vs bimolecular concerted substitution", unit: "Rate Order 1 / 2" },
      ]}
      howToSteps={[
        { title: "Choose Carbon Length & Family", text: "Pick C1–C6 skeletons and attach -OH, -CHO, -COOH, -COO-, or alkene/alkyne bonds." },
        { title: "Verify IUPAC Name & Isomers", text: "Follow longest-chain and lowest-locant rules while enumerating structural isomers." },
        { title: "Run Qualitative Wet Tests", text: "Distinguish unsaturation (Br2 water), carboxylic acids (NaHCO3 effervescence), and aldehydes (Tollens')." },
        { title: "Compare SN1 vs SN2 Energy", text: "Inspect carbocation intermediates vs backside concerted inversion profiles." },
      ]}
      learningObjectives={[
        "Distinguish saturated and unsaturated hydrocarbons by formula, bonding, and bromine water tests.",
        "Apply IUPAC longest-chain and lowest-locant rules to functional groups.",
        "Identify structural chain, position, and functional isomers for given molecular formulas.",
        "Predict products of combustion, catalytic hydrogenation, esterification, and saponification.",
      ]}
      applications={[
        "Soap micelle emulsification and biodegradable surfactant engineering.",
        "Synthetic fruit-flavor esters, pharmaceuticals, and polymer monomers.",
        "Petrochemical cracking and bio-ethanol fuel fermentation.",
      ]}
      faqs={[
        {
          question: "Why does ethanoic acid freeze at 290 K and earn the name glacial acetic acid?",
          answer:
            "Pure anhydrous ethanoic acid forms hydrogen-bonded dimers and solidifies around 16.6 deg C in cool rooms into clear ice-like crystals.",
        },
        {
          question: "How does the bromine water test distinguish alkenes from alkanes?",
          answer:
            "Alkenes contain reactive C=C pi bonds that undergo rapid electrophilic addition with orange-brown Br2 solution, turning the test tube colorless, whereas saturated alkanes do not react in the dark.",
        },
        {
          question: "How do soaps cleanse oily dirt using micelle formation?",
          answer:
            "Soap molecules possess a hydrophobic hydrocarbon tail that dissolves oil droplets inside the micelle core and a hydrophilic ionic carboxylate head that disperses the micelle into rinse water.",
        },
        {
          question: "What favors SN2 over SN1 in alkyl halide substitution?",
          answer:
            "Primary unhindered alkyl halides, strong nucleophiles, and polar aprotic solvents favor concerted one-step SN2 backside attack, whereas tertiary substrates in protic solvents favor SN1 carbocations.",
        },
      ]}
      relatedExperiments={[
        { title: "VSEPR & 3D Molecular Geometry", href: "/chemistry/vsepr", description: "Inspect tetrahedral sp3, trigonal sp2, and linear sp carbon geometries in 3D." },
        { title: "Periodic Table Explorer", href: "/chemistry/periodictable", description: "Compare electronegativity and valence trends for C, N, O, and halogens." },
      ]}
    />
  );
}
