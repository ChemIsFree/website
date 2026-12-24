(function (root) {
  "use strict";
  root.CHEMISFREE_TUTORIAL_TAXONOMY = [
    {category:"Structure-Based",subcategory:"Protein structure preparation and target modelling",toolName:"AlphaFold Server",tutorialId:"alphafold-server"},
    {category:"Structure-Based",subcategory:"Binding-site and pocket identification",toolName:"P2Rank / PrankWeb",tutorialId:"p2rank"},
    {category:"Structure-Based",subcategory:"Molecular docking and virtual screening",toolName:"AutoDock Vina",tutorialId:"autodock-vina"},
    {category:"Structure-Based",subcategory:"Fragment-based generative design",toolName:"Fragmenstein",tutorialId:"fragmenstein"},
    {category:"Structure-Based",subcategory:"Interaction analysis and pose validation",toolName:"PLIP",tutorialId:"plip"},

    {category:"Molecular Dynamics",subcategory:"Simulation engines and workflow automation",toolName:"GROMACS",tutorialId:"gromacs"},
    {category:"Molecular Dynamics",subcategory:"System preparation and ligand parameterisation",toolName:"CHARMM-GUI",tutorialId:"charmm-gui"},
    {category:"Molecular Dynamics",subcategory:"Trajectory analysis and visualisation",toolName:"VMD — Visual Molecular Dynamics",tutorialId:"vmd"},
    {category:"Molecular Dynamics",subcategory:"Enhanced sampling and free energy",toolName:"PLUMED",tutorialId:"plumed"},

    {category:"De Novo Design",subcategory:"Goal-directed multi-objective generation",toolName:"REINVENT4",tutorialId:"reinvent4"},
    {category:"De Novo Design",subcategory:"Pharmacophore and fragment-guided design",toolName:"CReM-pharm",tutorialId:"crem-pharm"},
    {category:"De Novo Design",subcategory:"Synthesis-aware generation",toolName:"SyntheMol",tutorialId:"synthemol"},

    {category:"Cheminformatics",subcategory:"Structure drawing, conversion and name resolution",toolName:"Ketcher",tutorialId:"ketcher"},
    {category:"Cheminformatics",subcategory:"Structure standardisation and protonation",toolName:"Dimorphite-DL",tutorialId:"dimorphite"},
    {category:"Cheminformatics",subcategory:"SAR and compound analysis workflows",toolName:"CataList",tutorialId:"catalist"},

    {category:"Ligand-Based and QSAR",subcategory:"QSAR model development and prediction",toolName:"QSARtuna",tutorialId:"qsartuna"},
    {category:"Ligand-Based and QSAR",subcategory:"Ligand similarity and virtual screening",toolName:"Pharmit",tutorialId:"pharmit"},
    {category:"Ligand-Based and QSAR",subcategory:"SAR and activity exploration",toolName:"DataWarrior",tutorialId:"datawarrior"},

    {category:"ADMET Prediction",subcategory:"Multi-endpoint ADME profiling",toolName:"ADMET-AI",tutorialId:"admet-ai"},
    {category:"ADMET Prediction",subcategory:"Toxicity and safety prediction",toolName:"ProTox 3.0",tutorialId:"protox"},
    {category:"ADMET Prediction",subcategory:"Metabolism and metabolite prediction",toolName:"BioTransformer",tutorialId:"biotransformer"},
    {category:"ADMET Prediction",subcategory:"Mechanistic PK and PBPK modelling",toolName:"Open Systems Pharmacology (PK-Sim/MoBi)",tutorialId:"pk-sim"},

    {category:"Retrosynthesis",subcategory:"Multi-step retrosynthetic route planning",toolName:"AiZynthFinder",tutorialId:"aizynthfinder"},
    {category:"Retrosynthesis",subcategory:"Biocatalytic pathway planning",toolName:"RetroBioCat",tutorialId:"retrobiocat"},

    {category:"Nomenclature & Format Conversion",subcategory:"Integrated identity and file workflows",toolName:"CataList",tutorialId:"catalist"},
    {category:"Nomenclature & Format Conversion",subcategory:"Name-to-structure resolution",toolName:"OPSIN",tutorialId:"opsin"},
    {category:"Nomenclature & Format Conversion",subcategory:"Structure-to-IUPAC-name generation",toolName:"Orthonym",tutorialId:"orthonym"},
    {category:"Nomenclature & Format Conversion",subcategory:"Bidirectional browser nomenclature",toolName:"iupac-name",tutorialId:"iupac-name"},
    {category:"Nomenclature & Format Conversion",subcategory:"Molecular file and batch identifier conversion",toolName:"Open Babel",tutorialId:"openbabel"},

    {category:"Target Identification",subcategory:"Target evidence and biological context",toolName:"canSAR",tutorialId:"cansar"},
    {category:"Target Identification",subcategory:"Ligand-based target prediction",toolName:"ChEMBL multitask model",tutorialId:"chembl-multitask"},
    {category:"Target Identification",subcategory:"Chemical and bioactivity data exploration",toolName:"DataWarrior",tutorialId:"datawarrior"},
    {category:"Target Identification",subcategory:"Target and disease evidence databases",toolName:"DrugBank",tutorialId:"drugbank"},
    {category:"Target Identification",subcategory:"Receptor and kinase reference resources",toolName:"GPCRdb",tutorialId:"gpcrdb"},

    {category:"Visualization",subcategory:"Chemical structure and reaction drawing",toolName:"CataList",tutorialId:"catalist"},
    {category:"Visualization",subcategory:"Molecular and protein visualisation",toolName:"Avogadro",tutorialId:"avogadro"},
    {category:"Visualization",subcategory:"Protein–ligand interaction visualisation",toolName:"LeView",tutorialId:"leview"},
    {category:"Visualization",subcategory:"NMR spectroscopy processing and analysis",toolName:"ChemEx",tutorialId:"chemex"},
    {category:"Visualization",subcategory:"Chemical data and assay visualisation",toolName:"DataWarrior",tutorialId:"datawarrior"},
    {category:"Visualization",subcategory:"Molecular visualisation libraries",toolName:"3Dmol.js",tutorialId:"3dmoljs"},
    {category:"Visualization",subcategory:"NMR data and processing libraries",toolName:"Makeshift",tutorialId:"makeshift"},
    {category:"Visualization",subcategory:"Biological and screening data visualisation resources",toolName:"ESM Atlas (listed as ATLAS in the shortlist)",tutorialId:"esm-atlas"},
    {category:"Visualization",subcategory:"Trajectory and structure analysis libraries",toolName:"MDAnalysis",tutorialId:"mdanalysis"},
    {category:"Visualization",subcategory:"Structural reference resources",toolName:"PDBsum",tutorialId:"pdbsum"},
    {category:"Visualization",subcategory:"Protein structure search and comparison",toolName:"Foldseek",tutorialId:"foldseek"},

    {category:"Protein Structures",subcategory:"Protein structure and complex prediction",toolName:"AlphaFold Server",tutorialId:"alphafold-server"},
    {category:"Protein Structures",subcategory:"Protein, antibody and peptide design",toolName:"AbAdapt",tutorialId:"abadapt"},
    {category:"Protein Structures",subcategory:"Structure search, preparation and visualisation",toolName:"AHoJ: Apo Holo Protein Search",tutorialId:"ahoj"},
    {category:"Protein Structures",subcategory:"Protein-complex and interface modelling",toolName:"FLAPP",tutorialId:"flapp"},
    {category:"Protein Structures",subcategory:"Experimental structure archives and validation",toolName:"3D-Beacons",tutorialId:"3d-beacons"},
    {category:"Protein Structures",subcategory:"Predicted and comparative protein resources",toolName:"AlphaFold Protein Structure Database",tutorialId:"alphafold-db"},
    {category:"Protein Structures",subcategory:"Specialised protein and nucleic-acid collections",toolName:"CavitySpace",tutorialId:"cavityspace"},

    {category:"Binding Pockets",subcategory:"Cavity and pocket detection",toolName:"AE-PocketMiner",tutorialId:"ae-pocketminer"},
    {category:"Binding Pockets",subcategory:"Cryptic, allosteric and dynamic pockets",toolName:"APOP",tutorialId:"apop"},
    {category:"Binding Pockets",subcategory:"Pocket mapping and interface analysis",toolName:"AHoJ: Apo Holo Protein Search",tutorialId:"ahoj"},
    {category:"Binding Pockets",subcategory:"Pocket-guided docking and design",toolName:"BionoiNet",tutorialId:"bionoinet"},
    {category:"Binding Pockets",subcategory:"Pocket and metal-site databases",toolName:"CASTp",tutorialId:"castp"},
    {category:"Binding Pockets",subcategory:"Binding-site benchmarks and curated datasets",toolName:"CryptoBench",tutorialId:"cryptobench"},

    {category:"Organization",subcategory:"Chemical inventory and compound data",toolName:"CataList",tutorialId:"catalist"},
    {category:"Organization",subcategory:"Electronic lab notebooks and lab data management",toolName:"Chemotion ELN",tutorialId:"chemotion"},
    {category:"Organization",subcategory:"Workflow construction and orchestration",toolName:"KNIME Analytics Platform",tutorialId:"knime"},
    {category:"Organization",subcategory:"Research data repositories and archiving",toolName:"Zenodo",tutorialId:"zenodo"},

    {category:"Libraries & Datasets",subcategory:"Core cheminformatics libraries",toolName:"RDKit",tutorialId:"rdkit"},
    {category:"Libraries & Datasets",subcategory:"Drug-discovery machine-learning libraries",toolName:"DeepChem",tutorialId:"deepchem"},
    {category:"Libraries & Datasets",subcategory:"Molecular modelling libraries",toolName:"MDAnalysis",tutorialId:"mdanalysis"},
    {category:"Libraries & Datasets",subcategory:"Compound and natural-product collections",toolName:"PubChem",tutorialId:"pubchem"},
    {category:"Libraries & Datasets",subcategory:"Bioactivity and target databases",toolName:"ChEMBL",tutorialId:"chembl"},
    {category:"Libraries & Datasets",subcategory:"Protein structure archives",toolName:"RCSB Protein Data Bank (PDB)",tutorialId:"rcsb-pdb"},
    {category:"Libraries & Datasets",subcategory:"ADMET and QSAR benchmarks",toolName:"MoleculeNet",tutorialId:"moleculenet"},
    {category:"Libraries & Datasets",subcategory:"Structure-based benchmarks",toolName:"PDBbind",tutorialId:"pdbbind"},
    {category:"Libraries & Datasets",subcategory:"Generative and reaction datasets",toolName:"GuacaMol",tutorialId:"guacamol"}
  ];
  root.CHEMISFREE_TUTORIAL_TAXONOMY = extra;
})(typeof window !== "undefined" ? window : globalThis);