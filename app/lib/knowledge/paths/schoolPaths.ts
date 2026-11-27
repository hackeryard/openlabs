// app/lib/knowledge/paths/schoolPaths.ts
import { LearningPath } from "../../types/knowledge";

export const SCHOOL_LEARNING_PATHS: LearningPath[] = [
  {
    id: "school-middle-foundations",
    title: "Middle School STEM Foundations (Classes 6–8)",
    subject: "physics",
    description:
      "Build core scientific intuition across measurement, density, shadows, heat transfer, separation of mixtures, seed germination, and arithmetic fractions.",
    difficulty: "beginner",
    steps: [
      { order: 1, conceptId: "measurement-fluids", labId: "physics/measurement-fluids", summary: "SI units, Eureka displacement, and floating vs. sinking density." },
      { order: 2, conceptId: "mirrors-shadows", labId: "physics/mirrors-shadows", summary: "Shadows, pinhole inversion, and plane mirror reflection." },
      { order: 3, conceptId: "heat-calorimetry", labId: "physics/heat-calorimetry", summary: "Thermometry scales and conduction/convection/radiation heat transfer." },
      { order: 4, conceptId: "states-mixtures-separation", labId: "chemistry/states-mixtures-separation", summary: "Particle states, Tyndall colloids, and separation methods." },
      { order: 5, conceptId: "plant-germination-physiology", labId: "biology/plant-germination-physiology", summary: "Seed germination variables and water ascent." },
      { order: 6, conceptId: "numbers-arithmetic", labId: "mathematics/numbers-arithmetic", summary: "Prime factor trees, HCF/LCM, and visual fraction bars." },
    ],
  },
  {
    id: "school-secondary-boards",
    title: "Secondary Board Practical Path (Classes 9–10)",
    subject: "chemistry",
    description:
      "Master Class 9–10 NCERT & CBSE practicals across Newton's laws, spherical mirrors, acids & bases, organic chemistry, digestion/respiration, and 3D mensuration.",
    difficulty: "intermediate",
    steps: [
      { order: 1, conceptId: "force-friction-newton", labId: "physics/force-friction-newton", summary: "Static vs. kinetic friction and F = ma dynamics." },
      { order: 2, conceptId: "acids-bases-ph", labId: "chemistry/acids-bases-ph", summary: "Litmus, turmeric, universal pH scale, and neutralization salts." },
      { order: 3, conceptId: "stoichiometry-kinetics", labId: "chemistry/stoichiometry-kinetics", summary: "Chemical equation balancing and reaction classification." },
      { order: 4, conceptId: "nutrition-digestion-respiration", labId: "biology/nutrition-digestion-respiration", summary: "Food nutrient assays, gut enzymes, and aerobic ATP respiration." },
      { order: 5, conceptId: "mensuration-3d", labId: "mathematics/mensuration-3d", summary: "Unfolding 3D nets, cone-to-cylinder fill, and frustum volumes." },
    ],
  },
  {
    id: "school-senior-prep",
    title: "Senior Secondary & Exam Mastery (Classes 11–12)",
    subject: "biology",
    description:
      "Bridge conceptual depth for Class 11–12 boards and competitive tests across semiconductors, Arrhenius kinetics, organic mechanisms, biotech, ecology, and linear programming.",
    difficulty: "advanced",
    steps: [
      { order: 1, conceptId: "magnetism-electromagnet", labId: "physics/magnetism-electromagnet", summary: "Solenoid fields and Lorentz motor force." },
      { order: 2, conceptId: "nuclear-semiconductors", labId: "physics/nuclear-semiconductors", summary: "Half-life decay curves and p-n diode / rectifier circuits." },
      { order: 3, conceptId: "organic-chemistry", labId: "chemistry/organic-chemistry", summary: "IUPAC isomers, qualitative wet assays, and SN1/SN2 pathways." },
      { order: 4, conceptId: "microbiology-biotech", labId: "biology/microbiology-biotech", summary: "Vaccine memory curves and agarose gel plasmid sizing." },
      { order: 5, conceptId: "ecology-evolution", labId: "biology/ecology-evolution", summary: "10% trophic energy pyramids and Verhulst logistic growth." },
      { order: 6, conceptId: "sequences-linear-programming", labId: "mathematics/sequences-linear-programming", summary: "Infinite geometric series and 2D convex LPP optimization." },
    ],
  },
];
