import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/mathematics/sequences-linear-programming`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Sequences, Series & Linear Programming Lab")}&subject=mathematics`;

export const metadata: Metadata = {
  title: "Sequences, Series & Linear Programming Lab (Classes 10–12) | OpenLabs",
  description:
    "Interactive higher-secondary mathematics studio for Arithmetic Progressions (AP), Geometric Progressions (GP), infinite series convergence, and 2D Linear Programming corner-point optimization.",
  keywords: [
    "arithmetic geometric progression AP GP visualizer",
    "linear programming feasible region corner point simulator",
    "class 10 arithmetic progression sum Sn lab",
    "class 12 linear programming problem graphical solver",
    "infinite geometric series convergence |r| < 1 lab",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Sequences, Series & Linear Programming Lab — OpenLabs",
    description:
      "Plot AP/GP partial sums S_n, test |r| < 1 geometric convergence, and optimize linear objective functions over feasible half-plane polygons.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Sequences, Series & Linear Programming Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sequences, Series & Linear Programming Lab | OpenLabs",
    description: "Interactive AP/GP progressions, series limits, and convex 2D LPP corner-point solver.",
    images: [OG_IMAGE],
  },
};

export default function SequencesLinearProgrammingLandingPage() {
  return (
    <STEMExperimentLanding
      subject="mathematics"
      subjectLabel="Mathematics"
      slug="sequences-linear-programming"
      title="Sequences, Series & Linear Programming Lab"
      description="Classes 10–12 algebraic series and operations-research workbench linking AP/GP discrete progressions with convex feasible-region Linear Programming (LPP)."
      heroDescription="Step through Arithmetic and Geometric term growth, inspect how infinite geometric sums converge cleanly when |r| < 1, and drag objective Z = c1 x + c2 y contours across shaded feasible corner vertices."
      quickAnswer="Arithmetic sequences grow linearly by fixed step d, geometric sequences scale by ratio r and converge to a/(1-r) when |r| < 1, and every bounded Linear Programming optimum Z = c1 x + c2 y occurs at a corner vertex of the shaded feasible polygon."
      theory="An Arithmetic Progression adds constant step d (a_n = a + (n-1)d), producing quadratic partial sums S_n = (n/2)[2a + (n-1)d]. A Geometric Progression multiplies by constant ratio r (a_n = a r^(n-1)), converging to finite limit S_inf = a/(1 - r) whenever |r| < 1. In Linear Programming (Class 12), simultaneous linear inequality constraints intersect to form a convex feasible polygon; by the Fundamental Theorem of Linear Programming, maximum or minimum values of any linear objective Z = c_x x + c_y y occur at a corner vertex of this bounded region."
      formula="S_n(AP) = (n/2)[2a + (n-1)d]   |   S_inf(GP) = a / (1 - r), |r| < 1"
      formulaLabel="Arithmetic/Geometric Partial Sums & Convex Optimization"
      launchUrl="/labs/mathematics/sequences-linear-programming"
      accent={{ primary: "#7c3aed", secondary: "#6366f1", warm: "#10b981" }}
      heroImageUrl="/images/school-sequences-linear-programming.svg"
      visualLabel="Discrete Series Plot & Feasible Polygon Solver"
      visualDetail="Explore AP/GP bar progressions, sigma convergence asymptotes, and interactive half-plane LPP constraint intersections."
      kickerBadges={["Classes 10–12", "AP & GP Series", "Linear Programming (LPP)"]}
      classLevels={[10, 11, 12]}
      keyVariables={[
        { symbol: "a / d", meaning: "First term and constant arithmetic step difference", unit: "real numbers" },
        { symbol: "r", meaning: "Common geometric ratio (convergent iff |r| < 1)", unit: "real ratio" },
        { symbol: "Z(x, y)", meaning: "Linear objective profit/cost function maximized at corner vertex", unit: "objective units" },
      ]}
      howToSteps={[
        { title: "Select AP, GP, or LPP Mode", text: "Switch between Arithmetic Progressions (Class 10), Geometric Series (Class 11), and Graphical LPP (Class 12)." },
        { title: "Inspect Partial Sum Growth", text: "Adjust a, d, or r and observe staircase terms a_n alongside cumulative sums S_n." },
        { title: "Test Convergence Criterion", text: "Move r inside (-1, 1) to watch cumulative geometric bars approach S_inf = a/(1-r) asymptotically." },
        { title: "Evaluate Feasible Corner Points", text: "Plot inequality half-planes x >= 0, y >= 0, and resource bounds, then slide objective line Z to the extreme corner vertex." },
      ]}
      learningObjectives={[
        "Compute nth terms and partial sums S_n for Arithmetic and Geometric Progressions.",
        "Determine convergence vs. divergence of infinite geometric series from |r|.",
        "Graph linear inequality half-planes and locate the convex feasible polygon.",
        "Apply the Corner Point Method to maximize profit or minimize cost objectives.",
      ]}
      applications={[
        "Supply-chain factory scheduling, diet nutrition optimization, and airline routing.",
        "Loan amortization installments and discounted cash-flow series valuation.",
        "Fractal Koch snowflake perimeter/area geometric limits.",
      ]}
      faqs={[
        {
          question: "Why do optimal linear programming solutions always occur at a corner vertex?",
          answer:
            "Because linear level lines Z = const slide monotonically in one direction without curvature, the extreme contact with a convex polygon must include at least one vertex (and along an entire edge if parallel).",
        },
        {
          question: "When does an infinite geometric series diverge instead of converging?",
          answer:
            "Whenever |r| >= 1, individual terms fail to approach zero (either growing unboundedly or oscillating endlessly), so the partial sums S_n do not settle toward any finite limit.",
        },
        {
          question: "What happens in an unbounded feasible region during a Linear Programming problem?",
          answer:
            "After identifying extreme corner value M among vertices, you must test the open half-plane Z > M (for maximization) or Z < M (for minimization); if it intersects the feasible region, no finite optimum exists.",
        },
        {
          question: "How can you quickly relate the nth term a_n to partial sums S_n and S_(n-1)?",
          answer:
            "For any sequence, a_n = S_n - S_(n-1) for n >= 2, and a_1 = S_1.",
        },
      ]}
      relatedExperiments={[
        { title: "Function Grapher & Transformations", href: "/mathematics/functiongrapher", description: "Inspect linear equations, intercepts, and curve transformations." },
        { title: "Linear Algebra & Matrices", href: "/mathematics/linear-algebra", description: "Solve linear constraints and inspect matrix transformations." },
      ]}
    />
  );
}
