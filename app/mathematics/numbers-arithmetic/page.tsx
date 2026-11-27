import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/mathematics/numbers-arithmetic`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Numbers, Fractions, Ratios & Arithmetic Lab")}&subject=mathematics`;

export const metadata: Metadata = {
  title: "Numbers, Fractions, Ratios & Arithmetic Lab (Classes 6–10) | OpenLabs",
  description:
    "Interactive school mathematics lab for prime factorization trees, Euclid HCF/LCM division steps, fraction bar models, percentage/compound-interest growth, and rational number lines.",
  keywords: [
    "euclid division algorithm hcf lcm visualizer",
    "prime factorization tree interactive math lab",
    "visual fraction bar addition class 6 class 7",
    "simple vs compound interest calculator graph",
    "rational numbers number line school math",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Numbers, Fractions, Ratios & Arithmetic Lab — OpenLabs",
    description:
      "Explore Euclid's GCD lemma, visual fraction equivalence, prime sieve factors, and simple vs. compound interest curves.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Numbers, Fractions & Arithmetic Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Numbers, Fractions, Ratios & Arithmetic Lab | OpenLabs",
    description: "Interactive Euclid HCF/LCM, prime factor trees, fractions, and compound interest explorer.",
    images: [OG_IMAGE],
  },
};

export default function NumbersArithmeticLandingPage() {
  return (
    <STEMExperimentLanding
      subject="mathematics"
      subjectLabel="Mathematics"
      slug="numbers-arithmetic"
      title="Numbers, Fractions, Ratios & Arithmetic Lab"
      description="Foundational and middle-school number-theory and quantitative arithmetic visualizer spanning Class 6 factors/fractions/integers through Class 10 Euclid's division algorithm."
      heroDescription="Split integers into interactive prime factor trees, walk Euclid's step-by-step division algorithm for HCF and LCM, add unlike fractions with visual fraction bars, and compare simple vs. compound growth."
      quickAnswer="Every integer > 1 factors uniquely into prime powers satisfying HCF(a, b) * LCM(a, b) = a * b, visual fraction strips equate denominators before adding numerators, and compound interest scales principal multiplicatively as P(1 + r/100)^n."
      theory="By the Fundamental Theorem of Arithmetic, every integer > 1 decomposes uniquely into prime powers. Given two integers a and b, Euclid's division algorithm iteratively applies a = bq + r until remainder zero yields HCF(a, b), satisfying HCF(a, b) * LCM(a, b) = a * b. Rational proportions and percentages scale multiplicatively: repeated compounding multiplies principal by (1 + r/100)^n, diverging exponentially from linear simple interest."
      formula="HCF(a, b) * LCM(a, b) = a * b   |   A = P * (1 + r/100)^n"
      formulaLabel="Prime Factorization Identity & Compound Growth"
      launchUrl="/labs/mathematics/numbers-arithmetic"
      accent={{ primary: "#2563eb", secondary: "#0284c7", warm: "#f59e0b" }}
      heroImageUrl="/images/school-numbers-arithmetic.svg"
      visualLabel="Factor Trees, Fraction Bars & Financial Growth"
      visualDetail="Interactive Euclid HCF/LCM stepper, visual numerator/denominator fraction tiles, integer number-line hops, and CI vs. SI chart."
      kickerBadges={["Classes 6–10", "Number Theory", "Fractions & Financial Math"]}
      classLevels={[6, 7, 8, 9, 10]}
      keyVariables={[
        { symbol: "HCF / LCM", meaning: "Highest Common Factor and Least Common Multiple of a, b", unit: "positive integers" },
        { symbol: "p/q", meaning: "Rational fraction with common denominator LCM(q1, q2)", unit: "rational ratio" },
        { symbol: "A", meaning: "Compounded amount after n periods at rate r%", unit: "currency / units" },
      ]}
      howToSteps={[
        { title: "Select Math Workbench Tab", text: "Choose Prime Trees & Euclid HCF, Fraction Bars & Number Line, or Ratio & Financial Growth." },
        { title: "Walk Euclid Division Steps", text: "Enter two integers (a, b) and step through a = bq + r remainders to prove HCF and LCM." },
        { title: "Align Fraction Tiles", text: "Compare unlike fraction bars visually as they subdivide into lowest common denominators." },
        { title: "Contrast Simple vs Compound Curves", text: "Increase compounding years n and annual rate r% to visualize exponential divergence." },
      ]}
      learningObjectives={[
        "Factor composite integers into unique prime powers and verify HCF * LCM = a * b.",
        "Visualize equivalent fractions, common denominators, and decimal/percent conversions.",
        "Add and subtract signed integers smoothly on an interactive number line.",
        "Compare linear simple interest against exponential compound interest schedules.",
      ]}
      applications={[
        "RSA cryptography foundations built on large prime factorization.",
        "EMI loans, savings compounding, GST/discount pricing, and currency ratios.",
        "Gear-tooth synchronization and periodic scheduling via LCM.",
      ]}
      faqs={[
        {
          question: "How is this different from OpenLabs' Complex Numbers or Number Theory labs?",
          answer:
            "Those higher-level labs focus on Argand complex planes (Class 11) and RSA modular cryptography, whereas this studio builds core arithmetic, Euclid HCF/LCM, fractions, ratios, and commercial math for Classes 6–10.",
        },
        {
          question: "Does HCF(a, b) * LCM(a, b) = a * b hold for three integers?",
          answer:
            "Be careful: the product identity holds strictly for any two positive integers (a, b), whereas three numbers require factoring prime powers or pairwise comparisons.",
        },
        {
          question: "Why can you not add two fractions directly without matching denominators?",
          answer:
            "Different denominators divide a whole into differently sized parts (like thirds and quarters); converting to their LCM creates identical unit tiles before adding counts.",
        },
        {
          question: "When does compound interest diverge fastest from simple interest?",
          answer:
            "Over multi-year horizons and higher interest rates or more frequent compounding periods, earning interest on prior accumulated interest bends growth sharply upward.",
        },
      ]}
      relatedExperiments={[
        { title: "Polynomials & Algebraic Equations", href: "/mathematics/polynomials", description: "Factor quadratics and visualize polynomial roots and remainders." },
        { title: "Number Theory & Modular Cryptography", href: "/mathematics/number-theory", description: "Explore modular clocks, prime sieves, and RSA public keys." },
      ]}
    />
  );
}
