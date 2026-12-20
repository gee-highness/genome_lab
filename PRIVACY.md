# Privacy

Genome Lab collects nothing about you. There are no accounts, no analytics, no ads and no telemetry.

- **Stays on your device:** your settings, lesson progress and exam scores (browser/app local storage) and the cache of downloaded public data. Nothing is uploaded. Export or delete them from the app (Data tab, Learn tab).
- **When online (optional):** the app fetches public reference data (Ensembl, UniProt, AlphaFold, ESMFold, cBioPortal, ChEMBL, ClinVar) only when you ask. The request contains the gene or sequence you chose, and your IP address is visible to that service as for any web request. Turn on **Offline mode** to send nothing.
- **Sequences:** only amino-acid sequences you choose to fold are sent to ESMFold (Meta). Do not enter anything about a real person: the app is for public data and fictional profiles.
- **Family mode:** the app records, on the device only, the active minutes per lab, how often a lab is opened, and marks from lessons, exams, lab checkpoints and games, so a learner and a parent can see progress. Learners see the same report. A parent on another device sees it only if someone exports a report file and sends it. Pause or delete it any time (Family tab, Parent view, Settings). Nothing typed or loaded into a lab is recorded.
- **Children:** no personal data is asked for. Teachers: progress files are created by the learner and shared by the learner.
- **Not medical advice.** Genome Lab never analyses your own DNA and gives no diagnosis.

Questions: open an issue on the repository.

- **Optional online steps (all off until you press a button):** the gene family tree sends the gene symbol and ticked species to rest.ensembl.org; the protein structure step sends a protein sequence (at most 400 amino acids) to api.esmatlas.com; the pack update check fetches a public list from the address shown. Nothing identifies you, and nothing is sent without a button press. Do not paste a real person's sequence.

## GSS LMS note and downloads
A small footer line and a Family-tab card mention GSS LMS (https://gss-lms.vercel.app/demo). They are plain links: nothing is sent unless you tap one, and the app records nothing about it. The link carries only a source tag (`src=genomelab`) and a role. Inside an LMS (`?scorm=1`) the note is hidden. The website download table asks the public GitHub API for the latest release when the page opens.
