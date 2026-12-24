// app/lib/schoolCurriculum.ts
import { CS_SCHOOL_CURRICULUM } from "./schoolCsCurriculum";

export type SchoolClassNumber = 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type SchoolSubjectId =
  | "physics"
  | "chemistry"
  | "biology"
  | "mathematics"
  | "computer-science";
export type InventoryStatus = "EXISTING" | "REUSE" | "EXTEND" | "CREATE" | "SKIP";

export interface CurriculumLabEntry {
  /** Canonical lab ID from app/lib/labs.ts (e.g., "physics/ohmslaw" or "physics/measurement-fluids") */
  labId: string;
  /** Display title tailored to this class module */
  title: string;
  /** Module / Unit name from the curriculum */
  module: string;
  /** Topics covered in this class-level experiment */
  topics: string[];
  /** Specific learning focus for this class level */
  classFocus: string;
  /** Difficulty within this class */
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  /** Estimated duration in minutes */
  estimatedMinutes: number;
  /** Kind of experience */
  activityType: "Simulation" | "Experiment" | "Investigation" | "Visualization" | "Exploration";
  /** Duplicate audit classification */
  classification: InventoryStatus;
  /** Public theory landing route (without /labs prefix) */
  landingRoute: string;
  /** Interactive simulation route (appends ?class=N for class-adaptive labs) */
  simRoute: string;
}

export interface ClassSubjectCurriculum {
  subject: SchoolSubjectId;
  subjectLabel: string;
  overview: string;
  modules: {
    name: string;
    summary: string;
    labs: CurriculumLabEntry[];
  }[];
}

export interface SchoolClassCurriculum {
  classNumber: SchoolClassNumber;
  slug: `class-${SchoolClassNumber}`;
  label: string;
  stage: "Middle School" | "Secondary" | "Senior Secondary";
  tagline: string;
  description: string;
  subjects: Record<SchoolSubjectId, ClassSubjectCurriculum>;
}

export const SCHOOL_CLASS_NUMBERS: SchoolClassNumber[] = [6, 7, 8, 9, 10, 11, 12];
export const SCHOOL_SUBJECT_IDS: SchoolSubjectId[] = [
  "physics",
  "chemistry",
  "biology",
  "mathematics",
  "computer-science",
];

function entry(
  classNumber: SchoolClassNumber,
  labId: string,
  title: string,
  module: string,
  topics: string[],
  classFocus: string,
  difficulty: "Beginner" | "Intermediate" | "Advanced",
  estimatedMinutes: number,
  activityType: CurriculumLabEntry["activityType"],
  classification: InventoryStatus,
  customLandingRoute?: string
): CurriculumLabEntry {
  return {
    labId,
    title,
    module,
    topics,
    classFocus,
    difficulty,
    estimatedMinutes,
    activityType,
    classification,
    landingRoute: customLandingRoute || `/${labId}`,
    simRoute: `/labs/${labId}?class=${classNumber}`,
  };
}

type StemSubjectId = Exclude<SchoolSubjectId, "computer-science">;

type BaseSchoolClassCurriculum = Omit<SchoolClassCurriculum, "subjects"> & {
  subjects: Record<StemSubjectId, ClassSubjectCurriculum>;
};

