/* © 2026 Sriram G S. All rights reserved. Unauthorized copying, cloning or redistribution is prohibited.
   December 2026 session details. Edit this file to change this month. */
/* Shared ambassador sign-off, used by every session. */
const SIGN_OFF = Object.freeze({
  signature: "G.S.Sriram",
  sigName:   "Sriram G S",
  sigId:     "GID: 14440"
});

/* Each session = its own locked details, template artwork and placement map.
   Event details are fixed here in code. Participants can only type their own name.

   Placement map, in template pixels (2576 x 1858).
   cx = center of the blank line, w = line width, y = line's y position.
   Text sits on a baseline `gap` pixels above the line.
   Optional maxW = widest the text may grow before it is scaled down (default w - 40). */
const SESSIONS = {
  "product-understanding": {
    tab:        "Product Understanding",
    eyebrow:    "Session 1",
    accent:     "#4285F4",
    title:      "Product Understanding",
    sub:        "Product Understanding Session: Gemini in Slides, Gmail & Docs",
    dateLabel:  "26 Dec 2026",
    filePrefix: "GSA_Certificate_of_Participation",
    template:   "/gsa/assets/tpl-product-understanding.png",
    locked: {
      activity:   "Product Understanding Session: Gemini in Slides, Gmail & Docs",
      college:    "Karpagam College of Engineering",
      date:       "26 Dec 2026",
      initiative: "Product Understanding",
      signature:  SIGN_OFF.signature,
      sigName:    SIGN_OFF.sigName,
      sigId:      SIGN_OFF.sigId
    },
    summary: [
      ["Event", "Product Understanding Session: Gemini in Slides, Gmail & Docs"],
      ["Campus", "Karpagam College of Engineering"],
      ["Date", "26 Dec 2026"],
      ["Initiative", "Product Understanding"],
      ["Authorized Signatory", "Sriram G S · GID: 14440"]
    ],
    fields: {
      name:     {cx:1288, w:1358, y:829,  gap:20,  size:78,  weight:500, label:"Participant name"},
      activity: {cx:1206, w:989,  y:1032, gap:18,  size:52,  weight:500, label:"Participated in"},
      college:  {cx:1984, w:706,  y:1146, gap:16,  size:46,  weight:500, label:"College"},
      date:     {cx:590,  w:503,  y:1611, gap:16,  size:42,  weight:500, label:"Date"},
      initiative:{cx:1288,w:503,  y:1611, gap:16,  size:42,  weight:500, label:"Initiative name"},
      signature:{cx:1986, w:502,  y:1611, gap:112, size:104, weight:400, label:"Signature", font:'"Mrs Saint Delafield", "Segoe Script", cursive', ink:"#1b2a6b"},
      sigName:  {cx:1986, w:502,  y:1611, gap:62,  size:38,  weight:500, label:"Signatory name"},
      sigId:    {cx:1986, w:502,  y:1611, gap:16,  size:34,  weight:500, label:"Signatory ID"}
    }
  },

  "game-on": {
    isLocked:   true,   // set to false to open Product Trial
    tab:        "Product Trial",
    eyebrow:    "Session 2",
    accent:     "#34A853",
    title:      "Product Trial",
    sub:        "My 2027: Make It Happen Night",
    dateLabel:  "Date to be confirmed",
    filePrefix: "GSA_Certificate_My_2027",
    template:   "/gsa/assets/tpl-product-trial.png",
    locked: {
      date:      "",   // December date, for example "DD Dec 2026",
      signature: SIGN_OFF.signature,
      sigName:   SIGN_OFF.sigName,
      sigId:     SIGN_OFF.sigId
    },
    summary: [
      ["Event", "My 2027: Make It Happen Night"],
      ["Date", "To be confirmed"],
      ["Authorized Signatory", "Sriram G S · GID: 14440"]
    ],
    fields: {
      name:     {cx:1288, w:1446, y:987,  gap:20,  size:78,  weight:500, label:"Participant name"},
      date:     {cx:474,  w:374,  y:1584, gap:16,  size:42,  weight:500, label:"Date", maxW:372},
      signature:{cx:2102, w:373,  y:1584, gap:112, size:104, weight:400, label:"Signature", maxW:462, font:'"Mrs Saint Delafield", "Segoe Script", cursive', ink:"#1b2a6b"},
      sigName:  {cx:2102, w:373,  y:1584, gap:62,  size:38,  weight:500, label:"Signatory name"},
      sigId:    {cx:2102, w:373,  y:1584, gap:16,  size:34,  weight:500, label:"Signatory ID"}
    }
  }
};

