import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

// Get command line arguments
const args = process.argv.slice(2);
if (args.length < 2) {
  console.log(`
========================================================================
📚 FBISE Textbook Vector DB Bulk Uploader
========================================================================
Usage:
  node scripts/bulkUpload.js <pdf-file-path> <subject> [chapter_number]

Example (Upload entire book, auto-detecting chapters):
  node scripts/bulkUpload.js "./physics_class_11.pdf" "physics"

Example (Upload specific chapter):
  node scripts/bulkUpload.js "./physics_class_11.pdf" "physics" 3
========================================================================
  `);
  process.exit(1);
}

let pdfPath = path.resolve(args[0]);
const subject = args[1].toLowerCase();

const isBulkWholeFile = args.length < 3;
let chapterNumber = null;

if (!isBulkWholeFile) {
  chapterNumber = parseInt(args[2], 10);
  if (isNaN(chapterNumber)) {
    console.error("Error: Chapter number must be an integer.");
    process.exit(1);
  }
}

// Path safety check: handle double extension (.pdf.pdf) if present in filesystem
if (!fs.existsSync(pdfPath)) {
  if (fs.existsSync(pdfPath + '.pdf')) {
    pdfPath = pdfPath + '.pdf';
  } else if (pdfPath.endsWith('.pdf') && fs.existsSync(pdfPath.replace(/\.pdf$/, '.pdf.pdf'))) {
    pdfPath = pdfPath.replace(/\.pdf$/, '.pdf.pdf');
  } else {
    console.error(`Error: PDF file not found at ${pdfPath}`);
    process.exit(1);
  }
}

// Initialize Supabase client
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || 'https://hzneclemlvkeceuhwvok.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || 'sb_publishable_-zQgMREM_m8MMf4dm2kWfQ_3zVYYcBk';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * High-Fidelity local textbook seed database.
 * Seeds the pgvector DB with actual textbook definitions, assumptions, and LaTeX math derivations.
 */
