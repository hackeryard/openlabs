import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/physics/mirrors-shadows`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Mirrors, Shadows & Pinholes Ray Lab")}&subject=physics`;

export const metadata: Metadata = {
  title: "Mirrors, Shadows & Pinholes Ray Lab (Classes 6–12) | OpenLabs",
  description:
    "Interactive school optics lab for rectilinear propagation, umbra/penumbra shadows, pinhole inversion, plane mirror reflection, and concave/convex spherical mirror ray diagrams.",
  keywords: [
    "spherical mirrors ray diagram simulator",
    "concave and convex mirror virtual lab",
    "pinhole camera inverted image class 6",
    "umbra and penumbra shadows physics simulation",
    "mirror formula 1/f = 1/v + 1/u calculator lab",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Mirrors, Shadows & Pinholes Ray Lab — OpenLabs",
    description:
      "Trace shadows, pinhole cameras, and spherical mirror ray diagrams interactively for Classes 6, 7, 8, 10, and 12.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Mirrors, Shadows & Pinholes Optics Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mirrors, Shadows & Pinholes Ray Lab | OpenLabs",
    description: "Interactive geometric ray optics studio covering shadows, pinhole imaging, and mirrors.",
    images: [OG_IMAGE],
  },
};

export default function MirrorsShadowsLandingPage() {
  return (
    <STEMExperimentLanding
      subject="physics"
      subjectLabel="Physics"
      slug="mirrors-shadows"
      title="Mirrors, Shadows & Pinholes Ray Lab"
      description="Multi-grade geometric optics bench uniting Class 6 pinhole cameras & shadow formation with Class 7–12 plane, concave, and convex spherical mirror ray tracing."
      heroDescription="Drag light sources, opaque obstacles, pinhole apertures, and curved mirrors to compare real inverted vs. virtual upright images using live principal ray construction."
      quickAnswer="Rectilinear light travel produces sharp umbra and blurred penumbra shadows plus inverted pinhole images, while spherical mirrors form real or virtual images governed by 1/f = 1/v + 1/u and magnification m = -v/u."
      theory="Light travels in straight lines in a homogeneous medium, producing crisp umbra shadows from point sources, soft penumbra borders from extended sources, and inverted real images inside a pinhole camera. When rays strike a smooth mirror, the angle of incidence equals the angle of reflection (theta_i = theta_r). For spherical mirrors of focal length f, object distance u and image distance v obey the Cartesian mirror formula 1/f = 1/v + 1/u with linear magnification m = -v/u."
      formula="1/f = 1/v + 1/u   |   m = h_i / h_o = -v / u"
      formulaLabel="Mirror Formula & Magnification"
      launchUrl="/labs/physics/mirrors-shadows"
      accent={{ primary: "#ca8a04", secondary: "#f59e0b", warm: "#0284c7" }}
      heroImageUrl="/images/school-mirrors-shadows.svg"
      visualLabel="Geometric Ray & Shadow Workbench"
      visualDetail="Switch between Shadow & Pinhole mode, Plane Mirror Reflection, and Concave/Convex Spherical Mirror Principal Rays."
      kickerBadges={["Classes 6–12", "Ray Optics", "Pinhole & Mirrors"]}
      classLevels={[6, 7, 8, 10, 12]}
      keyVariables={[
        { symbol: "u", meaning: "Object distance from mirror pole (negative in Cartesian sign convention)", unit: "cm or m" },
        { symbol: "v", meaning: "Image distance from pole (+ virtual, - real in front)", unit: "cm or m" },
        { symbol: "f", meaning: "Principal focal length (R / 2)", unit: "cm or m" },
        { symbol: "m", meaning: "Lateral magnification ratio h_i / h_o = -v / u", unit: "unitless" },
      ]}
      howToSteps={[
        { title: "Select Optics Workbench", text: "Choose Shadow & Pinhole (Class 6), Plane Mirror (Class 7–8), or Concave/Convex Spherical Mirror (Class 10–12)." },
        { title: "Adjust Source or Object Position", text: "Slide object distance u across infinity, 2F (C), F, and between F and pole P." },
        { title: "Trace Principal Rays", text: "Inspect parallel-to-focus, center-of-curvature, and pole-reflection ray intersections." },
        { title: "Verify Image Nature & Size", text: "Compare real/virtual status, inversion sign, and mirror equation calculations." },
      ]}
      learningObjectives={[
        "Explain why a pinhole camera always forms an inverted image.",
        "Distinguish umbra and penumbra regions during solar and lunar shadow alignment.",
        "Verify the laws of reflection and lateral inversion in a plane mirror.",
        "Trace parallel, focal, and center-of-curvature rays for concave and convex mirrors.",
        "Solve sign-convention mirror problems for real and virtual image magnification.",
      ]}
      applications={[
        "Automotive wide-angle convex rear-view mirrors.",
        "Dentist inspection mirrors, solar concentrator dishes, and reflecting telescopes.",
        "Periscopes, kaleidoscopes, and optical laser alignment benches.",
        "Camera obscura imaging and eclipse shadow forecasting.",
      ]}
      faqs={[
        {
          question: "When does a concave mirror produce a virtual magnified image?",
          answer:
            "Whenever the object is placed strictly between the pole (P) and the principal focus (F), reflected rays diverge and appear to meet behind the mirror, creating an upright virtual magnified image.",
        },
        {
          question: "How is this different from OpenLabs' Refraction & Lenses lab?",
          answer:
            "The Refraction & Lenses lab focuses on Snell's law, prisms, and converging/diverging glass lenses, whereas this studio covers shadows, pinhole cameras, plane mirrors, and concave/convex mirrors.",
        },
        {
          question: "Why are convex mirrors always preferred as vehicle rear-view mirrors?",
          answer:
            "A convex mirror always forms an upright, diminished virtual image behind the mirror, providing drivers with a dramatically wider field of view than a plane mirror.",
        },
        {
          question: "What causes penumbra edges around a shadow?",
          answer:
            "An extended (non-point) light source sends rays from different parts of its disk past the obstacle edge, creating a partially illuminated region called the penumbra surrounding the dark central umbra.",
        },
      ]}
      relatedExperiments={[
        { title: "Refraction, Prisms & Lenses", href: "/physics/opticslens", description: "Explore Snell's law, total internal reflection, and thin lens ray tracing." },
        { title: "Wave Optics & Interference", href: "/physics/waveoptics", description: "Inspect wave optics fringes and slit diffraction patterns." },
      ]}
    />
  );
}
