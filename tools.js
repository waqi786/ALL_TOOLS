/* The only file to edit when you add a tool, a questionnaire or a new conference.
   path            folder of the tool, opened exactly as it is
   questionnaire   full Google Forms link ending in /viewform, or "" if there is no form yet */
window.SITE = {
  repo: "waqi786/ALL_TOOLS",
  tools: [
    {
      id: "neurips-2025",
      venue: "NeurIPS 2025",
      title: "Which research topics did reviewers score higher?",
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
      previewAlt: "Radial tree of NeurIPS 2025 papers with nodes coloured by average rating",
      questionnaire: "https://docs.google.com/forms/d/e/1FAIpQLSc71D2JAlITxPlMuec60EC3WoruaVwz1kYL8ONNa4VuDPCzxA/viewform"
    },
    {
      id: "neurips-2021-2025",
      venue: "NeurIPS 2021-2025",
      title: "How did research topics move over five years?",
      about: "Papers from 2021 to 2025 placed on one tree, so you can watch topics grow, shrink or disappear.",
      points: [
        "Play the years and see each topic change size",
        "Check whether growing topics get better reviews",
        "See a 2026 forecast and the topics that faded"
      ],
      papers: 17842,
      size: "8 MB",
      path: "tools/shift/",
      preview: "assets/previews/shift.webp",
      previewAlt: "Stacked area chart of how the share of five NeurIPS topic groups changed from 2021 to 2025",
      views: [
        { id: "tree", label: "Tree explorer", file: "index.html" },
        { id: "flow", label: "Topic flow chart", file: "stacked.html" }
      ],
      questionnaire: ""
    },
    {
      id: "iclr-2027",
      venue: "ICLR 2027",
      title: "What did reviewers criticise, and what got accepted?",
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
      previewAlt: "Top-down tree of ICLR 2027 submissions with nodes coloured by mean rating",
      questionnaire: "https://docs.google.com/forms/d/e/1FAIpQLSd6IKF6l4fbRahm34SOseeSm7HnYDmPFYlJnn86mn0MS8miNg/viewform"
    }
  ]
};