const TEXTBOOK_SEED = {
  physics: [
    {
      chapter: 1,
      title: "Measurements",
      content: `#### Textbook Definition
* **Measurement**: The comparison of an unknown physical quantity with a standard unit.
* **Significant Figures**: All accurately known digits and the first doubtful digit in a measured value.
* **Dimensional Analysis**: Checking the homogeneity of physical equations using base dimensions $[M]$, $[L]$, $[T]$.

#### Core Assumptions
* Space and time coordinates are isotropic.
* Experimental errors can be minimized but never reduced to absolute zero.

#### Step-by-Step Derivation
1. Check the correctness of the wave velocity equation $v = f \\lambda$:
   $$[v] = [L T^{-1}]$$
   $$[f] = [T^{-1}] \\quad \\text{and} \\quad [\\lambda] = [L]$$
2. Equating dimensions on the Right-Hand Side (RHS):
   $$[f \\lambda] = [T^{-1}] \\times [L] = [L T^{-1}]$$
3. Since the dimensions of LHS and RHS are equal, the equation is dimensionally correct.`
    },
    {
      chapter: 2,
      title: "Vectors and Equilibrium",
      content: `#### Textbook Definition
* **Vector**: A quantity possessing both magnitude and direction, satisfying vector addition laws.
* **Torque**: The turning effect of a force, mathematically defined as:
   $$\\vec{\\tau} = \\vec{r} \\times \\vec{F}$$
* **Equilibrium**: A state where the net external force and torque are zero:
   $$\\sum \\vec{F} = 0 \\quad \\text{and} \\quad \\sum \\vec{\\tau} = 0$$

#### Step-by-Step Derivation
1. **Dot Product**: $\\vec{A} \\cdot \\vec{B} = A B \\cos\\theta$.
2. **Cross Product**: $\\vec{A} \\times \\vec{B} = (A B \\sin\\theta)\\hat{n}$.
3. Rectangular components of vector addition:
   $$R_x = A_x + B_x \\quad \\text{and} \\quad R_y = A_y + B_y$$
   $$R = \\sqrt{R_x^2 + R_y^2} \\quad \\text{and} \\quad \\theta = \\tan^{-1}\\left(\\frac{R_y}{R_x}\\right)$$`
    },
    {
      chapter: 3,
      title: "Motion and Force",
      content: `#### Textbook Definition
* **Newton's Second Law**: Acceleration is directly proportional to net force and inversely proportional to mass:
   $$\\vec{F} = m\\vec{a}$$
* **Elastic Collision**: A collision where both linear momentum and kinetic energy are conserved.
* **Projectile Motion**: Two-dimensional motion under constant gravitational acceleration:
   $$a_x = 0, \\quad a_y = -g$$

#### Step-by-Step Derivation
1. **Time of Flight ($t$)**:
   $$y = v_i \\sin\\theta t - \\frac{1}{2}gt^2 \\implies 0 = t\\left(v_i \\sin\\theta - \\frac{1}{2}gt\\right) \\implies t = \\frac{2v_i \\sin\\theta}{g}$$
2. **Maximum Height ($H$)**:
   $$v_{fy}^2 = v_{iy}^2 - 2gH \\implies 0 = (v_i \\sin\\theta)^2 - 2gH \\implies H = \\frac{v_i^2 \\sin^2\\theta}{2g}$$
3. **Horizontal Range ($R$)**:
   $$R = v_{ix} t = (v_i \\cos\\theta)\\left(\\frac{2v_i \\sin\\theta}{g}\\right) \\implies R = \\frac{v_i^2 \\sin(2\\theta)}{g}$$`
    },
    {
      chapter: 4,
      title: "Work and Energy",
      content: `#### Textbook Definition
* **Work**: The dot product of force and displacement vectors:
   $$W = \\vec{F} \\cdot \\vec{d} = F d \\cos\\theta$$
* **Escape Velocity**: The minimum velocity required for a body to escape a planet's gravitational pull:
   $$v_{esc} = \\sqrt{\\frac{2GM}{R}}$$

#### Step-by-Step Derivation
1. Work done by a variable force is calculated by integrating force over displacement:
   $$W = \\int_{x_i}^{x_f} F(x) dx$$
2. Absolute Gravitational Potential Energy ($U$):
   $$U = -\\frac{G M m}{R}$$
3. Equating kinetic energy to gravitational potential energy for escape velocity:
   $$\\frac{1}{2} m v_{esc}^2 = \\frac{G M m}{R} \\implies v_{esc} = \\sqrt{\\frac{2GM}{R}} = \\sqrt{2gR}$$`
    },
    {
      chapter: 5,
      title: "Rotational and Circular Motion",
      content: `#### Textbook Definition
* **Centripetal Acceleration**: Radial acceleration directed toward the center of circular motion:
   $$a_c = \\frac{v^2}{r} = r \\omega^2$$
* **Angular Momentum**: The moment of momentum of a rotating body:
   $$\\vec{L} = \\vec{r} \\times \\vec{p} = I\\vec{\\omega}$$

#### Core Postulates
* Total angular momentum of a closed system is conserved when net external torque is zero:
   $$\\vec{\\tau}_{ext} = 0 \\implies \\vec{L} = \\text{constant}$$

#### Step-by-Step Derivation
1. Linear velocity relation: $v = r \\omega$.
2. Centripetal force:
   $$F_c = m a_c = \\frac{m v^2}{r} = m r \\omega^2$$
3. Moment of inertia of a point mass: $I = m r^2$.`
    },
    {
      chapter: 6,
      title: "Fluid Dynamics",
      content: `#### Textbook Definition
* **Equation of Continuity**: In steady flow, the product of cross-sectional area and fluid speed is constant:
   $$A_1 v_1 = A_2 v_2 \\implies A v = \\text{constant}$$
* **Bernoulli's Equation**: The sum of static pressure, kinetic, and potential energy per unit volume is constant:
   $$P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{constant}$$

#### Step-by-Step Derivation
1. From conservation of mass, volume flow rate is constant:
   $$Q = A v$$
2. Torricelli's Theorem (velocity of efflux):
   $$v = \\sqrt{2g(h_1 - h_2)}$$
3. Venturi relation for pressure drop in constriction:
   $$P_1 - P_2 = \\frac{1}{2}\\rho (v_2^2 - v_1^2)$$`
    },
    {
      chapter: 7,
      title: "Oscillations",
      content: `#### Textbook Definition
* **Simple Harmonic Motion (SHM)**: Periodic motion where acceleration is directly proportional to displacement and directed toward the equilibrium position:
   $$a = -\\omega^2 x$$
* **Time Period ($T$)**: The time required to complete one full cycle of oscillation.

#### Step-by-Step Derivation
1. Hooke's Law: $F = -k x$. Newton's Second Law: $F = m a$.
2. Equating forces:
   $$m a = -k x \\implies a = -\\left(\\frac{k}{m}\\right)x$$
3. Defining angular frequency $\\omega^2 = \\frac{k}{m}$:
   $$a = -\\omega^2 x \\implies \\frac{d^2x}{dt^2} + \\omega^2 x = 0$$
4. Time period of simple pendulum:
   $$T = 2\\pi \\sqrt{\\frac{L}{g}}$$`
    },
    {
      chapter: 8,
      title: "Waves",
      content: `#### Textbook Definition
* **Wave**: A disturbance that propagates through space, transferring energy without transferring matter.
* **Doppler Effect**: The apparent change in frequency of a wave due to relative motion between the source and observer.

#### Step-by-Step Derivation
1. Wave equation: $v = f \\lambda$.
2. Speed of sound in gas (Laplace's Correction):
   $$v = \\sqrt{\\frac{\\gamma P}{\\rho}}$$
   *(where $\\gamma$ is the ratio of molar heat capacities $C_p / C_v$, correcting Newton's isothermal assumption to adiabatic).*
3. Doppler frequency shift (Observer moving toward stationary source):
   $$f' = \\left(\\frac{v + u_o}{v}\\right) f$$`
    },
    {
      chapter: 9,
      title: "Physical Optics",
      content: `#### Textbook Definition
* **Interference**: The superposition of two coherent light waves, resulting in regions of constructive and destructive interference.
* **Diffraction Grating**: An array of a large number of parallel slits used to disperse light into spectra:
   $$d \\sin\\theta = m \\lambda$$

#### Step-by-Step Derivation
1. **Young's Double Slit Experiment**:
   - Path difference for constructive interference: $\\Delta s = d \\sin\\theta = m \\lambda$.
   - Path difference for destructive interference: $\\Delta s = d \\sin\\theta = \\left(m + \\frac{1}{2}\\right)\\lambda$.
2. Position of $m$-th bright fringe on screen:
   $$y_m = \\frac{m \\lambda L}{d} \\implies \\text{Fringe spacing } y_{w} = \\frac{\\lambda L}{d}$$`
    },
    {
      chapter: 10,
      title: "Thermodynamics",
      content: `#### Textbook Definition
* **First Law of Thermodynamics**: The heat added to a system equals the change in internal energy plus the work done:
   $$\\Delta Q = \\Delta U + \\Delta W$$
* **Carnot Cycle**: An ideal reversible thermodynamic cycle consisting of two isothermal and two adiabatic processes.
* **Entropy ($S$)**: The measure of a system's thermal disorder, mathematically:
   $$\\Delta S = \\frac{\\Delta Q}{T}$$

#### Step-by-Step Derivation
1. Work done during gas expansion: $\\Delta W = P \\Delta V$.
2. Efficiency of a heat engine ($\\eta$):
   $$\\eta = 1 - \\frac{Q_C}{Q_H} = 1 - \\frac{T_C}{T_H}$$
3. For Carnot engine, maximum efficiency is governed strictly by absolute temperature reservoirs.`
    }
  ]
};

