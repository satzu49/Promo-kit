# Promo film kit (instructions for Claude)

This folder is a method + rendering engine for making brand / company / product / founder promo films. The user will say something like:
**"Make a promo film about X using file Y."**

When you get such a request:
1. **Read `brand-promo/SKILL.md` in full first**, then the docs in `brand-promo/methods/` in the order it lists (`09_quality_bar` first), and follow them.
2. Check that the engine is installed: `brand-promo/engine/node_modules` and `brand-promo/engine/.browser` exist and `node brand-promo/engine/tools/capture.mjs doctor` is all OK. If not, run the installer first (Windows: `powershell -ExecutionPolicy Bypass -File brand-promo/engine/install.ps1`; macOS / Linux: `bash brand-promo/engine/install.sh`), and tell the user beforehand: "The first run installs the rendering tools: about 5–10 minutes and ~400 MB of downloads, with a few permission prompts — please allow them."
3. The user's source file may be in another folder (Desktop, Downloads). If you can't find it, ask where it is — don't guess.
4. Talk to the user in plain words, in the language they use, with few technical terms and concrete next steps.

Keep this folder tidy: put each film's project in `<home>/promo_projects/`, and deliveries in `Desktop/promo-films/` (see brand-promo/methods/01_workflow.md).
After each film, follow step 9 of 01 and write new lessons back into `brand-promo/methods/` so the next film is better.
