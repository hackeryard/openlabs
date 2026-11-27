import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/physics/force-friction-newton`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Force, Friction & Newton's Laws Studio")}&subject=physics`;

export const metadata: Metadata = {
  title: "Force, Friction & Newton's Laws Studio (Classes 6–11) | OpenLabs",
  description:
    "Interactive school physics simulation for balanced vs. unbalanced forces, static and kinetic friction, Newton's three laws of motion, impulse, and momentum conservation.",
  keywords: [
    "newtons laws of motion virtual lab",
    "static vs kinetic friction simulation",
    "balanced and unbalanced forces class 8 class 9",
    "free body diagram physics interactive",
    "f = ma dynamics lab online",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Force, Friction & Newton's Laws Studio — OpenLabs",
    description:
      "Adjust surface roughness, applied push, and block mass to visualize free-body vectors and F = ma kinematics.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Force, Friction & Newton's Laws Simulation" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Force, Friction & Newton's Laws Studio | OpenLabs",
    description: "Interactive force track, friction coefficient tester, and F = ma simulator.",
    images: [OG_IMAGE],
  },
};

export default function ForceFrictionNewtonLandingPage() {
  return (
    <STEMExperimentLanding
      subject="physics"
      subjectLabel="Physics"
      slug="force-friction-newton"
      title="Force, Friction & Newton's Laws Studio"
      description="Interactive force-table and dynamic track laboratory covering balanced forces, static/kinetic friction surfaces, Newton's laws of motion, and incline equilibrium."
      heroDescription="Test how wood, ice, rubber, and sandpaper change limiting static friction, watch balanced forces maintain constant velocity, and plot live acceleration vs. net force."
      quickAnswer="An object remains stationary until applied force exceeds limiting static friction (f_s,max = mu_s * N); once sliding begins, net force F_net = F_app - mu_k * N accelerates mass m at a = F_net / m according to Newton's Second Law."
      theory="According to Newton's first law, an object maintains constant velocity unless acted upon by a non-zero net external force. Newton's second law quantifies acceleration as a = F_net / m, where F_net equals the vector sum of applied forces minus opposing friction. Maximum static friction f_s,max = mu_s * N must be overcome before motion begins, after which kinetic friction f_k = mu_k * N opposes sliding motion."
      formula="F_net = m * a   |   f_k = mu_k * N"
      formulaLabel="Newton's Second Law & Friction"
      launchUrl="/labs/physics/force-friction-newton"
      accent={{ primary: "#ea580c", secondary: "#f97316", warm: "#eab308" }}
      heroImageUrl="/images/school-force-friction-newton.svg"
      visualLabel="Free-Body Force & Friction Track"
      visualDetail="Inspect real-time normal, gravity, applied, and friction force arrows along with velocity-time and acceleration telemetry."
      kickerBadges={["Classes 6–11", "Classical Mechanics", "Free-Body Diagrams"]}
      classLevels={[6, 8, 9, 11]}
      keyVariables={[
        { symbol: "F_net", meaning: "Resultant external force driving acceleration", unit: "N (Newtons)" },
        { symbol: "mu_s / mu_k", meaning: "Dimensionless static and kinetic friction coefficients", unit: "unitless" },
        { symbol: "N", meaning: "Normal contact reaction perpendicular to surface", unit: "N (Newtons)" },
        { symbol: "a", meaning: "Linear acceleration (F_net / m)", unit: "m/s^2" },
      ]}
      howToSteps={[
        { title: "Select Surface Material", text: "Pick Ice, Wood, Rubber, or Sandpaper to alter static and kinetic friction coefficients." },
        { title: "Ramp Applied Force Slowly", text: "Increase applied force gradually to pinpoint the breakaway static friction threshold f_s,max." },
        { title: "Inspect Free-Body Vectors", text: "Watch opposing friction arrows drop slightly from static peak to kinetic sliding drag once motion starts." },
        { title: "Vary Mass & Incline Angle", text: "Test a = F_net / m proportionality and verify gravitational components mg sin(theta) on sloped planes." },
      ]}
      learningObjectives={[
        "Distinguish balanced forces (zero net acceleration) from unbalanced forces.",
        "Measure why static friction exceeds kinetic friction right before slip begins.",
        "Verify the linear proportionality between net force and acceleration at fixed mass.",
        "Resolve gravity into parallel and perpendicular components on an inclined plane.",
        "Apply impulse-momentum and action-reaction symmetry to real mechanical systems.",
      ]}
      applications={[
        "Automotive anti-lock braking systems (ABS) keeping tires near peak static friction.",
        "Road banking, railway track friction management, and tire tread engineering.",
        "Rocket propulsion and recoil momentum conservation in aerospace engineering.",
        "Ergonomic ramp angles and crane safety factor calculations.",
      ]}
      faqs={[
        {
          question: "Does sliding friction depend on contact surface area in the ideal Coulomb model?",
          answer:
            "No. Under Amontons-Coulomb friction laws, kinetic friction f_k = mu_k * N depends on the normal force and surface materials, not the apparent geometric area.",
        },
        {
          question: "Which NCERT / school grades map to this lab?",
          answer:
            "It serves Class 6 motion & types of forces, Class 8 force, pressure & friction, Class 9 Force and Laws of Motion, and Class 11 Laws of Motion & Friction.",
        },
        {
          question: "Why is it harder to start pushing a heavy box than to keep it moving?",
          answer:
            "Microscopic surface asperities interlock more deeply at rest, making the coefficient of static friction mu_s larger than kinetic friction mu_k once sliding begins.",
        },
        {
          question: "What happens when all external forces on a moving body become balanced?",
          answer:
            "By Newton's First Law, net acceleration becomes zero and the object continues moving at constant velocity in a straight line rather than stopping.",
        },
      ]}
      relatedExperiments={[
        { title: "Measurement, Density & Fluid Pressure Lab", href: "/physics/measurement-fluids", description: "Explore buoyant forces and hydrostatic pressure in liquids." },
        { title: "Projectile Motion & Ballistics", href: "/physics/projectilemotion", description: "Analyze 2D parabolic motion under uniform gravity." },
      ]}
    />
  );
}