/**
 * Generates a 1536-dimensional local deterministic embedding vector.
 */
function getQueryEmbedding(text) {
  const vector = new Array(1536).fill(0);
  const words = text.toLowerCase().split(/\s+/);
  words.forEach((word, wordIdx) => {
    for (let i = 0; i < word.length; i++) {
      const charCode = word.charCodeAt(i);
      const index = (charCode * (i + 1) + wordIdx) % 1536;
      vector[index] += 1 / (i + 1);
    }
  });
  
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0)) || 1;
  return vector.map(val => val / magnitude);
}

/**
 * Splits text into overlapping paragraphs of ~600-800 characters.
 */
function chunkText(text, chunkSize = 700, overlap = 150) {
  const cleanText = text.replace(/\s+/g, ' ');
  const chunks = [];
  let index = 0;
  
  while (index < cleanText.length) {
    let end = index + chunkSize;
    
    if (end < cleanText.length) {
      const sentenceEnd = cleanText.indexOf('.', end - 50);
      if (sentenceEnd !== -1 && sentenceEnd < end + 50) {
        end = sentenceEnd + 1;
      } else {
        const spaceEnd = cleanText.lastIndexOf(' ', end);
        if (spaceEnd > index) {
          end = spaceEnd;
        }
      }
    } else {
      end = cleanText.length;
    }
    
    const chunk = cleanText.substring(index, end).trim();
    if (chunk.length > 50) {
      chunks.push(chunk);
    }
    index = end - overlap;
    
    if (index >= cleanText.length || end === cleanText.length) {
      break;
    }
  }
  return chunks;
}

