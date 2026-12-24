import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/biology/microbiology-biotech`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Microbiology, Immunity & Biotech Lab")}&subject=biology`;

export const metadata: Metadata = {
  title: "Microbiology, Immunity & Biotech Lab (Classes 8–12) | OpenLabs",
  description:
    "Interactive school microbiology and biotechnology workbench covering microbes (Lactobacillus, yeast, nitrogen fixers), ELISA/vaccine antibody kinetics, restriction cloning, and gel electrophoresis.",
  keywords: [
    "microbiology and biotechnology virtual lab",
    "restriction enzyme plasmid gel electrophoresis simulation",
    "primary and secondary vaccine antibody immunity curve",
    "rhizobium nitrogen fixation lactobacillus fermentation lab",
    "class 8 class 12 recombinant dna technology practical",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Microbiology, Immunity & Biotech Lab — OpenLabs",
    description:
      "Simulate microbial nitrogen/fermentation pathways, primary vs. booster vaccine immunity curves, and restriction plasmid DNA gel electrophoresis.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Microbiology, Immunity & Biotech Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Microbiology, Immunity & Biotech Lab | OpenLabs",
    description: "Interactive microbial culture, antibody vaccine kinetics, and agarose DNA gel lab.",
    images: [OG_IMAGE],
  },
};

export default function MicrobiologyBiotechLandingPage() {
  return (
    <STEMExperimentLanding
      subject="biology"
      subjectLabel="Biology"
      slug="microbiology-biotech"
      title="Microbiology, Immunity & Biotech Lab"
      description="Curriculum-aligned microbiology and genetic engineering studio linking Class 8 beneficial vs. pathogenic microbes with Class 12 human immunity, vaccines, and recombinant DNA electrophoresis."
      heroDescription="Culture useful vs. spoilage microbes, track primary vs. memory booster IgG/IgM titers after vaccination, digest plasmids with EcoRI/BamHI, and separate DNA fragments by agarose gel length."
      quickAnswer="Microorganisms perform essential fermentation and Rhizobium nitrogen fixation, vaccines prime memory B/T cells for amplified secondary IgG immunity, and restriction endonucleases cleave palindromic DNA into fragments separable by agarose gel electrophoresis."
      theory="Microorganisms drive food fermentation, biological nitrogen fixation (Rhizobium symbiosis), and decomposition, while pathogens trigger adaptive B-cell and T-cell immunity that leaves long-lived memory clones yielding faster, higher secondary IgG responses upon booster challenge. Modern biotechnology cuts target genes and plasmid vectors with palindromic restriction endonucleases, joins them with DNA ligase, and resolves fragment lengths via size-dependent gel electrophoresis mobility."
      formula="Migration Distance d ~ -ln(bp)   |   Secondary IgG >> Primary IgM Peak"
      formulaLabel="Agarose Mobility & Adaptive Memory Kinetics"
      launchUrl="/labs/biology/microbiology-biotech"
      accent={{ primary: "#0d9488", secondary: "#06b6d4", warm: "#a855f7" }}
      heroImageUrl="/images/school-microbiology-biotech.svg"
      visualLabel="Petri Culture, Antibody Curve & Agarose Gel"
      visualDetail="Explore fermentation and Rhizobium nitrogen fixation, vaccination memory responses, and restriction-fragment gel bands."
      kickerBadges={["Classes 8–12", "Microbiology", "Immunology & rDNA"]}
      classLevels={[8, 9, 12]}
      keyVariables={[
        { symbol: "CFU/mL", meaning: "Viable bacterial/yeast colony density over growth phases", unit: "cells/mL" },
        { symbol: "IgM / IgG", meaning: "Primary early antibody vs durable secondary memory immunoglobulin", unit: "titer units" },
        { symbol: "bp", meaning: "DNA restriction fragment size in base pairs", unit: "base pairs (bp)" },
      ]}
      howToSteps={[
        { title: "Inspect Microbial Roles", text: "Compare Lactobacillus curdling, Saccharomyces yeast CO2 fermentation, and legume Rhizobium nodules." },
        { title: "Administer Primary & Booster Antigen", text: "Watch lag time shrink and IgG antibody titer surge after immunological memory priming." },
        { title: "Digest Plasmid Vector", text: "Cut pBR322 or target plasmids at palindromic EcoRI / BamHI / HindIII recognition sites." },
        { title: "Resolve Agarose DNA Bands", text: "Apply DC voltage so shorter DNA fragments migrate fastest toward the positive anode against the DNA ladder." },
      ]}
      learningObjectives={[
        "Classify beneficial bacteria, fungi, protozoa, and viruses in food, soil, and disease.",
        "Compare primary innate/IgM vs. secondary memory IgG immune response kinetics.",
        "Explain sticky-end cutting with restriction enzymes and antibiotic selectable markers.",
        "Read DNA ladder base-pair bands on an agarose electrophoresis gel.",
      ]}
      applications={[
        "Recombinant human insulin fermentation in engineered E. coli.",
        "Vaccine immunization schedules and herd immunity threshold planning.",
        "PCR diagnostics, DNA fingerprinting, and antibiotic resistance stewardship.",
      ]}
      faqs={[
        {
          question: "Why do smaller DNA fragments migrate farther down an agarose gel?",
          answer:
            "Negatively charged DNA moves toward the anode (+), and shorter fragments thread through agarose polymer pores with less steric drag than large fragments.",
        },
        {
          question: "Why are vaccines given as primary plus booster doses?",
          answer:
            "The first dose activates clonal memory B and T lymphocytes slowly (primary IgM response); the booster triggers pre-existing memory cells to secrete massive, high-affinity IgG rapidly.",
        },
        {
          question: "Why do restriction enzymes form staggered sticky ends instead of blunt ends?",
          answer:
            "Palindromic offset cleavage exposes short single-stranded overhangs that base-pair cleanly via hydrogen bonds with complementary DNA cut by the same enzyme before DNA ligase seals them.",
        },
        {
          question: "How does Rhizobium enrich soil fertility naturally without synthetic urea?",
          answer:
            "Living symbiotically inside leguminous root nodules, Rhizobium uses nitrogenase under anaerobic leghemoglobin protection to convert atmospheric N2 gas into plant-usable ammonia.",
        },
      ]}
      relatedExperiments={[
        { title: "DNA Transcription & Translation Lab", href: "/biology/genetics/transcription-translation", description: "Simulate mRNA transcription, codon reading, and protein translation." },
        { title: "Mitosis, Meiosis & Cell Division Lab", href: "/biology/mitosis-meiosis", description: "Inspect chromosomal segregation and crossing-over under virtual microscopy." },
      ]}
    />
  );
}
