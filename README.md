# Devatharshini J — portfolio

A React + Vite portfolio with a real WebGL 3D hero, tilt-able 3D project cards, a draggable 3D skill sphere, an interactive terminal, and responsive motion.

## Run locally

```powershell
npm install
npm run dev
```

Open the Vite URL in your browser. Run `npm run build` for a production build and `npm run lint` to check the source.

## Update content

Edit [`src/data/portfolioData.js`](src/data/portfolioData.js) to update the profile, projects, technology tags, skills, timeline, and external links. Project repository and demo links remain empty until configured.

The resume buttons download the original PDF at [`public/Devatharshini_J_Resume_final.pdf`](public/Devatharshini_J_Resume_final.pdf). Keep that filename (or update `profile.resume` in the data file) when replacing the PDF.

## Contact form delivery

The contact form submits directly to Formspree without leaving the page. The endpoint provided for this portfolio is centralized in [`src/config/contact.js`](src/config/contact.js). To override it locally, set `VITE_CONTACT_ENDPOINT` in `.env` and restart Vite:

```env
VITE_CONTACT_ENDPOINT=https://formspree.io/f/xqpqrelv
```

Before accepting messages, confirm the Formspree form's recipient address is `devatharshini1414@gmail.com` in the Formspree dashboard and complete any required email verification. Recipient routing is configured by Formspree, not by the browser.

To test a real submission, run `npm run dev`, open the local Vite page, fill in all four fields with valid values, and send the form. A success animation appears only when Formspree accepts the submission; confirm that the message arrives in the configured inbox (including its spam folder) or in the Formspree submissions dashboard. The form stays on the page. Missing/invalid fields are rejected before sending, and service/network failures show an error so the visitor can retry.

The form also includes Formspree's `_gotcha` honeypot field and prevents repeat submissions while a request is in progress.

## Main structure

- `src/components/Hero3D.jsx` — WebGL hero (Three.js via React Three Fiber): flowing 3D silk ribbons (custom GLSL shader), particles, mouse + scroll parallax. Lazy-loaded; pauses off-screen.
- `src/components/WebGLBoundary.jsx` — falls back to a static gradient if WebGL is unavailable.
- `src/components/ProjectCard.jsx` — 3D tilt cards with cursor spotlight and animated interface previews.
- `src/components/ProjectModal.jsx` — accessible case-study dialog (hides placeholder text automatically).
- `src/components/SkillSphere.jsx` — draggable 3D skill sphere.
- `src/components/Terminal.jsx` — interactive terminal easter egg.
- `src/config/contact.js` — centralized Formspree endpoint configuration.
- `src/data/portfolioData.js` — all editable content.
- `src/index.css` — design tokens and all styles.
