# Installing and updating Genome Lab with no internet

Genome Lab is offline first. Everything in the teaching labs, lessons, quizzes, exam practice, the evidence pack and the bundled data snapshot works with the network off.

## Desktop app (Windows, macOS, Linux)
1. On any computer with internet, download the installer for your system from the project's Releases page (when published). Copy it to a USB stick.
2. On the offline computer, run the installer from the stick. The app opens with no network.
3. In the app, open **Data** and switch **Offline mode** on if the computer is sometimes online but you want nothing sent.

## Web app (any device with a browser)
Open the site once while online and choose **Install** (or Add to Home screen). After that it opens with no network and updates itself when you are next online. To prepare a school computer lab: open the site once on each machine, or copy the `site/app` folder to a local web server (`python3 -m http.server`) and open it from there.

## Updates without internet
- The **Evidence pack** (references and trials snapshot) is one file. Download `pack.json` on a connected computer, copy it by USB, then in the desktop app choose **Data → Add an evidence pack**. The app checks the file's checksums and only uses it if newer.
- A new app version is a new installer on the stick.

## Teachers
Assignment files, results files and the gradebook are plain files you can pass on USB, Bluetooth or WhatsApp (Learn tab, Teacher tools). Worksheets and teacher guides print from each lesson.

## What needs internet
Live data (any gene from any species, AlphaFold and ESMFold shapes for new proteins, live cancer, drug and ClinVar lookups) and checking for updates. Anything fetched is saved on the device so it works offline next time.

## For learning platforms (LMS)
`python3 scripts/make_scorm.py` builds `genome-lab-scorm.zip`, a SCORM 1.2 package with one lesson per item and the quiz score reported to the platform (tested with a mock SCORM API; import it into your LMS and check the result there). Learners' results files can also be turned into xAPI statements (Learn tab, Teacher tools).
