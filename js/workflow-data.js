(function (root) {
  "use strict";

  const data = {
    version: 1,
    assets: [
      { id: "target", label: "Target identified", help: "I know the protein/gene or biological target." },
      { id: "protein", label: "Protein structure/model", help: "I have a PDB/mmCIF or predicted structure." },
      { id: "pocket", label: "Binding site / pocket", help: "I have binding-site coordinates or a pocket file." },
      { id: "compounds", label: "Compound structures", help: "I have SMILES, SDF, MOL, or a compound spreadsheet." },
      { id: "activity", label: "Bioactivity data", help: "I have measured activity values and assay metadata." },
      { id: "complex", label: "Protein–ligand complex / poses", help: "I have a ligand-bound structure or docked poses." },
      { id: "protein-sequence", label: "Protein sequence", help: "I have a FASTA sequence or accession." },
      { id: "nmr-data", label: "NMR data", help: "I have raw or processed spectra / FIDs." }
    ],
    tasks: [
      {
        id: "target-evidence", group: "Target and data", title: "Establish target identity and evidence",
        summary: "Confirm the correct biological target, species, isoform, disease association and tractable biology before investing in downstream modelling.",
        tools: ["assayer-cansar", "open-targets", "assayer-therapeutic-target-database", "uniprot", "gpcrdb", "rcsb-pdb"],
        inputs: "Target name, gene symbol, UniProt accession or disease/phenotype of interest.",
        steps: [
          "Search Open Targets Platform for target–disease evidence. Inspect the evidence types and underlying studies rather than relying on the aggregate score alone.",
          "Open canSAR for the target assessment: review existing chemistry, structural coverage, known ligands, druggability and clinical precedent.",
          "Resolve the exact protein with UniProt. Record the canonical accession, organism, isoform, sequence length and relevant domains.",
          "Check a specialist resource where relevant: GPCRdb for GPCRs, or Therapeutic Target Database for therapeutic/clinical context.",
          "Search RCSB PDB for experimental structures of the target and record relevant ligand-bound entries, chains, constructs, ligands and biological assemblies. This establishes whether a structure-based route is realistic and provides a downstream structural starting point.",
          "Create a target record containing the accession, organism, isoform, construct boundaries, PDB IDs/ligands, evidence links and unresolved uncertainties."
        ],
        tips: [
          "Gene symbols can map to multiple proteins, complexes or species. Confirm the accession before using any structure or activity record.",
          "Keep evidence provenance. A disease association is not proof that pharmacological modulation will be safe or therapeutically useful.",
          "For kinase projects, record domain boundaries and activation-state/context; for GPCRs, record receptor subtype and ligand state."
        ],
        outputs: ["A verified target/accession and sequence context", "A short evidence table with source links and confidence notes"],
        quickStart: "No software installation is needed for the browser resources. Start with Open Targets and canSAR, then use UniProt to lock down the exact accession."
      },
      {
        id: "target-prediction", group: "Target and data", title: "Predict possible targets for a compound",
        summary: "Use ligand-based target-prediction services to generate hypotheses for a known molecule, then validate them against independent evidence.",
        tools: ["assayer-swisstargetprediction", "sea", "pharmmapper", "superpred", "rcsb-pdb", "chembl"],
        inputs: "A chemically valid SMILES or SDF for each query molecule; specify the organism and intended biological context.",
        steps: [
          "Standardise the input structure first: confirm stereochemistry, protonation/salt handling and tautomer representation. Keep the original structure alongside the standardised query.",
          "Submit the same molecular structure to SwissTargetPrediction and, where useful, SEA or PharmMapper. Select the correct species on each service and save the exact query structure.",
          "Export candidate target names, accessions, confidence/rank fields and the server/version/date for every prediction. Do not average raw scores across different servers.",
          "Map candidates to UniProt accessions and confirm organism, isoform and target-family identity. Remove ambiguous labels until they are resolved.",
          "Cross-check plausible targets with ChEMBL/BindingDB activity records, Open Targets, canSAR and primary literature. Separate measured target-linked activity from computational prediction.",
          "Search each shortlisted target in RCSB PDB by protein/gene name, accession or sequence. Inspect experimental ligand-bound structures, co-crystallised ligands, chain/construct, biological assembly and validation information.",
          "Download the most relevant mmCIF structure and ligand information. Use the structure in PyMOL, pocket detection and docking; record PDB ID, chain, ligand component and source. Treat a structure as structural context, not proof that your query molecule binds."
        ],
        tips: [
          "Prediction tools have different training sets and score meanings. Do not average raw scores across servers.",
          "Out-of-domain structures, unusual chemotypes and stereochemistry errors can produce misleading predictions.",
          "Use orthogonal experiments (binding, functional assays, target engagement or genetic perturbation) to test shortlisted hypotheses."
        ],
        outputs: ["A ranked candidate-target table with accession mappings", "A validated shortlist with ChEMBL/literature evidence", "An RCSB PDB structure shortlist with ligand, chain and assembly metadata for downstream modelling"],
        quickStart: "Start with SwissTargetPrediction/SEA for target hypotheses, verify the identities in UniProt and ChEMBL, then use RCSB PDB to find relevant experimental structures and co-crystallised ligands before pocket analysis or docking."
      },
      {
        id: "bioactivity-data", group: "Target and data", title: "Collect and curate bioactivity data",
        summary: "Retrieve target-linked measurements while preserving assay context, endpoint identity, units and source provenance.",
        tools: ["chembl", "datawarrior", "assayer-bindingdb"],
        inputs: "A verified target name/accession or ChEMBL target ID. If available, retain the organism and assay/construct context.",
        steps: [
          "Open ChEMBL and search the target. Confirm the exact target record, organism and target type before exporting activities.",
          "Retrieve only the endpoints relevant to the question. Keep IC50, Ki, Kd, EC50 and functional readouts in separate, clearly labelled groups.",
          "Export compound ID, canonical SMILES, standard_type, standard_relation, standard_value, standard_units, pChEMBL (where available), assay ID/type/description, target ID, organism and document/source IDs.",
          "Import the export into DataWarrior using Databases → Search ChEMBL database or File → Open for a saved CSV/SDF. Keep an untouched source export and make a separate curated working copy.",
          "Inspect units, duplicate measurements, assay type, target construct and censored relations (<, >, approximately). Define and document any aggregation rule before generating SAR plots.",
          "Use BindingDB as a complementary source, not as a silent replacement for target-specific ChEMBL records. Preserve the database/source field for every row."
        ],
        tips: [
          "IC50, Ki, Kd and EC50 are not interchangeable. Do not pool endpoints into a single potency series without a justified model.",
          "Do not replace censored values with exact numbers or silently average replicate assays with different conditions.",
          "A molecule count is not the same as an activity-record count; one compound can have many measurements."
        ],
        outputs: ["A provenance-preserving activity table", "A curated single-endpoint dataset ready for SAR or QSAR"],
        quickStart: "DataWarrior is the GUI route; ChEMBL is the primary browser database. Install DataWarrior from the OpenMolecules download page, or use its built-in ChEMBL search."
      },
      {
        id: "compound-sourcing", group: "Target and data", title: "Find, standardise and assemble compounds",
        summary: "Build a traceable compound set from known ligands, public libraries or your own structures without losing compound identity.",
        tools: ["chembl", "pubchem", "assayer-zinc22", "datawarrior", "catalist", "rcsb-pdb"],
        inputs: "A target, reference ligand, scaffold, similarity query or a list of compound identifiers/SMILES.",
        steps: [
          "Choose the source to match the question: ChEMBL/BindingDB for measured target-linked ligands, PubChem for chemical records, ZINC22 for purchasable screening-library structures, and RCSB PDB for experimentally observed co-crystallised ligands and their protein context.",
          "Export the structure and stable source identifier (for example ChEMBL ID, PubChem CID or ZINC ID). Include source URL, retrieval date and any activity annotation.",
          "Import the file into DataWarrior or CataList. Check unresolved structures, duplicate identities, salts, stereochemistry and missing identifiers.",
          "Use exact/substructure/similarity search to remove duplicates or build a focused analogue set. Record the similarity method and threshold.",
          "Export a clean SDF for structure-based tools and a SMILES/CSV table with stable IDs for cheminformatics, QSAR and ADMET workflows."
        ],
        tips: [
          "Do not collapse stereoisomers or tautomers unless the standardisation policy explicitly requires it.",
          "For screening libraries, keep supplier/catalogue identifiers separate from chemical identifiers.",
          "Keep a frozen raw download; standardisation can change molecular representation and sometimes apparent identity."
        ],
        outputs: ["A deduplicated SDF/SMILES library", "A manifest linking every structure to its source identifier and retrieval date"],
        quickStart: "Use the web databases for acquisition, then DataWarrior or CataList for structure-aware inspection and conversion."
      },
      {
        id: "protein-structure", group: "Protein and structure", title: "Find or build the protein structure",
        summary: "Select a defensible experimental structure or generate a predicted model when experimental coverage is insufficient.",
        tools: ["rcsb-pdb", "alphafold-protein-structure-database", "alphafold-3-server", "colabfold", "assayer-swiss-model"],
        inputs: "UniProt accession or FASTA sequence; ideally the intended species, isoform, construct and ligand/cofactor context.",
        steps: [
          "Search RCSB PDB by accession, gene/protein name or sequence. Filter to the correct organism and inspect the experimental method, resolution, construct, mutations and chain coverage.",
          "Prefer a relevant ligand-bound structure when available. Download the original mmCIF/PDB file and the structure validation report; record PDB ID, chain, ligand and citation.",
          "If experimental coverage is missing, inspect the AlphaFold Protein Structure Database for a predicted monomer model. Download the model and review per-residue confidence.",
          "For a new sequence or complex prediction, use AlphaFold Server or ColabFold where appropriate. For comparative modelling, use SWISS-MODEL with an explicit template.",
          "Align candidate structures and inspect missing loops, domain arrangement, oligomeric state, cofactors, metals and the binding-site region before selecting a working model."
        ],
        tips: [
          "An AlphaFold model is not an experimental ligand-bound pose. Do not treat a predicted pocket orientation as experimentally validated.",
          "Check construct boundaries and biological assembly; a crystal chain may omit domains or interaction partners.",
          "For docking, retain required cofactors/metals and decide deliberately which waters and alternate conformations to keep."
        ],
        outputs: ["A curated PDB/mmCIF structure and selected chain", "A structure manifest with source, method, resolution/confidence and preparation notes"],
        quickStart: "Start with RCSB PDB. Use AlphaFold DB for an existing predicted model; use AlphaFold Server or ColabFold only when a new prediction is needed."
      },
      {
        id: "pocket-analysis", group: "Protein and structure", title: "Detect and assess binding pockets",
        summary: "Compare complementary pocket-detection and hotspot methods, then inspect candidate sites in the protein's biological context.",
        tools: ["p2rank", "fpocket", "dogsitescorer", "ftmap", "cavityplus"],
        inputs: "A prepared PDB structure; a ligand-bound structure is particularly useful as a reference.",
        steps: [
          "Prepare the coordinate file: confirm chain/biological assembly, remove irrelevant crystallisation additives, retain biologically important cofactors/metals, and document treatment of waters and alternate locations.",
          "Run P2Rank/PrankWeb for ranked ligand-binding-site predictions. The PrankWeb interface accepts a structure upload and returns ranked sites and residue-level predictions.",
          "Run fpocket as a complementary geometric cavity detector. Inspect the generated pocket descriptors and coordinates rather than relying only on the rank.",
          "For hotspot or allosteric questions, add FTMap or CavityPlus; use ProteinsPlus/DoGSiteScorer as another site-characterisation route.",
          "Compare predicted residues with known ligand contacts, catalytic residues, conservation, mutagenesis and biological literature. Visualise the proposed pocket with PyMOL."
        ],
        tips: [
          "Use at least two complementary methods when the site is uncertain. Agreement is useful evidence, not proof.",
          "Scores from different pocket tools have different definitions and must not be directly averaged.",
          "A cavity can be a crystal artefact, interface, cryptic site or irrelevant surface depression. Validate it biologically."
        ],
        outputs: ["Ranked pocket candidates and residue lists", "Pocket coordinates/selection and a justified docking-site choice"],
        quickStart: "For a GUI route, upload the prepared PDB to PrankWeb or ProteinsPlus. For a local route, download fpocket/P2Rank from their official repositories and follow their current installation instructions."
      },
      {
        id: "docking", group: "Protein and structure", title: "Prepare ligands and run molecular docking",
        summary: "Prepare receptor and ligand consistently, validate the search box with a known ligand and run a small, reproducible docking pilot.",
        tools: ["cb-dock3", "gnina", "autodock-vina", "meeko", "assayer-diffdock", "assayer-dockm8"],
        inputs: "Protein PDB/mmCIF, candidate ligands (SDF/SMILES), and a selected pocket or reference ligand pose.",
        steps: [
          "Choose a ligand-bound experimental structure where possible. Record the receptor chain, cofactor/metal policy, waters, protonation assumptions and any missing atoms/residues.",
          "Prepare ligands with Meeko (or the preparation route documented for the selected docking engine). Check stereochemistry, protonation/tautomer state, bond orders and formal charges before conversion.",
          "Define the search box from the co-crystallised ligand or validated pocket coordinates. A 5 Å padding around a reference ligand envelope is a reasonable starting point, not a universal setting; inspect the box visually.",
          "Run a small pilot first. Use CB-Dock3 for a browser-first run, or GNINA/AutoDock Vina locally. Keep the exact command/configuration, software version, seed, receptor and ligand identifiers.",
          "Redock the crystallographic ligand after preparing it independently. Compare the recovered pose with the native pose (with suitable atom mapping) and inspect key contacts before screening a larger set.",
          "Export poses and scores with stable compound IDs. Review poses in PyMOL and reject obvious clashes, strained geometries and implausible orientations."
        ],
        tips: [
          "Docking scores are ranking heuristics, not experimental binding free energies or proof of activity.",
          "GNINA CNNscore/CNNaffinity and Vina-like energies have different scales and directions. Do not average raw scores across engines.",
          "If the pocket or receptor state is uncertain, use an ensemble and report each receptor/engine separately."
        ],
        outputs: ["Prepared receptor/ligand files and a documented search box", "Pose SDF/PDBQT files, logs and a compound-level score table"],
        quickStart: "For a no-install pilot, use CB-Dock3. For local work, install Meeko and GNINA or AutoDock Vina using the official release/package instructions."
      },
      {
        id: "interaction-analysis", group: "Protein and structure", title: "Analyse protein–ligand interactions",
        summary: "Generate interpretable interaction reports/fingerprints and inspect the geometry in a molecular viewer.",
        tools: ["plip-protein-ligand-interaction-profiler", "prolif", "pymol-open-source"],
        inputs: "A ligand-bound PDB or one chemically validated docking pose plus the corresponding protein structure.",
        steps: [
          "Select one clearly identified ligand pose and confirm residue/chain/atom identity. Use a structure with correct bond orders and chemistry; prepare hydrogens consistently when required.",
          "Upload a ligand-bound complex to the PLIP web server for a typed interaction report, or install the PLIP CLI for batch processing.",
          "For a larger pose series, install ProLIF in a Python environment and generate interaction fingerprints from a prepared protein and SDF pose set.",
          "Visualise the same pose in PyMOL. Check hydrogen-bond directionality, donor/acceptor identity, aromatic geometry, salt-bridge charge state, metal coordination and steric clashes.",
          "Export the interaction report/fingerprint with compound ID, pose source, receptor chain and software version. Compare patterns across analogues rather than treating one contact as proof of potency."
        ],
        tips: [
          "PLIP and ProLIF classify interactions using their own geometric/chemical rules. Verify important contacts manually.",
          "A short interatomic distance alone is not enough to label a hydrogen bond or hydrophobic interaction.",
          "Keep the original crystallographic complex separate from docking-derived poses."
        ],
        outputs: ["Typed interaction report or fingerprint matrix", "Annotated structure image and residue-level interaction table"],
        quickStart: "Use the PLIP web server for a single complex. Install ProLIF with pip for reproducible batch analysis; use the open-source PyMOL build for visual inspection."
      },
      {
        id: "molecular-dynamics", group: "Protein and structure", title: "Set up a molecular-dynamics simulation",
        summary: "Move from a validated complex to a force-field-consistent simulation protocol; this is a higher-compute follow-up, not a substitute for structural validation.",
        tools: ["gromacs", "openmm", "ambertools", "acpype", "namd", "vmd", "openmmdl"],
        inputs: "A curated protein–ligand complex, ligand stereochemistry/charges, water/ion conditions and a validated force-field plan.",
        steps: [
          "Start only from a chemically checked complex. Resolve missing atoms/loops, termini, protonation states, cofactors, metal coordination and alternate conformations.",
          "Choose one compatible force-field family for the protein, ligand, water and ions. Use AmberTools/ACPYPE or the relevant parameterisation workflow to generate ligand parameters; inspect atom types, charges and bonded terms.",
          "Build the solvated system with GROMACS or OpenMM. Define box size, ionic strength, water model, constraints and non-bonded settings explicitly.",
          "Perform energy minimisation, then restrained equilibration (typically NVT followed by NPT where appropriate). Check temperature, pressure, density, energy and restraint release before production.",
          "Run independent replicas with recorded seeds and sufficient sampling for the scientific question. Monitor RMSD, RMSF, contacts, hydrogen bonds, ligand pose stability and relevant collective variables.",
          "Use VMD or an appropriate analysis workflow to inspect trajectories. Archive the topology, coordinates, parameters, logs, seeds and analysis scripts."
        ],
        tips: [
          "Parameter compatibility matters more than selecting a fashionable engine. Do not mix force-field terms casually.",
          "A stable trajectory does not establish binding affinity; a short trajectory cannot prove a ligand is a binder.",
          "Plan GPU/HPC storage and production time before generating long trajectories. Use replicas to assess sampling variability."
        ],
        outputs: ["Reproducible topology/coordinate/parameter set", "Equilibrated production trajectories and analysis reports"],
        quickStart: "For a local open-source route, install GROMACS and use its official manual. OpenMM is useful for Python-driven systems. Ligand parameterisation is a separate, chemistry-sensitive step."
      },
      {
        id: "qsar", group: "Medicinal chemistry", title: "Build and validate a QSAR model",
        summary: "Construct a single-endpoint dataset, prevent analogue leakage and measure generalisation on a chemically meaningful split.",
        tools: ["ranqsar", "qsartuna", "chemprop", "assayer-qsprpred", "knime"],
        inputs: "A curated activity CSV with canonical SMILES, stable compound IDs and one numerical endpoint (or a clearly defined classification label).",
        steps: [
          "Choose one endpoint and assay context. Standardise units, document relation/censoring policy, resolve or annotate duplicates and remove invalid structures. Keep the original measurement and source fields.",
          "Prepare a tidy table: compound_id, canonical_smiles, endpoint_value, endpoint_unit, assay_id, target_id and source. Do not silently mix IC50, Ki, Kd or EC50.",
          "For a GUI workflow, open RANQSAR and import the curated table; for an automated Python workflow, install QSARtuna, Chemprop or QSPRpred and follow the current project examples.",
          "Split by Bemis–Murcko scaffold or use a time-based split where suitable. Keep all close analogues from a scaffold in one partition to reduce analogue leakage.",
          "Train a simple baseline before tuning. Evaluate MAE/RMSE and R² for regression or ROC-AUC/PR-AUC for classification; repeat splits or bootstrap where data allow.",
          "Report applicability domain, prediction uncertainty, training-set range, scaffold coverage and an external/prospective test where possible."
        ],
        tips: [
          "Random splits often overestimate performance when close analogues occur in both train and test sets.",
          "Do not use a model beyond its applicability domain or interpret feature importance as causal mechanism.",
          "Keep descriptor generation, standardisation, split seed, software version and hyperparameters."
        ],
        outputs: ["A versioned model and split definition", "Out-of-sample predictions, metrics and applicability/uncertainty report"],
        quickStart: "RANQSAR provides a Windows GUI route. QSARtuna/Chemprop are code-first options; use the official repository examples rather than copying an unpinned environment."
      },
      {
        id: "molecular-design", group: "Medicinal chemistry", title: "Design analogues or generate new molecules",
        summary: "Choose an explicit design operation—matched analogues, scaffold decoration, fragment growth/linking or de novo generation—and preserve the design rationale.",
        tools: ["reinvent4", "drugex", "crem-pharm", "fragmenstein", "synthemol", "rxnflow"],
        inputs: "A seed ligand/scaffold or positioned fragments; for structure-guided work, a validated protein structure and pocket.",
        steps: [
          "Define the medicinal-chemistry objective first: improve a particular property, test a binding interaction, explore a scaffold, or improve synthetic accessibility. Set hard filters and acceptable trade-offs before generating molecules.",
          "For matched analogues/R-group exploration, use CReM-pharm or REINVENT4 LibInvent. For a major scaffold change or whole-molecule optimisation, evaluate REINVENT4 Mol2Mol or DrugEx.",
          "For two positioned fragments or a fragment-growing hypothesis, use Fragmenstein and preserve the anchor geometry. Use a pocket-conditioned generator only when the protein/pocket is prepared and validated.",
          "For synthesis-aware generation, consider SyntheMol or RxnFlow with an explicit building-block/reaction space and record its source and constraints.",
          "Sanitise, standardise and deduplicate every output. Check stereochemistry, charge, valence, strain, novelty, model applicability, ADMET and synthetic feasibility.",
          "Rank a diverse, small set for manual review. Keep generator version, configuration, seed, starting structures, rejected structures and reasons."
        ],
        tips: [
          "A high reward or docking score can reflect exploitation of the scoring function. Use independent validation and simple baselines.",
          "Do not treat generated molecules as predicted binders or as experimentally validated leads.",
          "Prefer matched pairs and interpretable hypotheses when the goal is to learn SAR."
        ],
        outputs: ["A traceable generated analogue set", "A ranked, diverse shortlist with design rationale and validation flags"],
        quickStart: "REINVENT4 is a powerful code-first framework but needs a configured environment and scoring setup. CReM-pharm or Fragmenstein may be more focused for constrained analogue or fragment tasks."
      },
      {
        id: "admet", group: "Medicinal chemistry", title: "Predict physicochemical and ADMET properties",
        summary: "Profile the same standardised structures across complementary endpoints, retain model provenance and plan experimental follow-up.",
        tools: ["admet-ai", "admetlab-3-0", "swissadme", "protox-3-0", "admetica", "assayer-opera"],
        inputs: "A clean SMILES/SDF file with a stable compound ID and defined structure-standardisation policy.",
        steps: [
          "Create a standardised compound table with stable IDs, canonical SMILES, stereochemistry and salt/tautomer policy. Keep the submitted structure string for each model.",
          "Submit the same structure set to ADMET-AI and ADMETlab 3.0 for broad endpoint coverage; use SwissADME for physicochemical/drug-likeness context and ProTox 3.0 for toxicity hypotheses.",
          "For a local reproducible workflow, install Admetica and run the current documented model pipeline. Record package/model version and any optional dependencies.",
          "Download each result separately. Preserve endpoint definitions, units, prediction direction, applicability/uncertainty flags, date, service and model version.",
          "Compare predictions endpoint-by-endpoint; investigate disagreement and select experiments (for example solubility, permeability, microsomal stability or cytotoxicity) to resolve decision-critical uncertainty."
        ],
        tips: [
          "Do not average unlike endpoint scores or treat a drug-likeness score as an ADMET measurement.",
          "Predictions are model estimates, not measured safety or clinical outcomes.",
          "For CNS projects, assess BBB/brain exposure explicitly; generic lipophilicity or a single BBB classifier is not proof of brain penetration."
        ],
        outputs: ["A compound-by-endpoint ADMET matrix with provenance", "An experimental follow-up shortlist and uncertainty notes"],
        quickStart: "ADMET-AI, ADMETlab 3.0, SwissADME and ProTox are browser-first. Admetica provides a local Python/CLI route when reproducibility and batch processing are priorities."
      },
      {
        id: "synthesis", group: "Medicinal chemistry", title: "Evaluate synthetic routes and building blocks",
        summary: "Compare retrosynthetic proposals, inspect reaction precedent and assess practical access to a nominated compound or analogue series.",
        tools: ["aizynthfinder", "assayer-askcos", "assayer-synplanner", "renkin", "rxn-sandbox", "assayer-ibm-rxn-for-chemistry", "retrobiocat"],
        inputs: "A validated target SMILES with intended stereochemistry, salt form and an approximate scale.",
        steps: [
          "Confirm the target structure, stereochemistry, tautomer/salt form and functional-group constraints. Save the canonical SMILES and identifier.",
          "Submit the target to AiZynthFinder or ASKCOS and compare alternative disconnections. For a web-first route, use a hosted planner where access is available; for AiZynthFinder, install the package and configure the required policy/template models and stock files.",
          "Check whether key starting materials are present in the selected building-block stock and confirm supplier/catalogue availability independently.",
          "Inspect high-risk transformations against literature precedent, substrate scope, chemoselectivity, regio-/stereoselectivity, protecting-group needs, hazards and purification requirements.",
          "Compare routes for step count, convergence, analogue-series flexibility, uncertain steps and availability. Have a synthetic chemist review before treating a route as executable."
        ],
        tips: [
          "A route planner predicts plausible disconnections; it does not demonstrate yield, selectivity, safety or that a reaction will work on your substrate.",
          "AiZynthFinder requires compatible expansion/filter policy files and stock configuration; installing the Python package alone is not a complete working setup.",
          "Use biocatalytic RetroBioCat only when the proposed chemistry is enzyme-mediated."
        ],
        outputs: ["Alternative retrosynthetic routes with assumptions", "A building-block/availability list and manual route-review checklist"],
        quickStart: "Start with a hosted route planner for exploration. For local AiZynthFinder, download the source and follow its model/configuration setup documentation."
      },
      {
        id: "chemical-conversion", group: "Medicinal chemistry", title: "Draw, identify and convert chemical structures",
        summary: "Move safely between names, identifiers, drawn structures and molecular file formats while preserving chemical identity.",
        tools: ["catalist", "open-babel", "orthonym", "ketcher"],
        inputs: "A chemical name, CAS number, SMILES, InChI, SDF/MOL file or a structure to draw.",
        steps: [
          "If starting from a name or CAS, use CataList to resolve the chemical record and inspect the returned structure; for name recognition, use Orthonym as an additional route.",
          "Draw or correct the structure in Ketcher. Check stereochemistry, charges, aromaticity, salts and isotopes explicitly.",
          "Use Open Babel for format conversion. Example: obabel input.sdf -O output.smi. Review the resulting SMILES and make sure atom/bond information has not been lost.",
          "Keep a stable compound ID and export both a human-readable spreadsheet and a machine-readable SDF/SMILES file.",
          "Round-trip a small test set (convert out and back) and compare canonical structures before converting a large library."
        ],
        tips: [
          "Format conversion is not chemical validation. Verify stereochemistry, charges, tautomers, isotopes and disconnected components.",
          "Name-to-structure services may query external databases. Do not submit confidential structures or sensitive metadata.",
          "Keep the original file and record the software/version and conversion options."
        ],
        outputs: ["Verified structure records and converted files", "A mapping table from original identifiers to standardised structure IDs"],
        quickStart: "CataList is the GUI option for name/CAS/SMILES lookup and inventory-friendly import/export. Open Babel is the general local format converter; Ketcher is useful for drawing and manual correction."
      },
      {
        id: "reagent-management", group: "Laboratory and organisation", title: "Manage reagent and chemical inventories",
        summary: "Build a searchable chemical stock catalogue, visualise structures and export a traceable inventory. CataList is the first recommendation for this task.",
        tools: ["catalist", "open-enventory", "openbis"],
        inputs: "An existing CSV/XLS/XLSX inventory or a list of reagent names, CAS numbers, SMILES and supplier records.",
        steps: [
          "Download CataList v1.0.0 from its official GitHub release. The currently published binary is a Windows executable (CataList.exe); no Linux/macOS installer is listed in that release.",
          "Prepare a source spreadsheet with one row per reagent and stable internal IDs. Include Name, CAS, SMILES, supplier, catalogue number, lot/batch, amount, unit, storage location, expiry/retest date and safety-document reference where available.",
          "Open CataList and click Import. Select CSV, XLS/XLSX, SDF or SMILES; for a spreadsheet, map the relevant columns (for example Product Name → Name).",
          "Check unresolved or mismatched identities using the Missing Info view. Confirm Name/CAS/SMILES matches before accepting any lookup or overwriting a row.",
          "Use Calculate Properties to add MW, LogP, TPSA, HBD, HBA and rotatable bonds. Filter by functional group, text, formula or drawn exact/substructure/similarity query.",
          "Export a formatted XLSX for the team and SDF/SMILES for downstream software. Keep timestamped backups of the original inventory and exported catalogue."
        ],
        tips: [
          "CataList resolves structures and organises chemical records; do not assume it replaces a validated LIMS or a regulated stock-control system.",
          "Keep supplier, lot, quantity, unit, storage and expiry columns in the source workbook. Verify that custom fields survive import/export before relying on them as your authoritative stock record.",
          "Name/CAS lookup may contact public services such as PubChem or CACTUS. Other processing is local according to the project documentation; avoid sending confidential records."
        ],
        outputs: ["Searchable structure-linked reagent catalogue", "Backed-up CSV/XLSX inventory and SDF/SMILES exports"],
        quickStart: "CataList is the recommended first tool here. Its currently listed v1.0.0 release provides a Windows executable; use the release page for the file and README/PDF for the import/export instructions."
      },
      {
        id: "lab-records", group: "Laboratory and organisation", title: "Organise experiments, samples and research records",
        summary: "Choose an electronic lab notebook or research-data platform, assign stable sample IDs and link raw data to interpreted results.",
        tools: ["chemotion-eln", "elabftw", "openbis", "zenodo", "knime"],
        inputs: "A lab/team structure, sample naming convention, user roles and the types of experiment/data to record.",
        steps: [
          "Choose a platform based on hosting and governance: Chemotion ELN for chemistry experiments/substances/reactions; eLabFTW for a general ELN; openBIS for structured research data and sample collections.",
          "For hosted/self-managed deployments, follow the official administrator installation guide and define backup, authentication, user roles and permissions before importing live records.",
          "Create a stable sample/compound ID scheme and use the same IDs in CataList, raw instrument files, analysis scripts and ELN entries.",
          "Record protocol version, reagent lots, instrument settings, operator, date, raw-file location and processing history for each experiment.",
          "Archive publication datasets and immutable analysis snapshots with Zenodo. Use KNIME for repeatable GUI data workflows where suitable."
        ],
        tips: [
          "CataList is for chemical inventory/structure management; use an ELN/LIMS for experiment execution and audit trails.",
          "Self-hosted systems require maintenance, backups, access controls and upgrades. Do not expose a server before configuring authentication.",
          "Keep raw instrument files immutable and link processed data to the exact software version and parameters."
        ],
        outputs: ["A sample/compound ID convention", "Structured experimental records and backed-up data links"],
        quickStart: "For a chemistry-focused ELN, start with Chemotion. eLabFTW is a general lab notebook option; openBIS is more infrastructure-heavy and suited to structured data management."
      },
      {
        id: "nmr-analysis", group: "Laboratory and organisation", title: "Process and interpret NMR data",
        summary: "Inspect spectra, fit appropriate models and preserve raw acquisitions separately from processed/analysed data.",
        tools: ["nmrium", "chemex", "multinmrfit", "kendraw"],
        inputs: "Raw FIDs or vendor-exported spectra, experiment metadata, sample ID and the intended analysis (processing, assignment or model fitting).",
        steps: [
          "Keep the original FID/vendor data untouched. Copy it into a project folder with instrument, nucleus, solvent, temperature, pulse/program and sample metadata.",
          "Use NMRium to inspect supported spectra in the browser and export a processed/standard format where supported. Retain the original source files.",
          "For specialised NMR fitting, use ChemEx for exchange/relaxation-oriented analyses or MultiNMRFit for supported multi-spectrum fitting workflows. Check each package's current supported experiment formats before importing.",
          "Use Kendraw for chemical drawing/annotation where it assists with assignment or figure preparation; it is not a replacement for spectral processing.",
          "Save processing/fitting parameters, residuals, fit diagnostics and exported figures with the sample ID and software version."
        ],
        tips: [
          "Do not overwrite raw FIDs. Keep each processing/fitting iteration reproducible.",
          "Use the correct pulse sequence/model and inspect residuals; visually good fits can still be underdetermined.",
          "Confirm import/export support against the current application documentation before batch-converting vendor files."
        ],
        outputs: ["Processed spectra and saved fitting parameters", "Fit diagnostics, assignments/annotations and publication-ready exports"],
        quickStart: "Use NMRium for browser-based inspection. Install ChemEx or MultiNMRFit only when the experiment type matches their supported modelling workflow."
      },
      {
        id: "protein-design", group: "Protein and structure", title: "Design or redesign proteins and peptides",
        summary: "Select the design problem first—backbone generation, sequence redesign, binder/complex modelling or peptide design—and evaluate outputs independently.",
        tools: ["assayer-rfdiffusion", "assayer-chroma", "assayer-antifold", "assayer-chai-1", "assayer-peptidy", "assayer-zebra3d", "cosmic2"],
        inputs: "Protein sequence (FASTA) and, depending on the method, a target structure, motif, scaffold, epitope or interface specification.",
        steps: [
          "Define the task precisely: de novo backbone generation, sequence redesign of an existing fold, antibody sequence design, peptide design or complex prediction. These are different workflows.",
          "Prepare the target FASTA/structure and document chain IDs, residue numbering, disulfides, cofactors, interface constraints and any fixed motif.",
          "Use RFdiffusion or Chroma for suitable structure-generation/design tasks. Use AntiFold for antibody sequence redesign and a peptide-focused method when the target is a peptide.",
          "Run the method's official environment/install procedure and confirm model weights/checkpoints and GPU requirements before launching a large job.",
          "Use Chai-1 or another suitable structure predictor as an independent structural check where appropriate. Inspect confidence, clashes, interface geometry, sequence plausibility and developability.",
          "Cluster and diversify outputs, preserve seeds/configurations and plan experimental expression/binding/functional validation."
        ],
        tips: [
          "A designed sequence or predicted complex is a hypothesis, not proof of folding, expression, binding or function.",
          "Check the exact model weights, licensing and GPU requirements in the official repository; some methods require separate downloads or access conditions.",
          "Use independent evaluation rather than selecting designs solely on the score used during generation."
        ],
        outputs: ["Traceable design sequences/structures and configuration files", "A diverse candidate shortlist with independent evaluation results"],
        quickStart: "This is usually a code/GPU workflow. Start from the chosen method's official repository and model-weight instructions; do not assume the Git checkout alone contains the trained weights."
      },
      {
        id: "workflow-automation", group: "Laboratory and organisation", title: "Automate and reproduce multi-tool workflows",
        summary: "Turn a successful manual protocol into a rerunnable pipeline with explicit inputs, versions, parameters and outputs.",
        tools: ["knime", "nextflow", "zenodo"],
        inputs: "A working manual protocol, stable input/output formats, sample identifiers and a computing environment.",
        steps: [
          "First make each analysis reproducible manually: freeze a representative input, tool versions, parameter files and expected outputs.",
          "Use KNIME Analytics Platform for a GUI-driven workflow that links data import, filtering, chemical analysis and report generation.",
          "Use Nextflow when the workflow needs command-line execution, parallel jobs, containers or portability across local/HPC/cloud environments.",
          "Separate raw inputs, intermediate files, final outputs, logs and configuration. Store a manifest with tool versions, container/image tags, seeds and checksums.",
          "Test the pipeline on a small known example and compare the results with the validated manual run before scaling up.",
          "Archive the released workflow, configuration, environment and associated dataset on Zenodo with a versioned record."
        ],
        tips: [
          "Automation makes mistakes repeatable too: validate each stage and fail loudly when expected files or metadata are missing.",
          "Use pinned dependencies or containers; avoid relying on whatever version happens to be installed.",
          "Keep credentials, private patient data and proprietary compounds out of public workflow repositories."
        ],
        outputs: ["A rerunnable workflow with a README and configuration", "Versioned datasets, logs and reproducibility manifest"],
        quickStart: "KNIME is the easiest GUI-first route. Nextflow is a stronger choice for reproducible command-line and HPC pipelines; Zenodo can archive a release and dataset."
      }
    ]
  };

  root.CHEMISFREE_WORKFLOW_DATA = data;
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