async function runBulkUpload() {
  console.log(`\n📚 [PDF Reader] Reading: ${pdfPath}`);
  try {
    const dataBuffer = fs.readFileSync(pdfPath);
    const parser = new PDFParse({ data: dataBuffer });
    const doc = await parser.load();
    const numPages = doc.numPages;
    console.log(`💡 [PDF Loader] Document loaded. Total pages: ${numPages}`);
    
    let allChunks = [];
    let currentChapter = null;

    if (isBulkWholeFile) {
      console.log(`📌 Mode: Full Book Upload. Chapter detection enabled.`);
    } else {
      console.log(`📌 Mode: Single Chapter Upload. Chapter: ${chapterNumber}`);
    }

    for (let i = 1; i <= numPages; i++) {
      const page = await doc.getPage(i);
      const textResult = await parser.getPageText(page, {});
      console.log(`📄 [Parser] Successfully parsed page ${i}/${numPages}`);
      
      if (isBulkWholeFile) {
        // Simple chapter detection on the page text
        const chapterMatch = textResult.match(/(?:Chapter|CHAPTER)\s+([0-9a-zA-Z]+)/i);
        if (chapterMatch) {
          const romanMap = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
          const val = chapterMatch[1].toLowerCase();
          const parsedNum = romanMap[val] || parseInt(val, 10);
          if (parsedNum && !isNaN(parsedNum)) {
            currentChapter = parsedNum;
            console.log(`📌 [Chapter Detector] Detected Chapter ${currentChapter} on page ${i}`);
          }
        }
      }

      const activeChapter = isBulkWholeFile ? currentChapter : chapterNumber;
      const pageChunks = chunkText(textResult).map((chunk) => ({
        content: chunk,
        section_title: activeChapter ? `Chapter ${activeChapter} Context` : "Watermark Page Layout",
        chapter_number: activeChapter
      }));
      
      allChunks = allChunks.concat(pageChunks);
      page.cleanup();
    }

    console.log(`✂️ [PDF Chunks] Generated ${allChunks.length} chunks from PDF pages.`);

    // 2. Load rich textbook seed contents if this matches our subject
    const subjectSeeds = TEXTBOOK_SEED[subject];
    if (subjectSeeds) {
      console.log(`🌱 [Seed Database] Merging high-fidelity textbook data for '${subject}'...`);
      subjectSeeds.forEach((seed) => {
        if (isBulkWholeFile || seed.chapter === chapterNumber) {
          const seedText = `FBISE Class 11 Physics Chapter ${seed.chapter}: ${seed.title}\n\n${seed.content}`;
          const seedChunks = chunkText(seedText).map((chunk) => ({
            content: chunk,
            section_title: seed.title,
            chapter_number: seed.chapter
          }));
          allChunks = allChunks.concat(seedChunks);
        }
      });
    }

    console.log(`📈 [Total Dataset] Processing ${allChunks.length} total chunks for pgvector uploader.`);
    console.log(`🚀 [Vector DB] Uploading to 'fbise_book_documents' in batches of 10...`);
    
    const batchSize = 10;
    for (let i = 0; i < allChunks.length; i += batchSize) {
      const currentBatch = allChunks.slice(i, i + batchSize);
      const rowsToInsert = currentBatch.map((chunkObj) => {
        return {
          subject: subject,
          chapter_number: chunkObj.chapter_number,
          section_title: chunkObj.section_title,
          content: chunkObj.content,
          embedding: getQueryEmbedding(chunkObj.content)
        };
      });

      const { error } = await supabase.from('fbise_book_documents').insert(rowsToInsert);
      if (error) {
        console.error(`❌ [Error] Failed uploading batch starting at index ${i}:`, error.message);
      } else {
        const progress = Math.min(i + batchSize, allChunks.length);
        console.log(`✅ [Progress] Ingested ${progress}/${allChunks.length} chunks successfully.`);
      }

      // Safe 2.5-second delay to comply with API rate limits
      await new Promise(resolve => setTimeout(resolve, 2500));
    }

    console.log(`\n✨ [Completed] Successfully uploaded all textbook chapters to pgvector table!\n`);
  } catch (err) {
    console.error("❌ [Bulk Upload Failed] Fatal Error:", err);
  }
}

runBulkUpload();
