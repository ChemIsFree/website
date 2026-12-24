(function (root) {
  "use strict";
  const extra = {
    "alphafold-server": [
      {actions:["Open AlphaFold Server, create a new job and give it a descriptive target/construct name.","Paste the amino-acid sequence or FASTA contents in the protein entity field."],expected:"The sequence is accepted and displayed with the expected length."},
      {actions:["Use standard amino-acid letters and resolve ambiguous characters before submission.","Confirm target species/isoform against UniProt."],expected:"The input represents the intended protein sequence."},
      {actions:["Add protein/DNA/RNA chains or supported ligands/ions in the corresponding entity controls.","Set chain copies only when the biological assembly requires them."],expected:"All intended components appear separately in the preview."},
      {actions:["Review component identities, submit the job and retain its job ID.","When completed, download coordinates and confidence/report files; open the model in PyMOL."],expected:"The complex and its uncertainty information are saved for inspection."}
    ],
    "autodock-vina": [
      {actions:["Create a Conda environment and install Vina, Meeko and RDKit.","Run vina --help and both Meeko preparation help commands."],expected:"The docking and preparation commands are available."},
      {actions:["Inspect the biological assembly, chain, missing atoms, metals/cofactors and waters in PyMOL.","Save a receptor-only PDB copy for preparation."],expected:"The receptor input is reviewed and traceable."},
      {actions:["Prepare ligand from SDF/MOL2; check protonation, charge and stereochemistry.","Generate ligand PDBQT and inspect it in a viewer."],expected:"The ligand PDBQT represents the intended chemical entity."},
      {actions:["Measure box centre/dimensions from the co-crystallised ligand and include a small margin.","Use those values in Vina, not coordinates copied from another structure."],expected:"The box encloses the experimental site."},
      {actions:["Redock the native ligand and compare the pose after atom mapping.","Only after a plausible redock, dock a small diverse compound pilot and save logs/settings."],expected:"A validation result and reproducible pilot are available."}
    ],
    "plumed": [
      {actions:["Run plumed --help and plumed driver --help.","For an integrated MD run, confirm the engine supports PLUMED."],expected:"The PLUMED executable/driver is available."},
      {actions:["Choose two atoms that define a meaningful distance.","Check their topology indices and trajectory units."],expected:"The selected atoms and units are known."},
      {actions:["Write plumed.dat with a DISTANCE action and PRINT action.","Replace sample atom indices and set a reasonable output stride."],expected:"The input defines a valid collective variable."},
      {actions:["Run plumed driver with trajectory, reference structure and plumed.dat.","Plot COLVAR and inspect atom mapping, units and periodic jumps."],expected:"A plausible distance trace is generated before any biased simulation."}
    ],
    "crem-pharm": [
      {actions:["Create a Conda environment and install dependencies.","Confirm crempharm and gen_db respond to --help."],expected:"CReM-pharm entry points are installed."},
      {actions:["Prepare one-fragment-per-row SMILES with stable IDs.","Generate conformers with gen_db; start with 10 per fragment and a few cores."],expected:"A small fragment conformer database is written."},
      {actions:["Convert the pharmacophore to XYZ with supported feature labels.","Check feature coordinates, feature IDs and exclusion volumes."],expected:"The pharmacophore is in the expected format/frame."},
      {actions:["Choose three or four nearby zero-based feature IDs.","Run crempharm with fixed seed, property limits and low CPU count."],expected:"A small set of candidate structures is produced for inspection."}
    ],
    "ketcher": [
      {actions:["Open Ketcher in Molecules mode and select a blank canvas.","Locate the atom/bond toolbars."],expected:"An empty molecule canvas is ready."},
      {actions:["Draw the carbon skeleton with bond tools.","Use atom toolbar and ring templates for heteroatoms and cycles."],expected:"Connectivity matches the intended scaffold."},
      {actions:["Set bond orders, charges and wedge/dash stereochemistry.","Check valence warnings, hydrogen counts and stereocentres."],expected:"The structure encodes the intended chemistry."},
      {actions:["Export SDF or copy SMILES.","Reopen the output in RDKit/DataWarrior and compare stereochemistry."],expected:"The exported representation parses and matches the drawing."}
    ],
    "iupac-name": [
      {actions:["Open iupac-name and choose name-to-structure or structure-to-name.","Use a complete systematic name or fully specified structure."],expected:"The correct conversion mode and input are selected."},
      {actions:["Draw the structure with charges/stereochemistry or paste the name.","Avoid supplier shorthand and ambiguous abbreviations."],expected:"The input is accepted."},
      {actions:["Run conversion and inspect the returned representation.","Use atom numbering/rule explanations if supplied."],expected:"A name or reconstructed structure is displayed."},
      {actions:["Check ring positions, substituents, charges and stereochemistry.","Save the result with original input and compound ID."],expected:"The output matches the intended chemical identity or is flagged as ambiguous."}
    ],
    "chembl-multitask": [
      {actions:["Open the ChEMBL multitask demo and paste one standardised SMILES.","Keep the exact submitted SMILES."],expected:"The app renders the query molecule."},
      {actions:["Confirm connectivity, formal charge and stereochemistry.","Correct salts/tautomers before submitting."],expected:"The displayed molecule is the intended chemical entity."},
      {actions:["Run prediction and record target IDs/scores.","Do not interpret the outputs as measured affinity."],expected:"A ranked target list is displayed."},
      {actions:["Resolve top targets in ChEMBL; verify organism and accession.","Cross-check with known activity or another target-prediction resource."],expected:"A traceable shortlist of target hypotheses is produced."}
    ],
    "drugbank": [
      {actions:["Search DrugBank by drug/target name or identifier.","Open the exact record and confirm species."],expected:"The intended drug or protein record is selected."},
      {actions:["Open Targets, Enzymes, Carriers and Transporters.","Record linked protein accession and relationship."],expected:"A protein relationship is identified."},
      {actions:["Read bond type and pharmacological action flags.","Separate direct targets from metabolic/transport relationships."],expected:"The relationship is correctly classified."},
      {actions:["Open supporting references and check assay/species context.","Export only if your account/licence allows it."],expected:"The claim is sourced and reuse conditions are respected."}
    ],
    "avogadro": [
      {actions:["Open File → New or import a molecule with Build → Insert → SMILES.","Confirm the 3D canvas displays the molecule."],expected:"A molecule appears in Avogadro."},
      {actions:["Use Draw tool to add atoms/bonds or the template tool for functional groups.","Check connectivity and bond orders."],expected:"The intended scaffold is built."},
      {actions:["Set wedge/dash stereochemistry and charges.","Open Auto Optimize, choose Optimize and an appropriate force field."],expected:"The molecule has defined stereo/charge and a minimised geometry."},
      {actions:["Save native CJSON and export SDF/MOL2/XYZ.","Reopen the export in another viewer."],expected:"The editable and downstream files both open correctly."}
    ],
    "leview": [
      {actions:["Use a trusted existing LeView installation; do not download unknown binaries.","Prepare a ligand-bound PDB and record ligand chain/residue ID."],expected:"A suitable complex and trusted installation are ready."},
      {actions:["Load the PDB and choose the exact ligand if prompted."],expected:"The intended ligand is recognised."},
      {actions:["Generate and save the 2D contact diagram.","Record which residues/contact types are reported."],expected:"A readable diagram is created."},
      {actions:["Verify key residues/distances in PyMOL or repeat with PLIP.","Do not rely only on a legacy 2D summary."],expected:"Important contacts are checked against 3D coordinates."}
    ],
    "chemex": [
      {actions:["Install ChemEx with uv or an isolated environment and run chemex --version.","Use Python 3.13+ for current documentation."],expected:"The ChemEx CLI is available."},
      {actions:["Clone the repository and open examples/Experiments/CPMG_15N_IP.","Keep the original example intact."],expected:"Example input files are present."},
      {actions:["Inspect experiment metadata, residue IDs and intensity/uncertainty columns.","Check the paths used by the experiment file."],expected:"The input data and model configuration are understood."},
      {actions:["Run the example fit and inspect output plots/parameter tables.","Check residuals and parameter bounds before using your own data."],expected:"The fit has been reproduced and is ready to adapt."}
    ],
    "3dmoljs": [
      {actions:["Save the provided HTML code as viewer.html.","Keep the script tag before the viewer-creation script."],expected:"A complete HTML file exists."},
      {actions:["Change PDB ID and ligand residue selector.","Give the viewer container non-zero width/height."],expected:"The file references the intended structure."},
      {actions:["Run python -m http.server 8000 in the folder.","Open http://localhost:8000/viewer.html."],expected:"The page loads and shows an interactive structure."},
      {actions:["Change selectors/styles and call viewer.render.","Check browser console/network if loading fails."],expected:"The requested chain/residue is displayed."}
    ],
    "makeshift": [
      {actions:["Create a virtual environment and install makeshift-nmr/pandas.","Check that Python imports makeshift."],expected:"Makeshift imports correctly."},
      {actions:["Download a BMRB entry with fetch_nmrstar_file(accession).","Check the actual .str filename."],expected:"An NMR-STAR file is downloaded."},
      {actions:["Parse the local .str file with parse_nmr_star.","Inspect the parsed categories/saveframes."],expected:"The entry is represented as structured data."},
      {actions:["Extract sequence, sample and chemical shifts using helper functions.","Check Entity_ID/residue identifiers and export tables."],expected:"The extracted tables are linked to the source BMRB entry."}
    ],
    "esm-atlas": [
      {actions:["Search ESM Atlas using UniProt accession or sequence.","Confirm organism and protein identity."],expected:"The result corresponds to the intended sequence."},
      {actions:["Open the model and inspect coverage/length and confidence information.","Locate uncertain loops/termini."],expected:"Model coverage and uncertainty are understood."},
      {actions:["Download coordinates and open in PyMOL.","Keep accession and model label in filename."],expected:"The predicted structure loads locally."},
      {actions:["Search RCSB for an experimental structure/homologue and align.","Record agreement and differences."],expected:"The prediction is compared against experimental evidence."}
    ],
    "mdanalysis": [
      {actions:["Install MDAnalysis and matplotlib in an isolated environment.","Verify the import/version."],expected:"The analysis environment is ready."},
      {actions:["Load topology first and trajectory second into Universe.","Check atom count and frame count."],expected:"The files match and trajectory frames are readable."},
      {actions:["Select protein backbone atoms and calculate RMSD relative to frame 0.","Save the numerical output."],expected:"A per-frame RMSD series is produced."},
      {actions:["Plot RMSD against time and inspect large jumps.","Check alignment, periodic boundaries and replicas."],expected:"The trace is reviewed for technical and sampling artefacts."}
    ],
    "abadapt": [
      {actions:["Open AbAdapt and inspect current input fields/example.","Determine the separate antibody and antigen sequence fields."],expected:"The required inputs are known."},
      {actions:["Paste heavy/light antibody chains into separate fields and antigen sequence separately.","Use standard amino-acid letters."],expected:"Sequences are accepted."},
      {actions:["Submit and retain job ID/result URL.","Wait for the result page."],expected:"A prediction result is available."},
      {actions:["Download complex and epitope/paratope tables or heatmaps.","Inspect geometry in PyMOL and cross-check predicted residues."],expected:"Outputs are interpreted as hypotheses, not confirmed binding."}
    ],
    "ahoj": [
      {actions:["Choose a ligand-bound PDB and record PDB ID, chain, ligand code and residue index."],expected:"A precise query complex is selected."},
      {actions:["Open AHoJ and enter PDB_ID CHAIN LIGAND POSITION.","Use PDB numbering, not full-length UniProt positions."],expected:"The query form is unambiguous."},
      {actions:["Submit and choose resolution/structure filters.","Enable aligned coordinate output if needed."],expected:"The job is submitted."},
      {actions:["Review apo/holo labels and pocket RMSD, then download CSVs and aligned structures.","Compare candidates in PyMOL."],expected:"Apo/holo candidates are available for structural analysis."},
      {actions:["Check chain and construct differences before interpreting pocket changes.","Keep query PDB ID, ligand code and residue index with the downloaded structures."],expected:"The selected structures are genuinely comparable at the queried site."}
    ],
    "flapp": [
      {actions:["Clone FLAPP and create its Conda environment.","Activate it and check NumPy/Numba."],expected:"The environment is ready."},
      {actions:["Place binding-site PDBs in one folder and use exact filenames.","Start with 2–3 sites."],expected:"Input site files are ready."},
      {actions:["Create a tab-delimited Pairs.txt with valid filenames.","Check all referenced files exist."],expected:"Every requested pair resolves to a file."},
      {actions:["Run CreateVectors.py with the input/output folders.","Check that a vector file exists for each input site."],expected:"The site-vector directory is populated."},
      {actions:["Run FLAPP.py with vector folder, pair list, output filename and CPU count.","Spot-check results in PyMOL."],expected:"Alignment output is written and verified."}
    ],
    "3d-beacons": [
      {actions:["Confirm the UniProt accession in UniProt.","Use the accession rather than free-text protein name."],expected:"The accession is valid."},
      {actions:["Open Hub API docs and locate the UniProt summary endpoint.","Review response fields."],expected:"The request format is known."},
      {actions:["Query the endpoint with your accession and save the JSON.","Open the returned model metadata."],expected:"A list of model providers/records is returned."},
      {actions:["Compare provider, model ID, experimental/theoretical status and sequence coverage.","Follow the chosen coordinate URL and retain provenance."],expected:"A model is downloaded with source metadata."}
    ],
    "cavityspace": [
      {actions:["Search the database by UniProt accession/gene/protein name.","Confirm species and identity."],expected:"The protein record is selected."},
      {actions:["Review cavity IDs, volume, area and annotations.","Choose a cavity supported by known functional/ligand evidence."],expected:"A candidate cavity is selected."},
      {actions:["Open the viewer and download cavity/surface/box files if offered.","Retain accession and cavity ID in filenames."],expected:"Cavity geometry files are saved."},
      {actions:["Read the box centre/dimensions and load them with protein in PyMOL.","Verify accessible pocket coverage before docking."],expected:"The docking box has been checked visually."}
    ],
    "ae-pocketminer": [
      {actions:["Use Linux/GPU environment and create environment from environment.yml.","Activate aepocketminer."],expected:"The expected environment is active."},
      {actions:["Choose correct PDB assembly and put file in inputs/.","Record chain/residue numbering."],expected:"Input structure is ready."},
      {actions:["Run xtal_predict.py with example_config.yaml.","Check per-residue probabilities and attention weights in results."],expected:"Prediction files are produced."},
      {actions:["Write B-factor PDB and visualise it in PyMOL.","Run attention analysis for candidate pocket residues."],expected:"Cryptic-pocket and coupled residue maps are available."}
    ],
    "apop": [
      {actions:["Select an experimental PDB in the relevant assembly.","Keep a copy of the original coordinates."],expected:"The input structure is appropriate."},
      {actions:["Open the APOP server and enter PDB ID or upload PDB.","Specify chain if needed."],expected:"The server accepts the structure."},
      {actions:["Keep default 10 Å GNM cutoff for first run and submit.","Record run settings."],expected:"A ranked pocket result is returned."},
      {actions:["Map top pockets in PyMOL and compare with known sites/fpocket/apo–holo evidence."],expected:"A candidate list is validated independently."}
    ],
    "bionoinet": [
      {actions:["Clone BionoiNet and create environment from dependency/environment.yml.","Activate and verify PyTorch/image dependencies."],expected:"The pipeline environment is ready."},
      {actions:["Extract the supplied MOL2 archive using the README folder layout.","Preserve fold names."],expected:"Example data are organised correctly."},
      {actions:["Run bionoi/img_gen.sh and check generated image count."],expected:"Voronoi images are created."},
      {actions:["Run documented cross-validation with correct image root and modest batch size.","Inspect metrics by fold."],expected:"The classifier completes and outputs per-fold results."}
    ],
    "castp": [
      {actions:["Search by PDB ID or upload a custom PDB file.","Confirm biological assembly/chain."],expected:"The correct structure is selected."},
      {actions:["Submit and keep default 1.4 Å probe radius for baseline.","Wait for report."],expected:"Pocket/cavity report is returned."},
      {actions:["Review pocket IDs, area, volume and mouth size.","Select using functional/ligand evidence, not volume alone."],expected:"A candidate pocket is chosen."},
      {actions:["Download residue/atom information and inspect in PyMOL."],expected:"Pocket residues are verified against the original structure."}
    ],
    "cryptobench": [
      {actions:["Open repository and follow its Zenodo release link.","Read the dataset README and tutorial notebook."],expected:"The right release/DOI is identified."},
      {actions:["Download dataset archive and retain official split files.","Check structure and script folders."],expected:"The dataset contains structures and splits."},
      {actions:["Run the tutorial notebook loading cells.","Inspect records and train/test assignments."],expected:"Notebook loads the dataset."},
      {actions:["Select one matched apo/holo pair and visualise in PyMOL.","Align the pair and inspect the cryptic site."],expected:"The conformational difference can be inspected."},
      {actions:["Keep the official test split untouched when training/evaluating.","Record release DOI, subset, preprocessing and metrics."],expected:"The benchmark protocol is preserved and reproducible."}
    ],
    "deepchem": [
      {actions:["Install stable DeepChem and verify import/version."],expected:"DeepChem is available."},
      {actions:["Load Delaney ESOL via MolNet with ECFP and scaffold split.","Print task names and dataset sizes."],expected:"The datasets load and split sizes are visible."},
      {actions:["Inspect feature dimensions, label units and transformer outputs.","Keep transformer handling consistent across splits."],expected:"Inputs and response scale are understood."},
      {actions:["Train a compatible baseline on train data and use validation for model selection.","Do not use the test set while tuning."],expected:"The baseline model trains without data leakage."},
      {actions:["Evaluate once on the held-out test data and record metrics.","Save versions, split and model configuration."],expected:"A held-out performance estimate and provenance are saved."}
    ],
    "pubchem": [
      {actions:["Search PubChem by compound name/CAS/SMILES.","Open the Compound result."],expected:"A candidate record is selected."},
      {actions:["Check structure, formula, charge, stereochemistry and InChIKey.","Use Substance record only for depositor-specific records."],expected:"Chemical identity is confirmed."},
      {actions:["Copy CID and SMILES or download SDF.","Retain source URL/date."],expected:"Stable ID and structure are saved."},
      {actions:["Run the PUG REST example or use a CID URL.","Parse the JSON and inspect requested properties."],expected:"Properties are retrieved."},
      {actions:["Load the SMILES/SDF in RDKit or DataWarrior and compare it with PubChem.","Record any standardisation applied downstream."],expected:"The external data can be joined to your compound table with chemical identity checked."}
    ],
    "moleculenet": [
      {actions:["Choose MoleculeNet dataset and read endpoint/source/units.","Confirm it matches the scientific question."],expected:"A benchmark endpoint is selected."},
      {actions:["Check regression/classification/multitask type and official split.","Use scaffold split for new-chemotype prediction when available."],expected:"Evaluation protocol is defined."},
      {actions:["Load the corresponding dataset with a DeepChem loader.","Print tasks, sizes and feature dimensions."],expected:"Dataset loads with expected shape."},
      {actions:["Record version, split, featuriser and seed.","Use identical splits/preprocessing for model comparisons."],expected:"Benchmark results are reproducible."}
    ],
    "pdbbind": [
      {actions:["Open PDBbind release info and record version/citation/terms."],expected:"Release and terms are known."},
      {actions:["Choose general/refined/core subset for the intended purpose.","Do not use core as a training library."],expected:"Subset selection is justified."},
      {actions:["Download coordinate archive and affinity index file.","Verify checksums if supplied."],expected:"Files are complete."},
      {actions:["Join records by PDB ID and inspect ligand/protein plus affinity type/unit.","Keep held-out core/test structures separate."],expected:"The evaluation manifest is traceable and leakage-controlled."}
    ],
    "guacamol": [
      {actions:["Install GuacaMol/RDKit in an isolated environment and run tests/import."],expected:"Package installation works."},
      {actions:["Download standardised train/validation/test files and verify hashes where supplied."],expected:"Benchmark data are ready."},
      {actions:["Choose distribution-learning or goal-directed benchmark.","Read scoring definitions and keep them unchanged."],expected:"Benchmark type fits the generator."},
      {actions:["Implement the generator interface and test a small SMILES batch.","Run official assessment and save scores, seed and data version."],expected:"A reproducible benchmark report is generated."}
    ],
    "atlascbs": [
      {actions:["Open the AtlasCBS project page and follow its current application link.","Open Map viewer; read the Help tab if the interface asks you to choose between JavaScript/HTML and legacy Java applet modes."],expected:"The map viewer is open and its supported features are clear."},
      {actions:["Choose ChEMBL, BindingDB or PDBbind as the source, then select one target and one affinity endpoint.","For your first map, avoid mixing Ki, Kd and IC50 records."],expected:"A target-specific compound/activity dataset is loaded."},
      {actions:["For a private set, prepare a semicolon-separated CSV with name, SMILES, type and affinity columns.","Use Ki/Kd/IC50 labels and numeric affinity values in nM; check each SMILES before upload."],expected:"The user dataset is accepted and structures/affinities are associated with the right rows."},
      {actions:["Open Space Coordinates and select complementary X/Y variables, such as NSEI (X) and nBEI (Y).","Generate the map and read the axis labels before interpreting clusters."],expected:"A ligand-efficiency plane is displayed with selected variables."},
      {actions:["Click a point and inspect compound name, SMILES, LEI values and structure.","Use range filters or Slope to select related compounds; compare sources and save the session when the viewer supports it."],expected:"A subset is selected and can be exported/reopened or examined in a follow-up workflow."}
    ],
  };
  if (!root.CHEMISFREE_TUTORIAL_PRACTICAL) throw new Error("tutorial-practical.js must load before tutorial-extra-practical.js");
  Object.keys(extra).forEach(function (id) {
    if (!root.CHEMISFREE_TUTORIAL_PRACTICAL[id]) root.CHEMISFREE_TUTORIAL_PRACTICAL[id] = extra[id];
  });
})(typeof window !== "undefined" ? window : globalThis);