const BASE_SCHOOL_CURRICULUM: Record<SchoolClassNumber, BaseSchoolClassCurriculum> = {
  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 6
  // ═══════════════════════════════════════════════════════════════════════════
  6: {
    classNumber: 6,
    slug: "class-6",
    label: "Class 6",
    stage: "Middle School",
    tagline: "Foundational Observation, Measurement & Hands-On Discovery",
    description:
      "Build core scientific intuition with interactive rulers, shadow theaters, magnets, states of matter, seed germination, balanced nutrition, and number line math labs.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Explore physical quantities, motion on surfaces, light & shadows, magnetism, and sound vibrations through visual instruments.",
        modules: [
          {
            name: "Measurement & Physical Quantities",
            summary: "Measure length, mass, liquid volume, time, temperature, units, and estimation error.",
            labs: [
              entry(
                6,
                "physics/measurement-fluids",
                "Length, Mass, Volume & Temperature Measurement Lab",
                "Measurement & Physical Quantities",
                ["Ruler & estimation", "Mass balance", "Graduated cylinder", "Stopwatch & thermometer", "Units & error"],
                "Compare estimated vs measured values with an interactive ruler, pan balance, graduated cylinder, and thermometer.",
                "Beginner",
                15,
                "Experiment",
                "CREATE"
              ),
            ],
          },
          {
            name: "Motion, Forces & Friction",
            summary: "Explore pushes, pulls, rolling vs sliding motion, distance-time speed, and friction on ramps.",
            labs: [
              entry(
                6,
                "physics/force-friction-newton",
                "Pushes, Pulls, Rolling vs Sliding & Surface Friction",
                "Motion & Forces",
                ["Rolling vs sliding", "Pushes and pulls", "Surface friction", "Inclined ramp motion", "Distance & speed"],
                "Compare how blocks and wheels move across ice, wood, and sandpaper ramps and measure distance traveled.",
                "Beginner",
                14,
                "Simulation",
                "CREATE"
              ),
              entry(
                6,
                "physics/uniformmotionlab",
                "Distance, Time & Exploring Speed",
                "Motion & Forces",
                ["Distance travelled", "Speed = Distance / Time", "Motion comparison"],
                "Observe constant-speed motion and relate distance covered to elapsed stopwatch time.",
                "Beginner",
                12,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Light, Shadows & Reflection",
            summary: "Test shadow sizes, transparent/translucent/opaque materials, pinhole cameras, and mirrors.",
            labs: [
              entry(
                6,
                "physics/mirrors-shadows",
                "Shadows, Opaque/Translucent Objects & Pinhole Camera",
                "Light & Shadows",
                ["Shadow size & direction", "Transparent/translucent/opaque", "Pinhole camera", "Mirror reflection"],
                "Move a light source and test materials to see how shadows form, invert in a pinhole camera, and reflect off a mirror.",
                "Beginner",
                15,
                "Investigation",
                "CREATE"
              ),
            ],
          },
          {
            name: "Magnets & Compass Interactions",
            summary: "Discover magnetic poles, attraction, repulsion, field patterns, compasses, and magnetization.",
            labs: [
              entry(
                6,
                "physics/magnetism-electromagnet",
                "Magnetic Poles, Field Patterns & Compass Lab",
                "Magnets",
                ["Attraction & repulsion", "North/South poles", "Magnetic materials", "Compass needle", "Magnetization"],
                "Test magnetic vs non-magnetic objects, visualize iron-filing field lines, and steer a compass needle.",
                "Beginner",
                14,
                "Experiment",
                "CREATE"
              ),
            ],
          },
          {
            name: "Sound & Vibrations",
            summary: "Explore how vibrating rulers, strings, and air columns produce pitch and loudness.",
            labs: [
              entry(
                6,
                "physics/doppler-effect",
                "Vibrations, Pitch, Loudness & Sound Waves",
                "Sound and Vibrations",
                ["Sound from vibrations", "Pitch & frequency", "Loudness & amplitude", "Sound propagation"],
                "Adjust frequency and wave source speed to observe how vibrations create audible pitch and propagating sound rings.",
                "Beginner",
                12,
                "Visualization",
                "REUSE"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Classify everyday materials, visualize solids/liquids/gases, separate mixtures, and distinguish reversible vs irreversible changes.",
        modules: [
          {
            name: "Materials, States of Matter & Separation",
            summary: "Test material properties, particle states, phase changes, and mixture separation methods.",
            labs: [
              entry(
                6,
                "chemistry/states-mixtures-separation",
                "Materials, States of Matter & Mixture Separation Workbench",
                "States of Matter & Mixtures",
                ["Hardness, solubility, conductivity", "Solids, liquids, gases", "Melting & freezing", "Filtration, sedimentation, decantation, sieving"],
                "Classify materials, heat/cool particle boxes across phase states, and separate sand, salt, and iron mixtures.",
                "Beginner",
                16,
                "Experiment",
                "CREATE"
              ),
            ],
          },
          {
            name: "Changes in Materials",
            summary: "Observe reversible physical transitions vs irreversible chemical transformations.",
            labs: [
              entry(
                6,
                "chemistry/reaction-simulation",
                "Reversible vs Irreversible Changes Explorer",
                "Changes in Materials",
                ["Reversible changes", "Irreversible changes", "Introduction to chemical change"],
                "Compare physical mixing/heating with irreversible chemical reactions that produce new substances.",
                "Beginner",
                12,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Explore plant structure, seed germination conditions, nutrition & balanced diets, human body systems, and habitats.",
        modules: [
          {
            name: "Plant Exploration & Seed Germination",
            summary: "Examine roots, stems, leaves, flowers, and germinate seeds under controlled water and light.",
            labs: [
              entry(
                6,
                "biology/plant-germination-physiology",
                "Plant Parts & Seed Germination Incubator",
                "Plant Exploration & Seed Germination",
                ["Roots, stems, leaves, flowers", "Germination stages", "Water & darkness vs light", "Radicle & plumule growth"],
                "Inspect plant organ anatomy and run a multi-day germination experiment comparing dry, dark, and watered seeds.",
                "Beginner",
                15,
                "Experiment",
                "CREATE"
              ),
            ],
          },
          {
            name: "Food, Nutrition & Human Body",
            summary: "Build balanced meals, identify deficiency diseases, and explore skeleton, joints, and pulse.",
            labs: [
              entry(
                6,
                "biology/nutrition-digestion-respiration",
                "Balanced Diet, Nutrients & Deficiency Analyzer",
                "Food and Nutrition",
                ["Carbohydrates, proteins, fats, vitamins", "Balanced diet", "Nutritional deficiencies"],
                "Assemble daily meals and observe how nutrient deficiencies affect energy, bones, and health.",
                "Beginner",
                14,
                "Investigation",
                "CREATE"
              ),
              entry(
                6,
                "biology/human",
                "Skeleton, Joints, Sense Organs & Body Systems",
                "Human Body and Health",
                ["Sense organs", "Skeleton & joints", "Muscles", "Body systems overview"],
                "Rotate the 3D human anatomy model and inspect skeletal, muscular, and sensory organ systems.",
                "Beginner",
                12,
                "Exploration",
                "REUSE"
              ),
              entry(
                6,
                "biology/heart-cardiac-cycle",
                "Heart Beat & Pulse Rate Explorer",
                "Human Body and Health",
                ["Pulse measurement", "Resting vs active heart rate"],
                "Adjust activity/heart rate sliders to see how pulse beats per minute reflect cardiac pumping.",
                "Beginner",
                10,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Living Organisms & Environment",
            summary: "Classify habitats, adaptations, food chains, and biodiversity.",
            labs: [
              entry(
                6,
                "biology/ecology-evolution",
                "Habitats, Adaptations & Food Chain Explorer",
                "Living Organisms and Environment",
                ["Living vs non-living", "Habitats & adaptations", "Food chains", "Ecosystems"],
                "Connect producers, herbivores, and carnivores into working food chains across desert, forest, and aquatic habitats.",
                "Beginner",
                14,
                "Simulation",
                "CREATE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Explore number lines, fractions, ratios, basic geometry, 2D/3D measurement, nets, and probability experiments.",
        modules: [
          {
            name: "Number Lab & Arithmetic Exploration",
            summary: "Whole numbers, integers, fractions, decimals, ratios, proportions, percentages, and financial math.",
            labs: [
              entry(
                6,
                "mathematics/numbers-arithmetic",
                "Number Line, Fractions, Ratio & Percentage Lab",
                "Number Lab & Arithmetic",
                ["Number line & integers", "Fractions & decimals", "Ratio & proportion", "Percentages & unit conversion"],
                "Jump along an interactive number line, slice fraction bars, and mix ratios and percentages visually.",
                "Beginner",
                15,
                "Visualization",
                "CREATE"
              ),
            ],
          },
          {
            name: "Geometry, Nets & Spatial Mensuration",
            summary: "Points, angles, polygons, symmetry, perimeter, area, volume, and 3D nets.",
            labs: [
              entry(
                6,
                "mathematics/geometry",
                "Points, Lines, Angles, Polygons & Symmetry Studio",
                "Geometry Lab",
                ["Points, lines, angles", "Triangles & quadrilaterals", "Circles", "Symmetry & tessellations"],
                "Construct angles and polygons interactively and test reflectional symmetry transformations.",
                "Beginner",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                6,
                "mathematics/mensuration-3d",
                "Perimeter, Area, Cubes, Cuboids & 3D Nets Lab",
                "Measurement and Spatial Mathematics",
                ["Perimeter & area", "Volume of cubes & cuboids", "Geometric nets", "3D solids"],
                "Resize rectangles and unfold 3D cube/cuboid nets to connect face areas with volume.",
                "Beginner",
                14,
                "Visualization",
                "CREATE"
              ),
            ],
          },
          {
            name: "Data & Probability",
            summary: "Tally charts, frequency tables, graphs, and coin/dice probability trials.",
            labs: [
              entry(
                6,
                "mathematics/statistics",
                "Data Graphs, Coin Flips & Dice Probability Sandbox",
                "Data and Probability",
                ["Frequency tables", "Data interpretation", "Coin & dice probability"],
                "Run simulated coin and dice trials and watch bar distributions converge to theoretical probability.",
                "Beginner",
                12,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 7
  // ═══════════════════════════════════════════════════════════════════════════
  7: {
    classNumber: 7,
    slug: "class-7",
    label: "Class 7",
    stage: "Middle School",
    tagline: "Motion Graphs, Heat Transfer, Acids & Bases, Cells & Algebra",
    description:
      "Transition from observation to structured experiments covering speed graphs, thermal expansion, natural pH indicators, microscopy, photosynthesis, and algebraic equations.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Investigate speed graphs, contact/non-contact forces, pressure, heat transfer, mirror reflection, and sound properties.",
        modules: [
          {
            name: "Motion, Speed & Forces",
            summary: "Uniform vs non-uniform motion graphs, friction types, and pressure vs area.",
            labs: [
              entry(
                7,
                "physics/uniformmotionlab",
                "Distance-Time Graphs & Speed Calculations",
                "Motion and Speed",
                ["Distance & time", "Uniform vs non-uniform motion", "x-t and v-t motion graphs"],
                "Plot live distance-time and speed-time curves and compare two moving bodies.",
                "Beginner",
                14,
                "Simulation",
                "REUSE"
              ),
              entry(
                7,
                "physics/force-friction-newton",
                "Rolling vs Sliding Friction & Contact Forces",
                "Force, Friction and Pressure",
                ["Contact & non-contact forces", "Rolling vs sliding friction", "Surface roughness"],
                "Compare static, sliding, and rolling friction coefficients across materials.",
                "Beginner",
                14,
                "Simulation",
                "REUSE"
              ),
              entry(
                7,
                "physics/measurement-fluids",
                "Force, Area & Pressure Lab",
                "Force, Friction and Pressure",
                ["Pressure = Force / Area", "Sharp vs blunt contact area"],
                "Vary applied force and contact surface area to observe pressure changes in real time.",
                "Beginner",
                12,
                "Experiment",
                "REUSE"
              ),
            ],
          },
          {
            name: "Heat, Temperature & Light",
            summary: "Thermal expansion, conduction/convection/radiation, multiple mirror reflections, and periscopes.",
            labs: [
              entry(
                7,
                "physics/heat-calorimetry",
                "Thermal Expansion, Conduction, Convection & Radiation",
                "Heat and Temperature",
                ["Thermal expansion", "Conduction", "Convection", "Radiation", "Insulation"],
                "Heat metal rods, liquids, and insulated chambers to compare conduction, convection currents, and thermal expansion.",
                "Beginner",
                15,
                "Simulation",
                "CREATE"
              ),
              entry(
                7,
                "physics/mirrors-shadows",
                "Plane Mirrors, Angle of Reflection & Periscope Lab",
                "Light",
                ["Law of reflection", "Multiple reflections", "Periscope ray path"],
                "Aim light rays at hinged mirrors and periscope prisms to verify angle of incidence equals angle of reflection.",
                "Beginner",
                14,
                "Investigation",
                "CREATE"
              ),
              entry(
                7,
                "physics/doppler-effect",
                "Pitch, Loudness & Sound Propagation",
                "Sound",
                ["Pitch & frequency", "Loudness & amplitude", "Sound waves"],
                "Compare high-pitch vs low-pitch wavefront spacing and propagation speed.",
                "Beginner",
                12,
                "Visualization",
                "REUSE"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Compare physical vs chemical changes, test acids/bases with natural indicators, and run separation & solubility labs.",
        modules: [
          {
            name: "Physical/Chemical Changes & Separation",
            summary: "Rusting, crystallization, filtration, distillation, and chromatography.",
            labs: [
              entry(
                7,
                "chemistry/states-mixtures-separation",
                "Crystallization, Distillation, Chromatography & Solubility",
                "Separation Techniques & Water",
                ["Crystallization", "Distillation", "Chromatography", "Solubility vs temperature", "Water purification"],
                "Run paper chromatography strips, distill mixtures, and test how temperature affects salt solubility.",
                "Beginner",
                16,
                "Experiment",
                "REUSE"
              ),
              entry(
                7,
                "chemistry/reaction-simulation",
                "Physical vs Chemical Changes & Rusting",
                "Physical and Chemical Changes",
                ["Physical vs chemical changes", "Rusting & oxidation", "Combustion concepts"],
                "Trigger oxidation and synthesis reactions and track reactant-to-product changes.",
                "Beginner",
                12,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Acids, Bases & Natural Indicators",
            summary: "Litmus, turmeric, red cabbage juice indicators, and neutralization reactions.",
            labs: [
              entry(
                7,
                "chemistry/acids-bases-ph",
                "Litmus, Turmeric & Red Cabbage Natural Indicator Lab",
                "Acids and Bases",
                ["Acidic & basic substances", "Turmeric indicator", "Red cabbage indicator", "Litmus", "Neutralization"],
                "Dip litmus paper, turmeric, and red cabbage extract into lemon juice, soap, vinegar, and antacids, then neutralize them.",
                "Beginner",
                15,
                "Experiment",
                "CREATE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Investigate plant stomata and photosynthesis, digestion and breathing models, cells, microorganisms, and food webs.",
        modules: [
          {
            name: "Plant Physiology & Photosynthesis",
            summary: "Leaf anatomy, stomata, root/stem transport, and photosynthesis requirements.",
            labs: [
              entry(
                7,
                "biology/plant-germination-physiology",
                "Leaf Structure, Stomata & Plant Transport",
                "Plant Structure and Functions",
                ["Leaf structure", "Stomata opening/closing", "Root & stem water transport"],
                "Observe guard cells opening/closing stomata and measure water uptake through stems.",
                "Beginner",
                14,
                "Investigation",
                "REUSE"
              ),
              entry(
                7,
                "biology/photosynthesis",
                "Photosynthesis Conditions & Oxygen Evolution",
                "Photosynthesis and Respiration",
                ["Light intensity", "CO₂ & water", "Oxygen bubble rate"],
                "Vary sunlight, carbon dioxide, and temperature to measure aquatic plant O₂ production.",
                "Beginner",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Human Systems, Microorganisms & Ecology",
            summary: "Digestion, lung breathing model, circulation, microscopy, yeast, and food webs.",
            labs: [
              entry(
                7,
                "biology/nutrition-digestion-respiration",
                "Digestive Tract & Bell-Jar Lung Respiration Model",
                "Human Body Systems",
                ["Digestion", "Respiratory system", "Lung diaphragm model"],
                "Pull the diaphragm on a bell-jar lung model and trace how food breaks down through digestive organs.",
                "Beginner",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                7,
                "biology/microbiology-biotech",
                "Compound Microscope: Bacteria, Fungi, Protozoa & Yeast",
                "Cells and Microorganisms",
                ["Microscope focusing", "Bacteria & protozoa", "Fungi & yeast"],
                "Focus virtual microscope objectives (40x–400x) to observe live yeast budding, bacteria, and protozoa.",
                "Beginner",
                14,
                "Exploration",
                "CREATE"
              ),
              entry(
                7,
                "biology/cell/plant",
                "3D Plant & Animal Cell Comparison",
                "Cells and Microorganisms",
                ["Plant cells", "Animal cells", "Cell wall & chloroplasts"],
                "Inspect 3D plant cell organelles and compare them against animal cells.",
                "Beginner",
                12,
                "Exploration",
                "REUSE"
              ),
              entry(
                7,
                "biology/ecology-evolution",
                "Food Webs, Decomposition & Biodiversity",
                "Ecology",
                ["Food chains & food webs", "Decomposition", "Biodiversity"],
                "Build interconnected food webs and see how decomposers recycle nutrients.",
                "Beginner",
                12,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Master rational number operations, algebraic expressions & linear equations, parallel-line geometry, mensuration, and statistics.",
        modules: [
          {
            name: "Rational Numbers & Algebra",
            summary: "Rational number operations, variables, expressions, linear equations, and algebraic identities.",
            labs: [
              entry(
                7,
                "mathematics/numbers-arithmetic",
                "Rational Numbers & Number Line Operations Lab",
                "Rational Numbers",
                ["Rational representation", "Addition & subtraction", "Multiplication & division"],
                "Perform operations on positive and negative rational numbers on a dynamic number line.",
                "Beginner",
                14,
                "Visualization",
                "REUSE"
              ),
              entry(
                7,
                "mathematics/functiongrapher",
                "Variables, Linear Equations & Expression Plotter",
                "Algebra",
                ["Variables & expressions", "Linear equations", "Graphical solutions"],
                "Plot linear equations y = mx + c and observe how slope and intercept shift the line.",
                "Beginner",
                12,
                "Exploration",
                "REUSE"
              ),
            ],
          },
          {
            name: "Geometry, Mensuration & Data",
            summary: "Lines, parallel transversals, triangles, area, surface area, pie charts, and probability.",
            labs: [
              entry(
                7,
                "mathematics/geometry",
                "Parallel Lines, Angles, Triangles & Symmetry",
                "Geometry",
                ["Lines & angles", "Parallel lines", "Triangles & constructions", "Symmetry"],
                "Explore transversal angles, triangle properties, and geometric ruler-compass constructions.",
                "Beginner",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                7,
                "mathematics/mensuration-3d",
                "Perimeter, Area, Surface Area & 3D Shapes",
                "Mensuration",
                ["Area & perimeter", "Surface area", "Volume of 3D solids"],
                "Compute surface area and volume across prisms, cubes, and cylinders interactively.",
                "Beginner",
                14,
                "Visualization",
                "REUSE"
              ),
              entry(
                7,
                "mathematics/statistics",
                "Mean, Median, Mode & Probability Sandbox",
                "Statistics and Probability",
                ["Mean, median, mode", "Data visualization", "Coin & dice probability"],
                "Edit dataset points and watch mean, median, mode, and charts update instantaneously.",
                "Beginner",
                12,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 8
  // ═══════════════════════════════════════════════════════════════════════════
  8: {
    classNumber: 8,
    slug: "class-8",
    label: "Class 8",
    stage: "Middle School",
    tagline: "Pascal Pressure, Circuits, Dispersion, Microbes, Metals & Pythagoras",
    description:
      "Connect quantitative physics, electricity & electromagnets, pH & polymers, microbial fermentation, and algebraic factorization.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Explore liquid pressure & Pascal's principle, sound wave properties, prism dispersion, series/parallel circuits, electromagnets, and energy transformations.",
        modules: [
          {
            name: "Force, Friction & Fluid Pressure",
            summary: "Forces, friction effects, liquid pressure depth, and Pascal's hydraulic principle.",
            labs: [
              entry(
                8,
                "physics/measurement-fluids",
                "Liquid Pressure & Pascal's Hydraulic Principle",
                "Force, Motion and Pressure",
                ["Pressure in liquids", "Pascal's principle", "Surface area & force"],
                "Measure hydrostatic pressure vs depth and multiply force using a hydraulic piston press.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                8,
                "physics/force-friction-newton",
                "Friction & Force Effects Investigation",
                "Force, Motion and Pressure",
                ["Contact & non-contact forces", "Friction analysis", "Net force motion"],
                "Balance applied driving force against surface friction and measure net acceleration.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Light, Sound, Electricity & Energy",
            summary: "Wave visualization, prism dispersion, eye model, circuits, electromagnets, and energy conversion.",
            labs: [
              entry(
                8,
                "physics/mirrors-shadows",
                "Prism Dispersion, Mirrors & Human Eye Optics",
                "Light",
                ["Reflection & multiple mirrors", "Prism dispersion", "Eye lens model"],
                "Split white light through a glass prism and inspect how the eye focuses light onto the retina.",
                "Intermediate",
                15,
                "Investigation",
                "REUSE"
              ),
              entry(
                8,
                "physics/ohmslaw",
                "Series & Parallel Circuit Construction Lab",
                "Electricity and Magnetism",
                ["Circuit symbols", "Conductors vs insulators", "Series & parallel circuits", "Heating effect"],
                "Wire batteries, switches, and resistors in series and parallel and test circuit continuity.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                8,
                "physics/magnetism-electromagnet",
                "Electromagnets & Magnetic Effect of Current",
                "Electricity and Magnetism",
                ["Magnetic effect of current", "Electromagnet coil turns", "Current strength"],
                "Wrap copper coils around an iron core and test how current and turns control electromagnet lift.",
                "Intermediate",
                14,
                "Experiment",
                "REUSE"
              ),
              entry(
                8,
                "physics/energyconservation",
                "Energy Transformations & Mechanical Conservation",
                "Energy",
                ["Energy transformations", "Kinetic & potential interchange", "Renewable motion analogies"],
                "Track continuous energy conversion between potential, kinetic, and thermal stores.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Study oxidation & corrosion, pH & salts, distillation & chromatography, metals vs nonmetals, polymers, and bonding.",
        modules: [
          {
            name: "Reactions, Acids/Bases & Separation",
            summary: "Combustion, corrosion, pH scale, salt formation, and purification.",
            labs: [
              entry(
                8,
                "chemistry/acids-bases-ph",
                "pH Scale, Neutralization & Salt Formation Lab",
                "Acids, Bases and Salts",
                ["Indicators", "pH introduction", "Neutralization", "Salt formation"],
                "Measure exact pH across acids and alkalis and balance neutralization reactions to crystallize salts.",
                "Intermediate",
                15,
                "Experiment",
                "REUSE"
              ),
              entry(
                8,
                "chemistry/stoichiometry-kinetics",
                "Combustion, Oxidation & Intro Chemical Equations",
                "Chemical Changes and Reactions",
                ["Oxidation & corrosion", "Combustion", "Balancing chemical equations"],
                "Balance chemical equations interactively while conserving every atom across reactants and products.",
                "Intermediate",
                15,
                "Simulation",
                "CREATE"
              ),
              entry(
                8,
                "chemistry/states-mixtures-separation",
                "Distillation, Chromatography & Solution Concentration",
                "Solutions and Separation",
                ["Concentration", "Crystallization", "Chromatography", "Distillation"],
                "Separate dye mixtures by chromatography and purify liquids via fractional distillation.",
                "Intermediate",
                15,
                "Experiment",
                "REUSE"
              ),
            ],
          },
          {
            name: "Metals, Nonmetals & Bonding",
            summary: "Material properties, molecular models, polymers, and introduction to bonding.",
            labs: [
              entry(
                8,
                "chemistry/chemicalbonds",
                "Metals, Nonmetals & Introduction to Chemical Bonding",
                "Materials and Chemistry",
                ["Metals vs nonmetals", "Molecular models", "Introduction to bonding"],
                "Compare metallic, ionic, and covalent bonding models and electron behavior.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Examine onion & plant/animal cells, microbial fermentation, human body systems, plant reproduction, and conservation.",
        modules: [
          {
            name: "Cells & Microorganisms",
            summary: "Microscopy, organelles, bacteria, fungi, viruses, yeast fermentation, and food preservation.",
            labs: [
              entry(
                8,
                "biology/cell/animal",
                "Eukaryotic Cell Structure & Organelles (3D)",
                "Cells",
                ["Cell structure", "Organelles", "Nucleus, mitochondria & membrane"],
                "Slice and inspect 3D cell organelles and contrast plant vs animal cell anatomy.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                8,
                "biology/microbiology-biotech",
                "Microorganisms, Yeast Fermentation & Preservation Lab",
                "Microorganisms",
                ["Bacteria, fungi, protozoa, viruses", "Yeast fermentation", "Microbial growth & preservation"],
                "Compare microbial growth under sugar, temperature, and preservative conditions and observe CO₂ fermentation.",
                "Intermediate",
                15,
                "Experiment",
                "REUSE"
              ),
            ],
          },
          {
            name: "Plants, Human Body & Conservation",
            summary: "Transpiration, plant reproduction, human systems, and environmental sustainability.",
            labs: [
              entry(
                8,
                "biology/plant-germination-physiology",
                "Transpiration, Photosynthesis & Plant Reproduction",
                "Plants",
                ["Stomata & transpiration", "Pollination & seed dispersal", "Plant reproduction"],
                "Measure transpiration rates under wind and humidity changes and inspect flower pollination.",
                "Intermediate",
                14,
                "Investigation",
                "REUSE"
              ),
              entry(
                8,
                "biology/nutrition-digestion-respiration",
                "Human Respiration, Digestion & Skeletal Support",
                "Human Body",
                ["Respiratory lung model", "Digestion", "Circulation"],
                "Test tidal breathing mechanics and enzyme digestion across the human digestive tract.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
              entry(
                8,
                "biology/ecology-evolution",
                "Ecosystems, Pollution & Biodiversity Conservation",
                "Ecology and Environment",
                ["Ecosystems", "Pollution impact", "Conservation & sustainability"],
                "Simulate ecosystem food webs under habitat loss or pollution stress.",
                "Intermediate",
                13,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Factorize algebraic expressions, solve profit/loss/interest, verify Pythagoras, compute 3D volumes, and analyze data.",
        modules: [
          {
            name: "Algebra & Commercial Arithmetic",
            summary: "Identities, factorization, exponents, roots, direct/inverse proportion, percentages, profit/loss, simple interest.",
            labs: [
              entry(
                8,
                "mathematics/numbers-arithmetic",
                "Percentages, Profit/Loss, Simple Interest & Proportions",
                "Number Systems and Arithmetic",
                ["Profit & loss", "Discounts", "Simple interest", "Direct & inverse proportion"],
                "Compute discounts, profit margins, simple interest growth, and inverse proportion tables interactively.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                8,
                "mathematics/polynomials",
                "Algebraic Expressions, Identities & Factorization",
                "Algebra",
                ["Algebraic identities", "Factorization", "Polynomial roots"],
                "Explore (a + b)², (a - b)², and quadratic factorization graphically and symbolically.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
            ],
          },
          {
            name: "Geometry, Mensuration & Data",
            summary: "Pythagorean theorem, quadrilaterals, surface area, cylinders, and central tendency.",
            labs: [
              entry(
                8,
                "mathematics/geometry",
                "Pythagorean Theorem, Quadrilaterals & Circles",
                "Geometry",
                ["Pythagorean theorem", "Quadrilaterals", "Geometric constructions", "Circles"],
                "Verify a² + b² = c² geometrically with dynamic right triangles and area squares.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                8,
                "mathematics/mensuration-3d",
                "Surface Area & Volume: Cubes, Cuboids & Cylinders",
                "Mensuration",
                ["Surface area", "Volume", "Cubes, cuboids, cylinders"],
                "Calculate curved and total surface area alongside volume for 3D cylinders and prisms.",
                "Intermediate",
                14,
                "Visualization",
                "REUSE"
              ),
              entry(
                8,
                "mathematics/statistics",
                "Charts, Mean/Median/Mode & Data Probability",
                "Data",
                ["Mean, median, mode", "Data charts", "Probability"],
                "Analyze grouped datasets, histograms, and empirical probability outcomes.",
                "Intermediate",
                12,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 9
  // ═══════════════════════════════════════════════════════════════════════════
  9: {
    classNumber: 9,
    slug: "class-9",
    label: "Class 9",
    stage: "Secondary",
    tagline: "Newtonian Mechanics, Buoyancy, Atomic Structure, Cells & Coordinate Geometry",
    description:
      "Quantitative secondary science & math: density & Archimedes' principle, Newton's 3 laws, momentum, mole concepts, osmosis, tissues, polynomials, and Heron's formula.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Master density & Archimedes' buoyancy, motion graphs, Newton's laws, conservation of momentum, work/energy, and sound resonance.",
        modules: [
          {
            name: "Measurement, Density & Buoyancy",
            summary: "Density of solids/liquids, significant figures, Archimedes' principle, and floating vs sinking.",
            labs: [
              entry(
                9,
                "physics/measurement-fluids",
                "Density, Archimedes' Principle & Buoyancy Lab",
                "Measurement & Gravitation",
                ["Density of regular & irregular solids", "Liquid density", "Buoyant force", "Archimedes' principle"],
                "Submerge irregular solids in graduated cylinders, weigh displaced fluid, and test float/sink thresholds.",
                "Intermediate",
                16,
                "Experiment",
                "REUSE"
              ),
            ],
          },
          {
            name: "Kinematics & Newton's Laws",
            summary: "Distance vs displacement, velocity/acceleration graphs, free fall, inertia, F = ma, and momentum.",
            labs: [
              entry(
                9,
                "physics/uniformmotionlab",
                "Velocity, Acceleration & Motion Graphs",
                "Motion",
                ["Distance vs displacement", "Velocity & acceleration", "x-t, v-t, a-t graphs"],
                "Derive acceleration from v-t slope and displacement from area under the velocity-time curve.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                9,
                "physics/freefall",
                "Free Fall & Acceleration Due to Gravity",
                "Motion & Gravitation",
                ["Free fall simulation", "Gravity & weight", "Galilean drop"],
                "Drop objects in vacuum and air to measure g = 9.8 m/s² and compare Earth vs Moon weight.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
              entry(
                9,
                "physics/force-friction-newton",
                "Newton's Laws, Inertia & Conservation of Momentum",
                "Newton's Laws",
                ["Inertia", "F = ma (Second Law)", "Action-reaction", "Momentum & collisions"],
                "Collide carts with adjustable mass and velocity to verify m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂.",
                "Intermediate",
                18,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Work, Energy, Power & Sound",
            summary: "Kinetic/potential energy conservation, mechanical power, echoes, and resonance.",
            labs: [
              entry(
                9,
                "physics/energyconservation",
                "Work, Kinetic/Potential Energy & Conservation",
                "Work, Energy and Power",
                ["Work & power", "KE = ½mv²", "PE = mgh", "Energy conservation"],
                "Track mechanical energy bar charts and calculate work done along tracks.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                9,
                "physics/doppler-effect",
                "Sound Waves, Speed of Sound & Resonance",
                "Sound",
                ["Wave properties", "Speed of sound", "Frequency & amplitude", "Echo & resonance"],
                "Measure sound wavefront wavelengths and explore frequency vs speed of sound.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Explore latent heat, sublimation & fractional distillation, isotopes & valency, mole concepts, and equation balancing.",
        modules: [
          {
            name: "Matter, Latent Heat & Mixtures",
            summary: "Particle diffusion, evaporation, latent heat curves, sublimation, and fractional distillation.",
            labs: [
              entry(
                9,
                "chemistry/states-mixtures-separation",
                "Latent Heat, Sublimation & Fractional Distillation",
                "Matter and Mixtures",
                ["Latent heat plateaus", "Diffusion", "Sublimation", "Fractional distillation", "Chromatography"],
                "Trace temperature plateaus during melting/boiling and separate miscible liquids by boiling point.",
                "Intermediate",
                16,
                "Experiment",
                "REUSE"
              ),
            ],
          },
          {
            name: "Atomic Structure & Mole Concepts",
            summary: "Atomic number, mass number, isotopes, electron shells, valency, chemical formulae, and conservation of mass.",
            labs: [
              entry(
                9,
                "chemistry/electronic-configuration",
                "Atomic Number, Isotopes, Valency & Shell Configurations",
                "Atomic Structure",
                ["Atomic & mass number", "Isotopes", "Electronic configuration", "Valency & ions"],
                "Build Bohr shell configurations and predict valency and ion charges across elements.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                9,
                "chemistry/stoichiometry-kinetics",
                "Molecular Mass, Mole Concept & Balancing Equations",
                "Molecules and Chemical Formulae",
                ["Atomic & molecular mass", "Mole introduction", "Conservation of mass", "Balancing equations"],
                "Convert grams to moles (n = m/M) and balance chemical equations verifying conservation of mass.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Investigate osmosis & plasmolysis, prokaryotic vs eukaryotic cells, plant/animal tissues, human systems, and ecological pyramids.",
        modules: [
          {
            name: "Cell Biology & Osmosis",
            summary: "Prokaryotic/eukaryotic cells, diffusion, osmosis, and plasmolysis.",
            labs: [
              entry(
                9,
                "biology/osmosis-tonicity",
                "Diffusion, Osmosis, Tonicity & Plasmolysis Lab",
                "Cell Biology",
                ["Diffusion", "Osmosis", "Hypotonic/isotonic/hypertonic", "Plasmolysis & turgor"],
                "Place animal red blood cells and plant cells into varying solute concentrations and observe osmotic flow.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                9,
                "biology/microbiology-biotech",
                "Prokaryotic vs Eukaryotic Microscopy & Tissues",
                "Cell Biology & Tissues",
                ["Microscopy", "Prokaryotic vs eukaryotic", "Plant & animal tissues"],
                "Compare bacterial cells, xylem/phloem plant tissues, and epithelial/muscular tissues under the microscope.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
            ],
          },
          {
            name: "Human Systems & Ecology",
            summary: "Digestive, respiratory, circulatory, excretory, nervous systems, and trophic energy transfer.",
            labs: [
              entry(
                9,
                "biology/brainNeuron",
                "Nervous System & 3D Neuron Signal Lab",
                "Human Systems",
                ["Nervous tissue", "Neuron structure", "Electrical impulses"],
                "Explore 3D neuron morphology and simulate action potential firing rates.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                9,
                "biology/nutrition-digestion-respiration",
                "Kidney Nephron, Respiration & Digestive Systems",
                "Human Systems",
                ["Digestive & respiratory systems", "Kidney & excretion"],
                "Trace blood filtration in the nephron and gas exchange in the alveoli.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                9,
                "biology/ecology-evolution",
                "Trophic Energy Transfer & Food Web Dynamics",
                "Ecology",
                ["Food chains & webs", "10% energy transfer", "Biodiversity"],
                "Measure how energy decreases across trophic levels from producers to apex predators.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Explore real numbers, polynomial zeroes & factorization, Cartesian coordinate plotting, triangle congruence, Heron's formula, and statistics.",
        modules: [
          {
            name: "Number Systems & Polynomials",
            summary: "Real/irrational numbers, exponent laws, polynomial zeroes, identities, and linear equations.",
            labs: [
              entry(
                9,
                "mathematics/numbers-arithmetic",
                "Real Numbers, Irrationals & Exponent Laws",
                "Number Systems",
                ["Rational & irrational numbers", "Decimal expansion", "Exponent laws"],
                "Locate √2 and π on the number line and test rational vs non-terminating expansions.",
                "Intermediate",
                14,
                "Visualization",
                "REUSE"
              ),
              entry(
                9,
                "mathematics/polynomials",
                "Polynomials, Zeroes & Remainder/Factor Theorems",
                "Polynomials and Algebra",
                ["Polynomial zeroes", "Factorization", "Algebraic identities"],
                "Find polynomial zeroes visually and run interactive synthetic division.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
            ],
          },
          {
            name: "Coordinate Geometry, Mensuration & Statistics",
            summary: "Cartesian plotting, congruence, Heron's formula, cylinders/cones, and statistics.",
            labs: [
              entry(
                9,
                "mathematics/functiongrapher",
                "Cartesian Coordinate Plane & Linear Graphs",
                "Coordinate Geometry",
                ["Cartesian coordinates", "Plotting points", "Linear graphs in two variables"],
                "Plot ordered pairs across all four quadrants and graph two-variable linear equations.",
                "Intermediate",
                12,
                "Exploration",
                "REUSE"
              ),
              entry(
                9,
                "mathematics/geometry",
                "Triangles, Congruence, Circles & Constructions",
                "Geometry",
                ["Congruence", "Circles & chords", "Pythagorean theorem"],
                "Test triangle congruence and circle chord theorems interactively.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                9,
                "mathematics/mensuration-3d",
                "Heron's Formula, Cylinders & Cones Lab",
                "Mensuration",
                ["Heron's formula", "Surface area & volume", "Cylinders & cones"],
                "Compute triangle areas with Heron's formula and unfold cones and cylinders.",
                "Intermediate",
                15,
                "Visualization",
                "REUSE"
              ),
              entry(
                9,
                "mathematics/statistics",
                "Histograms, Central Tendency & Empirical Probability",
                "Statistics and Probability",
                ["Data representation", "Mean, median, mode", "Probability"],
                "Build frequency distributions and compare sample statistics.",
                "Intermediate",
                12,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 10
  // ═══════════════════════════════════════════════════════════════════════════
  10: {
    classNumber: 10,
    slug: "class-10",
    label: "Class 10",
    stage: "Secondary",
    tagline: "Ray Optics, Ohm's Law, Chemical Reactions, Carbon Chemistry & Trigonometry",
    description:
      "Board-exam-aligned secondary labs: spherical mirrors & thin lenses, Ohm's law & solenoids, redox & pH, carbon functional groups, Mendelian genetics, quadratics, AP, and trigonometry.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Master concave/convex mirror & lens ray diagrams, refraction & eye defects, Ohm's law & electrical power, and solenoids & electromagnetic induction.",
        modules: [
          {
            name: "Light: Spherical Mirrors, Lenses & Eye Defects",
            summary: "Mirror equation, Snell's law, convex/concave lenses, prism spectrum, and myopia/hypermetropia.",
            labs: [
              entry(
                10,
                "physics/mirrors-shadows",
                "Concave & Convex Mirrors, Prism & Eye Defect Lab",
                "Light and Reflection",
                ["Concave & convex mirrors", "Mirror equation & magnification", "Human eye & vision correction"],
                "Trace principal rays on spherical mirrors, verify 1/f = 1/v + 1/u, and prescribe lenses for myopia/hypermetropia.",
                "Intermediate",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "physics/opticslens",
                "Thin Lenses, Ray Diagrams & Lens Equation",
                "Refraction and Lenses",
                ["Convex & concave lenses", "1/f = 1/do + 1/di", "Lens power & magnification"],
                "Drag objects across 2F, F, and optical center to verify real and virtual image formation.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "physics/speedoflight",
                "Snell's Law, Glass Slab Refraction & Total Internal Reflection",
                "Refraction and Lenses",
                ["Refraction", "Snell's law", "Refractive index"],
                "Change medium refractive indices and incident angles to measure refracted rays and critical angles.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Electricity & Electromagnetism",
            summary: "Ohm's law V-I graphs, series/parallel resistance, electric power, solenoids, motors, and Faraday induction.",
            labs: [
              entry(
                10,
                "physics/ohmslaw",
                "Ohm's Law, V-I Graphs, Series/Parallel & Power Lab",
                "Electricity",
                ["Ohm's law V = IR", "V-I curve", "Series & parallel circuits", "Power & heating effect"],
                "Drag multimeter probes across nodes, sweep voltage, and plot linear V-I characteristic slopes.",
                "Intermediate",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "physics/magnetism-electromagnet",
                "Solenoids, Fleming's Rules & DC Motor Lab",
                "Magnetism and Electromagnetism",
                ["Solenoid magnetic field", "Fleming's left-hand rule", "Electric motor torque"],
                "Reverse solenoid current polarity, inspect magnetic field vectors, and drive a DC motor loop.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "physics/faradays-law",
                "Electromagnetic Induction & Generator Principles",
                "Magnetism and Electromagnetism",
                ["Electromagnetic induction", "Galvanometer deflection", "Generators"],
                "Move magnets through multi-turn coils to induce current and observe Lenz's law.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Balance redox equations, test pH & salts, compare metal reactivity, and build carbon functional groups and micelles.",
        modules: [
          {
            name: "Chemical Reactions, Acids/Bases & Metals",
            summary: "Reaction types, redox balancing, pH & salts, reactivity series, and ionic bonding.",
            labs: [
              entry(
                10,
                "chemistry/stoichiometry-kinetics",
                "Balancing Equations & Reaction Types (Redox/Displacement)",
                "Chemical Reactions",
                ["Combination, decomposition, displacement", "Redox reactions", "Balancing equations"],
                "Balance combination, decomposition, and single/double displacement reactions quantitatively.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "chemistry/acids-bases-ph",
                "pH Scale, Neutralization & Salt Properties Lab",
                "Acids, Bases and Salts",
                ["pH scale", "Indicators", "Neutralization", "Salt properties"],
                "Titrate and mix strong/weak acids and bases to measure pH shifts and salt hydrolysis.",
                "Intermediate",
                15,
                "Experiment",
                "REUSE"
              ),
              entry(
                10,
                "chemistry/chemicalbonds",
                "Metals, Nonmetals & Ionic/Covalent Bonding",
                "Metals and Nonmetals",
                ["Ionic bonding", "Covalent bonding", "Electron transfer"],
                "Transfer valence electrons from metals to nonmetals and observe octet stability.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
            ],
          },
          {
            name: "Carbon & Its Compounds",
            summary: "Catenation, hydrocarbons, functional groups, homologous series, ethanol/ethanoic acid, and soap micelles.",
            labs: [
              entry(
                10,
                "chemistry/organic-chemistry",
                "Carbon Chains, Functional Groups, Nomenclature & Soap Micelles",
                "Carbon Chemistry",
                ["Catenation & covalent bonding", "Hydrocarbons & homologous series", "Alcohols & carboxylic acids", "Soap micelles"],
                "Assemble saturated/unsaturated carbon chains, attach functional groups, name IUPAC molecules, and simulate soap micelle cleansing.",
                "Intermediate",
                18,
                "Simulation",
                "CREATE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Study life processes (photosynthesis, respiration, heart, nephron), reflexes & hormones, reproduction, and Mendelian heredity.",
        modules: [
          {
            name: "Life Processes: Nutrition, Respiration, Circulation & Excretion",
            summary: "Stomata, enzymes, aerobic/anaerobic respiration, heart pumping, and kidney nephron.",
            labs: [
              entry(
                10,
                "biology/photosynthesis",
                "Stomata & Limiting Factors of Photosynthesis",
                "Nutrition",
                ["Photosynthesis factors", "Chlorophyll & light", "CO₂ concentration"],
                "Measure photosynthetic rate across varying irradiance and CO₂ concentrations.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "biology/nutrition-digestion-respiration",
                "Digestion Enzymes, Aerobic/Anaerobic Respiration & Nephron",
                "Nutrition, Respiration & Excretion",
                ["Digestive enzymes", "Aerobic vs anaerobic respiration", "Kidney & nephron"],
                "Test pepsin/amylase pH activity, compare yeast anaerobic fermentation, and trace nephron filtration.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "biology/heart-cardiac-cycle",
                "Double Circulation, Heart Chambers & ECG",
                "Circulation and Excretion",
                ["4-chamber heart", "Double circulation", "Cardiac output & ECG"],
                "Inspect oxygenated vs deoxygenated chamber flow, valve opening, and Lead II ECG waves.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Control, Reproduction & Heredity",
            summary: "Reflexes, hormones, plant tropisms, Mendelian inheritance, and ecological pyramids.",
            labs: [
              entry(
                10,
                "biology/brainNeuron",
                "Nervous Reflexes & Neuronal Signaling",
                "Control and Coordination",
                ["Nervous system", "Reflex arc & action potential"],
                "Simulate nerve impulse transmission and synaptic signal propagation.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                10,
                "biology/plant-germination-physiology",
                "Plant Tropisms (Phototropism & Geotropism)",
                "Control and Coordination",
                ["Plant tropisms", "Auxin hormone response", "Pollination & seed formation"],
                "Move directional light and observe auxin-driven stem bending toward light.",
                "Intermediate",
                14,
                "Experiment",
                "REUSE"
              ),
              entry(
                10,
                "biology/genetics/monohybrid",
                "Mendelian Inheritance & Monohybrid/Dihybrid Crosses",
                "Genetics and Evolution",
                ["Mendel's laws", "Dominant vs recessive alleles", "Punnett squares"],
                "Breed pea-trait crosses across F1 and F2 generations and verify 3:1 phenotypic ratios.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                10,
                "biology/ecology-evolution",
                "Natural Selection, Evolution & Ecosystem Balance",
                "Genetics and Evolution",
                ["Natural selection", "Evolution", "Trophic ecology"],
                "Adjust environmental selection pressure and observe trait frequencies shift over generations.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Explore Euclid's HCF/LCM, quadratic discriminants, arithmetic progressions, trigonometry, circle tangents, sectors/segments, and probability.",
        modules: [
          {
            name: "Real Numbers, Polynomials, Equations & AP",
            summary: "Euclid's algorithm, quadratic equations & discriminants, systems of equations, and arithmetic progressions.",
            labs: [
              entry(
                10,
                "mathematics/number-theory",
                "Euclid's Division Algorithm, HCF, LCM & Prime Factorization",
                "Real Numbers",
                ["Euclid's algorithm", "HCF & LCM", "Prime factor trees"],
                "Visualize Euclidean GCD via geometric rectangle tiling and prime factor trees.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                10,
                "mathematics/polynomials",
                "Quadratic Equations, Discriminant & Graph Zeroes",
                "Polynomials & Equations",
                ["Polynomial zeroes", "Quadratic formula", "Discriminant Δ = b² - 4ac"],
                "Vary coefficients a, b, c to see parabola vertex shifts and real vs non-real roots.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                10,
                "mathematics/sequences-linear-programming",
                "Arithmetic Progressions (AP): nth Term & Sum Sn",
                "Arithmetic Progressions",
                ["Common difference d", "nth term a_n", "Sum of n terms S_n"],
                "Adjust first term a and common difference d to visualize AP staircase bars and partial sums.",
                "Intermediate",
                14,
                "Visualization",
                "CREATE"
              ),
            ],
          },
          {
            name: "Trigonometry, Geometry, Mensuration & Statistics",
            summary: "Similarity, distance/section formulas, trig ratios/identities, circle tangents, sectors, and modeling.",
            labs: [
              entry(
                10,
                "mathematics/trigonometry",
                "Trigonometric Ratios, Identities & Heights/Distances",
                "Geometry and Trigonometry",
                ["sin/cos/tan ratios", "sin²θ + cos²θ = 1", "Angles of elevation"],
                "Rotate right-triangle angles to verify trigonometric ratios and Pythagorean identities.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                10,
                "mathematics/geometry",
                "Triangle Similarity & Circle Tangent Theorems",
                "Geometry and Circles",
                ["Triangle similarity", "Circle tangents", "Tangent perpendicularity"],
                "Construct tangent lines from external points to circles and verify equal tangent lengths.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                10,
                "mathematics/mensuration-3d",
                "Circle Sectors, Segments & Combined Solids",
                "Mensuration",
                ["Sector & segment area", "Combined solid volume", "Surface area"],
                "Adjust sector central angles and combine cones, cylinders, and spheres to compute total area/volume.",
                "Intermediate",
                15,
                "Visualization",
                "REUSE"
              ),
              entry(
                10,
                "mathematics/statistics",
                "Grouped Statistics & Probability Modeling",
                "Statistics and Probability",
                ["Mean/median/mode", "Probability experiments"],
                "Model empirical vs theoretical probabilities and analyze statistical variance.",
                "Intermediate",
                12,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 11
  // ═══════════════════════════════════════════════════════════════════════════
  11: {
    classNumber: 11,
    slug: "class-11",
    label: "Class 11",
    stage: "Senior Secondary",
    tagline: "Quantitative Mechanics, Thermodynamics, Quantum Orbitals, Cell Division & Pre-Calculus",
    description:
      "Senior secondary analytical labs: Vernier/Bernoulli, projectile & rotational mechanics, Kepler orbits, Carnot cycles, SHM, VSEPR & equilibrium, enzyme/mitosis labs, conics, complex numbers & limits.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Quantitative instrumentation, 2D projectile kinematics, inclined-plane Newton mechanics, Kepler orbits, Bernoulli fluids, Carnot thermodynamics, and SHM/waves.",
        modules: [
          {
            name: "Units, Instrumentation & Fluid Mechanics",
            summary: "Vernier caliper, screw gauge, errors, Hooke's law elasticity, and Bernoulli's principle.",
            labs: [
              entry(
                11,
                "physics/measurement-fluids",
                "Vernier Caliper, Screw Gauge & Bernoulli Fluid Flow",
                "Units, Instrumentation & Properties of Matter",
                ["Vernier caliper & screw gauge", "Significant figures & error", "Bernoulli's principle", "Surface tension & viscosity"],
                "Read Vernier & micrometer jaws to 0.01 mm precision and test pressure drop in constricted Bernoulli pipes.",
                "Advanced",
                18,
                "Experiment",
                "REUSE"
              ),
              entry(
                11,
                "physics/hookelaw",
                "Elasticity, Hooke's Law & Spring Systems",
                "Properties of Matter",
                ["Hooke's law F = -kx", "Series & parallel spring constants", "Elastic potential energy"],
                "Calibrate spring stiffness k and analyze series vs parallel effective spring constants.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Kinematics, Laws of Motion, Energy & Gravitation",
            summary: "2D projectile motion, inclined-plane forces, collisions, energy conservation, and Kepler's laws.",
            labs: [
              entry(
                11,
                "physics/projectilemotion",
                "2D Kinematics & Projectile Trajectory Mechanics",
                "Kinematics",
                ["2D motion", "Launch angle & range", "Time of flight & air drag"],
                "Decompose initial velocity into v₀cosθ and v₀sinθ components and verify parabolic range.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "physics/force-friction-newton",
                "Inclined Plane Forces, Static/Kinetic Friction & Collisions",
                "Laws of Motion",
                ["Force components mg sinθ / mg cosθ", "μ_s and μ_k", "Elastic & inelastic collisions"],
                "Resolve normal reaction and friction on an inclined plane and test 1D collision coefficient of restitution.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "physics/energyconservation",
                "Work-Energy Theorem & Rotational/Loop Dynamics",
                "Work, Energy & Rotational Motion",
                ["Conservation of mechanical energy", "Critical loop speed", "Potential/kinetic exchange"],
                "Analyze vertical loop-the-loop critical velocity and track energy conservation quantitatively.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "physics/kepler-orbit",
                "Kepler's Laws, Satellites & Escape Velocity",
                "Gravitation",
                ["Kepler's 3 laws", "Elliptical orbits", "Orbital & escape velocity"],
                "Vary orbital eccentricity and semi-major axis to verify T² ∝ a³ and equal areas in equal times.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Thermal Physics, Thermodynamics & Oscillations",
            summary: "Calorimetry, gas laws, Carnot cycles, SHM pendulum, damping, and Doppler waves.",
            labs: [
              entry(
                11,
                "physics/heat-calorimetry",
                "Specific Heat Calorimetry, Thermal Expansion & Cooling",
                "Thermal Physics",
                ["Calorimetry Q = mcΔT", "Linear expansion ΔL = αL₀ΔT", "Latent heat"],
                "Mix hot metals with water in a calorimeter to measure specific heat capacity and thermal equilibrium.",
                "Intermediate",
                16,
                "Experiment",
                "REUSE"
              ),
              entry(
                11,
                "physics/thermodynamics",
                "Thermodynamic Processes & Carnot Heat Engine",
                "Thermodynamics",
                ["Isothermal & adiabatic processes", "Heat engines", "P-V indicator diagrams"],
                "Run 4-stroke Carnot cycles and measure net work and thermal efficiency η = 1 - Tc/Th.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "physics/simplependulum",
                "Simple Harmonic Motion (SHM), Pendulum & Phase Space",
                "Oscillations and Waves",
                ["SHM restoring force", "Pendulum period", "Phase portraits & damping"],
                "Plot θ vs ω phase-space portraits and analyze non-linear large-angle pendulum behavior.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "physics/doppler-effect",
                "Waves, Sound Beats & Doppler Effect",
                "Oscillations and Waves",
                ["Wave propagation", "Doppler frequency shift", "Mach cone"],
                "Measure observed frequency shifts as source velocity approaches wave speed.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Master stoichiometry & limiting reagents, quantum orbitals, periodic trends, VSEPR shapes, gas laws, chemical/ionic equilibrium, and hydrocarbons.",
        modules: [
          {
            name: "Stoichiometry, Atomic Orbitals & Periodic Trends",
            summary: "Mole/limiting reagent, quantum numbers, Aufbau/Hund/Pauli, ionization energy, VSEPR, and gas laws.",
            labs: [
              entry(
                11,
                "chemistry/stoichiometry-kinetics",
                "Mole Calculations, Limiting Reagent & Le Chatelier Equilibrium",
                "Stoichiometry & Equilibrium",
                ["Limiting reagent", "Empirical formula", "Chemical equilibrium", "Le Chatelier's principle"],
                "Identify limiting reagents in particle reactors and shift reversible equilibrium with temperature and concentration.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "chemistry/electronic-configuration",
                "Quantum Orbitals, Aufbau, Hund's Rule & Pauli Exclusion",
                "Atomic Structure",
                ["Orbitals s/p/d/f", "Quantum numbers", "Aufbau & Hund's rule"],
                "Fill subshells interactively across the periodic table and inspect orbital spin states.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                11,
                "chemistry/periodictable",
                "Periodic Trends: Radii, Ionization Energy & Electronegativity",
                "Periodic Trends",
                ["Atomic & ionic radius", "Ionization energy", "Electronegativity trends"],
                "Compare group and period property trends across all 118 elements.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                11,
                "chemistry/vsepr-geometry",
                "VSEPR Molecular Geometry, Hybridization & Polarity",
                "Chemical Bonding",
                ["VSEPR domain repulsion", "sp/sp²/sp³ hybridization", "Molecular polarity"],
                "Rotate 3D electron-domain geometries and measure bond angles and net dipole vectors.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Gases, Equilibrium, Redox & Hydrocarbons",
            summary: "Ideal gas behavior, buffers & Ksp, redox balancing, organic isomerism, and hydrocarbons.",
            labs: [
              entry(
                11,
                "chemistry/gas-laws",
                "Ideal Gas Laws & Maxwell-Boltzmann Kinetic Theory",
                "States of Matter",
                ["Boyle's, Charles's & Ideal Gas Law PV = nRT", "Kinetic velocity distribution"],
                "Compress pistons and heat gas chambers while watching real-time molecular speed curves.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "chemistry/acids-bases-ph",
                "Ionic Equilibrium: Buffers, Hydrolysis & Ksp Solubility",
                "Ionic Equilibrium",
                ["pH & Henderson-Hasselbalch buffers", "Salt hydrolysis", "Solubility product Ksp"],
                "Formulate acidic/basic buffer solutions and test common-ion precipitation thresholds.",
                "Advanced",
                16,
                "Experiment",
                "REUSE"
              ),
              entry(
                11,
                "chemistry/organic-chemistry",
                "Organic Nomenclature, Isomerism & Hydrocarbons",
                "Organic Foundations & Hydrocarbons",
                ["IUPAC nomenclature", "Structural & geometric isomerism", "Alkanes, alkenes, alkynes, aromatics"],
                "Build structural and cis/trans isomers and explore sp³/sp²/sp hydrocarbon bonding.",
                "Intermediate",
                18,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Study cell division (mitosis/meiosis), membrane transport, photosynthesis, cellular respiration, plant hormones, human physiology, and neural conduction.",
        modules: [
          {
            name: "Cytology, Transport & Cell Division",
            summary: "Microscopy, membrane osmosis, mitosis, and meiosis.",
            labs: [
              entry(
                11,
                "biology/osmosis-tonicity",
                "Membrane Transport, Diffusion & Osmotic Potential",
                "Cell Transport",
                ["Diffusion", "Osmosis", "Membrane pore permeability"],
                "Simulate selective membrane solute transport and osmotic water flux.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "biology/mitosis-meiosis",
                "Cell Cycle, Mitosis & Meiosis Microscopy Studio",
                "Cell Division",
                ["Mitosis stages", "Meiosis I & II", "Crossing-over & spindle checkpoint"],
                "Step through prophase to telophase under brightfield and fluorescence microscopy.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Plant & Human Physiology",
            summary: "Photosynthesis, cellular respiration, plant hormones, enzymes, circulation, and neural signaling.",
            labs: [
              entry(
                11,
                "biology/plant-germination-physiology",
                "Transpiration, Stomata & Plant Growth Hormones",
                "Plant Physiology & Hormones",
                ["Transpiration", "Auxins, gibberellins, cytokinins, ABA", "Tropisms"],
                "Test hormonal phototropism and potometer transpiration under environmental stressors.",
                "Intermediate",
                16,
                "Experiment",
                "REUSE"
              ),
              entry(
                11,
                "biology/cellular-respiration",
                "Glycolysis, Krebs Cycle & Mitochondrial ATP Synthesis",
                "Plant & Cellular Respiration",
                ["Glycolysis", "Krebs cycle", "Electron transport chain & ATP synthase"],
                "Trace NADH/FADH₂ proton pumping across the inner mitochondrial membrane.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "biology/enzyme-kinetics",
                "Enzyme Catalysis, Michaelis-Menten & Biomolecules",
                "Biomolecules & Digestion",
                ["Active site induced fit", "Substrate saturation", "Temperature/pH denaturation"],
                "Measure Vmax and Km and test competitive vs non-competitive inhibitors.",
                "Advanced",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "biology/nutrition-digestion-respiration",
                "Human Digestion, Lung Spirometry & Nephron Excretion",
                "Human Physiology",
                ["Digestion enzymes", "Spirometry", "Kidney osmoregulation"],
                "Measure lung volumes and analyze tubular reabsorption along the nephron.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                11,
                "biology/heart-cardiac-cycle",
                "Cardiac Hemodynamics, Wiggers Diagram & ECG",
                "Human Physiology",
                ["Stroke volume & cardiac output", "Wiggers pressure curve", "ECG"],
                "Inspect pressure-volume dynamics and clinical heart murmur presets.",
                "Advanced",
                16,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Master sets & Venn logic, functions, trigonometry, complex numbers, AP/GP & binomial theorem, permutations/combinations, conics, 3D vectors, and limits.",
        modules: [
          {
            name: "Sets, Functions, Trigonometry & Complex Numbers",
            summary: "Venn diagrams, domain/range, unit circle identities, and Argand plane complex arithmetic.",
            labs: [
              entry(
                11,
                "mathematics/set-theory",
                "Sets, Venn Diagrams, Relations & Boolean Logic",
                "Sets and Relations",
                ["Set union/intersection/complement", "Venn diagrams", "Relations & function mappings"],
                "Shade multi-set Venn regions and verify De Morgan's laws and inclusion-exclusion.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                11,
                "mathematics/trigonometry",
                "Radian Unit Circle, Trig Graphs & Identities",
                "Trigonometry",
                ["Unit circle", "sin/cos/tan waves", "Compound & double-angle identities"],
                "Unfold unit-circle projections into continuous sinusoidal waves.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                11,
                "mathematics/complex-numbers",
                "Complex Numbers, Argand Plane & Polar Rotation",
                "Complex Numbers",
                ["Argand plane", "Modulus & argument", "Complex multiplication & roots"],
                "Add and multiply complex vectors geometrically on the Argand plane.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
            ],
          },
          {
            name: "Sequences, Counting, Geometry & Intro Calculus",
            summary: "AP/GP, binomial theorem, permutations/combinations, conics, 3D vectors, and limits/derivatives.",
            labs: [
              entry(
                11,
                "mathematics/sequences-linear-programming",
                "Arithmetic & Geometric Progressions (AP & GP)",
                "Algebra and Sequences",
                ["AP & GP nth term", "Finite & infinite GP sums", "Geometric growth"],
                "Compare linear AP sequences against exponential GP growth and infinite series convergence.",
                "Intermediate",
                15,
                "Visualization",
                "REUSE"
              ),
              entry(
                11,
                "mathematics/combinatorics",
                "Permutations, Combinations & Binomial Theorem",
                "Permutations and Combinations",
                ["Counting principle", "nPr & nCr", "Pascal's triangle & Binomial expansion"],
                "Explore Pascal's triangle rows and Binomial coefficients interactively.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                11,
                "mathematics/functiongrapher",
                "Functions, Straight Lines, Circles & Conic Sections",
                "Functions & Coordinate Geometry",
                ["Domain & range", "Straight lines", "Parabola, ellipse, hyperbola"],
                "Plot conic equations and analyze domain, range, asymptotes, and foci.",
                "Intermediate",
                15,
                "Exploration",
                "REUSE"
              ),
              entry(
                11,
                "mathematics/calculus",
                "Limits, Secant Slopes & Introduction to Derivatives",
                "Calculus Introduction",
                ["Limits lim x→a", "First-principles derivative", "Instantaneous rate of change"],
                "Shrink Δx from secant lines to tangent lines to observe the derivative limit.",
                "Intermediate",
                16,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASS 12
  // ═══════════════════════════════════════════════════════════════════════════
  12: {
    classNumber: 12,
    slug: "class-12",
    label: "Class 12",
    stage: "Senior Secondary",
    tagline: "Electrodynamics, Modern & Nuclear Physics, Kinetics, Molecular Genetics & Full Calculus",
    description:
      "Pre-university mastery: AC/RC circuits, Faraday induction, wave optics, photoelectric/nuclear/PN-junctions, electrochemistry, UV-Vis kinetics, molecular biology & biotech, matrices, calculus, and linear programming.",
    subjects: {
      physics: {
        subject: "physics",
        subjectLabel: "Physics",
        overview:
          "Master RC & AC circuits, Kirchhoff networks, Faraday induction, wave interference, photoelectric effect, nuclear decay, and semiconductor diodes/logic gates.",
        modules: [
          {
            name: "Electricity, Capacitance, Magnetism & AC",
            summary: "Kirchhoff circuits, capacitors & RC transients, magnetic Lorentz force, and Faraday/Lenz induction.",
            labs: [
              entry(
                12,
                "physics/ohmslaw",
                "Kirchhoff's Laws, Nodal Circuits & Wheatstone Bridges",
                "Current Electricity",
                ["Kirchhoff KVL/KCL", "Wheatstone bridge", "Multi-loop networks"],
                "Construct multi-loop resistor networks and verify Kirchhoff loop & node balance.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "physics/rclab",
                "Capacitors, Dielectrics, RC Transients & AC Oscilloscope",
                "Capacitance & Alternating Current",
                ["RC time constant τ = RC", "Charging/discharging curves", "Oscilloscope phase"],
                "Measure exponential capacitor charging/discharging curves on a dual-channel oscilloscope.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "physics/faradays-law",
                "Faraday's Law, Lenz's Law & Mutual Inductance",
                "Electromagnetic Induction",
                ["dΦ/dt induced EMF", "Lenz's law", "Coil turns & flux"],
                "Invert magnet polarity and sweep coil speed to verify Faraday's law of induction.",
                "Advanced",
                16,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "physics/magnetism-electromagnet",
                "Biot-Savart, Ampere's Law & Lorentz Force Torque",
                "Magnetism",
                ["Biot-Savart field", "Ampere's law", "Lorentz force F = q(v × B)"],
                "Vary current and magnetic field vectors to measure Lorentz deflection and coil torque.",
                "Advanced",
                16,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Optics, Modern Physics, Nuclear & Semiconductors",
            summary: "Thin lenses, Young's interference, photoelectric effect, radioactive half-life, PN/Zener diodes, and logic gates.",
            labs: [
              entry(
                12,
                "physics/waveoptics",
                "Young's Double-Slit Interference & Diffraction",
                "Wave Optics",
                ["Double-slit fringe width β = λD/d", "Single-slit diffraction", "Intensity envelope"],
                "Adjust wavelength and slit separation to measure constructive/destructive interference fringes.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "physics/photoelectric-effect",
                "Photoelectric Effect, Work Function & Stopping Potential",
                "Modern Physics",
                ["Einstein photoelectric equation", "Threshold frequency", "Stopping potential"],
                "Sweep photon frequency across metal cathodes to measure Planck's constant slope and stopping voltage.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "physics/nuclear-semiconductors",
                "Radioactive Half-Life, Nuclear Decay & PN/Zener Diode Curves",
                "Nuclear Physics & Semiconductors",
                ["Radioactive decay N = N₀e^(-λt)", "Half-life", "Nuclear fission/fusion", "PN & Zener diode I-V"],
                "Simulate stochastic nuclear decay curves and trace forward/reverse-bias PN & Zener diode I-V characteristics.",
                "Advanced",
                18,
                "Simulation",
                "CREATE"
              ),
              entry(
                12,
                "computer-science/logic-gates/and-gate",
                "Digital Logic Gates (AND, OR, NOT, NAND, NOR, XOR)",
                "Semiconductors & Digital Electronics",
                ["Truth tables", "Boolean logic gates", "Universal NAND/NOR"],
                "Toggle binary input switches and verify truth tables for semiconductor logic gates.",
                "Intermediate",
                12,
                "Simulation",
                "REUSE",
                "/computer-science/logic-gates"
              ),
            ],
          },
        ],
      },
      chemistry: {
        subject: "chemistry",
        subjectLabel: "Chemistry",
        overview:
          "Master kinetics & Beer-Lambert spectroscopy, electrochemistry & Nernst equation, volumetric titrations, reaction mechanisms, and biomolecules.",
        modules: [
          {
            name: "Physical & Analytical Chemistry",
            summary: "Rate laws, equilibrium, buffers/Ksp, Nernst cells, titration, and UV-Vis Beer-Lambert calibration.",
            labs: [
              entry(
                12,
                "chemistry/electrochemistry",
                "Galvanic & Electrolytic Cells, Nernst Equation & Faraday Laws",
                "Electrochemistry",
                ["Standard electrode potential E°", "Nernst equation", "Electrolysis & Faraday laws"],
                "Pair anode/cathode half-cells, vary electrolyte molarity, and calculate cell EMF via Nernst.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "chemistry/stoichiometry-kinetics",
                "Chemical Kinetics, Activation Energy & Beer-Lambert UV-Vis",
                "Chemical Kinetics & Analytical",
                ["Rate laws", "Arrhenius activation energy & catalysts", "UV-Vis Beer-Lambert A = εbc"],
                "Measure reaction order rates, lower activation barriers with catalysts, and plot UV-Vis calibration curves.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "chemistry/titration",
                "Volumetric Redox & Acid-Base Titration Curves",
                "Analytical Chemistry",
                ["Equivalence point", "C₁V₁ = C₂V₂", "Sigmoidal pH curves"],
                "Dispense titrant dropwise from a burette and determine unknown analyte molarity.",
                "Intermediate",
                16,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Organic Mechanisms, Biomolecules & Qualitative Analysis",
            summary: "Substitution/addition/elimination mechanisms, alcohols/carbonyls/amines, biomolecules, and flame/coordination spectra.",
            labs: [
              entry(
                12,
                "chemistry/organic-chemistry",
                "Reaction Mechanisms (SN1/SN2/E1/E2), Functional Groups & Biomolecules",
                "Organic Chemistry & Biomolecules",
                ["Functional groups (alcohols, aldehydes, ketones, amines)", "Substitution/addition/elimination", "Carbohydrates, proteins, DNA/RNA"],
                "Trace organic reaction pathways across functional groups and inspect chiral stereochemistry & biomolecules.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "chemistry/flame-test",
                "Qualitative Cation Analysis & Emission Spectroscopy",
                "Qualitative Analysis",
                ["Cation flame colors", "Emission spectral lines", "Unknown salt identification"],
                "Excite metal salts in a Bunsen flame and match discrete spectroscope lines to identify unknowns.",
                "Intermediate",
                14,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      biology: {
        subject: "biology",
        subjectLabel: "Biology",
        overview:
          "Investigate pedigree genetics, DNA transcription/translation, PCR & gel electrophoresis, immunology, and population dynamics.",
        modules: [
          {
            name: "Genetics & Molecular Biology",
            summary: "Mendelian & dihybrid crosses, pedigree trees, blood groups, DNA replication, transcription, and translation.",
            labs: [
              entry(
                12,
                "biology/genetics/dihybrid",
                "Dihybrid Crosses & Independent Assortment (9:3:3:1)",
                "Genetics",
                ["Dihybrid inheritance", "Independent assortment", "9:3:3:1 phenotypic ratios"],
                "Simulate 16-cell dihybrid crosses and verify Mendelian segregation ratios.",
                "Intermediate",
                15,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "biology/genetics/pedigree",
                "Pedigree Analysis & Sex-Linked Inheritance",
                "Genetics",
                ["Pedigree trees", "Autosomal vs X-linked traits", "Carrier probabilities"],
                "Diagnose 3-generation family inheritance patterns across recessive, dominant, and X-linked modes.",
                "Advanced",
                16,
                "Exploration",
                "REUSE"
              ),
              entry(
                12,
                "biology/blood",
                "ABO/Rh Blood Groups & Co-Dominance Lab",
                "Genetics",
                ["Multiple alleles", "Co-dominance", "Antigen-antibody agglutination"],
                "Test blood agglutination and determine safe donor-recipient transfusion pairs.",
                "Intermediate",
                14,
                "Exploration",
                "REUSE"
              ),
              entry(
                12,
                "biology/genetics/transcription-translation",
                "Central Dogma: Transcription, Translation & Mutations",
                "Molecular Biology",
                ["DNA transcription", "mRNA codons", "tRNA translation", "Point & frameshift mutations"],
                "Transcribe DNA into mRNA, translate codons into polypeptides, and introduce point/frameshift mutations.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Biotechnology, Immunology & Ecology",
            summary: "Restriction enzymes, PCR, gel electrophoresis, antibodies/vaccination, and logistic population dynamics.",
            labs: [
              entry(
                12,
                "biology/microbiology-biotech",
                "PCR Amplification, Gel Electrophoresis & Immunology Lab",
                "Biotechnology & Immunology",
                ["Restriction enzymes & plasmids", "PCR thermal cycling", "Gel electrophoresis", "Antigen-antibody response & vaccines"],
                "Run PCR amplification cycles, separate DNA fragments by bp length on agarose gel, and compare primary vs secondary vaccine immunity.",
                "Advanced",
                20,
                "Simulation",
                "REUSE"
              ),
              entry(
                12,
                "biology/ecology-evolution",
                "Population Dynamics (Exponential/Logistic) & Hardy-Weinberg Evolution",
                "Ecology and Evolution",
                ["Exponential & logistic growth", "Carrying capacity K", "Natural selection & Hardy-Weinberg"],
                "Adjust birth rate r and carrying capacity K to plot S-shaped logistic population curves and allele frequencies.",
                "Advanced",
                16,
                "Simulation",
                "REUSE"
              ),
            ],
          },
        ],
      },
      mathematics: {
        subject: "mathematics",
        subjectLabel: "Mathematics",
        overview:
          "Master matrices & determinants, differentiation & integration, differential equations, 3D vectors & planes, conditional probability, and linear programming.",
        modules: [
          {
            name: "Matrices, Calculus & Differential Equations",
            summary: "Matrix transforms & determinants, limits/continuity/derivatives/integrals, area under curves, and ODEs.",
            labs: [
              entry(
                12,
                "mathematics/linear-algebra",
                "Matrices, Determinants, Eigenvalues & Linear Transforms",
                "Matrices and Determinants",
                ["Matrix multiplication", "Determinant area scaling", "Invertibility & eigenvectors"],
                "Manipulate 2×2 matrix entries and watch basis vectors, area determinants, and eigenvectors transform.",
                "Advanced",
                16,
                "Exploration",
                "REUSE"
              ),
              entry(
                12,
                "mathematics/calculus",
                "Differentiation, Maxima/Minima & Definite Integration",
                "Calculus & Applications",
                ["Continuity & derivatives", "Tangents, normals & extrema", "Riemann sums & area under curves"],
                "Compute tangents, identify local maxima/minima, and integrate definite areas dynamically.",
                "Advanced",
                18,
                "Exploration",
                "REUSE"
              ),
              entry(
                12,
                "mathematics/differential-equations",
                "Differential Equations, Slope Fields & Dynamical Models",
                "Differential Equations",
                ["First-order slope fields", "RK4 numerical solutions", "SIR & growth ODEs"],
                "Plot direction fields dy/dx = f(x, y) and compare analytical vs RK4 numerical trajectories.",
                "Advanced",
                18,
                "Simulation",
                "REUSE"
              ),
            ],
          },
          {
            name: "Vectors, 3D Geometry, Probability & Linear Programming",
            summary: "Dot & cross products, 3D lines/planes, Bayes' theorem, and linear programming feasible region optimization.",
            labs: [
              entry(
                12,
                "mathematics/vector-algebra",
                "3D Vectors, Dot/Cross Products, Lines & Planes",
                "Vectors and 3D Geometry",
                ["Dot & cross products", "Projections", "3D lines & planes"],
                "Compute vector projections, right-hand cross products, and 3D plane equations interactively.",
                "Advanced",
                16,
                "Exploration",
                "REUSE"
              ),
              entry(
                12,
                "mathematics/sequences-linear-programming",
                "Linear Programming Feasible Region & Corner-Point Optimizer",
                "Linear Programming",
                ["Linear inequality constraints", "Feasible polygon", "Maximize/minimize Z = ax + by"],
                "Define linear inequality constraints, shade the convex feasible region, and evaluate Z at every corner vertex.",
                "Advanced",
                16,
                "Visualization",
                "REUSE"
              ),
              entry(
                12,
                "mathematics/statistics",
                "Probability Distributions, Bayes' Theorem & Regression Modeling",
                "Probability & Statistical Modeling",
                ["Conditional probability & distributions", "Central limit theorem", "OLS regression"],
                "Simulate probability distributions and fit statistical regression models.",
                "Advanced",
                15,
                "Exploration",
                "REUSE"
              ),
            ],
          },
        ],
      },
    },
  },
};

export const SCHOOL_CURRICULUM: Record<SchoolClassNumber, SchoolClassCurriculum> = {
  6: { ...BASE_SCHOOL_CURRICULUM[6], subjects: { ...BASE_SCHOOL_CURRICULUM[6].subjects, "computer-science": CS_SCHOOL_CURRICULUM[6] } },
  7: { ...BASE_SCHOOL_CURRICULUM[7], subjects: { ...BASE_SCHOOL_CURRICULUM[7].subjects, "computer-science": CS_SCHOOL_CURRICULUM[7] } },
  8: { ...BASE_SCHOOL_CURRICULUM[8], subjects: { ...BASE_SCHOOL_CURRICULUM[8].subjects, "computer-science": CS_SCHOOL_CURRICULUM[8] } },
  9: { ...BASE_SCHOOL_CURRICULUM[9], subjects: { ...BASE_SCHOOL_CURRICULUM[9].subjects, "computer-science": CS_SCHOOL_CURRICULUM[9] } },
  10: { ...BASE_SCHOOL_CURRICULUM[10], subjects: { ...BASE_SCHOOL_CURRICULUM[10].subjects, "computer-science": CS_SCHOOL_CURRICULUM[10] } },
  11: { ...BASE_SCHOOL_CURRICULUM[11], subjects: { ...BASE_SCHOOL_CURRICULUM[11].subjects, "computer-science": CS_SCHOOL_CURRICULUM[11] } },
  12: { ...BASE_SCHOOL_CURRICULUM[12], subjects: { ...BASE_SCHOOL_CURRICULUM[12].subjects, "computer-science": CS_SCHOOL_CURRICULUM[12] } },
};

export interface DuplicateAuditItem {
  topicArea: string;
  classification: InventoryStatus;
  labId: string;
  rationale: string;
}

export const DUPLICATE_AUDIT_SUMMARY: DuplicateAuditItem[] = [
  { topicArea: "Kinematics & Free Fall (Cl 6–11)", classification: "REUSE", labId: "physics/uniformmotionlab", rationale: "Reused existing kinematics & freefall engines across Classes 6, 7, 9, 11." },
  { topicArea: "Projectile Motion & Energy (Cl 8–11)", classification: "REUSE", labId: "physics/projectilemotion", rationale: "Reused existing ballistics, Hooke's law, pendulum, and coaster energy labs." },
  { topicArea: "Circuits, Ohm's Law, RC & Induction (Cl 8–12)", classification: "REUSE", labId: "physics/ohmslaw", rationale: "Reused Ohm's Law, RC Lab, and Faraday's Law rather than duplicating circuit builders." },
  { topicArea: "Thin Lenses, Refraction & Wave Optics (Cl 10–12)", classification: "REUSE", labId: "physics/opticslens", rationale: "Reused opticslens, speedoflight, and waveoptics for Classes 10 and 12." },
  { topicArea: "Photoelectric, Thermodynamics & Doppler (Cl 6–12)", classification: "REUSE", labId: "physics/photoelectric-effect", rationale: "Reused photoelectric, Carnot thermodynamics, Kepler orbit, and Doppler studios." },
  { topicArea: "Logic Gates in Class 12 Semiconductors", classification: "REUSE", labId: "computer-science/logic-gates/and-gate", rationale: "Reused existing CS logic gate simulators rather than building duplicate gate labs." },
  { topicArea: "Periodic Table, Bonds, VSEPR, Gas Laws, Electrochemistry, Titration, Flame Test", classification: "REUSE", labId: "chemistry/titration", rationale: "Reused all 10 existing Chemistry engines across Classes 6–12." },
  { topicArea: "Cells, Photosynthesis, Respiration, Enzymes, Osmosis, Heart, Blood, Neuron, Genetics, Mitosis/Meiosis", classification: "REUSE", labId: "biology/mitosis-meiosis", rationale: "Reused all 15 existing Biology labs across Classes 6–12." },
  { topicArea: "Grapher, Trig, Polynomials, Calculus, Linear Algebra, Stats, Complex, Sets, Geometry, Vectors, Combinatorics, Number Theory, ODEs", classification: "REUSE", labId: "mathematics/calculus", rationale: "Reused all 13 existing Mathematics labs across Classes 6–12." },
  { topicArea: "Measurement, Density, Archimedes Buoyancy, Pascal & Bernoulli", classification: "CREATE", labId: "physics/measurement-fluids", rationale: "No existing measurement, Vernier, density, or fluid pressure simulator existed." },
  { topicArea: "Friction, Inclines, Newton's Laws & 1D Collisions", classification: "CREATE", labId: "physics/force-friction-newton", rationale: "No dedicated surface friction, inclined-plane FBD, or momentum collision lab existed." },
  { topicArea: "Shadows, Pinhole Camera, Spherical Mirrors & Eye Defects", classification: "CREATE", labId: "physics/mirrors-shadows", rationale: "Existing optics labs covered lenses & slits, not shadows, pinhole, mirrors, or myopia/hypermetropia." },
  { topicArea: "Thermal Expansion, Heat Transfer & Specific Heat Calorimetry", classification: "CREATE", labId: "physics/heat-calorimetry", rationale: "Existing thermodynamics covered Carnot cycles only, not conduction/expansion/calorimetry." },
  { topicArea: "Magnetism, Poles, Compasses, Electromagnets & Solenoids", classification: "CREATE", labId: "physics/magnetism-electromagnet", rationale: "Faraday's law covered induction only; magnetic poles, compasses, and DC electromagnets were missing." },
  { topicArea: "Nuclear Half-Life Decay & PN/Zener Diode I-V Curves", classification: "CREATE", labId: "physics/nuclear-semiconductors", rationale: "Radioactive decay and semiconductor PN/Zener diode characteristics were missing." },
  { topicArea: "States of Matter, Latent Heat & Mixture Separation Workbench", classification: "CREATE", labId: "chemistry/states-mixtures-separation", rationale: "Filtration, distillation, sublimation, chromatography, and heating curves were missing." },
  { topicArea: "Natural Indicators, pH Scale, Buffers & Ksp Solubility", classification: "CREATE", labId: "chemistry/acids-bases-ph", rationale: "Titration focused on burettes; natural indicators (turmeric/cabbage), buffers, and Ksp were missing." },
  { topicArea: "Equation Balancer, Mole Limiting Reagent, Equilibrium & Kinetics", classification: "CREATE", labId: "chemistry/stoichiometry-kinetics", rationale: "Quantitative equation balancing, limiting reagents, Le Chatelier, and Beer-Lambert were missing." },
  { topicArea: "Organic Chains, Functional Groups, Isomers & Soap Micelles", classification: "CREATE", labId: "chemistry/organic-chemistry", rationale: "No organic chemistry builder or reaction mechanism pathway simulator existed." },
  { topicArea: "Seed Germination, Stomata, Transpiration & Auxin Tropisms", classification: "CREATE", labId: "biology/plant-germination-physiology", rationale: "Photosynthesis existed, but seed germination, potometer transpiration, and tropisms were missing." },
  { topicArea: "Nutrition, Balanced Diet, Digestive Enzymes, Lung Model & Nephron", classification: "CREATE", labId: "biology/nutrition-digestion-respiration", rationale: "Heart/blood existed, but nutrition deficiencies, digestive enzymes, spirometry, and nephron were missing." },
  { topicArea: "Compound Microscopy, Microbial Growth, PCR, Gel Electrophoresis & Immunology", classification: "CREATE", labId: "biology/microbiology-biotech", rationale: "Microbiology, PCR thermal cycling, gel electrophoresis, and antibody immunity were missing." },
  { topicArea: "Habitats, Food Webs, 10% Trophic Pyramid, Population Dynamics & Evolution", classification: "CREATE", labId: "biology/ecology-evolution", rationale: "Ecology food webs, logistic population curves, and Hardy-Weinberg selection were missing." },
  { topicArea: "Number Line, Fractions, Ratio, Percentages & Financial Math", classification: "CREATE", labId: "mathematics/numbers-arithmetic", rationale: "Foundational Class 6–8 arithmetic, fractions, and number line mechanics were missing." },
  { topicArea: "2D Perimeter/Area, Heron, 3D Solids & Unfolding Nets", classification: "CREATE", labId: "mathematics/mensuration-3d", rationale: "Geometry Studio lacked 3D solid unfolding nets, TSA/CSA, and combined solid mensuration." },
  { topicArea: "AP/GP Sequences & Linear Programming Feasible Optimizer", classification: "CREATE", labId: "mathematics/sequences-linear-programming", rationale: "AP/GP staircase progressions and graphical LP corner-point optimization were missing." },
  { topicArea: "Classes 6–12 Computer Science (Web, Logic Gates, DSA, Networks, Crypto, CPU, Git, AI)", classification: "REUSE", labId: "computer-science/dsa/sorting/bubble-sort", rationale: "Reused existing CS simulators across Classes 6–12 without duplicate routes." },
];

export function parseClassSlug(slug?: string | null): SchoolClassNumber | null {
  if (!slug) return null;
  const match = slug.toLowerCase().match(/^class-(6|7|8|9|10|11|12)$/);
  if (!match) return null;
  return Number(match[1]) as SchoolClassNumber;
}

export function getClassCurriculum(classNumber: SchoolClassNumber): SchoolClassCurriculum {
  return SCHOOL_CURRICULUM[classNumber];
}

export function getSubjectCurriculum(
  classNumber: SchoolClassNumber,
  subject: SchoolSubjectId
): ClassSubjectCurriculum {
  return SCHOOL_CURRICULUM[classNumber].subjects[subject];
}

export function getClassLabCounts(classNumber: SchoolClassNumber): {
  totalMappings: number;
  uniqueLabIds: number;
  bySubject: Record<SchoolSubjectId, number>;
} {
  const cls = SCHOOL_CURRICULUM[classNumber];
  const unique = new Set<string>();
  const bySubject: Record<SchoolSubjectId, number> = {
    physics: 0,
    chemistry: 0,
    biology: 0,
    mathematics: 0,
    "computer-science": 0,
  };
  let totalMappings = 0;

  for (const subj of SCHOOL_SUBJECT_IDS) {
    const labs = cls.subjects[subj].modules.flatMap((m) => m.labs);
    bySubject[subj] = labs.length;
    totalMappings += labs.length;
    labs.forEach((l) => unique.add(l.labId));
  }

  return { totalMappings, uniqueLabIds: unique.size, bySubject };
}

export function getAllCurriculumLabEntries(): Array<
  CurriculumLabEntry & { classNumber: SchoolClassNumber; subject: SchoolSubjectId }
> {
  const out: Array<
    CurriculumLabEntry & { classNumber: SchoolClassNumber; subject: SchoolSubjectId }
  > = [];
  for (const classNumber of SCHOOL_CLASS_NUMBERS) {
    for (const subject of SCHOOL_SUBJECT_IDS) {
      for (const mod of SCHOOL_CURRICULUM[classNumber].subjects[subject].modules) {
        for (const lab of mod.labs) {
          out.push({ ...lab, classNumber, subject });
        }
      }
    }
  }
  return out;
}
