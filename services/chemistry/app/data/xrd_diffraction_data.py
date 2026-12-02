"""
Curated X-Ray Powder Diffraction (XRD) Crystal Lattice Standards.
"""

XRD_CRYSTALS = [
    {
        "id": "si-diamond",
        "name": "Silicon (Si)",
        "formula": "Si",
        "lattice_type": "Diamond Cubic",
        "space_group": "Fd-3m",
        "a_angstrom": 5.4309,
        "notes": "NIST SRM 640 silicon powder diffraction standard.",
    },
    {
        "id": "nacl-rocksalt",
        "name": "Sodium Chloride (NaCl)",
        "formula": "NaCl",
        "lattice_type": "FCC",
        "space_group": "Fm-3m",
        "a_angstrom": 5.6402,
        "notes": "Rocksalt FCC lattice; all-even or all-odd (hkl) reflections.",
    },
    {
        "id": "cu-fcc",
        "name": "Copper (Cu)",
        "formula": "Cu",
        "lattice_type": "FCC",
        "space_group": "Fm-3m",
        "a_angstrom": 3.6149,
        "notes": "Face-centered cubic metal.",
    },
    {
        "id": "fe-bcc",
        "name": "Alpha-Iron (Fe)",
        "formula": "Fe",
        "lattice_type": "BCC",
        "space_group": "Im-3m",
        "a_angstrom": 2.8665,
        "notes": "Body-centered cubic ferrite; h+k+l = even reflections.",
    },
    {
        "id": "al-fcc",
        "name": "Aluminum (Al)",
        "formula": "Al",
        "lattice_type": "FCC",
        "space_group": "Fm-3m",
        "a_angstrom": 4.0495,
        "notes": "Face-centered cubic metal.",
    },
    {
        "id": "srtio3-perovskite",
        "name": "Strontium Titanate (SrTiO3)",
        "formula": "SrTiO3",
        "lattice_type": "Simple Cubic",
        "space_group": "Pm-3m",
        "a_angstrom": 3.905,
        "notes": "Ideal cubic perovskite; all (hkl) allowed.",
    },
]
