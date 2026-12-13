const KNOWLEDGE_BASE = String.raw`
### 1. System Scope & Alloy Classification
- Diagram Boundaries: The "iron–carbon phase diagram" is actually the iron–iron carbide (\(\text{Fe–Fe}_3\text{C}\)) phase diagram between 100% pure Fe and 100% cementite (\(\text{Fe}_3\text{C}\)) at 6.67 wt% C (or 6.70 wt% C), rather than extending to 100% carbon.
- Metastability vs. Equilibrium: \(\text{Fe}_3\text{C}\) is not the true thermodynamic equilibrium phase diagram for the Fe–C system; graphite (free carbon) is the equilibrium phase, but \(\text{Fe}_3\text{C}\) usually forms due to kinetics. Alloying additions such as Si stabilize graphite so it can precipitate even below 4.3 wt% C.
- Steels vs. Cast Irons:
  - Steels: Carbon content up to 2.1 wt% C (also shown as \(<2\%\) C in classification charts and \(\le 2.0\text{ wt\% C}\) on diagram axes; many commercial steels have \(<1.5\%\) C).
    - Low-carbon steel: \(<0.25\%\) C.
    - Medium-carbon steel: \(0.25\text{–}0.6\%\) C.
    - High-carbon steel: \(0.6\text{–}1.4\%\) C.
    - Hypoeutectoid steel: \(<0.8\%\) C or \(<0.76\text{ wt\% C}\).
    - Eutectoid steel: \(0.8\%\) C or \(0.76\text{ wt\% C}\).
    - Hypereutectoid steel: \(>0.8\%\) C up to 2.0–2.1% C or \(>0.76\text{ wt\% C}\).
  - Cast Irons (CI): Carbon content beyond 2.1 wt% C (also given as \(>2\%\) C, spanning 2.0 to 6.67 wt% C on the diagram).
    - Hypoeutectic cast iron: \(<4.3\text{ wt\% C}\) (between 2.0–2.1% and 4.3% C).
    - Eutectic cast iron: \(4.3\text{ wt\% C}\) (or \(4.30\text{ wt\% C}\)).
    - Hypereutectic cast iron: \(>4.3\text{ wt\% C}\).
    - Common Cast Iron Types: Grey CI, White CI, and Spheroidal CI (containing \(\sim 0.1\text{ wt\%}\) Mg or Ce inoculants).

### 2. Phase Definitions, Crystal Structures & Solubility Limits
- Phase (\(P\)): A physically and chemically homogeneous part of a system that is physically distinct at either the micro or macro level. Under constant pressure for metallurgical systems, Gibbs phase rule is \(F = C - P + 1\).
- \(\alpha\)-Ferrite (\(\alpha\)): Interstitial solid solution of carbon in BCC iron.
  - Temperature Range: \(273^\circ\text{C}\) to \(910^\circ\text{C}\); for pure Fe, stable up to \(912^\circ\text{C}\).
  - Maximum C Solubility: \(0.025\text{ wt\% C}\) at \(727^\circ\text{C}\) or \(0.022\text{ wt\% C}\) at \(727^\circ\text{C}\).
- Austenite (\(\gamma\)): Interstitial solid solution of carbon in FCC iron.
  - Temperature Range (pure Fe): \(910^\circ\text{C}\) to \(1394^\circ\text{C}\) or \(912^\circ\text{C}\) to \(1394^\circ\text{C}\).
  - Maximum C Solubility: \(2.1\text{ wt\% C}\) (at \(1146^\circ\text{C}\)) or \(2.14\text{ wt\% C}\) (at \(1147^\circ\text{C}\)).
- \(\delta\)-Ferrite (\(\delta\)): High-temperature solid solution of carbon in BCC iron.
  - Temperature Range: \(1394^\circ\text{C}\) to \(1539^\circ\text{C}\) (diagram also marks \(1400^\circ\text{C}\)) or \(1394^\circ\text{C}\) to \(1538^\circ\text{C}\).
  - Maximum C Solubility: \(0.09\text{ wt\% C}\) (at \(1495^\circ\text{C}\)).
- Cementite (\(\text{Fe}_3\text{C}\)): Intermetallic compound with fixed stoichiometry.
  - Carbon Content: \(6.67\text{ wt\% C}\) or \(6.70\text{ wt\% C}\).
- Graphite: Free form of carbon in the Fe–C system.
- Non-Equilibrium Phases:
  - Bainite (\(B\)): Forms in steels at higher cooling rates (isothermal T-T-T); generally does not form during continuous cooling (C-C-T curve ceases just below the nose).
  - Martensite (\(M\)): Hard phase formed below the martensite start temperature (\(M_s\)) at cooling rates above the critical cooling rate (avoiding the T-T-T/C-C-T nose). It forms via a diffusionless shear transformation from FCC (\(\gamma\)) to body-centered tetragonal (BCT) with the carbon content remaining unchanged.
- Phase Stabilizers:
  - \(\alpha\)-stabilizers (e.g., Cr, Si): Stabilize \(\alpha\)-ferrite at both low and high temperatures.
  - \(\gamma\)-stabilizers (e.g., C, Ni, Mn): Stabilize \(\gamma\)-austenite at lower temperatures.

### 3. Critical Temperatures & Phase Boundaries
- Pure Fe Melting Point (\(T_m\)): \(1539^\circ\text{C}\) or \(1538^\circ\text{C}\).
- Peritectic Temperature: \(1495^\circ\text{C}\) or \(1493^\circ\text{C}\).
- \(\delta \leftrightarrow \gamma\) Transformation (Pure Fe): \(1394^\circ\text{C}\) (or \(1400^\circ\text{C}\) on diagram).
- Eutectic Temperature: \(1146^\circ\text{C}\) or \(1147^\circ\text{C}\).
- \(\gamma \leftrightarrow \alpha\) Transformation (Pure Fe): \(910^\circ\text{C}\) or \(912^\circ\text{C}\).
- \(A_2\) (Curie Temperature): \(768^\circ\text{C}\), above which Fe becomes paramagnetic upon heating.
- \(A_1\) (Eutectoid Temperature): \(727^\circ\text{C}\).
  - \(A_{c1}\): Eutectoid temperature during heating (c = chauffage).
  - \(A_{r1}\): Eutectoid temperature during cooling (r = refroidissement).
  - Under normal heating/cooling rates, \(A_{c1} > A_{r1}\).
- \(A_3\) Boundary: Temperature boundary between \((\gamma + \alpha)\) and \(\gamma\), varying with carbon content.
- \(A_{cm}\) Boundary: Temperature boundary between \((\gamma + \text{Fe}_3\text{C})\) and \(\gamma\), varying with carbon content.

### 4. Invariant Reactions (\(F = C - P + 1 = 2 - 3 + 1 = 0\))
At each invariant point, 3 phases coexist in equilibrium at constant temperature and composition (\(F = 0\)):
- Peritectic Reaction:
  - At \(1495^\circ\text{C}\): \(\text{L}\ (0.53\%\text{ C}) + \delta\ (0.09\%\text{ C}) \rightarrow \gamma\ (0.17\%\text{ C})\) (or at \(1493^\circ\text{C}\)).
  - Liquid + BCC \(\delta\)-ferrite transforms into FCC \(\gamma\)-austenite.
- Eutectic Reaction:
  - At \(1146^\circ\text{C}\): \(\text{L}\ (4.3\%\text{ C}) \rightarrow \gamma\ (2.1\%\text{ C}) + \text{Fe}_3\text{C}\ (6.67\%\text{ C})\) (or at \(1147^\circ\text{C}\), \(\text{L}\ (4.30\text{ wt\% C}) \rightarrow \gamma\ (2.14\text{ wt\% C}) + \text{Fe}_3\text{C}\ (6.70\text{ wt\% C})\)).
  - Forms Ledeburite, the eutectic mixture of \(\gamma\) and \(\text{Fe}_3\text{C}\).
- Eutectoid Reaction:
  - At \(727^\circ\text{C}\): \(\gamma\ (0.8\%\text{ C}) \rightarrow \alpha\ (0.025\%\text{ C}) + \text{Fe}_3\text{C}\ (6.67\%\text{ C})\) (or \(\gamma\ (0.76\text{ wt\% C}) \rightarrow \alpha\ (0.022\text{ wt\% C}) + \text{Fe}_3\text{C}\ (6.70\text{ wt\% C})\)).
  - Forms Pearlite, the eutectoid mixture of \(\alpha\) and \(\text{Fe}_3\text{C}\).

### 5. Microstructure Descriptions (Equilibrium & Cooling)
- Pearlite (\(p\)): A two-phase mixture (not a single phase) consisting of alternating lamellae of \(\alpha\)-ferrite (bright/white) and \(\text{Fe}_3\text{C}\) cementite (dark/grey), formed by cooperative growth due to short-range carbon diffusion.
  - Finer pearlite formed at higher continuous cooling rates is called sorbite, and very fine pearlite is called troostite.
- Eutectoid Steel (\(0.8\%\) C or \(0.76\text{ wt\% C}\)): \(100\%\) pearlite at room temperature under equilibrium cooling.
- Hypoeutectoid Steel (\(<0.8\%\) C or \(<0.76\text{ wt\% C}\)): Consists of proeutectoid \(\alpha\)-ferrite (which nucleates first at \(\gamma\) grain boundaries in the \(\alpha + \gamma\) region) + pearlite (eutectoid \(\alpha\) + \(\text{Fe}_3\text{C}\)).
- Hypereutectoid Steel (\(>0.8\%\) C or \(>0.76\text{ wt\% C}\) up to \(2.0\text{–}2.14\%\) C): Consists of proeutectoid \(\text{Fe}_3\text{C}\) (which nucleates first at \(\gamma\) grain boundaries in the \(\gamma + \text{Fe}_3\text{C}\) region) + pearlite (\(\alpha\) + eutectoid \(\text{Fe}_3\text{C}\)).
- Ledeburite (\(Le\)): Eutectic mixture of austenite (\(\gamma\)) and cementite (\(\text{Fe}_3\text{C}\)) formed at the eutectic temperature.
- Hypoeutectic Cast Iron (\(2.1\text{–}4.3\%\) C):
  - Below the eutectic temperature: \(\gamma + \text{Ledeburite}\) (\(Le\)).
  - At room temperature: Pearlite (\(p\)) + \(\text{Fe}_3\text{C}\) + Ledeburite (\(Le\)) as \(\gamma\) transforms to \(\text{Fe}_3\text{C}\) and pearlite at the eutectoid temperature.
- Hypereutectic Cast Iron (\(>4.3\%\) C): Primary/proeutectic \(\text{Fe}_3\text{C}\) + Ledeburite (\(Le\)).
- Cast Iron Variants:
  - Grey Cast Iron: Graphite flakes (precipitated below liquidus) in a matrix of transformed ledeburite/pearlite (unless modified by alloying elements such as Ni).
  - Spheroidal Cast Iron: Graphite spheres (induced by \(\sim 0.1\text{ wt\%}\) Mg or Ce inoculants) in the matrix.
  - White Cast Iron: Primary \(\gamma\) dendrites (hypoeutectic) or primary \(\text{Fe}_3\text{C}\) (hypereutectic) + ledeburite, transforming to pearlite at the eutectoid temperature (or martensite if cooled very quickly).

### 6. Tie Line & Lever Rule Formulas
- Tie Line: A horizontal (isothermal) line drawn across a two-phase region at a given temperature; its intersections with the phase boundaries give the compositions of the two equilibrium phases.
- General Lever Rule (for overall alloy composition \(C\) or \(C_0\) between phase compositions \(C_1\) and \(C_2\), where \(C_1 < C_0 < C_2\)):
  - \(\text{Fraction of phase } 1 = \dfrac{C_2 - C}{C_2 - C_1}\)
  - \(\text{Fraction of phase } 2 = \dfrac{C - C_1}{C_2 - C_1}\)
- Solid–Liquid Two-Phase Region (solidus composition \(C_s\), liquidus composition \(C_l\)):
  - \(\text{Fraction solid } (f_s) = \dfrac{C_l - C_0}{C_l - C_s}\)
  - \(\text{Fraction liquid } (f_l) = \dfrac{C_0 - C_s}{C_l - C_s}\)
- \(\text{Fe–Fe}_3\text{C}\) Eutectoid Region (between \(\alpha\)-ferrite at \(0.025\%\) C and \(\text{Fe}_3\text{C}\) at \(6.67\%\) C, for overall carbon content \(c\)):
  - \(\%\text{ Ferrite } (\alpha) = 100 \times \dfrac{6.67 - c}{6.67 - 0.025}\)
  - \(\%\text{ Cementite } (\text{Fe}_3\text{C}) = 100 \times \dfrac{c - 0.025}{6.67 - 0.025}\)
  - (Example for eutectoid steel at \(c = 0.80\%\) C): 88.3% ferrite and 11.7% cementite.
`;
