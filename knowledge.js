const KNOWLEDGE_BASE = `
### 1. System Scope & Alloy Classification
- Diagram Boundaries: The Iron–Iron Carbide (Fe–Fe3C) phase diagram spans from 100% pure Fe (0 wt% C) to 100% Cementite (Fe3C) at 6.67 wt% C (or 6.70 wt% C). It is a metastable phase diagram; graphite is the true equilibrium phase, though Fe3C normally forms due to kinetic factors.
- Alloy Categories by Carbon Content:
  * Commercially Pure Iron: < 0.008 wt% C
  * Steels: 0.008 wt% C to 2.14 wt% C
    - Hypoeutectoid Steels: 0.008 to 0.76 wt% C
    - Eutectoid Steel: 0.76 wt% C
    - Hypereutectoid Steels: 0.76 to 2.14 wt% C
  * Cast Irons: 2.14 wt% C to 6.67 wt% C
    - Hypoeutectic Cast Irons: 2.14 to 4.30 wt% C
    - Eutectic Cast Iron: 4.30 wt% C
    - Hypereutectic Cast Irons: 4.30 to 6.67 wt% C

### 2. Primary Solid Phases
- Alpha-Ferrite (α): Interstitial solid solution of carbon in BCC iron. Stable below 912°C. Maximum carbon solubility is 0.022 wt% C at 727°C, dropping to 0.008 wt% C at room temperature. Soft, ductile, and ferromagnetic below the Curie temperature (A2 = 768°C).
- Gamma-Austenite (γ): Interstitial solid solution of carbon in FCC iron. Stable between 727°C and 1493°C. Maximum carbon solubility is 2.14 wt% C at 1147°C. Non-magnetic, ductile, and essential for heat treatment.
- Delta-Ferrite (δ): High-temperature BCC solid solution stable between 1394°C and 1538°C (melting point of pure Fe). Maximum carbon solubility is 0.09 wt% C at 1493°C.
- Cementite (Fe3C): Hard, brittle intermetallic compound containing 6.67 wt% C (orthorhombic crystal structure).

### 3. Three Invariant Reactions
1. Peritectic Reaction (1493°C): Liquid (0.53 wt% C) + δ-ferrite (0.09 wt% C) ⇌ γ-austenite (0.17 wt% C).
2. Eutectic Reaction (1147°C): Liquid (4.30 wt% C) ⇌ γ-austenite (2.14 wt% C) + Fe3C (6.67 wt% C). The resulting eutectic microconstituent is called Ledeburite.
3. Eutectoid Reaction (727°C, A1 line): γ-austenite (0.76 wt% C) ⇌ α-ferrite (0.022 wt% C) + Fe3C (6.67 wt% C). The resulting lamellar alternating microconstituent is called Pearlite.

### 4. Critical Temperatures & Lever Rule
- A1 (727°C): Lower critical temperature (eutectoid horizontal line).
- A2 (768°C): Curie temperature where α-ferrite transitions from ferromagnetic to paramagnetic.
- A3: Upper critical temperature line separating γ-austenite from α + γ in hypoeutectoid steels (falls from 912°C at 0% C to 727°C at 0.76% C).
- Acm: Upper critical temperature line separating γ-austenite from γ + Fe3C in hypereutectoid steels (rises from 727°C at 0.76% C to 1147°C at 2.14% C).
- Lever Rule Formula: For an alloy of overall composition C0 in a two-phase region (α + β) with phase compositions Cα and Cβ at a given temperature:
  * Weight fraction of α: Wα = (Cβ - C0) / (Cβ - Cα)
  * Weight fraction of β: Wβ = (C0 - Cα) / (Cβ - Cα)
`;
