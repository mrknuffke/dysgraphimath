# Curriculum Materials

Place curricular materials here for analysis and integration into DysgraphiMath.

## How to Use

1. Create a subdirectory for each subject/grade level:
   ```
   curriculum/
     algebra-1/
     geometry/
     grade-6-math/
     precalculus/
   ```

2. Add your materials:
   - **Problem sets** (PDF, images, plain text)
   - **Standards documents** (PDF, text)
   - **Scope and sequence** documents
   - **Sample assessments**
   - **Rubrics** that define answer formats

3. Tell Claude:
   > "Analyze the curriculum materials in `curriculum/<folder>/` and adjust the app to support the content."

4. Claude will:
   - Read and analyze all files in the specified directory
   - Identify problem types, answer formats, and representations used
   - Propose updates to problem generators, Gemini prompts, and display components
   - Follow the checklist in `PLAYBOOK.md` for each new type added

## Supported File Formats
- PDF (standards docs, problem sets, textbook pages)
- Images: JPG, PNG, HEIC (photos of worksheets, textbook pages)
- Plain text (problem lists, standards text)

## What Gets Updated
- Problem generators (`src/services/problemGenerator.js`)
- Gemini prompts (`src/services/geminiService.js`)
- Formula reference sheets (`src/data/referenceData.js`)
- Display components if new visual representations are needed
- Documentation (PLAYBOOK.md registry, DEVELOPMENT.md, ROADMAP.md)

## Notes
- This directory is for reference materials only -- files here are not bundled into the app
- Add this directory to `.gitignore` if materials are copyrighted
- Large files (>10MB) should be split or summarized before adding
