// Reference data. Verify against the standard edition and project specification in use.
const DATA = {
  sizes: [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630],

  trayWidths: [100, 150, 200, 300, 400, 450, 500, 600, 750, 800, 900, 1000],
  trayDepths: [50, 75, 100, 150],

  // Indicative overall diameters (mm), 0.6/1 kV Cu XLPE unarmoured — replace with manufacturer data.
  od: {
    single:   [6.0, 6.5, 7.0, 7.5, 8.5, 10.0, 11.5, 12.5, 14.0, 16.0, 18.0, 19.5, 21.5, 24.0, 26.5, 29.0],
    fourCore: [12.0, 13.5, 15.0, 16.5, 19.0, 21.5, 26.0, 28.0, 32.0, 36.0, 41.0, 45.0, 50.0, 55.0, 62.0, 69.0],
  },

  // IEC 60364-5-52 Annex B, reference method E (multicore cable in free air / on perforated tray), Cu, 30 °C.
  izMethodE: {
    PVC: {
      two:   [22, 30, 40, 51, 70, 94, 119, 148, 180, 232, 282, 328, 379, 434, 514, 593],
      three: [18.5, 25, 34, 43, 60, 80, 101, 126, 153, 196, 238, 276, 319, 364, 430, 497],
    },
    XLPE: {
      two:   [26, 36, 49, 63, 86, 115, 149, 185, 225, 289, 352, 410, 473, 542, 641, 741],
      three: [23, 32, 42, 54, 75, 100, 127, 158, 192, 246, 298, 346, 399, 456, 538, 621],
    },
  },

  // IEC 60364-5-52 Table B.52.14 — ambient air temperature correction, reference 30 °C.
  ambient: {
    temps: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80],
    PVC:  [1.22, 1.17, 1.12, 1.06, 1.00, 0.94, 0.87, 0.79, 0.71, 0.61, 0.50, null, null, null, null],
    XLPE: [1.15, 1.12, 1.08, 1.04, 1.00, 0.96, 0.91, 0.87, 0.82, 0.76, 0.71, 0.65, 0.58, 0.50, 0.41],
  },

  // IEC 60364-5-52 Table B.52.20 — multicore cables on trays/ladders. Rows keyed by number of trays.
  grouping: {
    cables: [1, 2, 3, 4, 6, 9],
    perforated: {
      touching: {
        1: [1.00, 0.88, 0.82, 0.79, 0.76, 0.73],
        2: [1.00, 0.87, 0.80, 0.77, 0.73, 0.68],
        3: [1.00, 0.86, 0.79, 0.76, 0.71, 0.66],
        6: [1.00, 0.84, 0.77, 0.73, 0.68, 0.64],
      },
      spaced: {
        1: [1.00, 1.00, 0.98, 0.95, 0.91, null],
        2: [1.00, 0.99, 0.96, 0.92, 0.87, null],
        3: [1.00, 0.98, 0.95, 0.91, 0.85, null],
      },
    },
    unperforated: {
      touching: {
        1: [0.97, 0.85, 0.78, 0.75, 0.71, 0.68],
        2: [0.97, 0.84, 0.76, 0.73, 0.68, 0.63],
        3: [0.97, 0.83, 0.75, 0.72, 0.66, 0.61],
        6: [0.97, 0.81, 0.73, 0.69, 0.63, 0.58],
      },
    },
    ladder: {
      touching: {
        1: [1.00, 0.87, 0.82, 0.80, 0.79, 0.78],
        2: [1.00, 0.86, 0.80, 0.78, 0.76, 0.73],
        3: [1.00, 0.85, 0.79, 0.76, 0.73, 0.70],
        6: [1.00, 0.84, 0.77, 0.73, 0.68, 0.64],
      },
      spaced: {
        1: [1.00, 1.00, 1.00, 1.00, 1.00, null],
        2: [1.00, 0.99, 0.98, 0.97, 0.96, null],
        3: [1.00, 0.98, 0.97, 0.96, 0.93, null],
      },
    },
  },

  // IEC 60364-5-52 Table B.52.21 (BS 7671 Table 4C5) — single-core three-phase circuits in free air (method F).
  // Rows keyed by number of trays; columns = circuits per tray. 'trefoil' = trefoil groups spaced ≥ 2De.
  groupingSingle: {
    circuits: [1, 2, 3],
    perforated: {
      touching: { 1: [0.98, 0.91, 0.87], 2: [0.96, 0.87, 0.81], 3: [0.95, 0.85, 0.78] },
      trefoil: { 1: [1.00, 0.98, 0.96], 2: [0.97, 0.93, 0.89], 3: [0.96, 0.92, 0.86] },
    },
    ladder: {
      touching: { 1: [1.00, 0.97, 0.96], 2: [0.98, 0.93, 0.89], 3: [0.97, 0.90, 0.86] },
      trefoil: { 1: [1.00, 1.00, 1.00], 2: [0.97, 0.95, 0.93], 3: [0.96, 0.94, 0.90] },
    },
  },

  // NEC 2020 392.80(A)(2) — single conductors in uncovered tray, fraction of Table 310.17 (free air) ampacity.
  // 1/0 AWG ≈ 50 mm² (minimum per 392.10(B)(1)); 600 kcmil ≈ 304 mm².
  necSingle: { minSize: 50, largeSize: 304, touching: 0.65, touchingLarge: 0.75, spaced: 1.00 },

  // NEC 2020 Table 310.15(B)(1) — ambient correction, 30 °C reference. Temps are the upper bound of each band.
  necAmbient: {
    temps: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85],
    PVC:  [1.20, 1.15, 1.11, 1.05, 1.00, 0.94, 0.88, 0.82, 0.75, 0.67, 0.58, 0.47, 0.33, null, null, null],
    XLPE: [1.15, 1.12, 1.08, 1.04, 1.00, 0.96, 0.91, 0.87, 0.82, 0.76, 0.71, 0.65, 0.58, 0.50, 0.41, 0.29],
  },

  // NEC 2020 310.15(C)(1) — adjustment for more than three current-carrying conductors: [max conductors, factor].
  necAdjust: [[3, 1.00], [6, 0.80], [9, 0.70], [20, 0.50], [30, 0.45], [40, 0.40], [Infinity, 0.35]],

  // ambient: 'iec' | 'nec' | 'formula40'; grouping: 'tray' (number of cables on tray) | 'ccc' (conductors per cable).
  standards: {
    IEC: {
      name: 'IEC 60364-5-52',
      ambient: 'iec', grouping: 'tray', iz0: 'methodE',
      refs: { ambient: 'Table B.52.14', grouping: 'Table B.52.20', iz0: 'Annex B, reference method E', singleCore: 'Table B.52.21' },
      notes: [],
    },
    BS: {
      name: 'BS 7671',
      ambient: 'iec', grouping: 'tray', iz0: 'methodE',
      refs: { ambient: 'Table 4B1', grouping: 'Table 4C4', iz0: 'Appendix 4, reference method E', singleCore: 'Table 4C5' },
      notes: ['BS 7671 Appendix 4 values are harmonised with IEC 60364-5-52 — verify against the edition in use.'],
    },
    ASNZS: {
      name: 'AS/NZS 3008.1.1',
      ambient: 'formula40', grouping: 'tray', iz0: null,
      conductorTemp: { PVC: 75, XLPE: 90 },
      refs: {
        ambient: 'Table 27(1) basis', grouping: 'IEC B.52.20 values',
        iz0: 'use AS/NZS 3008.1.1 ratings at 40 °C ambient or manufacturer data', singleCore: 'IEC B.52.21 values',
      },
      notes: [
        'Ca = √((θc − θa) / (θc − 40)), the basis of Table 27(1); V-75 (PVC) and X-90 (XLPE) conductor temperatures.',
        'Cg uses IEC 60364-5-52 Table B.52.20 (multicore) and B.52.21 (single-core) values — verify against the AS/NZS 3008.1.1 grouping tables.',
      ],
    },
    NEC: {
      name: 'NEC 2020 (NFPA 70)',
      ambient: 'nec', grouping: 'ccc', iz0: null,
      refs: {
        ambient: 'Table 310.15(B)(1)', grouping: '392.80(A)(1)(a)',
        iz0: 'use NEC Table 310.16 / 310.17 (AWG/kcmil) or manufacturer data', singleCore: 'NEC 392.80(A)(2)',
      },
      notes: [
        'Cg: the 310.15(C)(1) adjustment applies only to the current-carrying conductors within each multicore cable, not to the number of cables on the tray.',
        'Solid unventilated covers over 1.8 m (6 ft): apply 0.95 via Cx — 392.80(A)(1)(b).',
        'PVC is mapped to the 75 °C column and XLPE to the 90 °C column.',
      ],
    },
  },
};
