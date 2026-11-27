import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/mathematics/mensuration-3d`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("2D & 3D Mensuration, Nets & Volume Lab")}&subject=mathematics`;

export const metadata: Metadata = {
  title: "2D & 3D Mensuration, Nets & Volume Lab (Classes 6–10) | OpenLabs",
  description:
    "Interactive school geometry and mensuration lab for perimeter/area decomposition, circle sector & arc lengths, unfolding 3D nets, and cylinder, cone, sphere, and frustum surface area & volume.",
  keywords: [
    "3d mensuration surface area volume virtual lab",
    "unfolding 3d nets cylinder cone prism simulator",
    "cone equals 1/3 cylinder volume proof interactive",
    "circle sector segment area calculator class 10 maths",
    "2d perimeter and area decomposition class 6 class 8",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "2D & 3D Mensuration, Nets & Volume Lab — OpenLabs",
    description:
      "Unfold prisms and cylinders into 2D nets, compare cone vs. cylinder 1/3 volume fill, and compute sector areas and frustum capacities.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "2D & 3D Mensuration Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "2D & 3D Mensuration, Nets & Volume Lab | OpenLabs",
    description: "Interactive polygon areas, circle sectors, 3D nets, and solid volumes workbench.",
    images: [OG_IMAGE],
  },
};

export default function Mensuration3DLandingPage() {
  return (
    <STEMExperimentLanding
      subject="mathematics"
      subjectLabel="Mathematics"
      slug="mensuration-3d"
      title="2D & 3D Mensuration, Nets & Volume Lab"
      description="Interactive solid-geometry and mensuration visualizer covering 2D polygon perimeter/area, circle sectors & segments, net unfolding, and cuboid/cylinder/cone/sphere/frustum volumes."
      heroDescription="Morph radius and height sliders to inspect lateral vs. total surface area, verify visually why three equal cones fill one cylinder, and dissect circle sectors vs. chord segments."
      quickAnswer="2D areas tile polygons into measurable unit squares, unfolding a 3D solid onto a flat net reveals curved vs total surface area directly, and a cone holds exactly 1/3 the volume of a cylinder with identical radius r and height h."
      theory="2D mensuration measures boundary length (perimeter) and enclosed planar region (area), decomposing trapeziums and polygons into triangles and rectangles. Unfolding curved 3D solids onto a plane reveals why a cylinder's curved surface area equals circumference times height (2 pi r h) and a cone's lateral sector area equals pi r l. By Cavalieri's principle and integration, pyramid and cone volumes equal exactly one-third of a matching prism or cylinder of equal base and height."
      formula="V_cyl = pi r^2 h   |   V_cone = (1/3) pi r^2 h   |   V_sphere = (4/3) pi r^3"
      formulaLabel="Solid Volumes & Surface Curvature"
      launchUrl="/labs/mathematics/mensuration-3d"
      accent={{ primary: "#d97706", secondary: "#f59e0b", warm: "#0ea5e9" }}
      heroImageUrl="/images/school-mensuration-3d.svg"
      visualLabel="Unfolding 3D Solid & Cone-to-Cylinder Fill"
      visualDetail="Explore 2D area tiling, circle arc/sector ratios, live wireframe & net diagrams, and frustum composite capacities."
      kickerBadges={["Classes 6–10", "Mensuration", "2D Area & 3D Volumes"]}
      classLevels={[6, 7, 8, 9, 10]}
      keyVariables={[
        { symbol: "r / h", meaning: "Base circular radius and perpendicular height", unit: "cm or m" },
        { symbol: "l", meaning: "Slant height sqrt(r^2 + h^2) of cone or frustum", unit: "cm or m" },
        { symbol: "CSA / TSA", meaning: "Curved lateral surface area vs Total closed area", unit: "cm^2 or m^2" },
        { symbol: "V", meaning: "Enclosed 3D geometric capacity", unit: "cm^3 or L" },
      ]}
      howToSteps={[
        { title: "Select 2D or 3D Shape", text: "Choose Rectangle/Trapezium, Circle Sector, Cuboid, Cylinder, Cone, Sphere, or Frustum." },
        { title: "Toggle Unfolded Net View", text: "Flatten 3D lateral wraps onto 2D sheets to see why cylinder CSA = 2 pi r * h." },
        { title: "Vary Dimensions & Slant Height", text: "Adjust radius r and height h while tracking live CSA, TSA, slant l, and volume scaling." },
        { title: "Verify Combined Solids & Cones", text: "Compare 1/3 cone fill fraction and subtract triangle area inside circle sectors for segments." },
      ]}
      learningObjectives={[
        "Decompose irregular polygons, parallelograms, and trapeziums into unit areas.",
        "Calculate arc length, sector area, and segment area using central angle theta.",
        "Distinguish curved/lateral surface area from total surface area using unfolded nets.",
        "Compute volumes and combined surface areas of cylinders, cones, spheres, hemispheres, and frustums.",
      ]}
      applications={[
        "Packaging carton material optimization (minimum surface area per unit volume).",
        "Cylindrical tank capacity, grain silos, and frustum bucket design.",
        "Architectural floor tiling, roofing paint estimation, and pipe sizing.",
      ]}
      faqs={[
        {
          question: "How is this different from OpenLabs' Euclidean Geometry lab?",
          answer:
            "The Geometry lab proves triangle congruence, Pythagoras, circle chords, and transformations, while Mensuration 3D specializes in quantitative perimeter, area decomposition, circle sectors, 3D nets, surface area, and volume calculations.",
        },
        {
          question: "Does doubling a cube or sphere's radius double its surface area and volume?",
          answer:
            "No: area scales with radius squared (2^2 = 4x) and volume scales with radius cubed (2^3 = 8x), a crucial scaling law across geometry, engineering, and cell biology.",
        },
        {
          question: "How do you convert cubic centimeters (cm^3) into liters for tank capacity problems?",
          answer:
            "1000 cm^3 equals 1 liter, and 1 m^3 equals 1000 liters (10^6 cm^3).",
        },
        {
          question: "Why is Total Surface Area of two joined hemispheres equal to one sphere plus zero internal circles?",
          answer:
            "Wait—when forming one combined capsule or cylinder-with-hemispheres, the flat circular join faces move inside and vanish from the exposed outer painted surface area.",
        },
      ]}
      relatedExperiments={[
        { title: "Euclidean & Coordinate Geometry", href: "/mathematics/geometry", description: "Construct triangles, Pythagoras proofs, circle theorems, and reflections." },
        { title: "Integral Calculus & Volumes", href: "/mathematics/calculus", description: "See how Riemann disk integration derives sphere and cone formulas." },
      ]}
    />
  );
}
