(function (root) {
  "use strict";

  const tutorials = [
    {
      id: "pymol", toolId: "pymol-open-source", title: "PyMOL: from a PDB file to a publication-ready binding-site view",
      area: "Visualization", subsection: "Molecular and protein visualization", level: "Beginner", duration: "25–40 min", featured: true,
      summary: "Fetch structures, align proteins, identify the correct ligand, inspect the pocket, display candidate polar contacts and export a reusable session/image.",
      intro: "PyMOL is a molecular graphics environment, not an automatic interaction classifier. This guide starts with a ligand-bound PDB structure and builds a clean, reproducible view. Replace the example PDB ID, chain, ligand residue name and residue number with those from your own structure.",
      prerequisites: ["PyMOL Open-Source installed (this ChemIsFree entry refers to the open-source build, not the separately licensed commercial bundle).", "A four-character RCSB PDB ID, or a local PDB/mmCIF file. A ligand-bound experimental structure is ideal for this walkthrough."],
      steps: [
        { title: "Install and open PyMOL", text: "Use the official PyMOL Open-Source build. On a Conda installation, create an isolated environment and install the conda-forge package. Launch PyMOL and make sure the command line is visible (Display → GUI or the command-line panel, depending on the build)." },
        { title: "Fetch a structure from the PDB", text: "Use the RCSB PDB ID. PyMOL fetches the coordinate file and creates an object. For production analysis, first inspect the RCSB entry page to confirm species, construct, biological assembly, ligand and experimental method. A downloaded asymmetric unit is not always the biologically relevant assembly." },
        { title: "Set a clean protein representation", text: "Hide the default representation, show the protein as a cartoon, colour it, and keep the ligand visible as sticks. Keep waters, ions, metals and cofactors until you have decided whether they matter for this binding site; do not strip them automatically." },
        { title: "Align two structures", text: "Fetch or load a reference and a mobile structure. PyMOL's align command performs sequence-guided structural superposition and works well for clearly related sequences. Use super or cealign when sequence identity is lower or you need a structure-led fit. Check which chains/domains are being aligned; a whole-protein RMSD can be misleading if domains move." },
        { title: "Identify and select the ligand", text: "Start by displaying organic non-solvent residues, then read the RCSB ligand/chemical-component information or inspect the object. Select the exact ligand by residue name, chain and residue number. Do not leave a broad organic selection active if the structure contains a cofactor, buffer molecule or more than one ligand." },
        { title: "Inspect the pocket and contacts", text: "Select residues within a radius of the ligand and display their side chains. PyMOL can draw distance-based polar-contact overlays; those are geometry-based candidate contacts, not a fully typed interaction report. Use PLIP for donor/acceptor, hydrophobic, aromatic, salt-bridge and other typed interaction assignments, then inspect important contacts manually." },
        { title: "Save the session and export a figure", text: "Save a .pse session to preserve objects, selections, representations and the camera. Export a high-resolution PNG after checking labels, clipping, atom colours and whether the full ligand/pocket is visible." }
      ],
      codes: [
        { title: "Install the open-source build (Conda)", lang: "bash", code: "conda create -n pymol-open python=3.11 -y\nconda activate pymol-open\nconda install -c conda-forge pymol-open-source -y\npymol", note: "The package name is pymol-open-source. The separate PyMOL bundle distributed from pymol.org has different packaging/licensing; use the ChemIsFree tool profile to identify the open-source project." },
        { title: "Fetch a PDB entry and set the protein view", lang: "pymol", code: "# Replace 4hhb with your four-character RCSB PDB ID\nfetch 4hhb, complex, async=0\nhide everything\nshow cartoon, complex and polymer.protein\ncolor slate, complex and polymer.protein\nbg_color white\nset cartoon_transparency, 0.15, complex\norient complex and polymer.protein", note: "PyMOL fetch downloads the coordinate file. For a specific chain, you can select it after fetch (for example: chain A). Check the biological assembly on RCSB before interpreting the chain arrangement." },
        { title: "Align a mobile protein to a reference", lang: "pymol", code: "# Load two structures; replace IDs and chain selections\nfetch 1abc, reference, async=0\nfetch 2def, mobile, async=0\n\n# Sequence-guided fit for related proteins\nalign (mobile and polymer.protein and name CA), (reference and polymer.protein and name CA), object=ca_alignment\n\n# For more divergent structures, try a structure-based fit instead:\n# cealign (reference and polymer.protein), (mobile and polymer.protein)", note: "align takes mobile first, target second. cealign uses the reverse order: target first, mobile second. Inspect the fitted regions and the returned RMSD; do not compare RMSDs from different atom selections as if they were identical metrics." },
        { title: "Select the exact ligand and binding-site residues", lang: "pymol", code: "# Inspect candidate small molecules first\nselect organic_candidates, complex and organic and not solvent\nshow sticks, organic_candidates\n\n# Replace ATP / A / 501 with the actual ligand residue, chain and residue number\nselect ligand, complex and resn ATP and chain A and resi 501\nhide sticks, organic_candidates\nshow sticks, ligand\ncolor tv_orange, ligand and elem C\nset stick_radius, 0.18\n\n# Residues within 4 Å of the ligand\nselect pocket, byres (complex and polymer.protein within 4.0 of ligand)\nshow sticks, pocket\ncolor palegreen, pocket\nzoom ligand, 8", note: "A broad organic selection is only an inspection aid. Confirm the three identifiers (resn, chain, resi) from the actual structure. If no ligand is present, you are looking at an apo structure and must not invent a co-crystallised ligand." },
        { title: "Show candidate polar contacts and export", lang: "pymol", code: "# Add hydrogens for a first-pass geometric view (check chemistry elsewhere)\nh_add (complex and (polymer.protein or organic))\n\n# PyMOL mode=2 displays polar contact distances within the cutoff\ndelete polar_contacts\ndistance polar_contacts, (complex and polymer.protein), ligand, 3.6, mode=2\nset dash_color, marine, polar_contacts\nset dash_width, 2\nhide labels, polar_contacts\n\n# Optional aromatic interaction geometry\n# distance aromatic_contacts, (complex and polymer.protein), ligand, 5.5, mode=5\n\n# Save a session and an image\nsave binding_site_session.pse\nray 1800, 1300\npng binding_site.png, dpi=300", note: "The distance mode is a visual geometry filter, not an automatic hydrogen-bond validation. For typed interactions, upload the complex to PLIP or process a validated pose set with ProLIF. The delete command clears an older overlay before drawing the new one." }
      ],
      tips: ["Use a ligand-bound experimental structure when possible; AlphaFold models do not contain experimentally observed ligand poses by default.", "Never assume the first organic residue is the ligand. PDB files can contain inhibitors, cofactors, detergents, buffer molecules and crystallisation additives.", "Keep the original downloaded file unchanged. Make a separate prepared object/file for docking or simulation.", "For interactions, a short distance alone is not proof of a hydrogen bond; check atom chemistry, protonation and geometry."],
      links: [
        { title: "PyMOL command reference", url: "https://pymol.org/pymol-command-reference/" },
        { title: "PyMOL download and installation", url: "https://www.pymol.org/" },
        { title: "RCSB PDB search and browse", url: "https://www.rcsb.org/" },
        { title: "PLIP interaction profiler", url: "https://plip-tool.biotec.tu-dresden.de/plip-web/plip/index" }
      ]
    },
    {
      id: "datawarrior", toolId: "datawarrior", title: "DataWarrior: import, curate and explore chemical data",
      area: "Cheminformatics", subsection: "SAR and compound analysis workflows", level: "Beginner", duration: "30–45 min", featured: true,
      summary: "Import a ChEMBL export, inspect structures and activity data, calculate descriptors, filter analogues, visualise SAR and export a clean dataset.",
      intro: "DataWarrior combines a chemical structure table with interactive filters, charts and cheminformatics. It is an excellent first stop between raw database downloads and more specialised modelling tools.",
      prerequisites: ["Install the latest DataWarrior version for Windows, macOS or Linux.", "Prepare a CSV, TSV or SDF with stable compound IDs and, ideally, canonical SMILES plus assay metadata."],
      steps: [
        { title: "Install and open a dataset", text: "Download the official installer for your operating system. Open a CSV/TSV, SDF or a native .dwar file. DataWarrior analyses the columns and identifies numerical, categorical and chemical-structure fields." },
        { title: "Retrieve target-linked activity from ChEMBL", text: "Use Database → Search ChEMBL database. Search by target name, gene/accession or ChEMBL target ID. Confirm organism and target type before selecting activities. Export identifiers, structures, endpoint values/units, relations, assay IDs/types and source records." },
        { title: "Check data integrity before SAR", text: "Inspect missing structures, repeated observations, units, censored relations (<, >, ~), assay type and target construct. Keep IC50, Ki, Kd and EC50 in separate endpoint groups unless a justified analysis explicitly models them together." },
        { title: "Calculate properties and filter structures", text: "Use Chemistry → From Chemical Structure to calculate descriptors. Add a structure filter to draw a substructure or a reference molecule for similarity filtering. Use numeric sliders and category filters to narrow by endpoint, molecular weight, lipophilicity or assay type." },
        { title: "Explore SAR and chemical space", text: "Create scatter plots (for example, potency against molecular weight or cLogP), colour by scaffold/assay, and inspect outliers. Use PCA or other supported multivariate analysis for an overview; standardise descriptors and choose sensible variables before interpreting a chemical-space plot." },
        { title: "Save a native project and export", text: "Save a .dwar file to preserve filters, views and analysis settings. Export CSV for tabular modelling and SDF for chemical structures. Keep the untouched raw database export separately." }
      ],
      codes: [
        { title: "Suggested minimum CSV columns", lang: "csv", code: "compound_id,canonical_smiles,standard_type,standard_relation,standard_value,standard_units,pchembl_value,target_chembl_id,target_organism,assay_chembl_id,assay_type,assay_description,document_chembl_id,source", note: "This is a suggested portable schema, not a required DataWarrior import format. The CSV should preserve one row per measurement rather than silently collapsing assay observations." }
      ],
      tips: ["Use .dwar as your analysis project and export CSV/SDF as exchange formats.", "A similarity score depends on the selected molecular descriptor; do not interpret all similarity measures as equivalent.", "PCA and clustering are exploratory. They do not prove a mechanistic SAR relationship.", "Preserve the original assay endpoint and relation when filtering or plotting activity."],
      links: [
        { title: "DataWarrior download (official)", url: "https://openmolecules.org/datawarrior/download.html" },
        { title: "DataWarrior user manual", url: "https://openmolecules.org/help/basics.html" },
        { title: "Importing data", url: "https://openmolecules.org/help/import.html" },
        { title: "ChEMBL database access", url: "https://openmolecules.org/help/databases.html" },
        { title: "Structure filters and similarity", url: "https://openmolecules.org/help/similarity.html" }
      ]
    },
    {
      id: "catalist", toolId: "catalist", title: "CataList: build a searchable reagent and compound inventory",
      area: "Organization", subsection: "Chemical inventory and compound data", level: "Beginner", duration: "20–30 min", featured: true,
      summary: "Import a stock spreadsheet, resolve names/CAS/SMILES, inspect structures, calculate properties, search the inventory and export useful formats.",
      intro: "CataList is a desktop chemical-inventory and cheminformatics application. It is especially useful for turning a plain reagent spreadsheet into a searchable structure-aware catalogue. It is not a replacement for a regulated LIMS or a complete stock-control audit trail.",
      prerequisites: ["The official v1.0.0 GitHub release currently lists a Windows executable (CataList.exe). Check the release page for future platform-specific builds.", "Prepare an inventory spreadsheet with one row per reagent and stable internal IDs."],
      steps: [
        { title: "Download and launch", text: "Download CataList.exe from the official GitHub release and run it on Windows. The repository also contains the user guide and example CSV. Review the project README for the application’s data-handling notes before adding confidential laboratory records." },
        { title: "Prepare your inventory columns", text: "Include stable internal ID, reagent name, CAS number, SMILES (where available), supplier, catalogue number, lot/batch, amount, unit, storage location, expiry/retest date and SDS reference. Keep fields that CataList does not manage in the source workbook so you do not lose operational information." },
        { title: "Import and map columns", text: "Click Import and select CSV, XLS/XLSX, SDF or SMILES. When importing a spreadsheet, map source columns to the corresponding CataList fields (for example, Product Name → Name). Check rows with missing or ambiguous identity information." },
        { title: "Resolve structures carefully", text: "CataList can use Name, CAS or SMILES to generate structure records and can query public services for missing identifiers. Review each match before approving updates; common names and salts can resolve ambiguously." },
        { title: "Calculate properties and search", text: "Use Calculate Properties to add molecular weight, LogP, TPSA, HBD, HBA and rotatable bonds. Filter by text, chemical category or missing information. Use Structure Search for exact, substructure or similarity queries across the inventory." },
        { title: "Export and back up", text: "Export XLSX for a human-readable catalogue, and SDF/SMILES for downstream computational tools. Keep a dated backup of the source inventory and a separate export; verify whether any custom columns survive your import/export round-trip." }
      ],
      codes: [
        { title: "Suggested inventory template", lang: "csv", code: "internal_id,reagent_name,CAS,SMILES,supplier,catalogue_number,lot_batch,amount,unit,storage_location,expiry_retest_date,sds_reference\nR-0001,Example compound,50-00-0,,Supplier A,CAT-001,LOT-24A,500,mg,Freezer A / Box 3,2027-06-30,sds/example.pdf", note: "The example row is illustrative only. Confirm all identifiers and the physical stock quantity against the container and laboratory records." }
      ],
      tips: ["CataList is excellent for chemical identity and structure-aware search; preserve supplier, lot, quantity and storage information in your validated inventory process.", "Name/CAS resolution can query external public databases. Do not assume all operations are offline.", "The published v1.0.0 release is a Windows executable; do not imply that a macOS/Linux build is currently available until the project publishes one."],
      links: [
        { title: "Download CataList.exe", url: "https://github.com/DionysisKampasis/CataList/releases/download/v1.0.0/CataList.exe" },
        { title: "CataList release page", url: "https://github.com/DionysisKampasis/CataList/releases/tag/v1.0.0" },
        { title: "CataList README and user guide", url: "https://github.com/DionysisKampasis/CataList/blob/master/README.md" }
      ]
    },
    {
      id: "rcsb-pdb", toolId: "rcsb-pdb", title: "RCSB PDB: find target structures and co-crystallised ligands",
      area: "Protein Structures", subsection: "Experimental structure archives and validation", level: "Beginner", duration: "20–30 min", featured: true,
      summary: "Search a protein target, compare experimental structures, locate ligand-bound complexes, download mmCIF and carry the structure into PyMOL, pocket analysis and docking.",
      intro: "The Protein Data Bank is a crucial bridge between target identification and structure-based discovery. It is not a target-prediction engine: it provides experimentally determined macromolecular structures and associated metadata, including bound ligands when available. RCSB also indexes computed structure models, which must be distinguished from experimental PDB entries.",
      prerequisites: ["A target name, gene symbol, UniProt accession or protein sequence.", "A browser. PyMOL is useful for the downstream structure inspection but is not required for the initial search."],
      steps: [
        { title: "Search by target or sequence", text: "Use the RCSB Basic Search for a protein/gene name, accession, ligand or keyword. For a less specific name, use Advanced Search and filter by organism, polymer entity, experimental method or sequence similarity. RCSB also provides sequence-similarity search." },
        { title: "Separate experimental structures from computed models", text: "Check whether the result is an experimental PDB entry or a computed structure model. RCSB can show computed models from AlphaFold DB and ModelArchive when Include CSMs is enabled; keep this provenance explicit in your notes." },
        { title: "Choose the right structure", text: "Inspect organism, construct, mutations, chain coverage, method, resolution (for X-ray structures), validation report, biological assembly and missing residues. Prefer ligand-bound structures relevant to your target state when possible." },
        { title: "Find the ligand and binding site", text: "Open the Ligands section or chemical-component details. Record the ligand component ID, chain, residue number, covalent/non-covalent status and any metal/cofactor/water context. A bound ligand provides a useful structural anchor and a way to define the docking box." },
        { title: "Download coordinates and related files", text: "Download PDBx/mmCIF for modern coordinate handling; legacy PDB is available for some entries but is being superseded. Download the biological assembly when needed, plus validation reports and ligand chemical-component files where useful." },
        { title: "Pass the structure downstream", text: "Fetch the PDB ID in PyMOL or load the downloaded mmCIF. Select the relevant chain and co-crystallised ligand, inspect the pocket, and pass the same coordinate frame to pocket detection or docking. Record the PDB ID, revision/date, assembly, chain, ligand and citation." }
      ],
      codes: [
        { title: "Download a PDBx/mmCIF file directly", lang: "bash", code: "# Replace 4hhb with your PDB entry ID\ncurl -L https://files.rcsb.org/download/4hhb.cif -o 4hhb.cif\n\n# Compressed version\ncurl -L https://files.rcsb.org/download/4hhb.cif.gz -o 4hhb.cif.gz", note: "PDBx/mmCIF is the recommended general download format. Biological assembly files use an assembly-specific filename; download the assembly from the entry page when that is the structure you need." },
        { title: "Open the downloaded structure in PyMOL", lang: "pymol", code: "load 4hhb.cif, complex\nshow cartoon, complex and polymer.protein\ncolor slate, complex and polymer.protein\nselect ligand_candidates, complex and organic and not solvent\nshow sticks, ligand_candidates\nzoom complex", note: "Do not interpret every organic component as the primary ligand. Inspect the RCSB ligand list and select the exact component, chain and residue." }
      ],
      tips: ["PDB is an archive of structures, not a target-prediction service. Pair it with target-evidence resources such as Open Targets/canSAR and ligand-based predictors.", "A structure with the best nominal resolution is not necessarily the best docking template; ligand state, construct, pocket integrity and biological assembly matter.", "Use the biological assembly when oligomerisation or an interface contributes to the binding site.", "Keep experimental structures and computed models in separate evidence categories."],
      links: [
        { title: "RCSB PDB", url: "https://www.rcsb.org/" },
        { title: "Basic search guide", url: "https://www2.rcsb.org/docs/search-and-browse/basic-search" },
        { title: "Search and browse overview", url: "https://www.rcsb.org/docs/search-and-browse/overview-search-and-browse" },
        { title: "File download services", url: "https://www.rcsb.org/docs/programmatic-access/file-download-services" },
        { title: "Sequence similarity search", url: "https://www.rcsb.org/search/sequence" }
      ]
    },
    {
      id: "cansar", toolId: "assayer-cansar", title: "canSAR: assess a target before committing to a programme",
      area: "Target Identification", subsection: "Target evidence and biological context", level: "Beginner", duration: "15–25 min",
      summary: "Build a target evidence sheet using structural coverage, known chemistry, druggability, clinical precedent and safety context.",
      intro: "canSAR is designed for drug-discovery target assessment. Use it to build a concise evidence dossier, not to replace primary literature or experimental validation.",
      prerequisites: ["A protein/gene name or accession; confirm the species and isoform before recording conclusions."],
      steps: [
        { title: "Open the target assessment", text: "Search the target by gene symbol, protein name or accession. Check the returned identity and organism before using the target page." },
        { title: "Review biological context", text: "Inspect disease/phenotype context, expression and biological evidence where available. Record the underlying source studies rather than copying a single summary score." },
        { title: "Review druggability and structures", text: "Check structural coverage, predicted/known pockets, known ligands and whether there are experimental ligand-bound structures. Follow promising structures through to RCSB PDB for the entry-level metadata and coordinates." },
        { title: "Review chemistry and clinical precedent", text: "Inspect known compounds, patents, development/clinical information and safety signals. Distinguish tool-indexed evidence from confirmed pharmacological activity." },
        { title: "Create a target decision memo", text: "Summarise the rationale, tractability, available structures/ligands, known liabilities and unresolved questions. Use explicit criteria to compare targets rather than relying on one aggregated rating." }
      ],
      tips: ["A target with many ligands may have more historical research, not necessarily better therapeutic potential.", "Separate evidence for disease association from evidence that modulating the target changes disease biology.", "Link each candidate structure to its RCSB PDB ID and record whether it is experimental or predicted."],
      links: [{ title: "canSAR", url: "https://cansar.ai" }]
    },
    {
      id: "swiss-target-prediction", toolId: "assayer-swisstargetprediction", title: "SwissTargetPrediction: generate ligand-based target hypotheses",
      area: "Target Identification", subsection: "Ligand-based target prediction", level: "Beginner", duration: "15–20 min",
      summary: "Submit a standardised molecule, select the organism, interpret ranked predictions and validate plausible targets with independent resources and structures.",
      intro: "SwissTargetPrediction estimates likely protein targets from similarity to compounds with known bioactivity. The results are prioritisation hypotheses, not evidence that the submitted compound binds or modulates a target.",
      prerequisites: ["A valid SMILES or supported chemical structure.", "A clearly selected organism and a recorded compound standardisation policy."],
      steps: [
        { title: "Standardise the query structure", text: "Check aromaticity, formal charges, stereochemistry, salts and tautomer representation. Preserve the submitted/original record and the version used for prediction." },
        { title: "Submit the molecule", text: "Paste SMILES or draw/upload the compound according to the current web interface. Select the relevant species and submit. Save the date and the exact query structure." },
        { title: "Interpret the ranked targets", text: "Review target names, target classes and probability/ranking fields. Do not compare raw scores directly with SEA, PharmMapper or other services; their scoring definitions and training sets differ." },
        { title: "Resolve target identities", text: "Map shortlisted names to UniProt accessions and confirm species/isoform. Check the predictions against ChEMBL, canSAR, Open Targets and primary literature." },
        { title: "Find structures for promising targets", text: "Search RCSB PDB by target name, gene symbol, accession or sequence. Look for experimental ligand-bound structures and record co-crystallised ligands, chain, construct, assembly and validation information. This provides a structural starting point for pocket analysis and docking." }
      ],
      tips: ["Do not interpret a high rank as a measured binding affinity or functional effect.", "Run orthogonal predictions only as complementary evidence; do not average scores from unrelated methods.", "RCSB PDB is used downstream to find target structures and structural ligand context, not to predict the target of your query molecule."],
      links: [
        { title: "SwissTargetPrediction", url: "https://www.swisstargetprediction.ch" },
        { title: "ChEMBL", url: "https://www.ebi.ac.uk/chembl/" },
        { title: "RCSB PDB", url: "https://www.rcsb.org/" },
        { title: "UniProt", url: "https://www.uniprot.org/" }
      ]
    },
    {
      id: "chembl", toolId: "chembl", title: "ChEMBL: retrieve bioactivity and target-linked compound data",
      area: "Libraries & Datasets", subsection: "Bioactivity and target databases", level: "Beginner", duration: "20–30 min",
      summary: "Find the correct target record, retrieve activity observations, retain assay provenance and export structures for SAR/QSAR.",
      intro: "ChEMBL is a curated bioactivity resource. A careful export should retain one row per measurement and all identifiers needed to trace the assay and original source.",
      prerequisites: ["A target name, gene symbol, UniProt accession or ChEMBL target ID."],
      steps: [
        { title: "Resolve the target", text: "Search by target name or accession. Confirm organism, target type (for example, single protein versus complex), target components and the construct context before exporting." },
        { title: "Choose endpoints deliberately", text: "Select the relevant standard_type values (IC50, Ki, Kd, EC50 or others) and preserve each type separately. Keep the standard_relation, value and units." },
        { title: "Export provenance", text: "Retain compound ID and canonical SMILES, target ID and organism, assay ID/type/description, source document ID, validity comments and duplicate flags." },
        { title: "Curate in DataWarrior", text: "Import the CSV/SDF, inspect missing structures and duplicates, apply endpoint-specific filters, and make SAR/chemical-space views. Keep an untouched ChEMBL export." },
        { title: "Link activity evidence to structures", text: "Use RCSB PDB to find experimental structures of the target and co-crystallised ligands. The PDB ligand and ChEMBL compounds are complementary sources: do not assume they are identical without checking chemical identity and stereochemistry." }
      ],
      codes: [{ title: "A target-activity export checklist", lang: "text", code: "compound_chembl_id,canonical_smiles,target_chembl_id,target_organism,standard_type,standard_relation,standard_value,standard_units,pchembl_value,assay_chembl_id,assay_type,assay_description,document_chembl_id,data_validity_comment,potential_duplicate", note: "Keep one row per observation. Do not collapse repeated measurements until you have defined an assay/endpoint-aware aggregation policy." }],
      tips: ["IC50, Ki, Kd and EC50 are not interchangeable.", "Censored values (<, >, approximately) are not exact measurements.", "Activity-record counts are not counts of unique molecules.", "Keep target species and assay construct metadata."],
      links: [
        { title: "ChEMBL", url: "https://www.ebi.ac.uk/chembl/" },
        { title: "ChEMBL web services", url: "https://chembl.gitbook.io/chembl-interface-documentation/web-services/chembl-data-web-services" },
        { title: "DataWarrior ChEMBL access", url: "https://openmolecules.org/help/databases.html" },
        { title: "RCSB PDB", url: "https://www.rcsb.org/" }
      ]
    },
    {
      id: "open-targets", toolId: "open-targets", title: "Open Targets Platform: evaluate target–disease evidence",
      area: "Target Identification", subsection: "Target and disease evidence databases", level: "Beginner", duration: "15–25 min",
      summary: "Explore evidence linking a target to disease, inspect evidence types and sources, and create a defensible target shortlist.",
      intro: "Open Targets integrates diverse target–disease evidence. The overall association score is a way to navigate evidence, not a substitute for inspecting the underlying support.",
      prerequisites: ["A disease term, phenotype or target symbol."],
      steps: [
        { title: "Search disease or target", text: "Search by disease/phenotype or target. Resolve synonyms and check the exact ontology/target identity." },
        { title: "Inspect evidence categories", text: "Open the association and inspect genetics, somatic mutations, known drugs, expression, pathways and other evidence types that contribute to it." },
        { title: "Trace high-impact evidence", text: "Open the underlying studies and record their population, model, method and limitations. Separate human genetic support from cell/animal model evidence." },
        { title: "Cross-check target tractability", text: "Use canSAR for druggability, ChEMBL for known chemistry, UniProt for protein identity and RCSB PDB for experimental structure/ligand coverage." },
        { title: "Create a prioritisation table", text: "Record target accession, disease, evidence categories, source studies, known ligands, available structures and key uncertainties." }
      ],
      tips: ["A strong association does not identify whether activation or inhibition is the desired pharmacology.", "Beware of evidence circularity where the same curated drug/target relationships contribute to multiple data sources."],
      links: [{ title: "Open Targets Platform", url: "https://platform.opentargets.org/" }, { title: "Open Targets documentation", url: "https://platform-docs.opentargets.org/" }]
    },
    {
      id: "alphafold-db", toolId: "alphafold-protein-structure-database", title: "AlphaFold Protein Structure Database: use predicted structures responsibly",
      area: "Protein Structures", subsection: "Predicted and comparative protein resources", level: "Beginner", duration: "15–20 min",
      summary: "Retrieve a predicted protein structure, interpret confidence information and decide whether it is suitable for the next modelling step.",
      intro: "AlphaFold DB is useful when an experimental structure is unavailable or incomplete. A predicted monomer model is not a ligand-bound experimental complex and should be treated accordingly.",
      prerequisites: ["A UniProt accession or protein name resolved to a canonical accession."],
      steps: [
        { title: "Find the protein", text: "Search AlphaFold DB by UniProt accession. Check the species, protein name, sequence length and model version." },
        { title: "Inspect confidence", text: "Review pLDDT/confidence colouring and available predicted aligned error information. Low-confidence loops and linkers should not be treated as rigid, well-resolved coordinates." },
        { title: "Download coordinates", text: "Download the model as a PDB or mmCIF file and record its version/date. Preserve the original file unchanged." },
        { title: "Compare with experimental PDB entries", text: "Search RCSB PDB for experimental structures, domain structures, homologues and ligand-bound states. Align relevant structures before transferring a ligand or pocket hypothesis." },
        { title: "Prepare only after review", text: "Inspect missing regions, domain orientation, oligomeric state, cofactors, disulfides and pocket plausibility. Use the model for hypothesis generation, not as proof of ligand binding." }
      ],
      tips: ["High local confidence does not prove the relative orientation of domains; inspect PAE where available.", "Do not dock blindly into every geometrically visible cavity in a predicted model.", "For target-state questions, an experimental ligand-bound structure can be more informative than a high-confidence apo model."],
      links: [{ title: "AlphaFold Protein Structure Database", url: "https://alphafold.ebi.ac.uk/" }, { title: "RCSB PDB", url: "https://www.rcsb.org/" }]
    },
    {
      id: "rfdiffusion", toolId: "assayer-rfdiffusion", title: "RFdiffusion: understand a structure-design run",
      area: "Protein Structures", subsection: "Protein, antibody and peptide design", level: "Intermediate", duration: "30–60 min",
      summary: "Prepare a target structure, define a design task and assess generated backbones without mistaking design scores for experimental function.",
      intro: "RFdiffusion is a structure-generation method for protein design tasks. The exact setup depends on the task (unconditional generation, motif scaffolding, binder/interface design) and the model weights and environment.",
      prerequisites: ["A Linux-capable GPU environment is strongly recommended.", "A clean target structure or fixed motif, with chain/residue numbering and biological context documented.", "Model weights and dependencies obtained according to the official project instructions."],
      steps: [
        { title: "Define the design question", text: "Decide whether you are generating a new backbone, scaffolding a motif, redesigning an interface or exploring a binder. Do not use one configuration for all these tasks." },
        { title: "Prepare the input structure", text: "Check chain IDs, residue numbering, missing atoms, disulfides, cofactors and the target biological assembly. Record which residues/motifs must remain fixed." },
        { title: "Set constraints and run a small batch", text: "Follow the official repository for model weights, environment, contig definitions and task-specific flags. Start with a small run to verify that the input and constraints are interpreted as intended." },
        { title: "Filter generated structures", text: "Check backbone geometry, clashes, motif preservation, interface plausibility and sequence-design compatibility. Cluster the output to avoid selecting many near-identical designs." },
        { title: "Evaluate independently", text: "Use independent structure prediction/complex modelling and confidence metrics, followed by developability and experimental expression/binding/functional testing." }
      ],
      tips: ["The Git repository alone may not include all weights/checkpoints; follow the current model download instructions.", "A generated binder or scaffold is a hypothesis, not a validated protein.", "Preserve random seeds, config files, rejected candidates and rejection reasons."],
      links: [{ title: "RFdiffusion repository", url: "https://github.com/RosettaCommons/RFdiffusion" }]
    },
    {
      id: "p2rank", toolId: "p2rank", title: "P2Rank / PrankWeb: predict and inspect ligand-binding pockets",
      area: "Binding Pockets", subsection: "Cavity and pocket detection", level: "Beginner", duration: "15–25 min",
      summary: "Upload a receptor, inspect ranked pockets and residues, download predictions and review them in PyMOL.",
      intro: "P2Rank is a machine-learning pocket predictor; fpocket offers a complementary geometric cavity-detection approach. A predicted pocket is a candidate site, not a validated binding site.",
      prerequisites: ["A protein structure (PDB or supported structure format).", "Preferably an experimental target structure with known ligand or relevant biological context."],
      steps: [
        { title: "Prepare the coordinate file", text: "Select the correct chain/assembly. Check unresolved residues, alternate locations, cofactors and metals. Save a separate preparation copy and keep the original." },
        { title: "Run PrankWeb", text: "Open PrankWeb, upload the PDB and submit the prediction. Review the ranked pockets and residue-level probabilities, not just the first-ranked pocket." },
        { title: "Download and visualise the result", text: "Download the pocket coordinates/residue information where available. Open the receptor and predicted pocket in PyMOL to check whether the site is accessible and structurally plausible." },
        { title: "Compare with complementary evidence", text: "Run fpocket or consult ProteinsPlus/DoGSiteScorer for an orthogonal view. Compare the predicted residues with known ligands, catalytic residues, sequence conservation, mutagenesis and literature." },
        { title: "Choose a docking site", text: "Record the pocket ID, residue list, coordinate frame, method/version and evidence supporting the selection. Define the docking box around the validated site or native ligand." }
      ],
      tips: ["Scores from different pocket tools are not directly comparable.", "The largest cavity is not necessarily the most druggable or biologically relevant.", "A cryptic pocket can require a suitable receptor conformation or ensemble."],
      links: [{ title: "PrankWeb", url: "https://prankweb.cz/" }, { title: "P2Rank repository and user guide", url: "https://github.com/rdk/p2rank" }, { title: "fpocket", url: "https://github.com/Discngine/fpocket" }]
    },
    {
      id: "gnina", toolId: "gnina", title: "GNINA: run a validated docking pilot",
      area: "Structure-Based", subsection: "Molecular docking and virtual screening", level: "Intermediate", duration: "30–60 min",
      summary: "Prepare receptor and ligands, define the search region from a native ligand, redock, inspect poses and export reproducible results.",
      intro: "GNINA combines Vina-derived docking with convolutional neural-network scoring. A docking score is a ranking heuristic, not an experimental binding free energy.",
      prerequisites: ["A prepared protein structure and ligand SDF.", "A ligand-bound structure is preferred so you can define the search region and run redocking.", "GNINA binary/build, with GPU support where appropriate."],
      steps: [
        { title: "Prepare the receptor", text: "Choose the correct chain and biological assembly. Review protonation, missing atoms, cofactors/metals, waters and alternate locations. Preserve the native ligand separately as the reference for the docking box." },
        { title: "Prepare ligands", text: "Standardise stereochemistry, tautomer/protonation state, bond orders and formal charges. Use Meeko or the engine-specific official preparation instructions. Keep a mapping from each ligand file to a stable compound ID." },
        { title: "Use the native ligand to define the box", text: "For a ligand-bound complex, GNINA can derive the docking box from a reference ligand with --autobox_ligand. This avoids inventing box coordinates, but you must ensure the reference ligand and receptor share the same coordinate frame." },
        { title: "Redock before screening", text: "Remove the native ligand from the receptor, prepare it independently, redock it and compare the selected pose with the experimental pose using suitable atom mapping. Inspect the overlay and important interactions." },
        { title: "Run a small screening pilot", text: "Dock a small chemically diverse subset first. Save output poses, logs, GNINA version, parameters, seed and receptor/ligand preparation files. Only scale up after reviewing the pilot." }
      ],
      codes: [{ title: "GNINA ligand-centred docking command", lang: "bash", code: "gnina -r receptor.pdb \\\n  -l ligands.sdf \\\n  --autobox_ligand native_ligand.sdf \\\n  -o docked.sdf.gz \\\n  --log gnina.log", note: "This follows the official GNINA usage example. receptor.pdb and native_ligand.sdf must be aligned; for an apo receptor, define a validated box explicitly using --center_x/y/z and --size_x/y/z." }],
      tips: ["GNINA CNNscore/CNNaffinity and Vina-like energy are different score fields; do not average raw scores across engines.", "Check the pose, stereochemistry, strain and clashes visually; do not rank exclusively by one score.", "Use a validated receptor state and document metal/cofactor treatment."],
      links: [{ title: "GNINA official repository and usage", url: "https://github.com/gnina/gnina" }, { title: "GNINA website", url: "https://gnina.github.io/gnina/" }, { title: "Meeko documentation", url: "https://meeko.readthedocs.io/" }]
    },
    {
      id: "plip", toolId: "plip-protein-ligand-interaction-profiler", title: "PLIP: generate a typed protein–ligand interaction report",
      area: "Structure-Based", subsection: "Interaction analysis and pose validation", level: "Beginner", duration: "15–25 min",
      summary: "Submit a ligand-bound complex, inspect hydrogen bonds, hydrophobic and aromatic contacts, salt bridges and metal coordination, then verify key interactions.",
      intro: "PLIP is a useful companion to PyMOL: it attempts to classify interactions using chemical and geometric rules and produces a structured report. The output still needs scientific inspection.",
      prerequisites: ["A ligand-bound PDB complex or a chemically valid docking pose with corresponding protein.", "Know the ligand residue/chain if the complex contains multiple small molecules."],
      steps: [
        { title: "Choose the right complex", text: "Start with a crystallographic complex for a known interaction pattern. If analysing docking, choose one pose and ensure the ligand is represented with correct atom types and bond orders." },
        { title: "Submit to the web server", text: "Open PLIP web server, upload the complex and select the relevant ligand where prompted. For repeated/batch analyses, consider the command-line version and store the version used." },
        { title: "Read the interaction report", text: "Review hydrogen bonds, hydrophobic contacts, pi-stacking, pi-cation interactions, salt bridges, water bridges and metal coordination where reported. Inspect residue IDs, distances and angles." },
        { title: "Verify in PyMOL", text: "Load the same complex, select the exact ligand and inspect important contacts. Check donor/acceptor identity, protonation, aromatic ring geometry, salt-bridge charge state and whether a water or cofactor mediates the contact." },
        { title: "Compare a ligand series", text: "Export reports or use the CLI for consistent processing. Compare interaction patterns across analogues while preserving compound ID, pose source, target chain and analysis settings." }
      ],
      tips: ["A distance-only display is not a chemically typed interaction report.", "Do not treat one interaction as proof of potency or a causal SAR explanation.", "Keep crystallographic interactions distinct from docking-derived hypotheses."],
      links: [{ title: "PLIP web server", url: "https://plip-tool.biotec.tu-dresden.de/plip-web/plip/index" }, { title: "PLIP source code", url: "https://github.com/pharmai/plip" }, { title: "PyMOL command reference", url: "https://pymol.org/pymol-command-reference/" }]
    },
    {
      id: "gromacs", toolId: "gromacs", title: "GROMACS: understand the stages of a protein–ligand MD workflow",
      area: "Molecular Dynamics", subsection: "Simulation engines and workflow automation", level: "Intermediate", duration: "45–90 min",
      summary: "Prepare a force-field-consistent system, minimise, equilibrate, run production and monitor a trajectory.",
      intro: "Molecular dynamics is a sampling workflow, not a longer version of docking. The ligand, protein, water and ion parameters must be compatible before simulation begins.",
      prerequisites: ["A chemically checked protein–ligand complex.", "A documented force-field plan covering protein, ligand, water and ions.", "GROMACS installed on Linux/macOS/Windows or an HPC environment; GPU is beneficial for larger systems."],
      steps: [
        { title: "Prepare and parameterise the system", text: "Resolve missing atoms/loops, termini, protonation, cofactors and metals. Generate ligand parameters with a compatible method (for example, a suitable Amber/ACPYPE workflow) and inspect atom types, charges and bonded terms." },
        { title: "Generate the protein topology", text: "Use pdb2gmx with a chosen force field and compatible water model. Review warnings and topology output; never force through unknown residues without a deliberate parameterisation plan." },
        { title: "Box, solvate and add ions", text: "Define periodic box size and shape, solvate with the water model specified by the force field, then add neutralising ions and the intended salt concentration." },
        { title: "Minimise and equilibrate", text: "Perform energy minimisation, then restrained equilibration (commonly NVT followed by NPT where justified). Inspect energy, temperature, pressure, density and restraint behaviour before production." },
        { title: "Run replicas and analyse", text: "Run independent replicas with recorded seeds. Inspect RMSD/RMSF, ligand pose stability, contacts, hydrogen bonds and relevant collective variables. A stable trajectory does not itself establish binding affinity." }
      ],
      codes: [{ title: "GROMACS command sequence (outline only)", lang: "bash", code: "# Example topology generation after compatible protein preparation\ngmx pdb2gmx -f protein_clean.pdb -o processed.gro -p topol.top\n\n# Define a periodic box (review padding and box type)\ngmx editconf -f processed.gro -o boxed.gro -c -d 1.0 -bt dodecahedron\n\n# Solvate using a water model compatible with the selected force field\ngmx solvate -cp boxed.gro -cs spc216.gro -o solvated.gro -p topol.top\n\n# Next: add ions with grompp/genion, minimise, equilibrate NVT/NPT,\n# then run production. Generate and review each .mdp file before use.", note: "This outline is not a complete simulation input set. The correct water file, force field, ion settings and topology depend on your selected parameterisation workflow. Follow the current manual." }],
      tips: ["Do not mix force-field families casually.", "A short MD run cannot prove a ligand binds or estimate a converged affinity.", "Archive .top/.itp files, coordinate files, .mdp inputs, logs, seeds and analysis scripts."],
      links: [{ title: "GROMACS website", url: "https://www.gromacs.org/" }, { title: "GROMACS current manual", url: "https://manual.gromacs.org/" }, { title: "ACPYPE", url: "https://github.com/alanwilter/acpype" }]
    },
    {
      id: "charmm-gui", toolId: "charmm-gui", title: "CHARMM-GUI: prepare a simulation system",
      area: "Molecular Dynamics", subsection: "System preparation and ligand parameterisation", level: "Intermediate", duration: "30–60 min",
      summary: "Use a guided web workflow to construct a solvated system and export engine-specific inputs after reviewing chemistry and parameter choices.",
      intro: "CHARMM-GUI streamlines system construction, but the output is only as sound as the molecular model and force-field choices supplied. This is a system-preparation tutorial, not a substitute for parameter validation.",
      prerequisites: ["Protein/complex coordinates and a chosen simulation objective.", "Ligand chemical identity, protonation and stereochemistry confirmed.", "Force-field compatibility checked for all system components."],
      steps: [
        { title: "Choose the appropriate builder", text: "Select the CHARMM-GUI module that matches the system (for example, solution system builder or ligand-related workflow). Do not select a membrane workflow unless the biological system requires a membrane." },
        { title: "Upload and inspect the structure", text: "Check chain IDs, missing residues, termini, disulfides, cofactors and ligands. Resolve ambiguities before submitting; automated repair cannot decide biological intent." },
        { title: "Define the solvent and ionic environment", text: "Select water model, periodic box, ion type/concentration and any constraints according to the scientific question and the chosen force field." },
        { title: "Generate engine-specific inputs", text: "Choose the downstream engine (such as GROMACS or NAMD) and download the complete package. Inspect topology, coordinate and parameter files; verify that the ligand and all non-standard residues are included." },
        { title: "Run a small validation stage", text: "Test energy minimisation and short equilibration before production. Resolve topology warnings and compare the resulting system composition with the intended model." }
      ],
      tips: ["For custom ligands, validate atom typing, charges and bonded terms independently.", "Keep the CHARMM-GUI job identifier and downloaded input package.", "Do not mix parameters from different force-field families without an explicit compatibility rationale."],
      links: [{ title: "CHARMM-GUI", url: "https://www.charmm-gui.org/" }, { title: "CHARMM-GUI tutorial library", url: "https://www.charmm-gui.org/?doc=tutorial" }]
    },
    {
      id: "vmd", toolId: "vmd", title: "VMD: inspect and analyse a molecular-dynamics trajectory",
      area: "Molecular Dynamics", subsection: "Trajectory analysis and visualization", level: "Beginner", duration: "20–35 min",
      summary: "Load coordinates and trajectory frames, select atoms, represent the protein and ligand, and inspect stability over time.",
      intro: "VMD is a molecular visualization and analysis environment. Use the topology/coordinate file together with the trajectory file from the same simulation system.",
      prerequisites: ["A topology/coordinate file (for example, .tpr/.gro or .pdb) and trajectory (for example, .xtc/.dcd).", "VMD installed for your operating system."],
      steps: [
        { title: "Load the system", text: "Open VMD and load the topology/structure first. Add the trajectory as another frame source and confirm that the atom count and file order match." },
        { title: "Create representations", text: "Use the Graphical Representations panel to show protein cartoon, ligand licorice/sticks, water/ions only when relevant, and a surface if needed. Use atom selections to isolate the binding pocket." },
        { title: "Play the trajectory", text: "Use the animation controls to inspect whether the ligand remains in the pocket, whether large conformational changes occur and whether there are obvious artefacts." },
        { title: "Calculate simple metrics", text: "Use RMSD/RMSF and distance/contact analysis scripts or the corresponding GROMACS/cpptraj tools. Define the atom selection and alignment protocol consistently across replicas." },
        { title: "Export snapshots and session", text: "Save a VMD state and export images or movies only after choosing a representative frame and documenting the alignment and selection used." }
      ],
      codes: [{ title: "Load a GROMACS coordinate file and trajectory", lang: "tcl", code: "mol new system.gro\nmol addfile production.xtc waitfor all\n\n# Example selections for a representation\n# protein\n# resname LIG\n# protein and within 4 of resname LIG", note: "Replace filenames and ligand residue name. Ensure the topology and trajectory correspond to the same atom ordering." }],
      tips: ["A trajectory does not fix a bad starting structure or incorrect force field.", "Align frames before interpreting RMSD; define whether you align the backbone, a domain or the entire protein.", "Use periodic-boundary correction/centering as needed before measuring ligand displacement."],
      links: [{ title: "VMD", url: "https://www.ks.uiuc.edu/Research/vmd/" }, { title: "GROMACS trajectory tools", url: "https://manual.gromacs.org/" }]
    },
    {
      id: "openfe", toolId: "openfe", title: "OpenFE: plan an alchemical free-energy calculation",
      area: "Molecular Dynamics", subsection: "Enhanced sampling and free energy", level: "Advanced", duration: "45–90 min",
      summary: "Understand the relative binding free-energy workflow, select matched ligands, define transformations and assess convergence/uncertainty.",
      intro: "Relative free-energy calculations compare related ligands through an alchemical transformation in complex and solvent. They require careful ligand mapping, system preparation and sampling.",
      prerequisites: ["A validated protein structure and a series of chemically related ligands with reliable poses.", "A supported OpenFE environment and a compatible simulation backend."],
      steps: [
        { title: "Choose an appropriate ligand pair", text: "Start with close analogues sharing a common scaffold and a plausible binding mode. Check stereochemistry, protonation and tautomer states before deciding an atom mapping." },
        { title: "Prepare the complex and solvent leg", text: "Prepare a consistent protein/ligand environment, ensure the same force-field policy is used, and inspect cofactors, waters and protonation assumptions." },
        { title: "Define the transformation network", text: "Use the OpenFE documentation and examples to create ligand mappings and transformations. Keep transformations chemically reasonable and avoid mapping unrelated scaffolds without a strong strategy." },
        { title: "Run replicas and monitor convergence", text: "Use independent repeats where possible. Inspect overlap, effective sample size, uncertainty, hysteresis and cycle closure, rather than relying only on a final ΔΔG value." },
        { title: "Report limitations", text: "Document the mapping, force field, sampling protocol, replicas, uncertainty and experimental context. Compare with measured matched-pair data when available." }
      ],
      tips: ["Free-energy predictions are sensitive to pose, protonation, water networks and sampling.", "Do not overinterpret a single transformation without uncertainty and cycle checks.", "Use this method for a coherent series, not arbitrary unrelated molecules."],
      links: [{ title: "OpenFE documentation", url: "https://docs.openfree.energy/" }, { title: "OpenFE repository", url: "https://github.com/OpenFreeEnergy/openfe" }]
    },
    {
      id: "reinvent4", toolId: "reinvent4", title: "REINVENT4: start a goal-directed molecular-generation experiment",
      area: "De Novo Design", subsection: "Goal-directed multi-objective generation", level: "Advanced", duration: "45–90 min",
      summary: "Set up an isolated environment, choose the correct generator, define scoring components and constraints, and review generated molecules responsibly.",
      intro: "REINVENT4 is a powerful code-first molecular design framework. The quality of the experiment depends on the scoring function, data, constraints and independent validation—not just the generator.",
      prerequisites: ["Linux recommended; Python 3.11 environment per the current repository instructions.", "A well-defined design objective and a validated scoring/data source.", "GPU recommended for some workloads but not strictly required for every task."],
      steps: [
        { title: "Install from the official repository", text: "Clone the REINVENT4 repository and create an isolated Python environment following the current README. Check the supported Python/dependency versions before installing." },
        { title: "Choose the generation mode", text: "Select the generator that matches the medicinal-chemistry operation: LibInvent for scaffold decoration, LinkInvent for linker design, Mol2Mol for molecule optimisation, or the appropriate de novo/reinforcement-learning setup." },
        { title: "Define hard constraints before scoring", text: "Set permitted elements, valence/stereochemistry rules, size/charge windows, scaffold/fragment constraints, property ranges, novelty criteria and synthetic feasibility requirements." },
        { title: "Build and test the scoring configuration", text: "Use an interpretable baseline and test each scoring component on known compounds. Avoid rewarding the model for exploiting a proxy such as docking score alone." },
        { title: "Run a pilot and preserve provenance", text: "Start with a small run, fixed seed and checkpoint. Save configuration, model, input structures, output molecules and generation logs." },
        { title: "Filter and validate independently", text: "Sanitise, standardise, deduplicate and cluster outputs. Assess 3D fit, strain, ADMET, synthetic feasibility, nearest neighbours and model applicability before nominating compounds." }
      ],
      tips: ["A high reward can be reward hacking rather than a real improvement.", "Compare generated molecules with a simple enumeration baseline and known actives/inactives.", "Keep rejected structures and reasons so the design process remains auditable."],
      links: [{ title: "REINVENT4 repository and current installation guide", url: "https://github.com/MolecularAI/REINVENT4" }, { title: "RDKit documentation", url: "https://www.rdkit.org/docs/" }]
    },
    {
      id: "fragmenstein", toolId: "fragmenstein", title: "Fragmenstein: grow and merge fragment-based ideas",
      area: "De Novo Design", subsection: "Pharmacophore and fragment-guided design", level: "Intermediate", duration: "30–50 min",
      summary: "Use positioned fragment structures as anchors, create merged/grown proposals and inspect the resulting geometry and chemistry.",
      intro: "Fragmenstein is useful when you have structurally positioned fragment hits or a set of reference ligands that support a common binding hypothesis.",
      prerequisites: ["A protein structure with aligned, positioned fragment ligands.", "A Python environment and the package's current dependencies."],
      steps: [
        { title: "Prepare the fragment set", text: "Use experimentally observed fragment poses or well-justified aligned fragments. Confirm residue names, atom mapping, stereochemistry and that all fragments share the same receptor coordinate frame." },
        { title: "Choose the design operation", text: "Decide whether you are merging overlapping fragments or growing from an anchor. Avoid combining incompatible poses just because they occupy a similar region." },
        { title: "Run the documented workflow", text: "Install Fragmenstein in an isolated environment and follow its current examples. Provide the receptor and fragment ligand inputs with the expected formats and identifiers." },
        { title: "Inspect resulting molecules", text: "Review geometry, clashes, strain, retained interactions and whether the design introduces unsupported contacts. Check sanitisation and chemical plausibility." },
        { title: "Prioritise a small set", text: "Compare the proposed molecules to the starting fragments and matched controls. Follow up with docking/ADMET/synthesis checks and preserve the design provenance." }
      ],
      tips: ["A merged fragment proposal is not an experimentally validated binder.", "Do not discard the original fragment poses; they are the evidence supporting the design.", "Evaluate chemical strain and synthetic feasibility alongside pocket fit."],
      links: [{ title: "Fragmenstein repository", url: "https://github.com/matteoferla/Fragmenstein" }]
    },
    {
      id: "synthemol", toolId: "synthemol", title: "SyntheMol: explore synthesis-aware molecule generation",
      area: "De Novo Design", subsection: "Synthesis-aware generation", level: "Advanced", duration: "40–70 min",
      summary: "Set a building-block space and scoring objective, generate candidates and inspect whether the proposed molecules are actually accessible.",
      intro: "SyntheMol is a synthesis-aware generative approach that operates over defined building blocks and reactions. Its search space and building-block collection are central assumptions, not administrative details.",
      prerequisites: ["Linux/Python environment and the current SyntheMol installation/model requirements.", "A defined building-block collection and objective suitable for the intended chemical series."],
      steps: [
        { title: "Define the reachable chemical space", text: "Obtain the supported building-block and reaction data according to the repository instructions. Record version, source, allowed building blocks and reaction templates." },
        { title: "Specify the optimisation objective", text: "Decide which property or activity proxy is being optimised, define hard chemical filters and choose how to preserve diversity." },
        { title: "Run a small reproducible generation", text: "Use the current repository's configs/examples and record seed, model, scoring setup, reaction space and stopping criteria." },
        { title: "Audit the proposed routes", text: "Check that each generated structure maps to supported building blocks/reactions. Verify stereochemistry, regioselectivity and reaction compatibility." },
        { title: "Validate candidates independently", text: "Assess predicted activity, ADMET, novelty, model uncertainty and route practicality before selecting a synthesis shortlist." }
      ],
      tips: ["Synthesis-aware does not mean synthesis-proven: reaction conditions, yields and purification still require review.", "A restricted building-block collection can bias the chemical space.", "Preserve the generator settings and building-block version."],
      links: [{ title: "SyntheMol repository", url: "https://github.com/swansonk14/SyntheMol" }]
    },
    {
      id: "qsartuna", toolId: "qsartuna", title: "QSARtuna: train and validate a QSAR baseline",
      area: "Ligand-Based and QSAR", subsection: "QSAR model development and prediction", level: "Intermediate", duration: "40–60 min",
      summary: "Prepare a single-endpoint dataset, set a leakage-aware split, train a baseline model and report applicability and uncertainty.",
      intro: "QSARtuna automates parts of model selection and hyperparameter tuning. The most important first step is still dataset curation and an honest test split.",
      prerequisites: ["A tidy CSV with stable compound IDs, SMILES and one defined activity/property endpoint.", "Python environment and current QSARtuna package/repository instructions."],
      steps: [
        { title: "Prepare one endpoint", text: "Choose a single measurement type/assay context. Preserve units, relations and source data. Define a policy for censored values, duplicates, salts, stereochemistry and conflicting measurements." },
        { title: "Create a clean modelling table", text: "Use at least compound_id, canonical_smiles and endpoint_value, with source/assay metadata retained outside the minimal training table." },
        { title: "Choose a split that tests the intended use", text: "Use scaffold grouping to test new chemotypes or a chronological split to approximate prospective use. Avoid random splitting when close analogues can occur in both train and test." },
        { title: "Train a baseline before tuning", text: "Follow the official QSARtuna example/config and start with a simple model. Record descriptors, model family, hyperparameters and random seed." },
        { title: "Report model performance and limits", text: "Report MAE/RMSE and R² for regression or suitable classification metrics. Inspect applicability domain, uncertainty, scaffold coverage and a truly external test if available." }
      ],
      tips: ["Random splits can overestimate performance on analogue-rich datasets.", "A model prediction is not a measured activity.", "Freeze preprocessing and descriptor calculation so test data do not leak into training."],
      links: [{ title: "QSARtuna repository and examples", url: "https://github.com/MolecularAI/QSARtuna" }, { title: "DataSAIL split tools", url: "https://github.com/ersilia-os/datasail" }, { title: "RDKit", url: "https://www.rdkit.org/docs/" }]
    },
    {
      id: "pharmit", toolId: "pharmit", title: "Pharmit: search compounds by pharmacophore or similarity",
      area: "Ligand-Based and QSAR", subsection: "Ligand similarity and virtual screening", level: "Beginner", duration: "20–30 min",
      summary: "Build a pharmacophore from a reference ligand or protein complex, search a compound library and inspect hits.",
      intro: "Pharmit is a browser-based route for pharmacophore and shape/similarity screening. The query features should reflect a justified binding hypothesis.",
      prerequisites: ["A reference ligand or ligand-bound protein structure, or a defined pharmacophore hypothesis.", "A screening library accessible through the service."],
      steps: [
        { title: "Start with a reference", text: "Use a co-crystallised ligand from an RCSB PDB entry where possible. Inspect the interaction pattern and distinguish essential from optional features." },
        { title: "Build pharmacophore features", text: "Define hydrogen-bond donor/acceptor, hydrophobic, aromatic and charge features with tolerances. Avoid adding every visible contact as a mandatory constraint." },
        { title: "Choose the search library", text: "Select an available compound set and set sensible limits on conformers, similarity or shape. Save the query and library metadata." },
        { title: "Inspect and export hits", text: "Review hit structures and 3D alignments, remove duplicates, save stable identifiers and export SDF/SMILES for downstream curation." },
        { title: "Validate independently", text: "Inspect hits in PyMOL or a molecular viewer, then evaluate docking, activity evidence and ADMET. Pharmacophore matches are not binding predictions." }
      ],
      tips: ["A pharmacophore query is a hypothesis; test alternative feature sets.", "Library coverage and protonation/stereochemistry policies affect results.", "Keep the query definition and search parameters with the hit list."],
      links: [{ title: "Pharmit", url: "https://pharmit.csb.pitt.edu/" }]
    },
    {
      id: "admet-ai", toolId: "admet-ai", title: "ADMET-AI: run a multi-endpoint property profile",
      area: "ADMET Prediction", subsection: "Multi-endpoint ADME profiling", level: "Beginner", duration: "15–25 min",
      summary: "Submit a consistent compound set, inspect endpoint predictions and build an experiment-prioritisation matrix.",
      intro: "ADMET-AI provides rapid multi-endpoint prediction. The hosted service and local package may not use identical model versions, so record the source and date.",
      prerequisites: ["A clean SMILES list with stable compound IDs.", "A documented salt, tautomer, stereochemistry and protonation policy."],
      steps: [
        { title: "Prepare the input set", text: "Standardise structures once and preserve both original and submitted SMILES. Deduplicate using a documented identity policy." },
        { title: "Submit to ADMET-AI", text: "Use the hosted web interface or the local Python/package route from the official repository. Submit a small test batch first and verify input/output row matching." },
        { title: "Inspect endpoints individually", text: "Read endpoint definitions, units and prediction direction. Do not treat all scores as probabilities or average unrelated endpoint predictions." },
        { title: "Compare complementary services", text: "Where a decision depends on an endpoint, compare with ADMETlab/SwissADME or another justified model and investigate disagreement rather than averaging scores." },
        { title: "Select experiments", text: "Use predictions to identify measurements that would reduce uncertainty (for example, solubility, permeability, microsomal stability, CYP inhibition, hERG or cytotoxicity)." }
      ],
      tips: ["Model predictions are not experimental safety data or clinical outcomes.", "For CNS programmes, use explicit BBB/brain-exposure evidence; generic drug-likeness scores are insufficient.", "Record model/version/date and applicability limitations."],
      links: [{ title: "ADMET-AI web", url: "https://admet.ai.greenstonebio.com/" }, { title: "ADMET-AI repository", url: "https://github.com/swansonk14/admet_ai" }]
    },
    {
      id: "protox", toolId: "protox-3-0", title: "ProTox 3.0: screen toxicity hypotheses",
      area: "ADMET Prediction", subsection: "Toxicity and safety prediction", level: "Beginner", duration: "15–20 min",
      summary: "Submit structures, interpret toxicity endpoints, preserve model context and use predictions to plan follow-up experiments.",
      intro: "ProTox 3.0 is a computational toxicity-screening resource. Treat its output as a triage hypothesis, not a definitive safety determination.",
      prerequisites: ["Valid SMILES and stable compound identifiers.", "Correct stereochemistry, charge and salt form."],
      steps: [
        { title: "Prepare and verify the query", text: "Standardise the structure and confirm it visually. Keep the original structure and the exact submitted SMILES." },
        { title: "Submit the compound", text: "Use the official ProTox 3.0 web interface and record the submission date and selected model/endpoints." },
        { title: "Interpret endpoint-specific results", text: "Read each endpoint definition, class, score and confidence/uncertainty field as provided. Check whether the molecule is within the model's applicability domain." },
        { title: "Cross-check and triage", text: "Compare decision-critical endpoints with other prediction sources and available experimental data. Prioritise follow-up assays based on biological exposure and intended route." }
      ],
      tips: ["Do not interpret a predicted toxicity class as clinical risk.", "A negative prediction does not establish safety.", "Keep predictions separate from measured toxicology."],
      links: [{ title: "ProTox 3.0", url: "https://tox.charite.de/protox3/" }]
    },
    {
      id: "biotransformer", toolId: "biotransformer", title: "BioTransformer: predict likely biotransformations",
      area: "ADMET Prediction", subsection: "Metabolism and metabolite prediction", level: "Intermediate", duration: "20–30 min",
      summary: "Submit a substrate, choose relevant transformation classes and inspect predicted metabolites as hypotheses for experimental follow-up.",
      intro: "BioTransformer predicts biotransformation reactions and metabolites. Its predictions depend on the selected metabolic context and should not be read as a measured metabolic pathway.",
      prerequisites: ["A chemically validated parent structure.", "A clear biological context (for example, human phase I/II metabolism, gut microbiota or environmental transformation)."],
      steps: [
        { title: "Validate the parent structure", text: "Confirm atom connectivity, stereochemistry, protonation and salts. Store the input structure and stable ID." },
        { title: "Select the transformation context", text: "Use the current interface or package instructions to choose relevant biotransformation pathways and species/context where supported." },
        { title: "Inspect metabolites and reactions", text: "Review the proposed product structures, reaction types and confidence/score fields. Sanity-check valence, atom changes and chemical feasibility." },
        { title: "Prioritise follow-up", text: "Compare with literature and experimental LC-MS/MS data. Use likely metabolites to plan analytical transitions or standards where justified." }
      ],
      tips: ["Do not assume the highest-ranked metabolite is the major in vivo metabolite.", "Metabolite predictions are sensitive to substrate structure and model coverage.", "Retain parent-to-metabolite IDs and prediction settings."],
      links: [{ title: "BioTransformer", url: "https://biotransformer.ca/" }, { title: "BioTransformer repository", url: "https://github.com/mqubeTechnologies/BioTransformer" }]
    },
    {
      id: "pk-sim", toolId: "assayer-open-systems-pharmacology-pk-sim-mobi", title: "PK-Sim / MoBi: build a physiologically based PK model",
      area: "ADMET Prediction", subsection: "Mechanistic PK and PBPK modelling", level: "Advanced", duration: "45–90 min",
      summary: "Set up a compound, population and dosing scenario, review assumptions and evaluate whether model predictions explain observed exposure.",
      intro: "PBPK modelling links compound properties with physiology and dosing. It requires more inputs and domain expertise than a simple ADMET prediction server.",
      prerequisites: ["Compound physicochemical and ADME data with source/uncertainty.", "A defined population, route, dose and concentration-time dataset if available.", "PK-Sim/MoBi installed according to the official Open Systems Pharmacology instructions."],
      steps: [
        { title: "Define the modelling question", text: "Specify whether you are predicting exposure, comparing formulations, extrapolating across populations or supporting dose design." },
        { title: "Create the compound model", text: "Enter measured or justified physicochemical, permeability, binding and clearance parameters. Distinguish measured inputs from predicted/default assumptions." },
        { title: "Select population and scenario", text: "Choose the relevant physiology, route, dosing regimen and study design. Ensure that population and trial assumptions match the question." },
        { title: "Fit and evaluate", text: "Compare predicted concentration-time profiles with observed data, inspect residuals and sensitivity, and test which parameters dominate uncertainty." },
        { title: "Document and communicate", text: "Save the project and report parameter provenance, model version, assumptions, validation dataset and limitations." }
      ],
      tips: ["A visually good curve fit does not prove the model is identifiable.", "Sensitivity analysis is important when several parameters are poorly measured.", "Keep measured, fitted and predicted parameters distinguishable."],
      links: [{ title: "Open Systems Pharmacology", url: "https://www.open-systems-pharmacology.org/" }, { title: "PK-Sim / MoBi", url: "https://www.open-systems-pharmacology.org/" }]
    },
    {
      id: "aizynthfinder", toolId: "aizynthfinder", title: "AiZynthFinder: generate and review retrosynthetic routes",
      area: "Retrosynthesis", subsection: "Multi-step retrosynthetic route planning", level: "Advanced", duration: "35–60 min",
      summary: "Install the planner, download policy/stock files, submit SMILES and inspect route trees and building-block availability.",
      intro: "AiZynthFinder performs neural-network-guided retrosynthetic search. A working installation needs both the software and compatible policy/stock data.",
      prerequisites: ["Conda/Miniconda and a supported Python version (currently documented as Python 3.10–3.12).", "A target SMILES with intended stereochemistry and salt form."],
      steps: [
        { title: "Create an isolated environment", text: "Follow the official installation guide using Conda and pip. For the full application interface, install the all extras where appropriate." },
        { title: "Download public model and stock data", text: "Run the documented download_public_data command to obtain a sample expansion policy, optional filter policy, stock file and configuration. Use licensed/appropriate stock data for real work." },
        { title: "Prepare the target SMILES", text: "Check stereochemistry, salts, tautomers and functional groups. Use one SMILES per line for batch CLI runs and preserve compound identifiers separately." },
        { title: "Run a CLI or notebook route search", text: "Use aizynthcli with the configuration and SMILES file, or launch aizynthapp for a notebook GUI. Review the tree search output and the top-ranked routes." },
        { title: "Review chemistry and availability", text: "Check reaction precedent, substrate scope, stereochemical control, protecting groups, starting material availability, hazards, purification and route convergence. Have a synthetic chemist review the route." }
      ],
      codes: [{ title: "Install, prepare data and run a batch search", lang: "bash", code: "conda create -n aizynth python=3.11 -y\nconda activate aizynth\npython -m pip install aizynthfinder[all]\n\n# Download a sample policy/stock and create a config file\ndownload_public_data public_data\n\n# One SMILES per line in targets.smi\naizynthcli --config public_data/config.yml --smiles targets.smi", note: "Use the exact config filename created by your version's download command. AiZynthFinder requires compatible expansion-policy and stock files; installing the package alone is not enough." }],
      tips: ["A route is a hypothesis, not evidence that the reaction will work at a given yield.", "The stock file determines what the planner considers commercially available.", "Record policy version, stock source/date, search settings and route-review decisions."],
      links: [{ title: "AiZynthFinder documentation", url: "https://molecularai.github.io/aizynthfinder/" }, { title: "Installation and README", url: "https://github.com/MolecularAI/aizynthfinder" }, { title: "CLI documentation", url: "https://molecularai.github.io/aizynthfinder/cli.html" }, { title: "Notebook GUI documentation", url: "https://molecularai.github.io/aizynthfinder/gui.html" }]
    },
    {
      id: "retrobiocat", toolId: "retrobiocat", title: "RetroBioCat: plan enzyme-mediated synthetic routes",
      area: "Retrosynthesis", subsection: "Biocatalytic pathway planning", level: "Intermediate", duration: "20–35 min",
      summary: "Explore enzymatic retrosynthesis, enzyme/substrate compatibility and cascade route hypotheses.",
      intro: "RetroBioCat is a specialist biocatalytic planner, not a general-purpose small-molecule retrosynthesis engine.",
      prerequisites: ["A product structure and a reason to consider enzyme-mediated chemistry.", "A basic understanding of the desired transformation and substrate functional groups."],
      steps: [
        { title: "Submit the target structure", text: "Use the hosted interface or a configured local deployment. Confirm the target structure and stereochemistry." },
        { title: "Explore enzymatic disconnections", text: "Inspect proposed enzyme classes and reaction steps. Follow links to enzyme/substrate information where available." },
        { title: "Check substrate scope", text: "Review precedent and known substrate specificity. Consider solvent, cofactor, pH, temperature, enzyme stability and competing reactions." },
        { title: "Assess the cascade", text: "Evaluate step compatibility, intermediate stability, cofactor recycling, purification and whether the proposed enzymes can be sourced or expressed." }
      ],
      tips: ["An enzyme class match does not prove the specific substrate will turn over.", "Treat predicted routes as ideas for literature/experimental review.", "Do not use RetroBioCat as a universal substitute for AiZynthFinder/ASKCOS."],
      links: [{ title: "RetroBioCat", url: "https://retrobiocat.com/" }, { title: "Help and documentation", url: "https://retrobiocat.com/retrosynthesis_help" }]
    },
    {
      id: "opsin", toolId: "assayer-opsin", title: "OPSIN: convert systematic chemical names to structures",
      area: "Nomenclature & Format Conversion", subsection: "Name-to-structure resolution", level: "Beginner", duration: "10–15 min",
      summary: "Resolve systematic names to SMILES/InChI and verify ambiguous stereochemistry or nomenclature before downstream use.",
      intro: "OPSIN parses systematic chemical names into structures. It is particularly useful for IUPAC-like names, but it does not guarantee that an informal/common name is unambiguous.",
      prerequisites: ["A systematic chemical name and a way to inspect the returned structure."],
      steps: [
        { title: "Submit the name", text: "Use the OPSIN web service or library with the systematic name. Preserve the exact input text and output status." },
        { title: "Inspect the structure", text: "Check connectivity, ring closures, formal charges, stereochemistry, tautomers, isotopes and salts. Verify the expected chemical identity against a trusted source where possible." },
        { title: "Export an identifier", text: "Use the returned SMILES or InChI in a downstream tool, retaining the original name and OPSIN output alongside it." },
        { title: "Handle failed or ambiguous parses", text: "Do not silently guess missing stereochemistry or convert a parse failure into a chemical identity. Search a curated database or ask a chemist to resolve the name." }
      ],
      tips: ["Name-to-structure conversion is not structure validation.", "Common names and supplier aliases may not be valid systematic names.", "Use CataList for inventory-oriented lookup and OPSIN for systematic-name parsing."],
      links: [{ title: "OPSIN web service", url: "https://opsin.ch.cam.ac.uk/" }, { title: "OPSIN repository", url: "https://github.com/dan2097/opsin" }]
    },
    {
      id: "openbabel", toolId: "open-babel", title: "Open Babel: convert molecular file formats safely",
      area: "Nomenclature & Format Conversion", subsection: "Molecular file and batch identifier conversion", level: "Beginner", duration: "15–25 min",
      summary: "Convert SDF, MOL, PDB, MOL2, SMILES and other common formats; batch-process files and verify chemical identity after conversion.",
      intro: "Open Babel is a general chemical toolbox. A file conversion can lose information or change representation, so always test a small sample and inspect the result.",
      prerequisites: ["Open Babel installed (Conda, binary installer or source).", "Input molecule files with stable compound IDs."],
      steps: [
        { title: "Install and check the CLI", text: "Install Open Babel using the official instructions. Open a terminal and run obabel -H to inspect available formats and options." },
        { title: "Convert one test file", text: "Convert one SDF to SMILES or one MOL2 to SDF. Check the output file and compare the molecule in a structure viewer before processing a full library." },
        { title: "Batch-convert a directory", text: "Use a shell loop or the program's batch options. Preserve record titles/IDs and keep a conversion log with source filename, output filename and options." },
        { title: "Verify round-trip identity", text: "Convert a small sample back to the original format and compare canonical structures, stereochemistry, charges, isotopes, aromaticity and disconnected components." },
        { title: "Prepare downstream formats", text: "Create the format expected by the target application (for example, SDF for many cheminformatics tools or PDBQT after a dedicated ligand-preparation workflow). Do not treat generic format conversion as a substitute for docking preparation." }
      ],
      codes: [{ title: "Common conversions", lang: "bash", code: "# SDF to SMILES\nobabel compounds.sdf -O compounds.smi\n\n# SMILES to SDF\nobabel compounds.smi -O compounds.sdf\n\n# MOL2 to SDF\nobabel input.mol2 -O output.sdf\n\n# Add explicit hydrogens (only when required)\nobabel input.sdf -O with_hydrogens.sdf -h", note: "Check whether the output preserves stereochemistry, charges, atom mapping and record titles. Docking preparation requires additional protonation/charge/atom-typing decisions." }],
      tips: ["Never overwrite the original file.", "PDB is a macromolecular coordinate format, not a complete chemical interchange format for every ligand property.", "Keep conversion settings and software version."],
      links: [{ title: "Open Babel website", url: "https://openbabel.org/" }, { title: "Documentation", url: "https://openbabel.org/docs/" }, { title: "GitHub repository", url: "https://github.com/openbabel/openbabel" }]
    },
    {
      id: "orthonym", toolId: "orthonym", title: "Orthonym: resolve and inspect chemical nomenclature",
      area: "Nomenclature & Format Conversion", subsection: "Bidirectional browser nomenclature", level: "Beginner", duration: "10–20 min",
      summary: "Use structure/name conversion as a cross-check and inspect whether a generated name preserves stereochemical detail.",
      intro: "Orthonym supports chemical nomenclature workflows. Treat any generated name/structure as a result to inspect, particularly for complex stereochemistry, salts and non-standard valence.",
      prerequisites: ["A molecule structure or name in a supported input format."],
      steps: [
        { title: "Open the web interface", text: "Use the official Orthonym service and choose the supported name-to-structure or structure-to-name workflow." },
        { title: "Provide a clean structure/name", text: "Use a standardised SMILES or drawn structure and retain the original input. For names, use a systematic name rather than a supplier alias." },
        { title: "Compare the returned representation", text: "Inspect stereochemistry, charges, isotopes, tautomers and disconnected components. Compare with OPSIN or a trusted database where identity matters." },
        { title: "Use the output downstream", text: "Record tool/version/date and preserve both input and output. Use Open Babel for molecular file conversion and CataList for catalogue/inventory management." }
      ],
      tips: ["Nomenclature engines can differ in formatting while describing the same molecular graph.", "Do not add absent stereochemistry by guesswork.", "Use canonical structure identifiers as well as a readable name."],
      links: [{ title: "Orthonym", url: "https://orthonym.decimer.ai/" }]
    },
    {
      id: "rdkit", toolId: "rdkit", title: "RDKit: basic structure handling and molecular descriptors",
      area: "Cheminformatics", subsection: "Core cheminformatics libraries", level: "Intermediate", duration: "25–40 min",
      summary: "Read SMILES/SDF, sanitise molecules, calculate descriptors and fingerprints, and preserve compound identifiers in a reproducible script.",
      intro: "RDKit is a Python cheminformatics toolkit rather than a point-and-click application. It is a strong foundation for reproducible compound preparation and dataset analysis.",
      prerequisites: ["Python and an isolated environment.", "A CSV containing stable compound IDs and SMILES or an SDF file."],
      steps: [
        { title: "Install RDKit", text: "Use the official conda-forge installation route or the current supported package instructions. Confirm import before processing data." },
        { title: "Read and validate structures", text: "Parse each SMILES or SDF record, handle invalid molecules explicitly and retain the original ID/input. Decide how to treat salts, tautomers, stereochemistry and charges." },
        { title: "Calculate descriptors and fingerprints", text: "Calculate molecular weight, cLogP, TPSA, HBD/HBA and rotatable bonds for basic profiling; generate Morgan fingerprints for similarity analysis where appropriate." },
        { title: "Export stable results", text: "Write canonical isomeric SMILES, descriptors and fingerprints/IDs to a new file. Preserve errors and the original source table so skipped structures can be reviewed." }
      ],
      codes: [{ title: "Minimal RDKit descriptor script", lang: "python", code: "from rdkit import Chem\nfrom rdkit.Chem import Descriptors, rdMolDescriptors\n\nsmiles = \"CC(=O)Oc1ccccc1C(=O)O\"  # example aspirin SMILES\nmol = Chem.MolFromSmiles(smiles)\nif mol is None:\n    raise ValueError(\"Invalid SMILES\")\n\nprint(\"Canonical SMILES:\", Chem.MolToSmiles(mol, isomericSmiles=True))\nprint(\"MW:\", Descriptors.MolWt(mol))\nprint(\"cLogP:\", Descriptors.MolLogP(mol))\nprint(\"TPSA:\", rdMolDescriptors.CalcTPSA(mol))\nprint(\"HBD:\", rdMolDescriptors.CalcNumHBD(mol))\nprint(\"HBA:\", rdMolDescriptors.CalcNumHBA(mol))", note: "This script illustrates basic RDKit use, not a full chemical standardisation pipeline. Choose and document salt/tautomer/protonation rules separately." }],
      tips: ["Do not standardise away stereochemistry unless the project policy explicitly calls for it.", "Use stable compound IDs rather than relying on row order.", "Descriptor values depend on the structure representation and toolkit version."],
      links: [{ title: "RDKit documentation", url: "https://www.rdkit.org/docs/" }, { title: "RDKit getting started", url: "https://www.rdkit.org/docs/GettingStartedInPython.html" }]
    },
    {
      id: "dimorphite", toolId: "dimorphite-dl", title: "Dimorphite-DL: enumerate plausible protonation states",
      area: "Cheminformatics", subsection: "Structure standardisation and protonation", level: "Intermediate", duration: "15–25 min",
      summary: "Generate protonation-state alternatives over a chosen pH range and preserve the connection to the original parent compound.",
      intro: "Dimorphite-DL predicts plausible protonation states. These are preparation hypotheses, not experimentally measured pKa values or a complete tautomer enumeration workflow.",
      prerequisites: ["A valid SMILES or supported structure input.", "A pH range appropriate to the assay, biological compartment or preparation context."],
      steps: [
        { title: "Validate the parent structure", text: "Check stereochemistry, salts, charges and tautomer policy. Keep the original parent SMILES." },
        { title: "Choose the pH interval", text: "Define a scientifically relevant range (for example, a narrow assay pH window rather than an arbitrary universal range)." },
        { title: "Run the enumerator", text: "Install the official package and use the documented interface/API. Keep each generated state linked to its parent ID and input pH range." },
        { title: "Review states before docking or property calculation", text: "Check valence, formal charge and whether the generated microstates are plausible. Select states based on expected conditions and downstream software needs." }
      ],
      tips: ["Protonation can change docking poses, predicted solubility and interaction patterns.", "Do not choose whichever state gives the best docking score after the fact without controlling for selection bias.", "Protonation-state enumeration is distinct from tautomer enumeration."],
      links: [{ title: "Dimorphite-DL repository", url: "https://github.com/durrantlab/dimorphite_dl" }]
    },
    {
      id: "knime", toolId: "knime", title: "KNIME Analytics Platform: connect a reusable data workflow",
      area: "Organization", subsection: "Workflow construction and orchestration", level: "Beginner", duration: "25–40 min",
      summary: "Build a visual workflow that imports compound data, filters rows, joins annotations and exports a reproducible result.",
      intro: "KNIME is a GUI-first analytics and workflow platform. It is well suited to linking repeatable data-cleaning and reporting steps without immediately writing a large script.",
      prerequisites: ["KNIME Analytics Platform installed.", "A small CSV with compound identifiers and data columns."],
      steps: [
        { title: "Create a workflow", text: "Launch KNIME, create a new workflow and add a CSV Reader node. Configure delimiter, header and data types; inspect the preview before executing." },
        { title: "Clean and filter records", text: "Add missing-value/row-filter nodes, convert columns to the intended types and define explicit handling of duplicates and censored activity values." },
        { title: "Join chemical and biological data", text: "Join tables using a stable compound ID or verified structure key. Do not join by display name alone when aliases can differ." },
        { title: "Create charts and output", text: "Add grouping/visualisation nodes and export the curated result. Save the workflow and note any extensions or environment dependencies." },
        { title: "Make the workflow rerunnable", text: "Use relative paths, configuration nodes and documented input schemas. Test it with a small known dataset before running a large project." }
      ],
      tips: ["Visual workflows can still hide data leakage or incorrect joins; inspect intermediate outputs.", "Pin KNIME and extension versions in shared workflows.", "Keep source files immutable and export a provenance manifest."],
      links: [{ title: "KNIME Analytics Platform", url: "https://www.knime.com/knime-analytics-platform" }, { title: "KNIME learning", url: "https://www.knime.com/learning" }]
    },
    {
      id: "chemotion", toolId: "chemotion-eln", title: "Chemotion ELN: organise experiments and chemical samples",
      area: "Organization", subsection: "Electronic lab notebooks and lab data management", level: "Beginner", duration: "25–40 min",
      summary: "Set up an experiment record structure, link substances/reactions to stable IDs and retain raw data with contextual metadata.",
      intro: "Chemotion ELN is a chemistry-focused electronic lab notebook. CataList can manage chemical inventory/identity, while an ELN captures experiment execution, observations and research records.",
      prerequisites: ["Access to a Chemotion ELN deployment or a local test instance.", "A proposed sample/compound ID convention and experiment template."],
      steps: [
        { title: "Choose hosting and governance", text: "Decide whether you will use a supported institutional instance or self-host. For self-hosting, plan authentication, backup, updates and access control before importing live laboratory records." },
        { title: "Define stable sample IDs", text: "Create one identifier convention and reuse it across CataList, instrument filenames, raw data, analysis files and ELN entries." },
        { title: "Create experiment records", text: "Record procedure/version, reagent lots, quantities, solvent, temperature, instrument settings, operator, date and deviations. Link starting materials and products to substance records." },
        { title: "Attach raw and processed data", text: "Store raw instrument files unchanged and attach processed/analysed data with software version and parameters. Link the record to the sample and experiment ID." },
        { title: "Review export and backup", text: "Test how substances, reactions, metadata and attachments are exported/backed up before relying on the system as the only copy." }
      ],
      tips: ["CataList is not an ELN; use the ELN for experimental traceability.", "Self-hosting is an ongoing infrastructure task, not a one-click install.", "Do not expose an ELN publicly before access controls and backups are configured."],
      links: [{ title: "Chemotion ELN", url: "https://www.chemotion.net/" }, { title: "Chemotion ELN repository", url: "https://github.com/ComPlat/chemotion_ELN" }]
    },
    {
      id: "zenodo", toolId: "zenodo", title: "Zenodo: archive a research dataset and software release",
      area: "Organization", subsection: "Research data repositories and archiving", level: "Beginner", duration: "15–25 min",
      summary: "Prepare a release, upload data and code, add metadata and cite a persistent record in a paper or report.",
      intro: "Zenodo provides a persistent record for research outputs. Public release does not automatically make data legally reusable; check rights, sensitive information and third-party licences.",
      prerequisites: ["A final dataset or software snapshot.", "A metadata description, creators, funding/project identifiers and an appropriate licence."],
      steps: [
        { title: "Prepare a release package", text: "Include README, file manifest, data dictionary, software/environment information and a version number. Remove secrets and personal/confidential information." },
        { title: "Create a Zenodo record", text: "Sign in, create a new upload and add files. Choose a record type, title, creators, description, keywords, funder/grant and related identifiers." },
        { title: "Choose access and licence", text: "Select public or restricted access where appropriate and choose a licence that matches ownership and third-party conditions. Do not relicense third-party datasets." },
        { title: "Publish and cite", text: "Review metadata and files before publishing. Use the assigned DOI in the paper/report and link the exact software/data version." }
      ],
      tips: ["A DOI does not itself confer reuse rights.", "Avoid mutable 'latest' files when exact reproducibility matters.", "Archive raw and processed datasets separately when their roles differ."],
      links: [{ title: "Zenodo", url: "https://zenodo.org/" }, { title: "Zenodo help", url: "https://help.zenodo.org/" }]
    },
    {
      id: "nmrium", toolId: "nmrium", title: "NMRium: inspect, process and export NMR spectra",
      area: "Visualization", subsection: "NMR spectroscopy processing and analysis", level: "Beginner", duration: "20–35 min",
      summary: "Load supported spectra, adjust processing, inspect peaks and export a documented processed dataset/figure.",
      intro: "NMRium is a browser-based NMR visualisation and processing tool. Keep raw vendor acquisitions separate from processed files and verify supported formats for your instrument.",
      prerequisites: ["Raw FID or a supported processed spectrum.", "Sample metadata: nucleus, solvent, temperature, instrument frequency and experiment type."],
      steps: [
        { title: "Preserve the raw acquisition", text: "Copy the original vendor data into a read-only/raw folder. Record experiment, instrument, solvent, temperature and sample ID." },
        { title: "Import into NMRium", text: "Open the web interface and load a supported file format. For vendor data, check whether a processed export or conversion is required by the current version." },
        { title: "Process and inspect", text: "Apply appropriate processing, phase/baseline correction and referencing. Inspect peak shape, signal-to-noise and the effects of parameter changes." },
        { title: "Annotate and export", text: "Assign peaks/regions as needed and export the processed spectrum or figure. Record processing settings and keep the original file unchanged." },
        { title: "Move to specialised fitting", text: "For exchange/relaxation or multi-spectrum model fitting, use a specialised tool such as ChemEx or MultiNMRFit and verify that the experiment type matches its supported model." }
      ],
      tips: ["Never overwrite raw FIDs.", "Processing settings can alter apparent peak positions/widths; keep a record.", "Confirm format support before batch conversion."],
      links: [{ title: "NMRium", url: "https://www.nmrium.org/" }, { title: "ChemEx", url: "https://ens-nmr.github.io/ChemEx/" }, { title: "MultiNMRFit", url: "https://github.com/NMRTeamTBI/MultiNMRFit" }]
    },
    {
      id: "zinc22", toolId: "assayer-zinc22", title: "ZINC22: assemble a purchasable screening library",
      area: "Libraries & Datasets", subsection: "Compound and natural-product collections", level: "Intermediate", duration: "20–35 min",
      summary: "Choose a purchasable subset, define filters and download compounds with stable catalogue identifiers for screening.",
      intro: "ZINC22 is a large purchasable-compound resource. A sensible small, documented subset is usually more useful than downloading a large library without a clear design.",
      prerequisites: ["A target/pocket or chemical-space hypothesis.", "Defined property, diversity and supplier constraints."],
      steps: [
        { title: "Choose the library scope", text: "Decide whether you need lead-like, fragment-like, drug-like, natural-product-like or another defined subset. Set limits for size, charge, lipophilicity and availability as appropriate." },
        { title: "Search and filter", text: "Use the current ZINC22 interface/API to query the intended subset. Record the library tranche, filters, date and supplier/availability information." },
        { title: "Download structures with IDs", text: "Export the supported structure format and retain ZINC IDs alongside the molecular representation. Check file counts and sample records." },
        { title: "Prepare for downstream tools", text: "Standardise structures with a documented protocol, deduplicate, generate protonation/tautomer states if required and prepare a small pilot for docking or similarity screening." }
      ],
      tips: ["Purchasable status and stock change over time; verify availability before procurement.", "Library composition and filtering strongly affect enrichment results.", "Keep source tranche, date and query parameters."],
      links: [{ title: "ZINC22", url: "https://zinc22.docking.org/" }]
    },
    {
      id: "plinder", toolId: "plinder", title: "PLINDER: use protein–ligand benchmark data",
      area: "Libraries & Datasets", subsection: "Structure-based benchmarks and datasets", level: "Advanced", duration: "30–45 min",
      summary: "Inspect benchmark scope, download the dataset, understand identifiers and avoid leakage between related structures/ligands.",
      intro: "PLINDER provides protein–ligand structure and benchmark resources. Treat each release as a versioned dataset with its own preprocessing/annotation conventions.",
      prerequisites: ["Python/CLI environment for data access.", "A clear benchmarking question and a compatible dataset release."],
      steps: [
        { title: "Read the dataset release notes", text: "Check the release version, source-entry coverage, licensing and any known missing or filtered components." },
        { title: "Define the benchmark split", text: "Understand how proteins, ligands, sequences and structural similarity are grouped. Avoid leakage from close homologues or duplicate ligand poses across train/test partitions." },
        { title: "Download only the needed subset", text: "Use the documented API/CLI to select the relevant structures and metadata. Start with a small sample and verify the ID joins." },
        { title: "Map structures and ligands", text: "Preserve PDB identifiers, chain/entity, ligand component IDs and source references. Inspect a few complexes in PyMOL before running a large benchmark." },
        { title: "Report dataset provenance", text: "Record release/version, filters, split definition, exclusions and evaluation metrics alongside model results." }
      ],
      tips: ["Benchmark results depend on split construction and dataset processing.", "Do not treat every entry as an independent protein/ligand pair.", "Check the release licence for individual data components."],
      links: [{ title: "PLINDER repository", url: "https://github.com/plinder-org/plinder" }]
    },
    {
      id: "gpcrdb", toolId: "gpcrdb", title: "GPCRdb: compare receptor structures and ligand pharmacology",
      area: "Target Identification", subsection: "Receptor and kinase reference resources", level: "Beginner", duration: "15–25 min",
      summary: "Find GPCR receptor subtypes, reference structures, ligand data and residue numbering to support structure-guided analysis.",
      intro: "GPCRdb provides curated information specific to G-protein-coupled receptors. Its generic residue numbering helps compare receptors and binding-site positions across the family.",
      prerequisites: ["A GPCR name, gene symbol or UniProt accession."],
      steps: [
        { title: "Find the receptor", text: "Search GPCRdb and confirm receptor subtype, species and sequence. Record the UniProt accession and generic numbering scheme." },
        { title: "Review ligand and structure information", text: "Inspect available ligands, receptor conformational states and experimental structures. Note whether structures are agonist-, antagonist- or inverse-agonist-bound where annotated." },
        { title: "Compare residue positions", text: "Use the generic numbering to align binding-site residues across receptor subtypes. Do not compare residue numbers without accounting for receptor-specific numbering." },
        { title: "Move to structural inspection", text: "Follow the relevant experimental entry to RCSB PDB, download the coordinate file and inspect the ligand/pocket in PyMOL." }
      ],
      tips: ["Generic numbering is a reference system, not a replacement for chain/residue IDs in the downloaded PDB.", "Receptor conformational state can strongly affect ligand pose and pocket geometry."],
      links: [{ title: "GPCRdb", url: "https://gpcrdb.org/" }]
    },
    {
      id: "foldseek", toolId: "foldseek", title: "Foldseek: search and compare protein structures at scale",
      area: "Protein Structures", subsection: "Structure search, preparation and visualization", level: "Intermediate", duration: "20–35 min",
      summary: "Search structural databases with a protein model, find homologous folds and inspect alignment results before transferring hypotheses.",
      intro: "Foldseek enables fast structure-based search. A structural match suggests related folds, not necessarily conserved ligand binding or function.",
      prerequisites: ["A protein structure in a supported format.", "A local database or hosted search route appropriate to your question."],
      steps: [
        { title: "Prepare the query structure", text: "Select a complete and relevant chain or domain, and record its source/chain/construct. Keep the biological assembly context if relevant." },
        { title: "Choose a search route", text: "Use the hosted service or install the current Foldseek release and select a suitable database. Review the exact database release and search parameters." },
        { title: "Interpret matches", text: "Inspect alignment coverage, E-value, probability/score, sequence identity and structural overlap. A high structural similarity does not guarantee a conserved active site." },
        { title: "Inspect top hits", text: "Open the matched structures in RCSB PDB or PyMOL. Compare pocket residues, ligands, domain context and biological assemblies before transferring a binding-site hypothesis." }
      ],
      tips: ["Check alignment coverage; short local matches can be misleading.", "Review ligands and catalytic residues before assigning function.", "Keep database release/version and search parameters."],
      links: [{ title: "Foldseek", url: "https://search.foldseek.com/" }, { title: "Foldseek repository", url: "https://github.com/steineggerlab/foldseek" }]
    },
    {
      id: "pdbsum", toolId: "pdbsum", title: "PDBsum: get a quick structural summary of a PDB entry",
      area: "Visualization", subsection: "Structural reference resources", level: "Beginner", duration: "10–20 min",
      summary: "Use an entry summary to navigate chains, secondary structure, ligand contacts and structural annotations before opening the coordinates.",
      intro: "PDBsum is a useful entry-level overview for understanding the contents of a structure. Always cross-check important details with the primary RCSB PDB entry and the coordinate file.",
      prerequisites: ["A PDB entry ID."],
      steps: [
        { title: "Search the PDB entry", text: "Enter the PDB ID and confirm that the structure corresponds to the correct target/construct." },
        { title: "Inspect chains and ligands", text: "Review chain diagrams, domains, secondary structure and ligand information. Identify the chain and residue IDs needed for PyMOL selection." },
        { title: "Review interaction diagrams", text: "Use ligand interaction summaries to identify candidate residues, but verify important contacts in the original coordinates and with a typed interaction tool such as PLIP." },
        { title: "Open the primary structure", text: "Follow the RCSB entry link to download mmCIF, inspect validation/assembly metadata and load the coordinates into PyMOL." }
      ],
      tips: ["PDBsum is a derived summary; use RCSB PDB as the primary source for coordinates and entry metadata.", "Residue numbering in diagrams may differ between chains/constructs."],
      links: [{ title: "PDBsum", url: "https://www.ebi.ac.uk/thornton-srv/databases/pdbsum/" }, { title: "RCSB PDB", url: "https://www.rcsb.org/" }]
    }
  ];

  const data = {
    version: 1,
    coreToolIds: ["pymol-open-source", "datawarrior", "catalist", "rcsb-pdb", "open-babel", "knime"],
    categories: [
      "Target Identification", "Protein Structures", "Binding Pockets", "Structure-Based", "Molecular Dynamics",
      "Cheminformatics", "De Novo Design", "Ligand-Based and QSAR", "ADMET Prediction", "Retrosynthesis",
      "Nomenclature & Format Conversion", "Libraries & Datasets", "Organization", "Visualization"
    ],
    tutorials: tutorials
  };

  root.CHEMISFREE_TUTORIAL_DATA = data;
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
