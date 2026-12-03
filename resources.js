// YOUR RESOURCE CATALOGUE
// Add a full https:// URL to publish an entry. Empty URLs stay hidden.
// Optional fields can be left blank. Duplicate an entry to add more resources.
const researchResources = {
  protocols: [
    {
      title: "Restricted protocol collection",
      url: "https://drive.google.com/drive/folders/1F76FxJrMChos5CgjyWPgHUF178bcI37W?usp=drive_link",
      description: "Additional research protocols shared on request. Open the folder in Google Drive and request access with your Google account if prompted.",
      category: "🔒 Access required · Google Drive",
      actionLabel: "Request access / open folder ↗"
    },
{
      "title": "ROS & Redox Phenotyping · Microplate Reader",
      "url": "protocols/plate-reader-redox-phenotyping.html",
      "description": "96-well methods for H₂O₂, oxidative damage, antioxidant enzymes and redox metabolites in maize and wheat leaves and roots.",
      "category": "Public SOP · Microplate assays",
      "version": "SOP-RDX-02 · v2.0",
      "updated": "29 September 2026",
      "requirements": "Research-use protocol. Check assay-specific wavelengths, plate compatibility and local matrix validation. Includes absorbance and fluorescence methods; not every ROS assay transfers to a plate reader.",
      "citation": "Ghotbi, M. (2026). Plate-Reader Redox Phenotyping. SOP-RDX-02, v2.0.",
      "downloadUrl": "assets/protocols/SOP-RDX-02_Plate-Reader-Redox-Phenotyping_v2.0.pdf"
},
    {
      title: "Maize & Wheat Redox Phenotyping",
      url: "protocols/maize-wheat-redox-phenotyping.html",
      description: "Bench protocols for ROS localisation, H\u2082O\u2082 quantification, oxidative damage, antioxidant buffering and recovery phenotyping in maize and wheat.",
      category: "Plant redox phenotyping",
      version: "SOP-RDX-01",
      updated: "22 September 2026",
      requirements: "Research-use protocol. Conditions marked as pilot should be validated for the local tissue, instrument and experimental system. Follow institutional safety procedures and current SDS guidance.",
      citation: "Ghotbi, M. (2026). Maize & Wheat Redox Phenotyping. Standard Operating Procedure SOP-RDX-01. https://mghotbi.github.io/protocols/maize-wheat-redox-phenotyping.html",
      downloadUrl: "assets/protocols/SOP-RDX-01_Maize-Wheat-Redox-Phenotyping.pdf"
    }
  ],
  pipelines: [
    {
      title: "Gene-level RNA-seq, raw reads to differential expression",
      url: "https://mghotbi.github.io/RNA-seq-workflow/",
      description: "An end-to-end transcriptomics workflow: salmon quantification, tximeta import and DESeq2 testing, with the upstream read processing implemented in Snakemake. Documents the bench steps as well as the analysis, and runs start to finish on a packaged example dataset before you point it at your own data.",
      category: "Transcriptomics \u00b7 Snakemake pipeline & R package",
      version: "rnaseqWorkflow \u00b7 v0.1.0",
      updated: "3 December 2026",
      requirements: "R \u2265 4.3 with Bioconductor \u2265 3.18. The worked example uses the public airway dataset, so nothing needs downloading to run it; set params$source to analyse your own salmon output instead. The upstream pipeline additionally needs conda, and a decoy-aware human index needs roughly 16 GB of RAM to build.",
      citation: "Ghotbi, M. (2026). rnaseqWorkflow: gene-level RNA-seq from raw reads to differential expression. https://mghotbi.github.io/RNA-seq-workflow/ \u2014 adapted from the Bioconductor rnaseqGene workflow by Love, M. I., Anders, S., Kim, V. & Huber, W.",
      actionLabel: "Open the workflow \u2197"
    },
    {
  "title": "QIIME-compatible databases & sequencing resources",
  "url": "https://github.com/mghotbi/QIIME-compatible-database",
  "description": "A curated collection of amplicon primers, QIIME 2 reference artifacts, Hackflex guidance and shotgun-metagenomics database resources for soil–plant–microbe research.",
  "category": "Reference databases & analysis resources",
  "actionLabel": "Explore databases & guidance ↗"
},
    {
      title: "The GhotbiLab workflow collection",
      url: "https://github.com/GhotbiLab",
      description: "Explore available analysis pipelines, scripts and accompanying documentation in the GhotbiLab GitHub collection. Public repositories can be browsed directly; availability varies by project.",
      category: "Code & computational workflows",
      actionLabel: "Browse available repositories ↗"
    }
  ]
};

// DISPLAY LOGIC — no changes needed below this line.
function validResourceUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:", "file:"].includes(url.protocol);
  } catch {
    return false;
  }
}
function isInternalUrl(value) {
  try { return new URL(value, window.location.href).origin === window.location.origin; }
  catch { return false; }
}
function resourceElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
function renderResources(elementId, entries, kind) {
  const container = document.getElementById(elementId);
  if (!container) return;
  const published = entries.filter(entry => validResourceUrl(entry.url));
  if (!published.length) return;
  const fragment = document.createDocumentFragment();
  for (const entry of published) {
    const card = resourceElement("article", "resource-entry");
    if (entry.category) card.append(resourceElement("span", "resource-type", entry.category));
    card.append(resourceElement("h4", "", entry.title || (kind === "protocol" ? "Protocol" : "Pipeline")));
    if (entry.description) card.append(resourceElement("p", "", entry.description));
    const metadata = resourceElement("dl", "resource-meta");
    for (const [label, value] of [["Version", entry.version], ["Updated", entry.updated]]) {
      if (!value) continue;
      const group = resourceElement("div");
      group.append(resourceElement("dt", "", label), resourceElement("dd", "", value));
      metadata.append(group);
    }
    if (metadata.childNodes.length) card.append(metadata);
    if (entry.requirements || entry.citation) {
      const details = resourceElement("details");
      details.append(resourceElement("summary", "", "Requirements & citation"));
      if (entry.requirements) details.append(resourceElement("p", "", entry.requirements));
      if (entry.citation) details.append(resourceElement("p", "", entry.citation));
      card.append(details);
    }
    const internal = isInternalUrl(entry.url);
    const noun = kind === "protocol" ? "protocol" : "pipeline";
    const link = resourceElement("a", "resource-action", entry.actionLabel || (internal ? `Explore ${noun} →` : `View ${noun} ↗`));
    link.href = entry.url;
    card.append(link);
    if (validResourceUrl(entry.downloadUrl)) {
      const isPdf = /\.pdf($|[?#])/i.test(entry.downloadUrl);
      const download = resourceElement("a", "resource-secondary", isPdf ? "Download SOP ↓" : "Supporting files ↗");
      download.href = entry.downloadUrl;
      if (isPdf && isInternalUrl(entry.downloadUrl)) download.setAttribute("download", "");
      card.append(download);
    }
    fragment.append(card);
  }
  container.replaceChildren(fragment);
}
renderResources("protocol-links", researchResources.protocols, "protocol");
renderResources("pipeline-links", researchResources.pipelines, "pipeline");

