/* The only file to edit when you add a tool, a questionnaire or a new conference.
   path            folder of the tool, opened exactly as it is
   questionnaire   full Google Forms link ending in /viewform, or "" if there is no form yet
   paper           link to the paper or draft, or ""
   leaves          what the leaf colours of its tree mean: [red, yellow, green]
                   The tree itself comes from assets/trees.json. Without an entry there, a plain young tree is drawn.
   study           true = the tool belongs to the questionnaire study. Its consent form promises that the
                   tool sends no information to the research team, so nothing is counted on its page.
                   Change it to false only after the consent form has been updated. */
window.SITE = {
  repo: "waqi786/ALL_TOOLS",
  /* Web app link from analytics/SETUP.md. Visitor counting is off while this is empty. */
  analytics: "",
  tools: [
    {
      id: "neurips-2025",
      leaves: ["Lower rating", "Middle", "Higher rating"],
      venue: "NeurIPS 2025",
      title: "Mapping NeurIPS 2025 Reviews",
      question: "Which research topics did reviewers score higher?",
      study: true,
      paper: "tools/neurips-2025/ROOTS_draft.pdf",
      about: "A map of 5,286 NeurIPS 2025 papers, from broad areas down to single papers, coloured by review score.",
      points: [
        "Zoom from a research area to one paper",
        "Compare rating, quality, clarity, significance and originality",
        "Find nearby topics that score higher or lower"
      ],
      papers: 5286,
      size: "14 MB",
      path: "tools/neurips-2025/",
      preview: "assets/previews/neurips-2025.webp",
      previewAlt: "Tree of NeurIPS 2025 papers, from one root at the top to single papers at the bottom, with nodes coloured by average rating",
      questionnaire: "https://docs.google.com/forms/d/e/1FAIpQLSc71D2JAlITxPlMuec60EC3WoruaVwz1kYL8ONNa4VuDPCzxA/viewform"
    },
    {
      id: "neurips-2021-2025",
      leaves: ["Shrinking", "Steady", "Growing"],
      venue: "NeurIPS 2021-2025",
      title: "Tracking NeurIPS Topic Shift",
      question: "How did research topics move over five years?",
      study: false,
      paper: "",
      about: "Papers from 2021 to 2025 placed on one tree, so you can watch topics grow, shrink or disappear.",
      points: [
        "Play the years and see each topic change size",
        "Check whether growing topics get better reviews",
        "See a 2026 forecast and the topics that faded"
      ],
      papers: 17842,
      size: "8 MB",
      path: "tools/shift/",
      preview: "assets/previews/neurips-topic-shift.webp",
      previewAlt: "Stacked area chart of how the share of five NeurIPS topic groups changed from 2021 to 2025",
      views: [
        { id: "tree", label: "Tree explorer", file: "index.html" },
        { id: "flow", label: "Topic flow chart", file: "stacked.html" }
      ],
      questionnaire: ""
    },
    {
      id: "iclr-2027",
      leaves: ["Fewer accepted", "Middle", "More accepted"],
      venue: "ICLR 2027",
      title: "Charting ICLR 2027 Decisions",
      question: "What did reviewers criticise, and what got accepted?",
      study: true,
      paper: "tools/neurips-2025/ROOTS_draft.pdf",
      about: "A map of every reviewed ICLR 2027 submission, with scores, decisions, rebuttals and reviewer criticism.",
      points: [
        "See which criticism costs the most rating points",
        "Compare acceptance and withdrawal across topics",
        "Look up the trend of a topic or your own paper"
      ],
      papers: 40768,
      size: "36 MB",
      path: "tools/iclr-2027/",
      preview: "assets/previews/iclr-2027.webp",
      previewAlt: "Conference insights of ICLR 2027: number of papers, reviews and comments, and how often each criticism appears",
      questionnaire: "https://docs.google.com/forms/d/e/1FAIpQLSd6IKF6l4fbRahm34SOseeSm7HnYDmPFYlJnn86mn0MS8miNg/viewform"
    }
  ]
};
