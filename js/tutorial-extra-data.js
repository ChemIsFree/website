(function (root) {
  "use strict";
  const extra = [
    {
      id:"alphafold-server", toolId:"alphafold-3-server",
      title:"AlphaFold Server: predict a protein–ligand or biomolecular complex",
      area:"Protein Structures", subsection:"Protein structure and complex prediction", level:"Beginner", duration:"20–35 min",
      summary:"Submit protein and partner inputs, retrieve a predicted complex and inspect confidence before using it.",
      intro:"AlphaFold Server is a hosted AlphaFold 3 workflow. A predicted complex is a structural hypothesis, not experimental proof of binding. Check current service terms before research use.",
      prerequisites:["A protein FASTA/amino-acid sequence and, for complex prediction, partner sequences or supported ligand/ion identifiers.","Know the target species and isoform; document any sequence trimming."],
      steps:[
        {title:"Start a job",text:"Open AlphaFold Server, create a new prediction and give the job a descriptive target/construct name."},
        {title:"Add the protein",text:"Choose the protein entity and paste the amino-acid sequence or FASTA contents. Check the displayed sequence length and characters."},
        {title:"Add partner entities",text:"Use the entity selectors to add other protein, DNA/RNA chains or supported ligands/ions. Set copies only when the biological assembly requires them."},
        {title:"Submit and inspect",text:"Review chain names, sequences and component identities, submit the job, then inspect the completed model and confidence outputs. Download coordinates and open them in PyMOL."}
      ],
      codes:[], tips:["A high-confidence fold does not establish that an interaction occurs in biology.","Check isoform, missing domains, disordered regions and partner stoichiometry.","The service has distinct code/model/output terms; check current restrictions before use."],
      links:[{title:"AlphaFold Server",url:"https://alphafoldserver.com/"},{title:"Step-by-step server guide",url:"https://www.ebi.ac.uk/training/online/courses/alphafold/alphafold-3-and-alphafold-server/alphafold-server-your-gateway-to-alphafold-3/a-step-by-step-guide-to-generating-predictions-with-alphafold-server/"}]
    },
    {
      id:"autodock-vina", toolId:"autodock-vina",
      title:"AutoDock Vina: prepare, dock and validate a ligand pose",
      area:"Structure-Based", subsection:"Molecular docking and virtual screening", level:"Beginner", duration:"35–60 min",
      summary:"Prepare PDBQT files, define a ligand-centred box, redock a known ligand and inspect the resulting pose.",
      intro:"This guide covers a single-ligand pilot before screening. Vina scores are ranking heuristics, not experimental binding free energies.",
      prerequisites:["A ligand-bound PDB structure and matching ligand as SDF/MOL2.","Conda/Miniforge, Meeko and PyMOL for preparation and visual inspection."],
      steps:[
        {title:"Install in an isolated environment",text:"Create a dedicated Conda environment and install Vina, Meeko and RDKit. Run vina --help and Meeko preparation help commands."},
        {title:"Prepare the receptor",text:"Choose the biological assembly and chain, inspect missing atoms, alternate locations, metals, cofactors and waters, then save a receptor-only PDB and prepare it as PDBQT with Meeko."},
        {title:"Prepare the ligand",text:"Use SDF/MOL2 to preserve bond orders. Check protonation, charge and stereochemistry, create ligand PDBQT and inspect it in a viewer."},
        {title:"Define the docking box",text:"Calculate the box centre and dimensions from the co-crystallised ligand. Add a modest margin and verify that the box encloses the experimental site."},
        {title:"Redock, then run a pilot",text:"Redock the native ligand and compare the pose with the crystal structure. Only after a plausible redock, dock a small diverse set and save poses, logs and settings."}
      ],
      codes:[
        {title:"Install Vina and Meeko",lang:"bash",code:"conda create -n vina python=3.11 -y\nconda activate vina\npip install vina meeko rdkit\nvina --help\nmk_prepare_receptor.py --help\nmk_prepare_ligand.py --help"},
        {title:"Prepare receptor and ligand",lang:"bash",code:"mk_prepare_receptor.py -i receptorH.pdb -o receptor -p\nmk_prepare_ligand.py -i ligand.sdf -o ligand.pdbqt"},
        {title:"Run docking",lang:"bash",code:"vina --receptor receptor.pdbqt --ligand ligand.pdbqt \\\n  --center_x 15.2 --center_y 53.9 --center_z 16.9 \\\n  --size_x 20 --size_y 20 --size_z 20 \\\n  --exhaustiveness 8 --seed 12345 \\\n  --out docked.pdbqt --log vina.log",note:"Replace the example centre with values measured from your own site. These coordinates are illustrative, not universal."}
      ],
      tips:["Never screen a library before checking that the receptor and native ligand redock plausibly.","Check ligand protonation, stereochemistry and atom mapping before interpreting pose RMSD.","Do not compare raw scores from different scoring functions as the same physical quantity."],
      links:[{title:"AutoDock Vina documentation",url:"https://autodock-vina.readthedocs.io/en/stable/"},{title:"Basic docking tutorial",url:"https://autodock-vina.readthedocs.io/en/stable/docking_basic.html"},{title:"Meeko documentation",url:"https://meeko.readthedocs.io/"}]
    },
    {
      id:"plumed", toolId:"plumed",
      title:"PLUMED: analyse a trajectory with a simple collective variable",
      area:"Molecular Dynamics", subsection:"Enhanced sampling and free energy", level:"Intermediate", duration:"30–50 min",
      summary:"Install PLUMED, post-process a trajectory with a simple collective variable and interpret the output.",
      intro:"PLUMED is an analysis and enhanced-sampling plugin for MD engines. Start by post-processing an existing trajectory before attempting biased simulations.",
      prerequisites:["A trajectory and matching topology/reference structure from a completed MD run.","PLUMED installed; for coupled runs, the MD engine must include the PLUMED interface."],
      steps:[
        {title:"Check the installation",text:"Run plumed --help and plumed driver --help. For a coupled GROMACS run, confirm that your gmx mdrun build exposes a -plumed option."},
        {title:"Choose a coordinate",text:"Pick a simple collective variable, such as a distance between two atoms. Confirm the atom indices and trajectory units from the topology."},
        {title:"Write the input file",text:"Create plumed.dat with a DISTANCE action and PRINT action. Use one-based atom indices and set an output stride."},
        {title:"Run and inspect",text:"Post-process the trajectory with plumed driver, then plot COLVAR against frame/time. Check atom mapping, units and periodic-boundary effects before interpreting the trace."}
      ],
      codes:[
        {title:"Simple PLUMED input",lang:"text",code:"UNITS LENGTH=nm TIME=ps\n\nd1: DISTANCE ATOMS=1,10\nPRINT ARG=d1 STRIDE=100 FILE=COLVAR",note:"Replace atom indices with your own topology indices. Units must match the coordinate/time conventions of your trajectory."},
        {title:"Post-process an XTC trajectory",lang:"bash",code:"plumed driver --mf_xtc trajectory.xtc \\\n  --pdb reference.pdb --plumed plumed.dat",note:"Use a compatible PDB reference with the same atom ordering. Check plumed driver --help for options in your version."}
      ],
      tips:["Atom indices must refer to the correct topology atoms.","GROMACS commonly uses nm and ps; never assume Angstroms.","Validate a collective variable before using it to bias sampling."],
      links:[{title:"PLUMED documentation",url:"https://www.plumed.org/doc-v2.11/user-doc/html/"},{title:"PLUMED driver",url:"https://www.plumed.org/doc-v2.11/user-doc/html/driver/"}]
    },
    {
      id:"crem-pharm", toolId:"crem-pharm",
      title:"CReM-pharm: grow fragments to satisfy a 3D pharmacophore",
      area:"De Novo Design", subsection:"Pharmacophore and fragment-guided design", level:"Intermediate", duration:"45–90 min",
      summary:"Prepare a fragment conformer database, convert a pharmacophore to XYZ and run a constrained, synthesis-aware growth search.",
      intro:"CReM-pharm grows starting fragments to satisfy a 3D pharmacophore. Begin with a small fragment set and a short generation run; outputs are design hypotheses, not validated compounds.",
      prerequisites:["Python/Conda, RDKit/Open Babel and a conformer generator. The project recommends CDPKit.","A 3D pharmacophore in XYZ format and a starting fragment SMILES file."],
      steps:[
        {title:"Install dependencies",text:"Create a clean environment and install dependencies from the code panel. Confirm crempharm and gen_db respond to --help."},
        {title:"Prepare fragment conformers",text:"Create a SMILES file with one fragment per row and stable identifiers. Use gen_db to generate a modest number of conformers per fragment."},
        {title:"Prepare the pharmacophore",text:"Convert a Pharmit or LigandScout model to XYZ with pmapper, or create the XYZ manually. Check feature types, coordinates and exclusion volumes."},
        {title:"Run and review generation",text:"Choose three or four nearby feature IDs for initial matching, run crempharm with property limits and a fixed seed, then inspect candidates for chemistry, 3D fit and duplicates."}
      ],
      codes:[
        {title:"Install CReM-pharm",lang:"bash",code:"conda create -n crem-pharm python=3.11 -y\nconda activate crem-pharm\nconda install -c conda-forge python rdkit scikit-learn openbabel networkx=3.3 pyyaml dask distributed\npip install crem pmapper\npip install git+https://github.com/meddwl/psearch.git@crempharm\npip install crempharm"},
        {title:"Build a fragment conformer database",lang:"bash",code:"gen_db -i fragments.smi -o fragments.dat -n 10 -c 4 -v"},
        {title:"Run pharmacophore-guided generation",lang:"bash",code:"crempharm --query model.xyz --ids 2 5 6 \\\n  --output output_dir --clustering_threshold 3 \\\n  --db crem_fragment.db --conf_gen cdpkit --nconf 10 --seed 42 \\\n  --dist 1.5 --exclusion_volume 2.2 --fragments fragments.dat \\\n  --mw 450 --tpsa 120 --rtb 7 --logp 4 --ncpu 3 -w 10 --log run.log",note:"Replace feature IDs, file paths and property cutoffs with the values for your pharmacophore and project."}
      ],
      tips:["Pharmacophore feature IDs are zero-based; verify them before a long run.","Exclusion volumes and property cutoffs strongly affect output size.","Validate generated molecules independently for pose, strain, ADMET and synthetic feasibility."],
      links:[{title:"CReM-pharm repository and usage",url:"https://github.com/ci-lab-cz/crem-pharm"},{title:"pmapper",url:"https://github.com/DrrDom/pmapper"}]
    },
    {
      id:"ketcher", toolId:"ketcher",
      title:"Ketcher: draw a molecule and export SMILES or SDF",
      area:"Cheminformatics", subsection:"Structure drawing, conversion and name resolution", level:"Beginner", duration:"10–20 min",
      summary:"Draw a chemical structure, edit atoms and bonds, set stereochemistry and export a reusable identifier.",
      intro:"Ketcher is a browser-based chemical editor. This guide focuses on drawing one molecule and exporting it for RDKit, CataList or a docking workflow.",
      prerequisites:["A browser and the Ketcher editor.","The intended connectivity, charges and stereochemistry of the molecule."],
      steps:[
        {title:"Open a blank canvas",text:"Open Ketcher in Molecules mode. Choose a blank molecule canvas if an example is loaded."},
        {title:"Draw the scaffold",text:"Use the bond tool to draw the carbon skeleton. Change selected atoms to N, O, S or another element with the atom toolbar; use ring templates for cycles."},
        {title:"Set bond orders and stereochemistry",text:"Use double/triple bond tools and atom properties for charge/isotopes. Add wedge/dash bonds for stereocentres and check valence warnings."},
        {title:"Export and validate",text:"Download SDF or copy SMILES, then reopen the export in RDKit/DataWarrior or another viewer to confirm connectivity and stereochemistry."}
      ],
      codes:[],tips:["A clean 2D drawing does not guarantee correct stereochemistry or charge.","Use SDF when atom/bond properties matter; use SMILES for a compact identifier.","Validate the exported representation before docking or prediction."],
      links:[{title:"Ketcher repository and documentation",url:"https://github.com/epam/ketcher"},{title:"Ketcher user help",url:"https://github.com/epam/ketcher/blob/master/documentation/help.md"}]
    },
    {
      id:"iupac-name", toolId:"iupac-name",
      title:"iupac-name: convert between structures and IUPAC names in the browser",
      area:"Nomenclature & Format Conversion", subsection:"Bidirectional browser nomenclature", level:"Beginner", duration:"10–15 min",
      summary:"Draw a molecule to obtain a preferred IUPAC name, or paste a name and inspect the reconstructed structure.",
      intro:"The iupac-name app runs its naming engine in the browser. Outputs should still be checked for stereochemistry, salts and ambiguous inputs.",
      prerequisites:["A browser and a defined structure or systematic chemical name.","For structure-to-name, prepare a clean structure with the intended charge and stereochemistry."],
      steps:[
        {title:"Choose the conversion direction",text:"Open iupac-name and choose whether you are starting from a drawn structure or a text name."},
        {title:"Enter the molecule",text:"Draw atoms/bonds with stereochemistry or paste a complete systematic name. Avoid supplier shorthand and incomplete abbreviations."},
        {title:"Generate and inspect the result",text:"Run the naming or reconstruction action. Inspect the returned structure/name and any atom numbering or rule explanations."},
        {title:"Check and export",text:"Compare ring connectivity, substituents, charge and stereochemistry with the intended compound, then copy the result alongside the original input and compound ID."}
      ],
      codes:[],tips:["A preferred IUPAC name may differ from a supplier name or literature synonym.","Do not infer missing stereochemistry from an incomplete name.","The tool can work offline after it has loaded, but every output needs chemical identity review."],
      links:[{title:"iupac-name web application",url:"https://iupac-name.cheminfo.org/"},{title:"About and basic guide",url:"https://iupac-name.cheminfo.org/about"}]
    },
    {
      id:"chembl-multitask", toolId:"chembl",
      title:"ChEMBL multitask model: predict a panel of possible protein targets",
      area:"Target Identification", subsection:"Ligand-based target prediction", level:"Intermediate", duration:"25–40 min",
      summary:"Submit a molecule to the ChEMBL multitask neural network and review ranked target hypotheses with model limitations.",
      intro:"The ChEMBL multitask model predicts which proteins in its training panel may be associated with a compound. It is not an affinity predictor and is limited to the targets and chemistry represented in its training data.",
      prerequisites:["A standardised SMILES with defined stereochemistry and charge.","The online demo is the fastest route; local inference uses ONNX, RDKit Morgan fingerprints and ONNX Runtime."],
      steps:[
        {title:"Open the demo",text:"Open the ChEMBL multitask model demo and paste one SMILES or draw the query structure."},
        {title:"Check the structure",text:"Confirm connectivity, charge and stereochemistry in the displayed molecule before submitting."},
        {title:"Read the ranked targets",text:"Run prediction and record target identifiers and scores. Do not interpret scores as measured affinity."},
        {title:"Resolve and cross-check targets",text:"Open top target IDs in ChEMBL, confirm organism/target type/accession and compare with known activity or a second target-prediction resource."}
      ],
      codes:[
        {title:"Install local inference dependencies",lang:"bash",code:"conda create -n chembl-multitask python=3.11 -y\nconda activate chembl-multitask\npip install numpy onnxruntime rdkit"},
        {title:"Calculate the fingerprint and predict",lang:"python",code:"import onnxruntime as ort\nimport numpy as np\nfrom rdkit import Chem, DataStructs\nfrom rdkit.Chem import rdMolDescriptors\n\nFP_SIZE, RADIUS = 1024, 2\nmol = Chem.MolFromSmiles(\"CC(=O)Oc1ccccc1C(=O)O\")  # aspirin example\nif mol is None:\n    raise ValueError(\"Invalid SMILES\")\nfp = rdMolDescriptors.GetMorganFingerprintAsBitVect(mol, RADIUS, nBits=FP_SIZE)\nfeatures = np.zeros((FP_SIZE,), dtype=np.float32)\nDataStructs.ConvertToNumpyArray(fp, features)\n\nsession = ort.InferenceSession(\"trained_models/chembl_34_model/chembl_34_multitask.onnx\", providers=[\"CPUExecutionProvider\"])\npreds = session.run(None, {session.get_inputs()[0].name: features})\nprint(preds)",note:"Use the ONNX file and target mapping JSON from the same model release; the sample path is shown in the project's README."}
      ],
      tips:["The model's target panel is not the whole proteome; missing targets are not ruled out.","Check species and protein accessions before reporting predictions.","Separate predicted target hypotheses from experimental bioactivity."],
      links:[{title:"ChEMBL multitask model demo",url:"https://chembl.github.io/chembl_multitask_model/"},{title:"Model repository and local examples",url:"https://github.com/chembl/chembl_multitask_model"}]
    },
    {
      id:"drugbank", toolId:"drugbank",
      title:"DrugBank: inspect known drug–target relationships and mechanisms",
      area:"Target Identification", subsection:"Target and disease evidence databases", level:"Beginner", duration:"15–25 min",
      summary:"Find drugs linked to a protein target, inspect relationship types and trace supporting references before treating a drug as a chemical probe.",
      intro:"DrugBank connects drug records with targets, enzymes, carriers, transporters, mechanisms and clinical information. Access to detailed data packages and redistribution varies by licence.",
      prerequisites:["A drug name, DrugBank ID, target name or UniProt accession.","Some detailed downloads/API functions require an account or licence; check current access terms."],
      steps:[
        {title:"Search the record",text:"Open DrugBank and search by drug name, DrugBank ID, gene symbol or protein accession. Confirm organism and identity."},
        {title:"Open the protein relationship",text:"Inspect Targets, Enzymes, Carriers and Transporters on the drug record. Record linked protein accession and relationship type."},
        {title:"Interpret the relationship",text:"Distinguish TargetBond from EnzymeBond, CarrierBond or TransporterBond. Record whether the drug is an inhibitor, inducer, substrate, agonist, antagonist or binder."},
        {title:"Trace the evidence",text:"Open the linked reference, check assay/species/context and export only through features permitted by your account/licence."}
      ],
      codes:[],tips:["A visible web record does not grant unrestricted reuse of detailed data packages.","A drug may have several protein relationships; distinguish pharmacological targets from metabolic enzymes and transporters.","Cross-check target-linked compounds in ChEMBL and verify protein identity in UniProt."],
      links:[{title:"DrugBank",url:"https://go.drugbank.com/"},{title:"DrugBank target data guide",url:"https://dev.drugbank.com/guides/implementation/using_drugbank_target_data"},{title:"DrugBank documentation",url:"https://go.drugbank.com/documentation"}]
    },
    {
      id:"avogadro", toolId:"avogadro",
      title:"Avogadro: build, optimise and export a 3D molecule",
      area:"Visualization", subsection:"Molecular and protein visualization", level:"Beginner", duration:"20–30 min",
      summary:"Draw a small molecule, add a functional group, perform a basic geometry optimisation and export it for another chemistry tool.",
      intro:"Avogadro is a molecular editor and 3D viewer. Force-field optimisation does not predict a bioactive conformation or replace quantum-chemical calculations.",
      prerequisites:["Avogadro 2 installed from the official site.","A molecule to build or a name/SMILES to import."],
      steps:[
        {title:"Create or import a molecule",text:"Open Avogadro and choose File → New. To import a known compound, use Build → Insert → SMILES or Import → Download by Name where supported."},
        {title:"Draw the scaffold",text:"Choose the Draw tool, set element and bond type, then click/drag to add atoms and bonds. Use the template tool for common functional groups."},
        {title:"Set stereochemistry and optimise",text:"Add wedge/dash bonds, check charge and hydrogen count, then open Auto Optimize and select a suitable force field such as MMFF94 when available."},
        {title:"Save and export",text:"Save the editable file as CJSON. Use File → Export → Molecule for SDF/MOL2/XYZ and reopen the export in another tool."}
      ],
      codes:[],tips:["CJSON preserves Avogadro properties better than many interchange formats.","An MMFF/UFF minimisation is not a quantum calculation and does not identify a protein-bound pose.","Check atom mapping, charge and stereochemistry after export."],
      links:[{title:"Avogadro documentation",url:"https://avogadro.cc/docs/"},{title:"Building organic molecules",url:"https://avogadro.cc/docs/tutorials/building-organic-molecules.html"},{title:"Saving and exporting",url:"https://avogadro.cc/docs/getting-started/saving-files.html"}]
    },
    {
      id:"leview", toolId:"leview",
      title:"LeView: inspect a legacy 2D protein–ligand interaction diagram",
      area:"Visualization", subsection:"Protein–ligand interaction visualization", level:"Intermediate", duration:"20–30 min",
      summary:"Use an existing LeView installation to inspect a 2D ligand-contact diagram and verify it against the original 3D structure.",
      intro:"LeView is a legacy interaction-diagram program. Do not download unverified binaries; use it only if you already have a trusted installation. PLIP/ProLIF are maintained alternatives.",
      prerequisites:["A trusted institutional or previously installed LeView copy; do not install from unknown mirrors.","A ligand-bound PDB with known ligand residue name, chain and residue number."],
      steps:[
        {title:"Prepare the complex",text:"Open the PDB in PyMOL and identify ligand component, chain and residue number. Keep an untouched copy of the original complex."},
        {title:"Load the file",text:"Use the installed LeView version's file-open/import control and choose the ligand if prompted."},
        {title:"Generate the diagram",text:"Run the diagram-generation operation and save the image and intermediate file. Record reported residues/contact types."},
        {title:"Verify contacts in 3D",text:"Open the same PDB in PyMOL and check key residue geometry/distances. Repeat with PLIP if you need an independently typed report."}
      ],
      codes:[],tips:["LeView is marked as a legacy tool; do not make it the default choice for a new installation.","A 2D diagram can omit context; verify important claims against original coordinates.","Use PLIP/ProLIF for maintained alternatives when LeView is unavailable."],
      links:[{title:"LeView original publication",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3765711/"},{title:"PLIP alternative",url:"https://plip-tool.biotec.tu-dresden.de/plip-web/plip/index"}]
    },
    {
      id:"chemex", toolId:"chemex",
      title:"ChemEx: fit a first NMR chemical-exchange dataset",
      area:"Visualization", subsection:"NMR spectroscopy processing and analysis", level:"Intermediate", duration:"30–60 min",
      summary:"Install ChemEx, run its shipped 15N CPMG example, inspect the fit and understand the experiment/parameter files.",
      intro:"ChemEx analyses NMR chemical-exchange experiments such as CPMG relaxation dispersion and CEST. Current documentation uses Python 3.13+; older instructions may refer to other versions.",
      prerequisites:["Python 3.13+ and uv or an isolated Python environment.","An NMR dataset with experiment metadata, peak-intensity data and initial parameter files; the repository includes an example."],
      steps:[
        {title:"Install and verify",text:"Install ChemEx with uv or an isolated environment. Run chemex --version and chemex --help."},
        {title:"Get the example files",text:"Clone the official repository and open examples/Experiments/CPMG_15N_IP. Keep example data intact."},
        {title:"Inspect input files",text:"Check experiment type, spectrometer field, residue identifiers, data paths, intensity values and uncertainties."},
        {title:"Run and inspect the fit",text:"Run the documented example fit, inspect output plots/parameter tables and check residuals and parameter bounds before using your own data."}
      ],
      codes:[{title:"Install with uv",lang:"bash",code:"uv tool install chemex\nchemex --version\nchemex --help"},{title:"Clone the examples",lang:"bash",code:"git clone --depth 1 https://github.com/gbouvignies/ChemEx.git\ncd ChemEx/examples/Experiments/CPMG_15N_IP",note:"The PyPI package contains the application but the example data live in the repository."}],
      tips:["Do not mix intensity data from different experiments without matching experiment definitions.","The example is a workflow demonstration; replace its values only after reproducing the shipped result.","Check the current documentation version and Python requirement."],
      links:[{title:"ChemEx documentation",url:"https://gbouvignies.github.io/ChemEx/docs/welcome_to_chemex/"},{title:"First analysis tutorial",url:"https://gbouvignies.github.io/ChemEx/docs/2026.09.1/first_analysis/"},{title:"Running ChemEx commands",url:"https://gbouvignies.github.io/ChemEx/docs/user_guide/running_chemex/"}]
    },
    {
      id:"3dmoljs", toolId:"3dmol-js",
      title:"3Dmol.js: embed an interactive protein viewer in a web page",
      area:"Visualization", subsection:"Molecular visualization libraries", level:"Beginner", duration:"20–35 min",
      summary:"Create a simple HTML page that loads a PDB entry, shows the protein as a cartoon and styles a ligand as sticks.",
      intro:"3Dmol.js is a JavaScript molecular graphics library. The hosted viewer is useful for quick inspection; embedding it is useful for project websites.",
      prerequisites:["A modern browser with WebGL enabled and a text editor.","Use a local web server if your browser blocks remote structure loading from a file URL."],
      steps:[
        {title:"Create an HTML file",text:"Save the complete HTML example from the code panel as viewer.html in a clean folder."},
        {title:"Set the structure",text:"Change the PDB ID and ligand residue selector to match a structure you know. Give the viewer container non-zero width and height."},
        {title:"Open locally",text:"Start python -m http.server 8000 in the folder and open http://localhost:8000/viewer.html. Rotate/zoom to confirm the viewer responds."},
        {title:"Change the style",text:"Edit viewer.setStyle selectors and call viewer.render after changes. Use official API documentation for chain, residue, surface and label selectors."}
      ],
      codes:[{title:"Minimal viewer",lang:"html",code:"<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><title>3Dmol viewer</title>\n<script src=\"https://3Dmol.org/build/3Dmol-min.js\"></script></head>\n<body><div id=\"viewer\" style=\"width:700px;height:500px;position:relative\"></div>\n<script>\nconst viewer = $3Dmol.createViewer(\"viewer\", {backgroundColor:\"white\"});\n$3Dmol.download(\"pdb:1YCR\", viewer, {}, function () {\n  viewer.setStyle({}, {cartoon:{color:\"spectrum\"}});\n  viewer.addStyle({resn:\"HEM\"}, {stick:{radius:0.18}});\n  viewer.zoomTo();\n  viewer.render();\n});\n</script></body></html>",note:"This example highlights HEM if the selected entry contains that component. Change PDB ID and residue selector together."}],
      tips:["Give the viewer container a non-zero width and height.","Check browser console/network if a remote structure fails to load.","Call render after applying styles and fit the camera with zoomTo."],
      links:[{title:"3Dmol.js documentation",url:"https://3dmol.csb.pitt.edu/doc/"},{title:"Hosted viewer tutorial",url:"https://www.3dmol.org/doc/tutorial-url.html"},{title:"Embedding a viewer",url:"https://3dmol.org/doc/tutorial-embeddable.html"}]
    },
    {
      id:"makeshift", toolId:"makeshift",
      title:"Makeshift: read and extract protein NMR data from BMRB",
      area:"Visualization", subsection:"NMR data and processing libraries", level:"Beginner", duration:"20–35 min",
      summary:"Download a BMRB NMR-STAR entry, parse it with Makeshift and extract protein sequence, sample metadata and chemical shifts.",
      intro:"Makeshift is a lightweight Python toolkit for parsing BMRB NMR-STAR files. It extracts structured data for downstream analysis; it is not raw-FID processing software.",
      prerequisites:["Python/pip and a BMRB accession number.","An isolated environment; pandas is useful for inspecting extracted tables."],
      steps:[
        {title:"Install Makeshift",text:"Create a virtual environment and install makeshift-nmr and pandas. Check that Python can import makeshift."},
        {title:"Download an entry",text:"Use the documented fetch function with a BMRB accession. Keep the downloaded .str file in your project folder."},
        {title:"Parse and extract",text:"Call parse_nmr_star with the local .str path, then use get_sequences, get_sample_info and get_chem_shifts."},
        {title:"Inspect and save tables",text:"Check returned entity/residue identifiers and export selected tables to CSV. Keep the source .str file and BMRB accession beside derived outputs."}
      ],
      codes:[{title:"Install",lang:"bash",code:"python -m venv .venv\nsource .venv/bin/activate  # Windows: .venv\\Scripts\\Activate.ps1\npip install makeshift-nmr pandas"},{title:"Download and parse BMRB",lang:"python",code:"import makeshift as ms\nms.fetch_nmrstar_file(5363)\nentry = ms.parse_nmr_star(\"bmr5363_3.str\")\nsequence = ms.get_sequences(entry)\nsamples = ms.get_sample_info(entry)\nchemical_shifts = ms.get_chem_shifts(entry)\nprint(sequence)\nprint(samples.head())\nprint(chemical_shifts.head())",note:"Check the actual filename created by fetch_nmrstar_file and pass that path to parse_nmr_star."}],
      tips:["One NMR-STAR entry can contain multiple entities and experiments; inspect Entity_ID before joining tables.","Check residue and atom IDs before merging chemical shifts with an external sequence.","Validate probabilistic re-referencing before applying it to publication data."],
      links:[{title:"Makeshift repository and quickstart",url:"https://github.com/WaymentSteeleLab/makeshift"},{title:"BMRB NMR-STAR specification",url:"https://bmrb.io/spec/"}]
    },
    {
      id:"esm-atlas", toolId:"esmfold",
      title:"ESM Atlas: retrieve and inspect a predicted protein structure",
      area:"Visualization", subsection:"Biological and screening data visualization resources", level:"Beginner", duration:"15–25 min",
      summary:"Find a protein sequence in ESM Atlas, inspect its predicted structure and confidence, and download the model for PyMOL.",
      intro:"ESM Atlas is the hosted ESMFold resource. Use it for quick access to predicted structures and distinguish predictions from experimental structures in RCSB PDB.",
      prerequisites:["A UniProt accession or amino-acid sequence.","A browser and PyMOL or another molecular viewer."],
      steps:[
        {title:"Search for the protein",text:"Open ESM Atlas and enter a UniProt accession or paste a protein sequence. Confirm organism and sequence identity."},
        {title:"Inspect the model",text:"Open the matching entry and review model length, sequence coverage and confidence information shown by the page."},
        {title:"Download coordinates",text:"Download the structure file and retain the accession/model label in the filename. Open the file in PyMOL."},
        {title:"Compare with experimental evidence",text:"Search RCSB PDB for an experimental structure or homolog and align it to the ESMFold model. Record agreements and uncertain regions."}
      ],
      codes:[],tips:["ESMFold is not AlphaFold 3; it predicts protein structure from sequence rather than a full biomolecular complex.","Predicted local geometry does not establish oligomeric state, ligand pose or biological assembly.","Retain confidence information and report that the structure is predicted."],
      links:[{title:"ESM Atlas",url:"https://esmatlas.com/"},{title:"ESM repository",url:"https://github.com/facebookresearch/esm"}]
    },
    {
      id:"mdanalysis", toolId:"mdanalysis",
      title:"MDAnalysis: load a trajectory and calculate protein RMSD",
      area:"Molecular Dynamics", subsection:"Trajectory analysis and visualization", level:"Beginner", duration:"25–40 min",
      summary:"Load a topology and trajectory, select protein atoms, align frames and calculate a simple RMSD time series.",
      intro:"MDAnalysis is a Python library for reading and analysing trajectories. RMSD meaning depends on selection, alignment and reference frame.",
      prerequisites:["A topology and trajectory from the same simulation (for example TPR+XTC or PDB+XTC).","Python with MDAnalysis and matplotlib."],
      steps:[
        {title:"Install and verify",text:"Create an isolated environment, install MDAnalysis/matplotlib and run an import/version check."},
        {title:"Load the system",text:"Create a Universe with topology first and trajectory second. Check atom count and number of frames."},
        {title:"Select and calculate",text:"Select protein backbone atoms and run an RMSD analysis aligned to frame 0. Keep ligand atoms out of a protein RMSD selection."},
        {title:"Plot and inspect",text:"Plot RMSD against trajectory time and inspect large jumps. Compare replicas and check for periodic-boundary or alignment artefacts."}
      ],
      codes:[{title:"Install",lang:"bash",code:"conda create -n mdanalysis python=3.11 -y\nconda activate mdanalysis\nconda install -c conda-forge mdanalysis matplotlib -y"},{title:"Calculate backbone RMSD",lang:"python",code:"import MDAnalysis as mda\nfrom MDAnalysis.analysis import rms\nimport matplotlib.pyplot as plt\n\nu = mda.Universe(\"topology.tpr\", \"trajectory.xtc\")\nprotein = u.select_atoms(\"protein and backbone\")\nanalysis = rms.RMSD(protein, protein, select=\"backbone\", ref_frame=0)\nanalysis.run()\nresult = analysis.results.rmsd\nplt.plot(result[:, 1], result[:, 2])\nplt.xlabel(\"Time (ps)\")\nplt.ylabel(\"Backbone RMSD (Å)\")\nplt.tight_layout()\nplt.savefig(\"backbone_rmsd.png\", dpi=300)",note:"Confirm reader time units and that topology/trajectory atom ordering matches before interpreting the plot."}],
      tips:["Topology and trajectory must have matching atom order and compatible atom counts.","Define the selection explicitly: backbone, C-alpha or ligand RMSD are different measurements.","A stable RMSD trace does not prove all relevant motions are sampled."],
      links:[{title:"MDAnalysis documentation",url:"https://docs.mdanalysis.org/"},{title:"MDAnalysis user guide",url:"https://userguide.mdanalysis.org/"}]
    },
    {
      id:"abadapt",
      title:"AbAdapt: predict antibody–antigen complex features from sequence",
      area:"Protein Structures", subsection:"Protein, antibody and peptide design", level:"Intermediate", duration:"20–35 min",
      summary:"Submit antibody and antigen sequence inputs, inspect epitope/paratope predictions and review output heatmaps.",
      intro:"AbAdapt is a webserver for antibody–antigen complex prediction from sequence. Its epitope/paratope outputs are hypotheses, not experimental proof of binding.",
      prerequisites:["The antibody chain sequence information requested by the current form and the antigen sequence.","Clean sequences and a record of source/chain identity."],
      steps:[
        {title:"Open the server",text:"Open AbAdapt and inspect the current input form/example to see which antibody and antigen fields are required."},
        {title:"Enter sequences",text:"Paste antibody heavy/light chain sequences into their own fields and paste antigen sequence separately. Use standard amino-acid letters."},
        {title:"Submit and retrieve results",text:"Check sequences, submit the job and retain its ID/result URL. Download the predicted complex and epitope/paratope tables or heatmaps."},
        {title:"Inspect and validate",text:"View the model in PyMOL and check chain orientation, clashes and interface geometry. Compare predicted residues with independent evidence."}
      ],
      codes:[],tips:["Sequence-based interface predictions are uncertain and can be affected by antibody numbering and antigen conformation.","Treat predicted interface residues as candidates, not confirmed contacts.","Keep exact sequences, job ID and date with downloaded results."],
      links:[{title:"AbAdapt webserver",url:"https://sysimm.org/abadapt/"},{title:"AbAdapt methods publication",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9710585/"}]
    },
    {
      id:"ahoj",
      title:"AHoJ: find apo and holo structures around a ligand-binding site",
      area:"Protein Structures", subsection:"Structure search, preparation and visualization", level:"Beginner", duration:"20–35 min",
      summary:"Search for matching apo/holo structures using a PDB complex, chain and ligand identifier, then download aligned candidates.",
      intro:"AHoJ finds structures of the same protein and classifies corresponding binding sites as apo/holo relative to a query ligand.",
      prerequisites:["A ligand-bound PDB ID, chain, three-letter ligand code and PDB residue index.","A ligand-free PDB entry can also be used with reverse-search mode."],
      steps:[
        {title:"Select a query structure",text:"Open RCSB PDB and choose a ligand-bound target structure. Record its PDB ID, chain, ligand code and residue position."},
        {title:"Enter the AHoJ query",text:"Open AHoJ, choose the apo–holo search form and enter PDB_ID CHAIN LIGAND POSITION, using the PDB residue index."},
        {title:"Submit with suitable filters",text:"Set resolution/structure-type filters if needed. Enable aligned coordinate downloads when you plan to inspect conformational changes."},
        {title:"Review and download",text:"Inspect apo/holo labels, sequence coverage, pocket RMSD and ligand information. Download result CSVs and aligned structures."},
        {title:"Compare states",text:"Load query and candidates in PyMOL and compare the pocket. Check that mapped site and chain/construct are comparable."}
      ],
      codes:[{title:"AHoJ query format",lang:"text",code:"3CQV A HEM\n# Format: <pdb_id> <chains> <ligand> <position>\n3CQV A HEM 501",note:"The position is the PDB residue index. Supplying all four fields reduces ambiguity when several ligand copies exist."}],
      tips:["AHoJ searches PDB structures and maps the same binding site; it is not a general homolog search.","A ligand code can occur multiple times; chain and residue position reduce ambiguity.","Apo/holo labels refer to the queried pocket, not necessarily every site in the full protein."],
      links:[{title:"AHoJ webserver",url:"https://apoholo.cz/"},{title:"Help and methodology",url:"https://apoholo.cz/help"},{title:"AHoJ-DB",url:"https://apoholo.cz/db"}]
    },
    {
      id:"flapp",
      title:"FLAPP: align a batch of protein binding sites",
      area:"Binding Pockets", subsection:"Pocket mapping and interface analysis", level:"Intermediate", duration:"30–50 min",
      summary:"Convert a folder of binding-site PDB files into binary vectors, define pairwise comparisons and run FLAPP with a controlled CPU count.",
      intro:"FLAPP is a command-line workflow for large-scale binding-site alignment. It requires two stages: convert sites to vectors, then align requested pairs.",
      prerequisites:["Python 3.9/Conda as specified by the repository.","A folder of binding-site PDB files and a tab-delimited Pairs.txt file."],
      steps:[
        {title:"Install the environment",text:"Clone FLAPP and create its Conda environment from environment.yml. Activate FLAPP and confirm NumPy/Numba import."},
        {title:"Prepare binding-site files",text:"Place all binding-site PDB files in one directory and make sure each filename appears in the pair list. Start with only two or three sites."},
        {title:"Create the pair list",text:"Edit Pairs.txt as a tab-delimited list with one comparison per line. Ensure every referenced file exists."},
        {title:"Run the conversion stage",text:"Run CreateVectors.py with the input and output folders. Check the vector output directory before running pairwise alignment."},
        {title:"Run and review alignments",text:"Run FLAPP.py with the vector folder, pair list, output filename and CPU count. Spot-check results by visual superposition in PyMOL."}
      ],
      codes:[{title:"Install FLAPP",lang:"bash",code:"git clone https://github.com/santhoshgits/FLAPP.git\ncd FLAPP\nconda env create -f environment.yml\nconda activate FLAPP"},{title:"Convert sites",lang:"bash",code:"python CreateVectors.py BindingSites SiteVector"},{title:"Align pairs",lang:"bash",code:"python FLAPP.py SiteVector Pairs.txt Outfile.txt 4",note:"The last argument is CPU count. Start with 1–2 cores and a short pair list; increase only after checking resource use."}],
      tips:["Every pair-list name must match a PDB filename exactly.","The README mentions CreateVector.py and CreateVectors.py in different places; check the actual filename in your downloaded copy.","FLAPP reports structural alignment, not binding affinity or functional equivalence."],
      links:[{title:"FLAPP repository and usage",url:"https://github.com/santhoshgits/FLAPP"}]
    },
    {
      id:"3d-beacons", toolId:"3d-beacons",
      title:"3D-Beacons: retrieve models for a UniProt accession",
      area:"Protein Structures", subsection:"Predicted and comparative protein resources", level:"Beginner", duration:"15–30 min",
      summary:"Query the 3D-Beacons Hub API by UniProt accession, compare model providers and download structure coordinates with provenance.",
      intro:"3D-Beacons is a federated hub collecting experimental and theoretical protein models from multiple providers in a common response format. It is an API rather than a single prediction engine.",
      prerequisites:["A UniProt accession, for example P0DTD1.","A browser or terminal capable of opening JSON responses."],
      steps:[
        {title:"Resolve the accession",text:"Open UniProt, search the target and confirm organism, accession and sequence."},
        {title:"Open Hub documentation",text:"Open the 3D-Beacons Hub API documentation and find the UniProt summary endpoint and model metadata fields."},
        {title:"Query the accession",text:"Use the documented summary endpoint with your accession. Open the JSON response or save it from the terminal."},
        {title:"Choose and download a model",text:"Compare provider, model ID, experimental/theoretical status and sequence coverage. Follow the returned coordinate URL and retain provider provenance."}
      ],
      codes:[{title:"Query example",lang:"bash",code:"curl -L \\\n  \"https://www.ebi.ac.uk/pdbe/pdbe-kb/3dbeacons-hub-api/uniprot/summary/P0DTD1.json\" \\\n  -o P0DTD1_models.json",note:"Replace P0DTD1 with your UniProt accession. Inspect model URLs and metadata rather than assuming a fixed number/order of models."}],
      tips:["3D-Beacons aggregates provider records; it does not independently validate the biological relevance of every model.","Reuse terms depend on the originating provider.","Prefer an experimental PDB structure when it matches the target state and construct."],
      links:[{title:"3D-Beacons quick start",url:"https://3d-beacons.github.io/3D-Beacons/"},{title:"Hub API documentation",url:"https://www.ebi.ac.uk/pdbe/pdbe-kb/3dbeacons-hub-api/docs"}]
    },
    {
      id:"cavityspace",
      title:"CavitySpace: explore predicted ligand-binding cavities across the human proteome",
      area:"Binding Pockets", subsection:"Pocket and metal-site databases", level:"Beginner", duration:"15–25 min",
      summary:"Search a human protein, inspect predicted cavities and export cavity coordinates or docking-box information for follow-up.",
      intro:"CavitySpace is a database of predicted ligand-binding cavities in human protein structures. Confirm current server availability before relying on it.",
      prerequisites:["A human gene symbol, UniProt accession or protein name.","PyMOL and a docking engine if you plan to use the downloaded box."],
      steps:[
        {title:"Find the protein",text:"Open CavitySpace if its server is available and search by UniProt accession, gene symbol or protein name. Confirm that the entry is human."},
        {title:"Select a cavity",text:"Review cavity IDs, volume, area and annotations. Choose one supported by known functional residues or ligand evidence."},
        {title:"Download the geometry",text:"Open the cavity viewer and download cavity/surface/vacant/box files where offered. Keep all files with protein accession and cavity ID."},
        {title:"Validate the docking box",text:"Read box centre/dimensions, load box and protein in PyMOL and verify that it encloses an accessible site."}
      ],
      codes:[],tips:["A cavity predicted in an AlphaFold model may not exist in the relevant biological conformation.","CavitySpace is human-focused; do not apply a human entry to another species without checking conservation.","The published server may be unavailable or change; use the paper to verify current access."],
      links:[{title:"CavitySpace publication and server description",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9312471/"},{title:"CavitySpace webserver",url:"http://www.pkumdl.cn:8000/cavityspace/"}]
    },
    {
      id:"ae-pocketminer", toolId:"ae-pocketminer",
      title:"AE-PocketMiner: predict cryptic pockets and their allosteric coupling",
      area:"Binding Pockets", subsection:"Cryptic, allosteric and dynamic pockets", level:"Intermediate", duration:"40–70 min",
      summary:"Run AE-PocketMiner on a PDB file, visualise per-residue cryptic-pocket probabilities and identify residues coupled to a candidate pocket.",
      intro:"AE-PocketMiner is a Linux/GPU-oriented geometric deep-learning tool. Its current README distinguishes local AE-PocketMiner from a PocketMiner web interface; do not mistake the latter for the AE model.",
      prerequisites:["Linux, Miniconda/Mambaforge and a supported NVIDIA GPU.","A reviewed PDB file in the correct assembly and chain context."],
      steps:[
        {title:"Install the environment",text:"Clone the repository and create its environment from environment.yml. This tested environment requires Linux and a GPU."},
        {title:"Run local prediction",text:"Create inputs/, copy your PDB there and execute xtal_predict.py with the example configuration."},
        {title:"Write probability-coloured PDB",text:"Run write_bfactor_pdb.py for your input and results folder, then open the output in PyMOL and colour by B-factor."},
        {title:"Inspect allosteric coupling",text:"Choose candidate pocket residue numbers and run find_key_attention_residues.py with the attention-weight file. Visualise returned residues and compare to known functional sites."}
      ],
      codes:[{title:"Install",lang:"bash",code:"git clone https://github.com/bowman-lab/ae-pocketminer.git\ncd ae-pocketminer\nmamba env create -f environment.yml\nconda activate aepocketminer"},{title:"Predict and write B-factors",lang:"bash",code:"mkdir -p inputs\ncp your_protein.pdb inputs/\npython src/xtal_predict.py src/example_config.yaml\npython src/write_bfactor_pdb.py --pdb-name your_protein --results-dir results/aepocketminer",note:"Outputs are written under results/aepocketminer; use the input PDB filename stem for --pdb-name."},{title:"Find coupled residues",lang:"bash",code:"python src/find_key_attention_residues.py \\\n  --pdb inputs/your_protein.pdb \\\n  --attention-weights results/aepocketminer/your_protein-attention_weights.npy \\\n  --pocket-resnums 10 14 15 --top-n 40 \\\n  --output-pdb results/aepocketminer/your_protein-attn_Bfactor.pdb",note:"Replace residue numbers with the PDB numbering of your candidate pocket."}],
      tips:["The tested local environment requires Linux and a GPU; it is not intended for a basic CPU laptop.","The public PocketMiner web interface currently serves PocketMiner, not AE-PocketMiner.","Probability/attention outputs need structural and experimental validation."],
      links:[{title:"AE-PocketMiner repository and local prediction guide",url:"https://github.com/bowman-lab/ae-pocketminer"},{title:"PocketMiner web interface (PocketMiner model)",url:"https://pocketminer.azurewebsites.net/"}]
    },
    {
      id:"apop",
      title:"APOP: rank potential allosteric pockets in a protein structure",
      area:"Binding Pockets", subsection:"Cryptic, allosteric and dynamic pockets", level:"Intermediate", duration:"20–35 min",
      summary:"Submit a PDB structure to APOP, inspect ranked pockets and compare top sites with known functional evidence.",
      intro:"APOP perturbs pockets in an elastic network and combines mode-frequency shifts with local hydrophobicity. It ranks candidate sites; it does not predict a ligand pose.",
      prerequisites:["A PDB structure in the biologically relevant assembly.","A browser for the APOP server or Python for command-line use; fpocket is a stated local dependency."],
      steps:[
        {title:"Choose the input structure",text:"Select an experimental structure where possible. Confirm chains/assembly and retain the original coordinate file."},
        {title:"Submit to APOP",text:"Open the webserver and enter a PDB ID or upload a PDB file. Add a chain ID if the analysis should focus on a selected chain."},
        {title:"Run the ranking",text:"Keep the default GNM distance cutoff (10 Å) for a first run unless justified otherwise. Submit and record settings."},
        {title:"Inspect the candidates",text:"Map top-ranked pockets in PyMOL and compare with known allosteric/active sites, fpocket/P2Rank and apo–holo evidence."}
      ],
      codes:[{title:"Run APOP locally",lang:"bash",code:"# Install fpocket separately using its official instructions\n# Then download/clone APOP and run:\npython apop.py file.pdb",note:"The repository README gives this minimal invocation. Check the repository for platform-specific dependencies before installing locally."}],
      tips:["APOP ranks pockets under a specific allostery model; it does not establish ligand binding or modulation direction.","For multimers, use the biological assembly; interface pockets may be missed in a single-chain file.","The server accepts a PDB ID or uploaded structure."],
      links:[{title:"APOP webserver",url:"https://apop.bb.iastate.edu/"},{title:"APOP repository",url:"https://github.com/Ambuj-UF/APOP"},{title:"APOP methods paper",url:"https://academic.oup.com/bioinformatics/article/39/5/btad275/7146498"}]
    },
    {
      id:"bionoinet",
      title:"BionoiNet: classify ligand-binding pockets using 2D Voronoi representations",
      area:"Binding Pockets", subsection:"Pocket-guided docking and design", level:"Intermediate", duration:"45–90 min",
      summary:"Convert ligand-binding-site MOL2 files into Voronoi images and run the provided BionoiNet classification pipeline.",
      intro:"BionoiNet represents a 3D binding site as a 2D Voronoi diagram and classifies it with a CNN. It is a research pipeline with supplied datasets, not a generic webserver.",
      prerequisites:["Python/Conda and disk space for example MOL2 files.","The repository's homology-reduced dataset and provided environment."],
      steps:[
        {title:"Install the environment",text:"Clone the repository and create the Conda environment from dependency/environment.yml. Activate it and confirm the deep-learning dependencies import."},
        {title:"Prepare example data",text:"Extract the provided MOL2 archive into the folder structure documented by the README. Preserve fold names and train/test groups."},
        {title:"Generate images",text:"Run the image-generation script in bionoi/ and confirm the expected number of Voronoi images is produced."},
        {title:"Run the example classifier",text:"Run the documented cross-validation script with the correct image root directory and a modest batch size. Inspect per-fold metrics."}
      ],
      codes:[{title:"Install and generate pocket images",lang:"bash",code:"git clone https://github.com/CSBG-LSU/BionoiNet.git\ncd BionoiNet\nconda env create -f dependency/environment.yml\nconda activate BionoiNet\n# Extract homology_reduced_folds/mols.zip as described in README\nbash bionoi/img_gen.sh"},{title:"Run cross-validation",lang:"bash",code:"cd bionoi_cnn_homology_reduced\npython homology_reduced_cnn_cv_resnet18.py \\\n  -op control_vs_nucleotide \\\n  -root_dir ../../bionoi_output/residue_type/ \\\n  -batch_size 32 -result_file_suffix first_run",note:"Point -root_dir to image output and preserve the repository's homology-reduced folds."}],
      tips:["Published examples use curated control/heme/nucleotide classes; the model is not a universal pocket-quality score.","Image generation expects the documented MOL2 directory structure.","Preserve homology-reduced train/test splits to avoid sequence leakage."],
      links:[{title:"BionoiNet repository and usage",url:"https://github.com/CSBG-LSU/BionoiNet"},{title:"Bionoi pocket-to-Voronoi converter",url:"https://github.com/CSBG-LSU/bionoi"},{title:"BionoiNet publication",url:"https://pubmed.ncbi.nlm.nih.gov/32053156/"}]
    },
    {
      id:"castp", toolId:"castp",
      title:"CASTp: identify protein pockets and measure area and volume",
      area:"Binding Pockets", subsection:"Cavity and pocket detection", level:"Beginner", duration:"15–25 min",
      summary:"Submit a PDB structure to CASTp and inspect surface pockets, cavities and their geometric measurements.",
      intro:"CASTp computes pockets, cavities and channels using a geometric surface model. Pocket geometry alone does not establish druggability or biological relevance.",
      prerequisites:["A PDB ID or coordinate file in PDB format.","A browser and PyMOL for checking pocket residues in 3D."],
      steps:[
        {title:"Open CASTp",text:"Search by PDB ID or choose custom PDB upload. Confirm the target and assembly/chain context first."},
        {title:"Submit the structure",text:"Upload the file and leave probe radius at 1.4 Å for the baseline run unless you have a reason to change it."},
        {title:"Inspect the pocket report",text:"Review pocket IDs, area, volume and mouth openings. Choose a candidate based on known active-site or ligand evidence, not volume alone."},
        {title:"Verify in 3D",text:"Download residue/atom information and visualisation files where offered, then open the pocket and original structure in PyMOL."}
      ],
      codes:[],tips:["Probe radius changes pocket boundaries and measurements.","Large pockets are not automatically druggable; consider polarity, flexibility, accessibility and experimental evidence.","Use a biologically relevant assembly."],
      links:[{title:"CASTp server",url:"http://sts.bioe.uic.edu/castp/"},{title:"CASTp 3.0 methods and input/output",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC6031066/"}]
    },
    {
      id:"cryptobench",
      title:"CryptoBench: download and inspect a cryptic-pocket benchmark dataset",
      area:"Binding Pockets", subsection:"Binding-site benchmarks and curated datasets", level:"Intermediate", duration:"25–40 min",
      summary:"Download CryptoBench, preserve train/test splits and inspect paired apo/holo structures using the included tutorial notebook.",
      intro:"CryptoBench is a benchmark dataset for cryptic binding-site prediction, not a pocket prediction server. It includes structures, fixed splits and visualization scripts.",
      prerequisites:["Python/Jupyter and disk space for the archive.","The published CryptoBench Zenodo release and repository notebook."],
      steps:[
        {title:"Open the dataset release",text:"Open the repository and follow its Zenodo link. Read release metadata and tutorial notebook before downloading."},
        {title:"Download and inspect",text:"Download the dataset and retain train/test split definitions, structure files and PyMOL scripts. Check the archive contents against the README."},
        {title:"Run the tutorial notebook",text:"Open tutorial/tutorial.ipynb in Jupyter and run the loading cells. Inspect structure records and split labels."},
        {title:"Inspect apo/holo pairs",text:"Select a matched pair, open both in PyMOL and align them. Inspect the cryptic site that becomes accessible in the holo structure."},
        {title:"Use the benchmark correctly",text:"Keep the official test split untouched when evaluating a model. Report release DOI, subset, preprocessing and metrics."}
      ],
      codes:[],tips:["CryptoBench is a benchmark set, not a per-protein predictor.","The dataset release includes structures and fixed splits; preserve those splits for comparable evaluation.","Retain the Zenodo DOI and repository version alongside subsets."],
      links:[{title:"CryptoBench repository and notebook",url:"https://github.com/skrhakv/CryptoBench"},{title:"CryptoBench dataset (Zenodo)",url:"https://doi.org/10.5281/zenodo.25296667"},{title:"CryptoBench publication",url:"https://academic.oup.com/bioinformatics/article/41/1/btae745/7927823"}]
    },
    {
      id:"deepchem", toolId:"deepchem",
      title:"DeepChem: load a molecular dataset and build a baseline model",
      area:"Libraries & Datasets", subsection:"Drug-discovery machine-learning libraries", level:"Intermediate", duration:"35–60 min",
      summary:"Load a public molecular dataset, featurise compounds and train/evaluate a baseline with a scaffold-held-out split.",
      intro:"DeepChem provides dataset loaders, molecular featurisers, splitters and model implementations. Match endpoint, split and applicability domain to the prediction question.",
      prerequisites:["Python and DeepChem; install a backend extra only if your selected model needs it.","Basic familiarity with SMILES and train/validation/test evaluation."],
      steps:[
        {title:"Install DeepChem",text:"Install the stable package in a clean environment and run an import/version check."},
        {title:"Load a public dataset",text:"Use the Delaney solubility loader with ECFP features and a scaffold split. Print task names and dataset sizes."},
        {title:"Check the inputs",text:"Inspect feature dimensions, label values/units and returned transformers. Keep transformation handling consistent across splits."},
        {title:"Train a baseline",text:"Choose a model compatible with the featuriser/backend and fit only on training data. Use validation data for model selection."},
        {title:"Evaluate and save",text:"Evaluate once on the held-out test set using RMSE/MAE. Record version, dataset release, featuriser, splitter, seed and metrics."}
      ],
      codes:[{title:"Install DeepChem",lang:"bash",code:"python -m venv .venv\nsource .venv/bin/activate  # Windows: .venv\\Scripts\\Activate.ps1\npip install deepchem scikit-learn"},{title:"Load a scaffold-split dataset",lang:"python",code:"import deepchem as dc\n\ntasks, datasets, transformers = dc.molnet.load_delaney(\n    featurizer=\"ECFP\", splitter=\"scaffold\")\ntrain, valid, test = datasets\nprint(\"Tasks:\", tasks)\nprint(\"Train/valid/test:\", len(train), len(valid), len(test))\nprint(\"Feature shape:\", train.X.shape)",note:"Use a model class compatible with the installed backend and featuriser; consult the current DeepChem tutorial for a matching training example."}],
      tips:["Use scaffold splits when the goal is prediction on new chemotypes.","Do not fit preprocessing transformers on the test set.","Record endpoint units and dataset release; metrics from different splits are not directly comparable."],
      links:[{title:"DeepChem installation",url:"https://deepchem.readthedocs.io/en/stable/get_started/installation.html"},{title:"DeepChem tutorials",url:"https://deepchem.readthedocs.io/en/stable/get_started/tutorials.html"}]
    },
    {
      id:"pubchem", toolId:"pubchem",
      title:"PubChem: search compounds and retrieve identifiers and properties",
      area:"Libraries & Datasets", subsection:"Compound and natural-product collections", level:"Beginner", duration:"15–25 min",
      summary:"Find a chemical in PubChem, inspect its record and retrieve SMILES/basic properties with PUG REST.",
      intro:"A PubChem Compound record represents a standardised chemical structure; a Substance record represents a depositor record. Check record type before copying identifiers.",
      prerequisites:["A chemical name, CAS number, SMILES or CID.","A browser; curl/Python requests are optional for API retrieval."],
      steps:[
        {title:"Search the compound",text:"Open PubChem and search by name, CAS number or SMILES. Select the Compound result that matches the intended entity."},
        {title:"Verify identity",text:"Check structure, formula, charge, stereochemistry, synonyms and InChIKey. Open Substance records only when a specific depositor record matters."},
        {title:"Copy identifiers",text:"Record CID and canonical/isomeric SMILES or download SDF. Retain the source URL and date."},
        {title:"Retrieve properties",text:"Use the PUG REST property endpoint in the code panel and replace the example name or query by CID."},
        {title:"Validate downstream",text:"Load the identifier/file in RDKit or DataWarrior and compare the parsed structure with PubChem before calculating descriptors."}
      ],
      codes:[{title:"Retrieve properties with PUG REST",lang:"bash",code:"curl -L \\\n  \"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/aspirin/property/CanonicalSMILES,IsomericSMILES,MolecularWeight/JSON\" \\\n  -o aspirin_properties.json",note:"Replace aspirin with a URL-encoded name or use /compound/cid/<CID>/. See PUG REST documentation for available properties."}],
      tips:["Synonym searches can return salts, tautomers or stereoisomers; compare structures, not only names.","CID and SID differ: CID is a standardised compound record; SID identifies a depositor substance record.","Respect PUG REST rate limits for batch requests."],
      links:[{title:"PubChem",url:"https://pubchem.ncbi.nlm.nih.gov/"},{title:"PubChem documentation",url:"https://pubchem.ncbi.nlm.nih.gov/docs/"},{title:"PUG REST API",url:"https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest"}]
    },
    {
      id:"moleculenet", toolId:"moleculenet",
      title:"MoleculeNet: choose a benchmark dataset for molecular machine learning",
      area:"Libraries & Datasets", subsection:"ADMET and QSAR benchmarks", level:"Beginner", duration:"20–35 min",
      summary:"Select a MoleculeNet benchmark by endpoint and task, inspect labels and splits, and load it reproducibly.",
      intro:"MoleculeNet is a benchmark collection, not a predictor. Inspect endpoint definition, label units, source, preprocessing and split before comparing models.",
      prerequisites:["Python with DeepChem or another supported dataset loader.","A defined prediction question, such as solubility, toxicity or quantum-chemical properties."],
      steps:[
        {title:"Choose an endpoint",text:"Open MoleculeNet and choose a dataset whose endpoint matches your question. Read the data source and label description."},
        {title:"Check task and split",text:"Confirm regression/classification/multitask type. Use the documented split; choose scaffold split for new-chemotype generalisation where provided."},
        {title:"Load the data",text:"Use the corresponding loader such as DeepChem's MolNet loader and print task names, dataset sizes and feature dimensions."},
        {title:"Record provenance",text:"Save dataset version, split, featuriser, seed and preprocessing. Use the same held-out split for each candidate model."}
      ],
      codes:[{title:"Load a MoleculeNet task",lang:"python",code:"import deepchem as dc\n\ntasks, datasets, transformers = dc.molnet.load_tox21(\n    featurizer=\"ECFP\", splitter=\"scaffold\")\ntrain, valid, test = datasets\nprint(\"Tasks:\", tasks)\nprint(\"Rows:\", len(train), len(valid), len(test))",note:"Use the loader corresponding to your selected task. Datasets differ in endpoint, units, labels and split protocol."}],
      tips:["Do not compare raw metrics across unrelated datasets.","Use identical splits and preprocessing when comparing models.","Check duplicates, censored labels and endpoint-specific data-quality notes."],
      links:[{title:"MoleculeNet",url:"https://moleculenet.org/"},{title:"DeepChem dataset loaders",url:"https://deepchem.readthedocs.io/en/stable/api_reference/moleculenet.html"}]
    },
    {
      id:"pdbbind", toolId:"pdbbind",
      title:"PDBbind: prepare a protein–ligand affinity benchmark subset",
      area:"Libraries & Datasets", subsection:"Structure-based benchmarks", level:"Intermediate", duration:"25–45 min",
      summary:"Choose a PDBbind release and subset, map complex structures to affinity records and preserve benchmark splits.",
      intro:"PDBbind links protein–ligand complexes to measured binding-affinity data. Access and packaging can change; consult current release and usage terms.",
      prerequisites:["Access to the current PDBbind release; registration may be required.","Disk space for coordinate archives and the affinity index file."],
      steps:[
        {title:"Choose a release",text:"Open PDBbind and read the current release/access notes. Record the release and its citation."},
        {title:"Select the subset",text:"Choose general, refined or core according to the purpose. Do not use the core benchmark set as a training library."},
        {title:"Download structures and index",text:"Download the structure archive and affinity index file using the provider's instructions. Keep the archive unchanged and verify any checksum supplied."},
        {title:"Map and audit records",text:"Join affinity records to files by PDB ID, inspect the correct protein/ligand and record affinity type/unit. Keep held-out core/test structures separate."}
      ],
      codes:[],tips:["Ki, Kd and IC50 are not interchangeable without a documented analysis policy.","Check missing residues, alternate conformers and ligand identity before modelling.","Preserve official split membership to prevent train/test leakage."],
      links:[{title:"PDBbind",url:"http://www.pdbbind.org.cn/"},{title:"PDBbind publication search",url:"https://pubmed.ncbi.nlm.nih.gov/?term=PDBbind"}]
    },
    {
      id:"guacamol", toolId:"guacamol",
      title:"GuacaMol: evaluate a molecular generator with standardised benchmarks",
      area:"Libraries & Datasets", subsection:"Generative and reaction datasets", level:"Intermediate", duration:"30–50 min",
      summary:"Install GuacaMol, obtain standardised training sets and run a goal-directed benchmark through a generator adapter.",
      intro:"GuacaMol is a benchmark suite, not a molecule generator. You connect your generator to its interface and preserve benchmark definitions for comparability.",
      prerequisites:["Python, RDKit and a molecular-generation model that returns batches of SMILES.","The standardised training/validation/test datasets for distribution-learning benchmarks."],
      steps:[
        {title:"Install and test",text:"Create an isolated environment and install GuacaMol and RDKit. Run package tests or an import check."},
        {title:"Get benchmark data",text:"Download standardised datasets using repository links, or use its data-generation module. Verify checksums where supplied."},
        {title:"Choose benchmark type",text:"Use distribution-learning benchmarks for matching a reference distribution; use goal-directed benchmarks when your generator returns molecules for a scoring function."},
        {title:"Connect and assess your model",text:"Implement GoalDirectedGenerator or DistributionMatchingGenerator and call the official assessment function. Save scores, seed, data version and model configuration."}
      ],
      codes:[{title:"Install and test GuacaMol",lang:"bash",code:"python -m venv .venv\nsource .venv/bin/activate  # Windows: .venv\\Scripts\\Activate.ps1\npip install guacamol rdkit pytest\npytest"},{title:"Generate standardised data",lang:"bash",code:"python -m guacamol.data.get_data -o ./guacamol_data",note:"The repository also provides pre-built datasets on Figshare. Use a fixed release when reproducing published scores."}],
      tips:["A benchmark score is meaningful only with the same benchmark definition, data split and preprocessing.","Do not tune to the test score or train on test molecules.","Report validity/uniqueness and failed-generation rate in addition to aggregate scores."],
      links:[{title:"GuacaMol repository and usage",url:"https://github.com/BenevolentAI/guacamol"},{title:"GuacaMol dataset releases",url:"https://figshare.com/projects/GuacaMol/56639"},{title:"Benchmark paper",url:"https://arxiv.org/abs/1811.09621"}]
    },
    {
      id:"atlascbs",
      title:"AtlasCBS: explore chemico-biological space with ligand efficiency maps",
      area:"Visualization", subsection:"Biological and screening data visualisation resources", level:"Beginner", duration:"25–40 min",
      summary:"Load target–ligand activity data, build ligand-efficiency maps and compare how potency, molecular size and polarity vary across a compound series.",
      intro:"AtlasCBS maps compounds and affinity/activity data into two-dimensional ligand-efficiency planes. It can use ChEMBL, BindingDB and PDBbind data and can also accept a user-provided table. Treat the maps as an exploration aid: endpoint consistency and the underlying measurements still determine whether comparisons are meaningful.",
      prerequisites:["A target with compound structures and affinity/activity values, or a built-in database/target available in AtlasCBS.","For your own file, prepare a semicolon-separated CSV with compound name, SMILES, affinity type (Ki, Kd or IC50) and affinity value in nM.","Do not mix affinity endpoints or assay conditions without a clear curation policy."],
      steps:[
        {title:"Open AtlasCBS and choose the map viewer",text:"Open the current AtlasCBS page linked by the project maintainers. Select Map viewer. Use the Help tab first if you need to confirm current browser support; the project has both JavaScript/HTML and legacy Java-applet viewer functionality."},
        {title:"Choose a built-in target dataset",text:"In Map viewer, select a source such as ChEMBL, BindingDB or PDBbind, then select a target and affinity endpoint. For a first run, choose one target with several ligands and one endpoint (Ki, Kd or IC50)."},
        {title:"Upload your own compound table",text:"For a private dataset, register/sign in if required, open the private database manager and upload the semicolon-separated CSV. Confirm that each row has name, SMILES, affinity type and a numeric affinity in nM; check that every structure parses."},
        {title:"Build a ligand-efficiency map",text:"Choose X and Y variables in the Space Coordinates controls. Start with a complementary pair such as NSEI on X and nBEI on Y, which relates affinity to polarity and molecular size. Generate the map and inspect axis labels."},
        {title:"Select, compare and save compounds",text:"Click points to display the compound name, SMILES, efficiency values and 2D structure. Use range filters or the Slope option to select related compounds; compare data sources or run similarity search where supported. Save the session if using the JavaScript viewer."}
      ],
      codes:[{title:"Example upload file",lang:"csv",code:"name;smiles;type;affinity\nCompound_A;CCO;Ki;120\nCompound_B;CCN;Ki;75\nCompound_C;CCOC;Ki;260",note:"Illustrative values only. Replace structures and affinity values with curated records. Keep one affinity endpoint and report its units consistently (the server expects nM)."}],
      tips:["Use one target, species and affinity endpoint for an initial map; mixed Ki/Kd/IC50 values can distort rankings.","A point's position depends on both affinity and molecular size/polarity; it is not a direct binding-affinity axis.","The legacy Java-applet viewer exposes additional SMARTS/similarity features but may not run in modern browsers. Use features available in the JavaScript viewer and check Help for current compatibility.","Verify the source assay and inspect structures before treating a visually favourable region as a design recommendation."],
      links:[{title:"AtlasCBS current project page",url:"https://caz.crystaledges.org/atlascbs/"},{title:"AtlasCBS application (current host listed by maintainers)",url:"https://intra.pasteur.uy/atlascbs/intro.jsp"},{title:"AtlasCBS methods paper",url:"https://link.springer.com/article/10.1007/s10822-012-9582-9"}]
    },
  ];
  const existing = root.CHEMISFREE_TUTORIAL_DATA && root.CHEMISFREE_TUTORIAL_DATA.tutorials;
  if (!Array.isArray(existing)) throw new Error("CHEMISFREE_TUTORIAL_DATA must load before tutorial-extra-data.js");
  const existingIds = new Set(existing.map(function (item) { return item.id; }));
  extra.forEach(function (item) {
    if (!existingIds.has(item.id)) {
      existing.push(item);
      existingIds.add(item.id);
    }
  });
  root.CHEMISFREE_TUTORIAL_DATA.version = 2;
})(typeof window !== "undefined" ? window : globalThis);