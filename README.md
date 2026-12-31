# 🎓 Student Manager

A dynamic, real-time auto-updating academic course portal built for the students of **Department of CSE, Daffodil International University (Section 69_G)**. 

This portal organizes and fetches course-related PDFs, slides, and materials directly from Google Drive without requiring any API keys or backend servers.

🔗 **Live Website:** [Open Student Manager](https://ifratulrian.github.io/Student-Manager/)

---

## 🚀 Key Features

* **Dashboard Home:** See all five courses in one place.
* **Separate Hub Pages:** Home, notices, routine, deadlines and resources each have their own HTML file under `hub/`; shared styles and behavior live in `hub/hub.css` and `hub/hub.js`.
* **Course-specific Materials:** Choose a course to browse only its files; use the hamburger menu to switch between notices, routine, deadlines and resources. Notices, routine, and deadlines are blank until next-semester updates; resources remain available.
* **GitHub Pages:** Changes pushed to `main` are deployed automatically.
* **Real-Time Google Drive Sync:** Files uploaded, deleted, or renamed in the designated Google Drive folders automatically sync to the website in real-time.
* **No API Key Required:** Utilizes Google Drive's embedded folder view for seamless and secure public access.
* **Categorized Courses:** Materials are neatly organized by course:
  * CSE223 (Digital Logic Design)
  * CSE225 (Data Communication)
  * CSE227 (Systems Analysis and Design)
  * CSE228 (Theory of Computation)
  * CSE224 (DLD Lab)
* **Instant Search:** Quick live search bar to find specific files (e.g., DFD, Logic Gates, Week 3) instantly.
* **Appearance:** Dark and light modes with a pointer-reactive animated constellation background.

---

## 🛠️ How It Works

The site is static and uses HTML, CSS and JavaScript. The student hub is split into separate pages under `hub/`, with shared styles and behavior in `hub/hub.css` and `hub/hub.js`; the course portal remains at the root.
1. It uses `iframe` embedding to display live Google Drive folders.
2. Hardcoded quick-access cards provide immediate links to important syllabus files, reference books, and previous semester questions.
3. Hosted entirely on **GitHub Pages**.

