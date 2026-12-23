/* =====================================================================
   THE TALK LOUNGE OF 401 — the only file you need to edit each week
   =====================================================================

   ADD A TALK: copy the example line below, remove the two slashes at its
   start, and fill it in. Put a comma after the closing } of every talk.

     id       — speaker id, exactly as in SPEAKERS below (e.g. "santanu")
     date     — "YYYY-MM-DD"
     title    — talk title
     abstract — optional, a few sentences
     slides   — optional, a link to the slides (PDF, Google Drive, etc.)

   Talks dated today or later show as upcoming; the nearest one appears
   in the "Next talk" box at the top. Order does not matter.
*/

const TALKS = [
  { id: "gourab", date: "2027-01-06", title: "Threshold Signatures", abstract: "A threshold signature scheme divides a private signing key among n participants, requiring at least t participants to generate a valid signature. Each participant produces a partial signature using their share of the key. In BLS threshold signatures, these partial signatures are combined via Lagrange interpolation to produce a single short signature that can be verified with a common public key, without requiring communication among participants during signing." },
  { id: "krishnakanta", date: "2027-01-13", title: "Shot-Noise-Aware Quantum Kernel", abstract: "Kernel methods map data into a high-dimensional feature space, where nonlinear problems can be solved with linear models. Quantum kernels extend this idea by using the Hilbert space of a quantum system as the feature space. On a real quantum device, however, each kernel value must be estimated from a finite number of measurement shots, and the resulting shot noise limits the practical use of quantum kernels. In this talk, we discuss how to address this problem, using the kernel least-mean-squares (KLMS) algorithm as an example." },
  { id: "santanu", date: "2027-01-20", title: "UNCLONABLE ENCRYPTION", abstract: "ABC" },

  // Example (copy this line for the next talk, then remove the two slashes):
  // { id: "santanu", date: "2027-01-13", title: "Talk title", abstract: "", slides: "" },
];


/* SPEAKERS — change a name or role here; the photo is <id>.jpg (e.g. santanu.jpg) */
const SPEAKERS = [
  { id: "anirban",      name: "Anirban",      role: "" },
  { id: "gourab",       name: "Gourab",       role: "" },
  { id: "krishnakanta", name: "Krishnakanta", role: "" },
  { id: "nirupam",      name: "Nirupam",      role: "" },
  { id: "santanu",      name: "Santanu",      role: "" },
];


/* Shown under the title. Edit freely, e.g. "Every Friday, 4 pm · Room 401". */
const SERIES_NOTE = "A weekly talk series by the members of Lab 401.";
