/* THE TALK LOUNGE OF 401: list of talks
   Normally edited through the "Add or edit a talk" page. By hand: copy the
   example line, remove its two slashes, and keep the comma after every }.

     id       speaker id, exactly as in data/series.js (e.g. "santanu")
     date     "YYYY-MM-DD"
     title    talk title
     abstract optional; use \n\n between paragraphs
     slides   optional link (PDF, Google Drive, etc.)

   Order does not matter. Talks dated today or later show as upcoming. */

const TALKS = [
  { id: "gourab", date: "2027-01-06", title: "Threshold Signatures", abstract: "A threshold signature scheme divides a private signing key among n participants, requiring at least t participants to generate a valid signature. Each participant produces a partial signature using their share of the key. In BLS threshold signatures, these partial signatures are combined via Lagrange interpolation to produce a single short signature that can be verified with a common public key, without requiring communication among participants during signing." },
  { id: "krishnakanta", date: "2027-01-13", title: "Shot-Noise-Aware Quantum Kernel", abstract: "Kernel methods map data into a high-dimensional feature space, where nonlinear problems can be solved with linear models. Quantum kernels extend this idea by using the Hilbert space of a quantum system as the feature space. On a real quantum device, however, each kernel value must be estimated from a finite number of measurement shots, and the resulting shot noise limits the practical use of quantum kernels. In this talk, we discuss how to address this problem, using the kernel least-mean-squares (KLMS) algorithm as an example." },
  { id: "santanu", date: "2027-01-20", title: "Unclonable Encryption" },
  { id: "nirupam", date: "2027-01-27", title: "Quantum Noise and Error Correction: An Overview", abstract: "Quantum computers promise advances in computation, simulation and cryptography, but quantum states are fragile, and today's hardware error rates are far above what large algorithms can tolerate. The question is also timely for security: AI is already putting pressure on today's cryptography, and error correction will largely determine when quantum computers do the same. This talk gives an overview of how quantum noise is described and how it can be corrected. This talk gives an overview of quantum noise, from classical bit flips to quantum channels and open-system dynamics, and of how it can be corrected. The talk assumes only basic quantum mechanics and linear algebra." },

  // Example (copy this line for the next talk, then remove the two slashes):
  // { id: "santanu", date: "2027-01-13", title: "Talk title", abstract: "", slides: "" },
];
