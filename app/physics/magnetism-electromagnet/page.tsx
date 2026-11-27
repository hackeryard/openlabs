import type { Metadata } from "next";
import STEMExperimentLanding from "@/components/STEMExperimentLanding";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/physics/magnetism-electromagnet`;
const OG_IMAGE = `${SITE_URL}/api/og?title=${encodeURIComponent("Magnetism, Compasses & Electromagnet Lab")}&subject=physics`;

export const metadata: Metadata = {
  title: "Magnetism, Compasses & Electromagnet Lab (Classes 6–12) | OpenLabs",
  description:
    "Interactive virtual lab for bar magnet poles, magnetic field lines, compass deflection, solenoid electromagnets, electric bells, and Fleming's force rules.",
  keywords: [
    "magnetism and electromagnet virtual lab",
    "bar magnet field lines compass simulation",
    "solenoid magnetic field strength class 10 class 12",
    "flemings left hand rule interactive physics",
    "oersted current magnetic effect simulation",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Magnetism, Compasses & Electromagnet Lab — OpenLabs",
    description:
      "Visualize bar magnet dipoles, Oersted compass deflection, and solenoid turns & current strength.",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Magnetism & Electromagnet Virtual Lab" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Magnetism, Compasses & Electromagnet Lab | OpenLabs",
    description: "Explore magnetic field lines, iron-core solenoids, and Lorentz wire force interactively.",
    images: [OG_IMAGE],
  },
};

export default function MagnetismElectromagnetLandingPage() {
  return (
    <STEMExperimentLanding
      subject="physics"
      subjectLabel="Physics"
      slug="magnetism-electromagnet"
      title="Magnetism, Compasses & Electromagnet Lab"
      description="School electromagnetism lab covering magnetic poles and field lines, compass navigation, Oersted current deflection, solenoid electromagnets, and magnetic force on conductors."
      heroDescription="Probe invisible magnetic field vectors with a draggable compass, wind turns onto an iron-core solenoid electromagnet, and measure how current reverses polarity."
      quickAnswer="Every bar magnet forms closed dipole field loops from North to South outside the magnet, while a current-carrying solenoid produces controllable field strength B = mu_0 * n * I amplified by soft iron cores."
      theory="Every magnet is a magnetic dipole with inseparable north and south poles; magnetic field lines emerge from the north pole outside the magnet and form closed continuous loops. Moving electric charges also generate magnetic fields: inside a long solenoid of turn density n = N/L carrying current I, the axial field is B = mu_0 n I, dramatically amplified by a soft iron core. A current-carrying wire in an external field experiences Lorentz force F = I L B sin(theta)."
      formula="B_solenoid = mu_0 * (N / L) * I   |   F = B * I * L * sin(theta)"
      formulaLabel="Solenoid Field & Lorentz Force"
      launchUrl="/labs/physics/magnetism-electromagnet"
      accent={{ primary: "#7c3aed", secondary: "#4f46e5", warm: "#e11d48" }}
      heroImageUrl="/images/school-magnetism-electromagnet.svg"
      visualLabel="Field Lines & Iron-Core Solenoid"
      visualDetail="Switch between Bar Magnet Compass Mapping, Solenoid Electromagnet Lifting, and Lorentz Force Right-Hand Rule."
      kickerBadges={["Classes 6–12", "Electromagnetism", "Oersted & Solenoid"]}
      classLevels={[6, 7, 10, 12]}
      keyVariables={[
        { symbol: "B", meaning: "Magnetic flux density vector", unit: "T (Tesla)" },
        { symbol: "n = N/L", meaning: "Solenoid coil turns per unit length", unit: "turns/m" },
        { symbol: "I", meaning: "Electric current flowing through winding", unit: "A (Amperes)" },
        { symbol: "F", meaning: "Magnetic force on current-carrying conductor", unit: "N (Newtons)" },
      ]}
      howToSteps={[
        { title: "Map Permanent Magnet Dipoles", text: "Drag the virtual compass around the bar magnet to verify field lines never intersect and trace North to South." },
        { title: "Test Oersted Current Deflection", text: "Reverse wire current direction and observe needle deflection inverting instantaneously." },
        { title: "Tune Solenoid Turns & Core", text: "Increase coil turns N, current I, and insert a soft iron core to lift heavier loads." },
        { title: "Verify Fleming's Left-Hand Rule", text: "Align perpendicular field B and current I to predict thrust direction F = B I L sin(theta)." },
      ]}
      learningObjectives={[
        "Verify attraction between unlike poles and repulsion between like poles.",
        "Map closed magnetic field lines around bar magnets and current loops with a compass.",
        "Investigate how coil turns, current, and soft iron cores strengthen electromagnets.",
        "Predict force direction on a current-carrying conductor using Fleming's left-hand rule.",
      ]}
      applications={[
        "Scrapyard lifting electromagnets and MRI superconducting solenoid coils.",
        "Electric bells, electromagnetic relays, and circuit breakers.",
        "DC electric motors, loudspeakers, and maglev linear propulsion.",
        "Earth's geomagnetic navigation compasses.",
      ]}
      faqs={[
        {
          question: "Why is soft iron used instead of steel for electromagnet cores?",
          answer:
            "Soft iron has high magnetic permeability and low retentivity, meaning it magnetizes strongly while current flows and loses magnetism quickly when switched off.",
        },
        {
          question: "Why can two magnetic field lines never cross each other?",
          answer:
            "If two field lines intersected, a compass needle at that single point would be forced to point in two contradictory directions simultaneously, which is physically impossible.",
        },
        {
          question: "How can you reverse the north and south poles of an electromagnet?",
          answer:
            "Reversing the battery or DC power supply terminals reverses current direction around the solenoid loops, flipping the magnetic North and South poles immediately.",
        },
        {
          question: "At what angle does a conductor experience maximum magnetic force?",
          answer:
            "Since F = B * I * L * sin(theta), magnetic force peaks when current flows perpendicular to the magnetic field (theta = 90 deg) and vanishes when parallel (0 deg).",
        },
      ]}
      relatedExperiments={[
        { title: "Faraday's Electromagnetic Induction Lab", href: "/physics/faradayslaw", description: "Explore Faraday's law, Lenz's law, and AC generator flux changes." },
        { title: "Ohm's Law & DC Circuits Lab", href: "/physics/ohmslaw", description: "Build Ohm's law series and parallel circuits with live ammeters." },
      ]}
    />
  );
}
