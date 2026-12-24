// app/lib/schoolCsCurriculum.ts
import type {
  ClassSubjectCurriculum,
  CurriculumLabEntry,
  SchoolClassNumber,
} from "./schoolCurriculum";

function csEntry(
  classNumber: SchoolClassNumber,
  labId: string,
  title: string,
  module: string,
  topics: string[],
  classFocus: string,
  difficulty: "Beginner" | "Intermediate" | "Advanced",
  estimatedMinutes: number,
  activityType: CurriculumLabEntry["activityType"]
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
    classification: "REUSE",
    landingRoute: `/${labId}`,
    simRoute: `/labs/${labId}?class=${classNumber}`,
  };
}

export const CS_SCHOOL_CURRICULUM: Record<SchoolClassNumber, ClassSubjectCurriculum> = {
  6: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Build foundational digital literacy with live web building blocks, binary numbers, and basic ON/OFF AND & OR logic switches.",
    modules: [
      {
        name: "Web Foundations & HTML/CSS/JS",
        summary: "Create formatted pages and visual styles interactively inside the browser editor.",
        labs: [
          csEntry(
            6,
            "computer-science/code-lab/html-css-js",
            "First Web Page Builder (HTML & CSS)",
            "Web Foundations & HTML/CSS/JS",
            ["HTML tags", "Colors & CSS layout", "Live instant preview"],
            "Experiment with headings, paragraphs, buttons, and simple CSS styling directly in browser.",
            "Beginner",
            15,
            "Exploration"
          ),
        ],
      },
      {
        name: "Binary Bits & Digital Switches",
        summary: "Understand how 0s and 1s power everyday switches and computer decisions.",
        labs: [
          csEntry(
            6,
            "computer-science/bitwise-operations",
            "Binary Numbers & Bit Switches Studio",
            "Binary Bits & Digital Switches",
            ["Base-2 bits", "Decimal to binary", "Bit toggling"],
            "Toggle 8-bit switches to see how binary place values represent decimal numbers.",
            "Beginner",
            12,
            "Simulation"
          ),
          csEntry(
            6,
            "computer-science/logic-gates/and-gate",
            "AND & OR Decision Switches",
            "Binary Bits & Digital Switches",
            ["Truth tables", "Series vs parallel logic", "Binary output"],
            "Test how an AND gate behaves like two switches in series requiring both inputs ON.",
            "Beginner",
            10,
            "Simulation"
          ),
        ],
      },
    ],
  },
  7: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Explore algorithmic sorting thinking step-by-step alongside NOT, OR, and XOR logic circuits.",
    modules: [
      {
        name: "Logic Gates & Truth Tables",
        summary: "Combine inverter NOT, OR, and exclusive XOR switches to build digital comparisons.",
        labs: [
          csEntry(
            7,
            "computer-science/logic-gates/or-gate",
            "OR Gate & Parallel Decision Lab",
            "Logic Gates & Truth Tables",
            ["OR truth table", "Input pins", "Signal propagation"],
            "Verify that any active input powers an OR output pin.",
            "Beginner",
            10,
            "Simulation"
          ),
          csEntry(
            7,
            "computer-science/logic-gates/xor-gate",
            "XOR Odd-Parity & Switch Comparison",
            "Logic Gates & Truth Tables",
            ["Exclusive OR", "Two-way staircase switch", "Parity checking"],
            "Discover why two-way hallway light switches match an XOR truth table.",
            "Beginner",
            12,
            "Simulation"
          ),
        ],
      },
      {
        name: "Step-by-Step Sorting Algorithms",
        summary: "Watch comparisons and swaps organize lists visually.",
        labs: [
          csEntry(
            7,
            "computer-science/dsa/sorting/bubble-sort",
            "Bubble Sort Step Visualizer",
            "Step-by-Step Sorting Algorithms",
            ["Adjacent swaps", "Comparisons counter", "Loop passes"],
            "Step through neighbor swaps pass by pass to sort unsorted arrays.",
            "Beginner",
            12,
            "Visualization"
          ),
          csEntry(
            7,
            "computer-science/dsa/sorting/selection-sort",
            "Selection Sort Minimum Finder",
            "Step-by-Step Sorting Algorithms",
            ["Minimum scan", "In-place swap", "Pass complexity"],
            "Locate the smallest remaining element on every sweep and place it into sorted order.",
            "Beginner",
            12,
            "Visualization"
          ),
        ],
      },
    ],
  },
  8: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Connect classical cryptography ciphers, computer networking layers, insertion sort, and tabular data analysis.",
    modules: [
      {
        name: "Ciphers, Security & Networking",
        summary: "Encrypt secret messages and trace how data packets travel across OSI layers.",
        labs: [
          csEntry(
            8,
            "computer-science/cryptography/caesar",
            "Caesar Shift Cipher & Secret Codes",
            "Ciphers, Security & Networking",
            ["Alphabet shift key", "Encryption vs decryption", "Brute-force crack"],
            "Shift letters modularly and test how frequency analysis breaks simple substitution ciphers.",
            "Beginner",
            12,
            "Exploration"
          ),
          csEntry(
            8,
            "computer-science/networking/osi-model",
            "How the Internet Sends Data (OSI Model)",
            "Ciphers, Security & Networking",
            ["Packets & headers", "7 OSI layers", "Encapsulation"],
            "Inspect how web requests wrap headers down sender layers and unwrap at destination.",
            "Beginner",
            15,
            "Simulation"
          ),
        ],
      },
      {
        name: "Algorithms & Data Tables",
        summary: "Explore insertion sorting and visual exploratory charting.",
        labs: [
          csEntry(
            8,
            "computer-science/dsa/sorting/insertion-sort",
            "Insertion Sort Card-Hand Visualizer",
            "Algorithms & Data Tables",
            ["Sorted prefix", "Element shifting", "Adaptive sorting"],
            "See how Insertion Sort mimics ordering playing cards one element at a time.",
            "Beginner",
            12,
            "Visualization"
          ),
          csEntry(
            8,
            "computer-science/data-analyzer",
            "CSV Data Analyzer & Chart Studio",
            "Algorithms & Data Tables",
            ["Mean/median summary", "Bar & scatter charts", "Outlier spotting"],
            "Import tabular datasets and plot interactive distributions for science fair projects.",
            "Beginner",
            15,
            "Exploration"
          ),
        ],
      },
    ],
  },
  9: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Master fundamental data structures (Stacks, Queues, Linked Lists), state-space puzzles, and packet switching.",
    modules: [
      {
        name: "Linear Data Structures",
        summary: "Push/pop stacks, enqueue/dequeue FIFO queues, and pointer-linked nodes.",
        labs: [
          csEntry(
            9,
            "computer-science/dsa/stack",
            "Stack (LIFO) Push, Pop & Peek Lab",
            "Linear Data Structures",
            ["LIFO order", "Stack overflow/underflow", "Undo history"],
            "Trace push, pop, and balanced-parenthesis applications on an animated stack.",
            "Intermediate",
            15,
            "Simulation"
          ),
          csEntry(
            9,
            "computer-science/dsa/queue",
            "Queue (FIFO) Buffer Visualizer",
            "Linear Data Structures",
            ["FIFO order", "Front & rear pointers", "Print spooling"],
            "Simulate enqueue and dequeue pointer movement across circular array buffers.",
            "Intermediate",
            15,
            "Simulation"
          ),
          csEntry(
            9,
            "computer-science/dsa/linked-list",
            "Singly & Doubly Linked Lists",
            "Linear Data Structures",
            ["Dynamic nodes", "Next pointers", "Head/tail insertion"],
            "Insert and delete nodes interactively to see pointer rewiring vs arrays.",
            "Intermediate",
            15,
            "Visualization"
          ),
        ],
      },
      {
        name: "Problem Solving & Packet Networks",
        summary: "Explore algorithmic state search and store-and-forward packet switching.",
        labs: [
          csEntry(
            9,
            "computer-science/ai-problem/water-jug",
            "Water Jug State-Space Problem Solver",
            "Problem Solving & Packet Networks",
            ["State transitions", "BFS/DFS path", "Search constraints"],
            "Model classic capacity-transfer puzzles as searchable state trees.",
            "Intermediate",
            14,
            "Simulation"
          ),
          csEntry(
            9,
            "computer-science/networking/packet-switching",
            "Packet Switching vs Circuit Delays",
            "Problem Solving & Packet Networks",
            ["Propagation delay", "Queuing latency", "Router hops"],
            "Measure packet slicing, transmission time, and router queuing across links.",
            "Intermediate",
            15,
            "Simulation"
          ),
        ],
      },
    ],
  },
  10: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Connect JavaScript event loops, universal NAND/NOR logic gates, polyalphabetic ciphers, and network topologies.",
    modules: [
      {
        name: "Combinational Digital Logic & Web Execution",
        summary: "Build universal logic equivalents and trace browser async execution.",
        labs: [
          csEntry(
            10,
            "computer-science/logic-gates/nand-gate",
            "Universal NAND & NOR Logic Studio",
            "Combinational Digital Logic & Web Execution",
            ["NAND universality", "De Morgan laws", "Logic inversion"],
            "Construct NOT, AND, and OR behaviors purely from universal NAND/NOR switches.",
            "Intermediate",
            14,
            "Simulation"
          ),
          csEntry(
            10,
            "computer-science/code-lab/js",
            "JavaScript Call Stack & Event Loop Lab",
            "Combinational Digital Logic & Web Execution",
            ["Call stack", "Web APIs", "Task vs microtask queue"],
            "Step through synchronous execution, setTimeout callbacks, and Promise microtasks.",
            "Intermediate",
            16,
            "Simulation"
          ),
        ],
      },
      {
        name: "Network Topologies & Polyalphabetic Ciphers",
        summary: "Design mesh/star topologies and test Vigenere key schedules.",
        labs: [
          csEntry(
            10,
            "computer-science/networking/topology-builder",
            "LAN Topology Builder (Star, Ring & Mesh)",
            "Network Topologies & Polyalphabetic Ciphers",
            ["Fault tolerance", "Router hops", "Link failure simulation"],
            "Compare star, bus, ring, and mesh resilience when links fail.",
            "Intermediate",
            15,
            "Simulation"
          ),
          csEntry(
            10,
            "computer-science/cryptography/vigenere",
            "Vigenere Polyalphabetic Cipher",
            "Network Topologies & Polyalphabetic Ciphers",
            ["Repeating keyword", "Tabula recta", "Kasiski analysis"],
            "Encrypt messages with repeating keys and inspect why flat frequency breaks fail.",
            "Intermediate",
            14,
            "Exploration"
          ),
        ],
      },
    ],
  },
  11: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Dive into CPU registers and assembly execution, O(n log n) divide-and-conquer sorting, and Git DAG version control.",
    modules: [
      {
        name: "Computer Systems & CPU Micro-Architecture",
        summary: "Trace Fetch-Decode-Execute cycles across ALU, PC, IR, and registers.",
        labs: [
          csEntry(
            11,
            "computer-science/cpu-architecture",
            "CPU Fetch-Decode-Execute & 8-Bit Assembly",
            "Computer Systems & CPU Micro-Architecture",
            ["Program counter", "Accumulator & ALU", "8-bit opcodes"],
            "Step assembly instructions clock-by-clock across memory, control bus, and registers.",
            "Intermediate",
            18,
            "Simulation"
          ),
        ],
      },
      {
        name: "Divide-and-Conquer Sorting & Git Workflows",
        summary: "Compare O(n log n) recursion trees and practice branching/merging in Git.",
        labs: [
          csEntry(
            11,
            "computer-science/dsa/sorting/merge-sort",
            "Merge Sort Recursion & Time Complexity",
            "Divide-and-Conquer Sorting & Git Workflows",
            ["Divide & conquer", "O(n log n) stability", "Merge buffer"],
            "Visualize recursive array splitting and sorted sub-array merging.",
            "Intermediate",
            15,
            "Visualization"
          ),
          csEntry(
            11,
            "computer-science/dsa/sorting/quick-sort",
            "Quick Sort Pivot Partitioning Lab",
            "Divide-and-Conquer Sorting & Git Workflows",
            ["Pivot selection", "Lomuto/Hoare partition", "Best vs worst case"],
            "Inspect pivot selection effects on balanced vs skewed recursion trees.",
            "Intermediate",
            15,
            "Visualization"
          ),
          csEntry(
            11,
            "computer-science/git-simulator",
            "Git Version Control & Commit DAG Lab",
            "Divide-and-Conquer Sorting & Git Workflows",
            ["Staging index", "Branches & merges", "Rebase & conflicts"],
            "Execute real git add, commit, branch, merge, and conflict resolution visually.",
            "Intermediate",
            20,
            "Simulation"
          ),
        ],
      },
    ],
  },
  12: {
    subject: "computer-science",
    subjectLabel: "Computer Science",
    overview:
      "Synthesize CBSE/AP Computer Science topics across Graph/A* search, Multilayer Neural Networks, Data Science, Cryptography, and Blockchain.",
    modules: [
      {
        name: "Graph Theory, A* Search & Neural AI",
        summary: "Run Dijkstra, BFS/DFS, A* heuristics, Q-learning mazes, and backpropagation perceptrons.",
        labs: [
          csEntry(
            12,
            "computer-science/dsa/graph-algorithms",
            "Graph Algorithms (BFS, DFS & Dijkstra)",
            "Graph Theory, A* Search & Neural AI",
            ["Adjacency lists", "Shortest paths", "Greedy edge relaxation"],
            "Build weighted graphs and step through shortest-path edge relaxation.",
            "Advanced",
            18,
            "Simulation"
          ),
          csEntry(
            12,
            "computer-science/dsa/pathfinding-astar",
            "A* Pathfinding & Heuristic Search",
            "Graph Theory, A* Search & Neural AI",
            ["f(n) = g(n) + h(n)", "Manhattan vs Euclidean heuristic", "Obstacle grids"],
            "Place walls and compare admissible A* heuristics against blind search.",
            "Advanced",
            16,
            "Simulation"
          ),
          csEntry(
            12,
            "computer-science/ai-problem/neural-network",
            "Multilayer Perceptron Neural Network",
            "Graph Theory, A* Search & Neural AI",
            ["Weights & biases", "Backpropagation gradient", "Decision boundaries"],
            "Train hidden-layer neurons live on XOR/spiral datasets and inspect loss curves.",
            "Advanced",
            20,
            "Simulation"
          ),
        ],
      },
      {
        name: "Data Science, Public-Key Crypto & Blockchain",
        summary: "Explore Diffie-Hellman key exchange, SHA-256 hashing, ledgers, and regression datasets.",
        labs: [
          csEntry(
            12,
            "computer-science/data-science",
            "Data Science, Clustering & Regression Lab",
            "Data Science, Public-Key Crypto & Blockchain",
            ["K-Means clustering", "Linear regression", "Model metrics"],
            "Fit supervised and unsupervised models on live synthetic datasets.",
            "Advanced",
            18,
            "Exploration"
          ),
          csEntry(
            12,
            "computer-science/cryptography/diffie-hellman",
            "Diffie-Hellman Key Exchange Studio",
            "Data Science, Public-Key Crypto & Blockchain",
            ["Modular exponentiation", "Shared secret", "Public channel safety"],
            "Watch Alice and Bob agree on a shared key without exposing private exponents.",
            "Advanced",
            15,
            "Simulation"
          ),
          csEntry(
            12,
            "computer-science/blockchain",
            "Blockchain Blocks, Hashing & Ledger Tampering",
            "Data Science, Public-Key Crypto & Blockchain",
            ["SHA-256 hashes", "Nonce Proof-of-Work", "Immutable chain links"],
            "Edit a block payload and watch cascading hash invalidation across downstream blocks.",
            "Advanced",
            16,
            "Simulation"
          ),
        ],
      },
    ],
  },
};
