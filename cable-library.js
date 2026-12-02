// Cable datasheet bank, transcribed from manufacturer catalogues (see `source` per product).
// Ratings apply only at each datasheet's own reference conditions (`rating`). Re-check against the latest datasheet before design use.
// Row format: [size mm², variant, OD mm, weight kg/km, ...ratings in the order of `columns`]. null = not given in the source.
const CABLE_LIBRARY = {
  brands: {
    supreme: { name: 'Supreme', country: 'Indonesia', company: 'PT Supreme Cable Manufacturing & Commerce Tbk' },
    jembo: { name: 'Jembo', country: 'Indonesia', company: 'PT Jembo Cable Company Tbk' },
    kmi: { name: 'Kabelmetal (KMI)', country: 'Indonesia', company: 'PT KMI Wire and Cable Tbk' },
    olex: { name: 'Olex (Nexans)', country: 'Australia', company: 'Nexans Olex' },
    prysmian: { name: 'Prysmian', country: 'Australia', company: 'Prysmian Australia Pty Ltd' },
  },

  columnLabels: {
    air: 'In air', ground: 'In ground',
    airTrefoil: 'In air, trefoil', airFlat: 'In air, flat',
    groundTrefoil: 'In ground, trefoil', groundFlat: 'In ground, flat',
    spaced: 'Unenclosed spaced', spacedSurface: 'Unenclosed spaced from surface', touching: 'Unenclosed touching',
    spacedTrefoil: 'Unenclosed spaced, trefoil', buried: 'Buried direct', duct: 'Underground duct',
  },

  // Catalogue derating tables (VDE-style). "troughs" = air circulation restricted, "racks" = open racks.
  derating: {
    supreme: {
      name: 'Supreme catalogue',
      source: 'Supreme LV Non-Armour XLPE catalogue, pp. 45–49',
      air: {
        temps: [20, 25, 30, 35, 40, 45, 50, 55],
        XLPE: [1.08, 1.04, 1.00, 0.96, 0.91, 0.87, 0.82, 0.76],
        PVC: [1.12, 1.07, 1.00, 0.93, 0.87, 0.79, 0.71, 0.61],
      },
      multicore: {
        cables: [1, 2, 3, 6, 9],
        spaced: {
          troughs: { 1: [0.95, 0.90, 0.88, 0.85, 0.84], 2: [0.90, 0.85, 0.83, 0.81, 0.80], 3: [0.88, 0.83, 0.81, 0.79, 0.78], 6: [0.86, 0.81, 0.79, 0.77, 0.76] },
          racks: { 1: [1.00, 0.98, 0.96, 0.93, 0.92], 2: [1.00, 0.95, 0.93, 0.90, 0.89], 3: [1.00, 0.94, 0.92, 0.89, 0.88], 6: [1.00, 0.93, 0.90, 0.87, 0.86] },
        },
        touching: {
          troughs: { 1: [0.95, 0.84, 0.80, 0.75, 0.73], 2: [0.95, 0.80, 0.76, 0.71, 0.69], 3: [0.95, 0.78, 0.74, 0.70, 0.68], 6: [0.95, 0.76, 0.72, 0.68, 0.66] },
          racks: { 1: [0.95, 0.84, 0.80, 0.75, 0.73], 2: [0.95, 0.80, 0.76, 0.71, 0.69], 3: [0.95, 0.78, 0.74, 0.70, 0.68], 6: [0.95, 0.76, 0.72, 0.68, 0.66] },
        },
      },
      singleCore: {
        systems: [1, 2, 3],
        // Trefoil troughs 2-system value is printed "8.85" in the catalogue; 0.85 matches the identical Jembo Table 2-3.
        trefoil: {
          troughs: { 1: [0.95, 0.90, 0.88], 2: [0.90, 0.85, 0.83], 3: [0.88, 0.83, 0.81], 6: [0.86, 0.81, 0.79] },
          racks: { 1: [1.00, 0.98, 0.96], 2: [1.00, 0.95, 0.93], 3: [1.00, 0.94, 0.92], 6: [1.00, 0.93, 0.90] },
        },
        flat: {
          troughs: { 1: [0.92, 0.89, 0.88], 2: [0.87, 0.84, 0.83], 3: [0.84, 0.82, 0.81], 6: [0.82, 0.80, 0.79] },
          racks: { 1: [1.00, 0.97, 0.96], 2: [0.97, 0.94, 0.93], 3: [0.96, 0.93, 0.92], 6: [0.94, 0.91, 0.90] },
        },
      },
    },
    jembo: {
      name: 'Jembo catalogue',
      source: 'Jembo LV catalogue, pp. 78–83 (Tables 2-1 to 2-5)',
      air: {
        temps: [20, 25, 30, 35, 40, 45, 50],
        PVC: [1.12, 1.06, 1.00, 0.94, 0.87, 0.79, 0.71],
      },
      multicore: {
        cables: [1, 2, 3, 6, 9],
        spaced: {
          troughs: { 1: [0.95, 0.90, 0.88, 0.85, 0.81], 2: [0.90, 0.85, 0.83, 0.81, 0.80], 3: [0.88, 0.83, 0.81, 0.79, 0.78], 6: [0.86, 0.81, 0.79, 0.77, 0.76] },
          racks: { 1: [1.00, 0.98, 0.96, 0.93, 0.92], 2: [1.00, 0.95, 0.93, 0.90, 0.89], 3: [1.00, 0.94, 0.92, 0.89, 0.88], 6: [1.00, 0.93, 0.90, 0.87, 0.86] },
        },
        touching: {
          troughs: { 1: [0.95, 0.84, 0.80, 0.75, 0.73], 2: [0.95, 0.80, 0.76, 0.71, 0.69], 3: [0.95, 0.78, 0.74, 0.70, 0.68], 6: [0.95, 0.76, 0.72, 0.68, 0.66] },
          racks: { 1: [0.95, 0.84, 0.80, 0.75, 0.73], 2: [0.95, 0.80, 0.76, 0.71, 0.69], 3: [0.95, 0.78, 0.74, 0.70, 0.68], 6: [0.95, 0.76, 0.72, 0.68, 0.66] },
        },
      },
      singleCore: {
        systems: [1, 2, 3],
        // Table 2-3 labels the last trough row "4" (Supreme labels the same values "6").
        trefoil: {
          troughs: { 1: [0.95, 0.90, 0.88], 2: [0.90, 0.85, 0.83], 3: [0.88, 0.83, 0.81], 4: [0.86, 0.81, 0.79] },
          racks: { 1: [1.00, 0.98, 0.96], 2: [1.00, 0.95, 0.93], 3: [1.00, 0.94, 0.92], 6: [1.00, 0.93, 0.90] },
        },
        flat: {
          troughs: { 1: [0.92, 0.89, 0.88], 2: [0.87, 0.84, 0.83], 3: [0.84, 0.82, 0.81], 6: [0.82, 0.80, 0.79] },
          racks: { 1: [1.00, 0.97, 0.96], 2: [0.97, 0.94, 0.93], 3: [0.96, 0.93, 0.92], 6: [0.94, 0.91, 0.90] },
        },
      },
    },
  },

  products: [
    {
      id: 'supreme-n2xy', brand: 'supreme', name: 'N2XY', construction: 'Cu/XLPE/PVC 0.6/1 kV',
      insulation: 'XLPE', maxTemp: 90, conductor: 'Cu', standard: 'SPLN 43-6 / IEC 60502-1',
      source: 'https://www.sucaco.com/assets/img/pdf/Catalog%20Low%20Voltage%20Non%20Armour%20XLPE%20Cable.pdf',
      sourceNote: 'pp. 5 (1 core) and 8 (4 cores)',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C, one three-phase circuit, load factor 1.0' },
      derating: 'supreme',
      tables: [
        {
          cores: 1, columns: ['airTrefoil', 'airFlat', 'groundTrefoil', 'groundFlat'],
          rows: [
            [1.5, 'rm', 6, 48, 30, 30, 38, 38], [2.5, 'rm', 6.5, 62, 40, 40, 52, 52], [4, 'rm', 7, 81, 53, 53, 66, 66],
            [6, 'rm', 7.5, 104, 66, 66, 88, 88], [10, 'rm', 8.5, 150, 92, 92, 112, 112], [16, 'rm', 9.5, 213, 99, 115, 120, 123],
            [25, 'rm', 11.5, 318, 138, 155, 143, 158], [35, 'rm', 12.5, 419, 166, 195, 173, 189], [50, 'rm', 14, 546, 207, 235, 204, 225],
            [70, 'rm', 16, 766, 258, 298, 250, 275], [95, 'rm', 18, 1033, 321, 367, 302, 332], [120, 'rm', 20, 1287, 379, 430, 342, 378],
            [150, 'rm', 22, 1575, 436, 494, 388, 429], [185, 'rm', 25, 1965, 505, 562, 440, 480], [240, 'rm', 28, 2552, 608, 677, 500, 552],
            [300, 'rm', 31, 3071, 700, 781, 562, 634], [400, 'rm', 35, 4028, 849, 941, 665, 725], [500, 'rm', 39, 5051, 987, 1102, 766, 838],
          ],
        },
        {
          cores: 4, columns: ['air', 'ground'],
          rows: [
            [1.5, 'rm', 14, 235, 21, 27], [2.5, 'rm', 14, 308, 29, 37], [4, 'rm', 16, 397, 39, 47], [6, 'rm', 17, 507, 50, 60],
            [10, 'rm', 19, 720, 69, 79], [16, 'rm', 22, 1013, 92, 102], [25, 'rm', 26, 1508, 120, 133], [35, 'rm', 29, 1980, 149, 158],
            [50, 'rm', 34, 2620, 184, 189], [70, 'rm', 39, 3651, 230, 235], [95, 'rm', 45, 4931, 281, 281], [120, 'rm', 49, 6121, 327, 327],
            [150, 'rm', 55, 7549, 373, 362], [185, 'rm', 61, 9382, 425, 407], [240, 'rm', 69, 12131, 499, 476], [300, 'rm', 77, 15088, 534, 534],
            [50, 'sm', 29, 2182, 184, 189], [70, 'sm', 34, 3222, 230, 235], [95, 'sm', 38, 4314, 281, 281], [120, 'sm', 42, 5356, 327, 327],
            [150, 'sm', 47, 6628, 373, 362], [185, 'sm', 52, 8216, 425, 407], [240, 'sm', 58, 10678, 499, 476], [300, 'sm', 64, 13229, 534, 534],
          ],
        },
      ],
    },
    {
      id: 'supreme-nyy', brand: 'supreme', name: 'NYY', construction: 'Cu/PVC/PVC 0.6/1 kV',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'IEC 60502-1 / SNI IEC 60502-1',
      source: 'https://www.sucaco.com/assets/img/pdf/Catalog%20Low%20Voltage%20PVC%20Cable.pdf',
      sourceNote: 'pp. 2 (1 core) and 4 (4 cores); 4-core 25 mm² weight is illegible in the source',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C; 1-core ratings for flat formation' },
      derating: 'supreme',
      tables: [
        {
          cores: 1, columns: ['airFlat', 'groundFlat'],
          rows: [
            [1.5, 'rm', 7, 55, 21, 33], [2.5, 'rm', 7, 70, 25, 45], [4, 'rm', 8, 97, 46, 58], [6, 'rm', 9, 121, 58, 74],
            [10, 'rm', 9, 168, 80, 98], [16, 'rm', 10, 234, 100, 107], [25, 'rm', 12, 344, 135, 138], [35, 'rm', 13, 445, 170, 185],
            [50, 'rm', 15, 578, 205, 196], [70, 'rm', 17, 793, 260, 240], [95, 'rm', 19, 1079, 320, 289], [120, 'rm', 21, 1319, 375, 329],
            [150, 'rm', 23, 1622, 430, 374], [185, 'rm', 25, 2009, 490, 418], [240, 'rm', 29, 2612, 590, 481], [300, 'rm', 32, 3236, 680, 552],
            [400, 'rm', 35, 4077, 825, 632], [500, 'rm', 39, 5139, 960, 730],
          ],
        },
        {
          cores: 4, columns: ['air', 'ground'],
          rows: [
            [1.5, 'rm', 14, 272, 18, 24], [2.5, 'rm', 15, 343, 25, 32], [4, 'rm', 18, 477, 34, 41], [6, 'rm', 19, 589, 44, 52],
            [10, 'rm', 21, 807, 60, 69], [16, 'rm', 24, 1113, 80, 89], [25, 'rm', 28, null, 105, 116], [35, 'rm', 30, 2092, 130, 138],
            [50, 'sm', 32, 2491, 160, 165], [70, 'sm', 36, 3381, 200, 205], [95, 'sm', 40, 4534, 245, 245], [120, 'sm', 44, 5596, 285, 285],
            [150, 'sm', 49, 6877, 325, 315], [185, 'sm', 53, 8462, 370, 355], [240, 'sm', 60, 10999, 435, 415], [300, 'sm', 66, 13616, 500, 465],
          ],
        },
      ],
    },
    {
      id: 'jembo-nyy', brand: 'jembo', name: 'NYY', construction: 'Cu/PVC/PVC 0.6/1 kV',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 43-1 / SNI IEC 60502-1',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 8–13 (1 to 5 cores)',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C air / 30 °C ground, one three-phase circuit' },
      derating: 'jembo',
      tables: [
        {
          cores: 1, columns: ['groundTrefoil', 'groundFlat', 'airTrefoil', 'airFlat'],
          rows: [
            [1.5, null, 6.8, 69, 33, 33, 26, 26], [2.5, null, 7.4, 80, 45, 45, 35, 35], [4, null, 8.0, 103, 58, 58, 46, 46],
            [6, null, 8.5, 130, 74, 74, 58, 58], [10, null, 9.4, 175, 98, 98, 80, 80], [16, null, 10.8, 252, 129, 132, 105, 107],
            [25, null, 12.5, 365, 169, 172, 140, 143], [35, null, 13.8, 470, 210, 214, 175, 179], [50, null, 15.8, 645, 250, 255, 215, 219],
            [70, null, 17.2, 832, 310, 316, 270, 275], [95, null, 19.4, 1115, 375, 383, 335, 342], [120, null, 21.0, 1360, 425, 434, 390, 398],
            [150, null, 23.0, 1680, 480, 490, 445, 454], [185, null, 25.6, 2070, 550, 561, 510, 520], [240, null, 28.6, 2685, 640, 653, 620, 632],
            [300, null, 31.3, 3294, 730, 745, 710, 724], [400, null, 35.1, 4210, 855, 872, 850, 867], [500, null, 38.9, 5240, 990, 1010, 1000, 1020],
          ],
        },
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 11.4, 170, 27, 21], [2.5, null, 12.5, 216, 36, 29], [4, null, 13.8, 280, 47, 38], [6, null, 14.8, 341, 59, 48],
            [10, null, 16.4, 451, 78, 66], [16, 'rm', 19.4, 669, 102, 90], [25, 'rm', 23.9, 1033, 134, 120], [35, 'rm', 30, 1310, 160, 150],
            [50, 'rm/sm', 30, 1748, 187, 180], [70, 'rm/sm', 32.9, 2232, 230, 230], [95, 'rm/sm', 37.9, 2982, 280, 275], [120, 'rm/sm', 41.1, 3565, 320, 320],
            [150, 'rm/sm', 45.9, 4538, 355, 375],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 11.8, 192, 24, 19], [2.5, null, 13, 251, 32, 26], [4, null, 14.5, 330, 42, 34], [6, null, 15.6, 413, 53, 43],
            [10, null, 17.3, 563, 69, 59], [16, 'rm', 21.3, 882, 91, 80], [25, 'rm', 25.3, 1302, 119, 107], [35, 'rm', 27.9, 1670, 142, 134],
            [50, 'sm', 27.9, 1945, 166, 160], [70, 'sm', 31.2, 2613, 205, 205], [95, 'sm', 35.7, 3467, 249, 245], [120, 'sm', 38.3, 4217, 285, 285],
            [150, 'sm', 42.3, 5234, 316, 325], [185, 'sm', 46.9, 6478, 355, 370], [240, 'sm', 51.7, 9102, 415, 435], [300, 'sm', 56.2, 10020, 465, 500],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 12.5, 225, 24, 19], [2.5, null, 14.0, 299, 32, 26], [4, null, 15.7, 399, 42, 34], [6, null, 16.9, 503, 53, 43],
            [10, null, 18.7, 697, 69, 59], [16, 'rm', 23.6, 1117, 91, 80], [25, 'rm', 27.6, 1625, 119, 107], [35, 'rm', 30.6, 2096, 142, 134],
            [50, 'sm', 30.6, 2388, 166, 160], [70, 'sm', 33.8, 3205, 205, 205], [95, 'sm', 39.0, 4225, 249, 245], [120, 'sm', 42.2, 5264, 285, 285],
            [150, 'sm', 47.1, 5526, 316, 334], [185, 'sm', 51.7, 8033, 355, 370], [240, 'sm', 57.5, 10633, 415, 435], [300, 'sm', 65.9, 13343, 465, 500],
          ],
        },
        {
          cores: 5, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 13.3, 260, 24, 19], [2.5, null, 15, 346, 32, 26], [4, null, 16.9, 468, 42, 34], [6, null, 18.8, 591, 53, 43],
            [10, null, 20.3, 828, 69, 59], [16, 'rm', 25.9, 1331, 91, 80], [25, 'rm', 29.8, 1918, 119, 107], [35, 'rm', 33.1, 2491, 142, 134],
            [50, 'rm/sm', 38.1, 3427, 166, 160],
          ],
        },
      ],
    },
    {
      id: 'jembo-nym', brand: 'jembo', name: 'NYM (indoor)', construction: 'Cu/PVC/PVC 300/500 V',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 42-2 / SNI 04-6629.4 / IEC 60227-4',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 4–7',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity in air at 30 °C' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['air'],
          rows: [
            [1.5, null, 10.4, 119, 19], [2.5, null, 10.5, 161, 25], [4, null, 12.6, 207, 33], [6, null, 13.8, 264, 44],
            [10, null, 17.2, 427, 61], [16, 'rm', 20.4, 632, 82], [25, 'rm', 24.4, 944, 108], [35, 'rm', 27.9, 1260, 134],
          ],
        },
        {
          cores: 3, columns: ['air'],
          rows: [
            [1.5, null, 10.9, 138, 19], [2.5, null, 11.9, 201, 25], [4, null, 13.3, 256, 33], [6, null, 15.3, 342, 44],
            [10, null, 18.3, 432, 61], [16, 'rm', 22.3, 822, 82], [25, 'rm', 26.5, 1232, 108], [35, 'rm', 29.9, 1583, 134],
          ],
        },
        {
          cores: 4, columns: ['air'],
          rows: [
            [1.5, null, 11.2, 174, 19], [2.5, null, 12.6, 246, 25], [4, null, 14.7, 348, 33], [6, null, 16.6, 468, 44],
            [10, null, 19.8, 722, 61], [16, 'rm', 23.8, 1014, 82], [25, 'rm', 28.9, 1568, 108], [35, 'rm', 32.4, 2059, 134],
          ],
        },
        {
          cores: 5, columns: ['air'],
          rows: [
            [1.5, null, 12.2, 207, 19], [2.5, null, 13.7, 293, 25], [4, null, 16.6, 428, 33], [6, null, 18.6, 564, 44],
            [10, null, 22, 878, 61], [16, 'rm', 26.5, 1276, 82], [25, 'rm', 32.3, 1912, 108], [35, 'rm', 36.3, 2540, 134],
          ],
        },
      ],
    },
    {
      id: 'jembo-nyfgby', brand: 'jembo', name: 'NYFGbY (flat steel armour)', construction: 'Cu/PVC/SFA/PVC 0.6/1 kV',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 43-2 / SNI IEC 60502-1 / IEC 60502',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 18–23',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C in ground / in air' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [10, null, 18.7, 784, 78, 66], [16, 'rm', 21.8, 1089, 102, 90], [25, 'rm', 26.3, 1555, 134, 120], [35, 'rm', 28.7, 1897, 160, 150],
            [50, 'rm', 29.4, 2391, 187, 180], [70, 'rm', 35.6, 2952, 230, 230], [95, 'rm', 40.1, 2814, 280, 275], [120, 'rm', 43.3, 4565, 320, 320],
            [150, 'rm', 49.3, 5693, 355, 375], [185, 'rm', 54.5, 6961, 409, 430], [240, 'rm', 61.1, 8748, 472, 510], [300, 'rm', 66.9, 10634, 525, 590],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [10, null, 19.6, 922, 69, 60], [16, 'rm', 24, 1360, 89, 80], [25, 'rm', 27.5, 1857, 116, 105], [35, 'rm', 29.9, 2290, 138, 130],
            [50, 'sm', 30.4, 2563, 165, 160], [70, 'sm', 34, 3356, 205, 200], [95, 'sm', 38, 4280, 245, 245], [120, 'sm', 40.7, 5095, 280, 285],
            [150, 'sm', 45.4, 6290, 315, 325], [185, 'sm', 49.4, 7619, 355, 370], [240, 'sm', 54.6, 9333, 415, 435], [300, 'sm', 58.5, 11206, 465, 500],
            [400, 'sm', 65.6, 13957, 535, 600],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [6, null, 19.2, 859, 52, 44], [10, null, 21.2, 1089, 69, 60], [16, 'rm', 25.9, 1637, 89, 80], [25, 'rm', 30, 2244, 116, 105],
            [35, 'rm', 32.9, 2781, 138, 130], [50, 'sm', 33.1, 2992, 165, 160], [70, 'sm', 36.1, 3896, 205, 200], [95, 'sm', 41, 5057, 245, 245],
            [120, 'sm', 43.9, 6138, 280, 285], [150, 'sm', 48.8, 7451, 315, 325], [185, 'sm', 52.7, 9124, 355, 370], [240, 'sm', 59.8, 12108, 415, 435],
            [300, 'sm', 68.3, 14720, 465, 500], [400, 'sm', 78.4, 18239, 535, 600],
          ],
        },
        {
          cores: 5, columns: ['ground', 'air'],
          rows: [
            [4, null, 19.1, 749, 41, 34], [6, null, 19.6, 1052, 52, 44], [10, null, 20.1, 1340, 69, 60], [16, 'rm', 28.1, 1851, 89, 80],
            [25, 'rm', 32.4, 2640, 116, 105], [35, 'rm', 36.3, 3190, 138, 130], [50, 'sm', 41.2, 4293, 165, 160],
          ],
        },
      ],
    },
    {
      id: 'jembo-nyrgby', brand: 'jembo', name: 'NYRGbY (round steel wire armour)', construction: 'Cu/PVC/SWA/PVC 0.6/1 kV',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 43-2 / SNI IEC 60502-1 / IEC 60502',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 30–33',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C in ground / in air' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [10, null, 21, 868, 78, 66], [16, 'rm', 24.2, 1398, 102, 90], [25, 'rm', 28.8, 1822, 134, 120], [35, 'rm', 31.2, 2222, 160, 150],
            [50, 'rm', 34, 3008, 187, 180], [70, 'rm', 38.8, 3816, 230, 230], [95, 'rm', 44.4, 4810, 280, 275], [120, 'rm', 47.4, 6132, 320, 320],
            [150, 'rm', 52.6, 7192, 355, 375], [185, 'rm', 58.5, 8512, 409, 430], [240, 'rm', 64, 10620, 472, 510], [300, 'rm', 69.5, 12198, 525, 590],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [10, null, 22, 1298, 69, 60], [16, 'rm', 24.3, 1608, 89, 80], [25, 'rm', 29.1, 2144, 116, 105], [35, 'rm', 31.6, 2626, 138, 130],
            [50, 'sm', 35, 3600, 165, 160], [70, 'sm', 39.5, 4031, 205, 200], [95, 'sm', 44.4, 5107, 245, 245], [120, 'sm', 47.4, 6397, 285, 285],
            [150, 'sm', 53.3, 7657, 315, 325], [185, 'sm', 58, 9147, 355, 370], [240, 'sm', 64.5, 11412, 415, 435], [300, 'sm', 65.5, 16017, 465, 500],
            [400, 'sm', 71.1, 16696, 535, 600],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [10, null, 23.8, 1500, 69, 60], [16, 'rm', 28, 1898, 89, 80], [25, 'rm', 31.5, 2574, 116, 105], [35, 'rm', 32.2, 2818, 138, 130],
            [50, 'sm', 37.2, 3854, 165, 160], [70, 'sm', 41.1, 4900, 205, 200], [95, 'sm', 47.1, 6743, 245, 245], [120, 'sm', 50.4, 7937, 280, 285],
            [150, 'sm', 54.9, 9465, 315, 325], [185, 'sm', 60.5, 11432, 355, 370], [240, 'sm', 67.4, 14301, 415, 435], [300, 'sm', 74.8, 18182, 465, 500],
            [400, 'sm', 84, 18612, 535, 600],
          ],
        },
        {
          cores: 5, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 17.6, 570, 24, 18], [2.5, null, 18.7, 667, 32, 25], [4, null, 23, 1156, 41, 34], [6, null, 24.3, 1340, 52, 44],
            [10, null, 25.5, 1724, 69, 60], [16, 'rm', 28.5, 2212, 89, 80], [25, 'rm', 32.7, 3254, 116, 105], [35, 'rm', 35.8, 4082, 138, 130],
            [50, 'sm', 38.4, 5198, 165, 160],
          ],
        },
      ],
    },
    {
      id: 'jembo-nyby', brand: 'jembo', name: 'NYBY (steel tape armour)', construction: 'Cu/PVC/DSTA/PVC 0.6/1 kV',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'IEC 60502',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 38–43',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C in ground / in air' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 13.8, 294, 24, 18], [2.5, 'rm', 14.6, 339, 32, 25], [4, 'rm', 16.6, 446, 41, 34], [6, 'rm', 17.6, 520, 52, 44],
            [10, 'rm', 19.6, 680, 69, 60], [16, 'rm', 21.6, 875, 89, 80], [25, 'rm', 25, 1219, 116, 105], [35, 'rm', 27.6, 1537, 138, 130],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 14.3, 324, 24, 18], [2.5, 'rm', 15.2, 379, 32, 25], [4, 'rm', 17.4, 507, 41, 34], [6, 'rm', 18.4, 600, 52, 44],
            [10, 'rm', 20.6, 801, 69, 60], [16, 'rm', 22.8, 1053, 89, 80], [25, 'rm/sm', 24, 1214, 116, 105], [35, 'rm/sm', 26, 1538, 138, 130],
            [50, 'rm/sm', 30, 2032, 165, 160], [70, 'sm', 33.4, 2743, 205, 200], [95, 'sm', 38, 3914, 245, 245], [120, 'sm', 40.7, 4712, 280, 285],
            [150, 'sm', 45.2, 5755, 315, 325], [185, 'sm', 50, 7072, 355, 370], [240, 'sm', 56.4, 9098, 415, 435], [300, 'sm', 62, 11189, 465, 500],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 15.2, 370, 24, 18], [2.5, 'rm', 16.2, 439, 32, 25], [4, 'rm', 18.6, 594, 41, 34], [6, 'rm', 19.8, 713, 52, 44],
            [10, 'rm', 22.2, 965, 69, 60], [16, 'rm', 24.7, 1286, 89, 80], [25, 'rm/sm', 26, 1514, 116, 105], [35, 'rm/sm', 28.6, 1949, 138, 130],
            [50, 'rm/sm', 32.9, 2608, 165, 160], [70, 'sm', 36.6, 3758, 205, 200], [95, 'sm', 41.8, 4982, 245, 245], [120, 'sm', 45, 6069, 280, 285],
            [150, 'sm', 49.6, 7383, 315, 325], [185, 'sm', 55, 9119, 355, 370], [240, 'sm', 62, 11787, 415, 435], [300, 'sm', 68.3, 14451, 465, 500],
          ],
        },
        {
          cores: 5, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 16.2, 421, 24, 18], [2.5, 'rm', 17.3, 502, 32, 25], [4, 'rm', 20, 690, 41, 34], [6, 'rm', 21.3, 834, 52, 44],
            [10, 'rm', 24, 1141, 69, 60], [16, 'rm', 26.6, 1532, 89, 80], [25, 'rm', 31.7, 2241, 116, 105], [35, 'rm', 36.9, 3375, 138, 130],
          ],
        },
      ],
    },
    {
      id: 'jembo-nysy', brand: 'jembo', name: 'NYSY (copper tape screen)', construction: 'Cu/PVC/CTS/PVC 0.6/1 kV',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'IEC 60502',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 44–47',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C in ground / in air' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 13.4, 240, 27, 21], [2.5, 'rm', 14.2, 280, 36, 29], [4, 'rm', 16.1, 188, 47, 38], [6, 'rm', 17.2, 223, 59, 48],
            [10, 'rm', 19.1, 297, 78, 66], [16, 'rm', 21.2, 390, 102, 90], [25, 'rm', 24.5, 552, 134, 120], [35, 'rm', 27.1, 706, 160, 150],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 13.9, 266, 24, 18], [2.5, 'rm', 14.8, 317, 32, 25], [4, 'rm', 17, 432, 41, 34], [6, 'rm', 18, 520, 52, 44],
            [10, 'rm', 20.2, 710, 69, 60], [16, 'rm', 22.4, 950, 89, 80], [25, 'rm', 26, 1368, 116, 105], [35, 'rm', 28.8, 1768, 138, 130],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 14.8, 307, 24, 18], [2.5, 'rm', 15.8, 370, 32, 25], [4, 'rm', 18.2, 514, 41, 34], [6, 'rm', 19.3, 626, 52, 44],
            [10, 'rm', 21.8, 866, 69, 60], [16, 'rm', 24.3, 1174, 89, 80], [25, 'rm', 28.6, 1720, 116, 105], [35, 'rm', 31.7, 2232, 138, 130],
          ],
        },
        {
          cores: 5, columns: ['ground', 'air'],
          rows: [
            [1.5, 'rm', 16, 280, 24, 18], [2.5, 'rm', 17, 215, 32, 25], [4, 'rm', 20, 301, 41, 34], [6, 'rm', 21, 370, 52, 44],
            [10, 'rm', 23.8, 517, 69, 60], [16, 'rm', 26.5, 706, 89, 80], [25, 'rm', 31.5, 1048, 116, 105], [35, 'rm', 35.3, 1380, 138, 130],
          ],
        },
      ],
    },
    {
      id: 'jembo-nycy', brand: 'jembo', name: 'NYCY (concentric conductor)', construction: 'Cu/PVC/CWS/PVC 0.6/1 kV; variant = concentric conductor mm²',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 43-4',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 52–55',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C in ground / in air' },
      derating: 'jembo',
      tables: [
        {
          cores: 1, columns: ['ground', 'air'],
          rows: [
            [1.5, 'conc 1.5', 8.4, 151, 33, 26], [2.5, 'conc 2.5', 9.2, 176, 45, 35], [4, 'conc 4', 10, 128, 58, 46], [6, 'conc 6', 10.6, 163, 74, 58],
            [10, 'conc 10', 11.5, 232, 98, 80], [16, 'conc 16', 12.7, 327, 129, 105], [25, 'conc 16', 14.4, 416, 169, 140], [35, 'conc 16', 16, 500, 209, 175],
            [50, 'conc 25', 17.7, 794, 249, 215], [70, 'conc 35', 19.5, 1102, 312, 270], [95, 'conc 50', 22, 1521, 374, 335], [120, 'conc 70', 24.9, 2053, 427, 395],
            [150, 'conc 70', 26.5, 2348, 481, 445], [185, 'conc 95', 29.8, 3005, 552, 510], [240, 'conc 120', 30.2, 3950, 641, 620], [300, 'conc 150', 36.2, 4869, 730, 710],
          ],
        },
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [1.5, 'conc 1.5', 14.2, 116, 27, 21], [2.5, 'conc 2.5', 15.5, 145, 36, 29], [4, 'conc 4', 17.2, 380, 47, 38], [6, 'conc 6', 18.4, 470, 59, 48],
            [10, 'conc 10', 20.2, 650, 78, 66], [16, 'conc 16', 23.1, 890, 102, 90], [25, 'conc 16', 26.5, 1272, 134, 120], [35, 'conc 16', 28.8, 1566, 160, 150],
            [25, 'conc 25', 27.1, 1579, 134, 120], [35, 'conc 35', 29.4, 1993, 160, 150],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [1.5, 'conc 1.5', 12.7, 255, 24, 21], [2.5, 'conc 2.5', 14.7, 325, 32, 28], [4, 'conc 4', 15.7, 218, 41, 36], [6, 'conc 6', 17.6, 270, 52, 46],
            [10, 'conc 10', 19.6, 381, 69, 61], [16, 'conc 16', 21.6, 527, 89, 79], [25, 'conc 25', 25.5, 1680, 116, 103], [35, 'conc 35', 26.5, 1963, 138, 123],
            [50, 'conc 50', 30.4, 2640, 187, 166], [70, 'conc 70', 33.2, 3527, 231, 205], [95, 'conc 95', 39, 4676, 280, 249], [120, 'conc 120', 41, 5863, 320, 285],
            [150, 'conc 150', 44.9, 7313, 356, 316], [25, 'conc 16', 28.4, 1449, 116, 103], [35, 'conc 16', 28.4, 1643, 138, 123], [50, 'conc 25', 31.4, 2207, 187, 166],
            [70, 'conc 35', 34.1, 2902, 231, 205], [95, 'conc 50', 39, 3808, 280, 249], [120, 'conc 70', 42.9, 4768, 320, 285], [150, 'conc 70', 43.9, 5962, 356, 316],
            [185, 'conc 95', 46.8, 6875, 409, 364], [240, 'conc 120', 51.7, 8750, 472, 420],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [1.5, 'conc 1.5', 12.7, 292, 24, 18], [2.5, 'conc 2.5', 14.7, 380, 32, 25], [4, 'conc 4', 15.7, 510, 41, 34], [6, 'conc 6', 17.6, 640, 52, 44],
            [10, 'conc 10', 19.6, 912, 69, 50], [16, 'conc 16', 21.6, 1272, 89, 80], [25, 'conc 16', 25.5, 1874, 116, 105], [35, 'conc 16', 26.5, 2370, 138, 130],
            [50, 'conc 25', 30.4, 2690, 187, 160], [70, 'conc 35', 33.2, 3596, 231, 200], [95, 'conc 50', 39, 4856, 280, 245], [120, 'conc 70', 41, 6080, 320, 285],
            [150, 'conc 70', 44.9, 7340, 356, 325],
          ],
        },
      ],
    },
    {
      id: 'jembo-nymhy', brand: 'jembo', name: 'NYMHY (flexible)', construction: 'Flexible Cu/PVC/PVC 300/500 V',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 42-6-2 / SNI 04-6629.5 / IEC 60227-5',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 60–61',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity in air at 30 °C' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['air'],
          rows: [
            [0.75, null, 7.8, 83, 12], [1, null, 8.2, 93, 15], [1.5, null, 9.4, 124, 18], [2.5, null, 11, 179, 25],
          ],
        },
        {
          cores: 3, columns: ['air'],
          rows: [
            [0.75, null, 8.2, 95, 12], [1, null, 8.6, 107, 15], [1.5, null, 10.1, 151, 18], [2.5, null, 11.9, 217, 25],
          ],
        },
        {
          cores: 4, columns: ['air'],
          rows: [
            [0.75, null, 8.9, 112, 12], [1, null, 9.6, 133, 15], [1.5, null, 11, 184, 18], [2.5, null, 12.9, 263, 25],
          ],
        },
        {
          cores: 5, columns: ['air'],
          rows: [
            [0.75, null, 9.9, 139, 12], [1, null, 10.4, 158, 15], [1.5, null, 12.1, 223, 18], [2.5, null, 14.2, 320, 25],
          ],
        },
      ],
    },
    {
      id: 'jembo-nyshy', brand: 'jembo', name: 'NYSHY (heavy flexible)', construction: 'Flexible Cu/PVC/PVC/PVC 450/750 V',
      insulation: 'PVC', maxTemp: 70, conductor: 'Cu', standard: 'SPLN 42-6-3',
      source: 'https://www.elangmas.com/upload/RF20160374_-_Brosur_Kabel_Jembo_LV.pdf',
      sourceNote: 'pp. 62–65',
      rating: { ambient: 30, stated: true, note: 'Current carrying capacity at 30 °C in ground / in air' },
      derating: 'jembo',
      tables: [
        {
          cores: 2, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 12.7, 364, 21, 20], [2.5, null, 13.6, 436, 29, 28], [4, null, 15.5, 281, 38, 36], [6, null, 16.7, 338, 48, 46],
            [10, null, 18.6, 445, 66, 65], [16, null, 20.7, 588, 90, 89], [25, null, 24.3, 841, 120, 119], [35, null, 26.7, 1058, 150, 148],
            [50, null, 30.5, 1417, 180, 179], [70, null, 34.1, 1857, 230, 228], [95, null, 39.3, 2497, 275, 273], [120, null, 42.9, 3075, 320, 317],
          ],
        },
        {
          cores: 3, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 13.2, 236, 18, 18], [2.5, null, 14.2, 284, 25, 25], [4, null, 16.3, 366, 34, 34], [6, null, 17.5, 445, 44, 43],
            [10, null, 19.6, 595, 60, 59], [16, null, 21.9, 797, 80, 80], [25, null, 25.8, 1148, 105, 104], [35, null, 28.3, 1460, 130, 129],
            [50, null, 32.5, 1966, 160, 159], [70, null, 36.6, 2615, 200, 199], [95, null, 42.1, 3532, 245, 245], [120, null, 46, 4367, 285, 285],
          ],
        },
        {
          cores: 4, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 14.1, 290, 18, 18], [2.5, null, 15.2, 354, 25, 25], [4, null, 17.5, 465, 34, 34], [6, null, 18.9, 570, 44, 43],
            [10, null, 21.2, 771, 60, 59], [16, null, 23.8, 1040, 80, 80], [25, null, 28.2, 1517, 105, 104], [35, null, 31, 1935, 130, 129],
            [50, null, 36.2, 2692, 160, 159], [70, null, 40.7, 3563, 200, 199], [95, null, 46.5, 4731, 245, 245], [120, null, 51.4, 5943, 285, 325],
          ],
        },
        {
          cores: 5, columns: ['ground', 'air'],
          rows: [
            [1.5, null, 15.1, 333, 15, 15], [2.5, null, 16.3, 410, 20, 19], [4, null, 18.9, 545, 27, 26], [6, null, 20.5, 673, 34, 34],
            [10, null, 23, 919, 46, 46], [16, null, 25.9, 1250, 63, 63], [25, null, 30.8, 1838, 84, 83], [35, null, 34.2, 2370, 105, 104],
            [50, null, 39.9, 3300, 126, 126],
          ],
        },
      ],
    },
    {
      id: 'kmi-n2xy-frc', brand: 'kmi', name: 'N2XY-FRC (fire resistant)', construction: 'Cu/Mica/XLPE/PVC 0.6/1 kV',
      insulation: 'XLPE', maxTemp: 90, conductor: 'Cu', standard: 'IEC 60502-1 / IEC 60331',
      source: 'https://howard-christian-bcs2.squarespace.com/s/Kabelmetal-N2XY-FRC.pdf',
      sourceNote: 'Kabelmetal datasheets 157CH-01 (1 core) and 157CH-04 (4 cores), rev. 0.0 / 2006',
      rating: { ambient: 30, stated: true, note: 'Current-carrying capacity at 30 °C' },
      derating: null,
      tables: [
        {
          cores: 1, columns: ['airTrefoil', 'groundTrefoil', 'airFlat', 'groundFlat'],
          rows: [
            [1.5, null, 6.8, 58, 25, 33, 26, 33], [2.5, null, 7.2, 72, 34, 43, 35, 43], [4, null, 7.8, 92, 45, 56, 46, 55],
            [6, null, 8.4, 115, 57, 69, 58, 68], [10, null, 9.4, 162, 78, 92, 80, 91], [16, null, 10.4, 222, 104, 118, 107, 117],
            [25, null, 12.2, 332, 141, 152, 145, 151], [35, null, 13.3, 427, 173, 182, 178, 180], [50, null, 15.0, 576, 213, 216, 220, 214],
            [70, null, 16.9, 782, 271, 265, 279, 261], [95, null, 18.9, 1030, 335, 316, 346, 312], [120, null, 21.0, 1274, 392, 359, 404, 355],
            [150, null, 23.0, 1550, 451, 403, 466, 397], [185, null, 25.5, 1951, 526, 455, 543, 449], [240, null, 29.0, 2543, 630, 527, 650, 519],
            [300, null, 31.5, 3080, 728, 593, 751, 584], [400, null, 35.0, 3935, 848, 671, 875, 660], [500, null, 39.5, 5025, 985, 757, 1018, 744],
          ],
        },
        {
          cores: 4, columns: ['air', 'ground'],
          rows: [
            [1.5, null, 16.3, 323, 27, 31], [2.5, null, 17.5, 392, 35, 41], [4, null, 18.8, 488, 47, 53], [6, null, 20.5, 606, 59, 67],
            [10, null, 23.0, 839, 81, 89], [16, null, 25.5, 1125, 108, 116], [25, null, 29.0, 1602, 146, 151], [35, null, 32.0, 2073, 180, 181],
            [50, null, 36.0, 2628, 212, 208], [70, null, 41.0, 3586, 265, 254], [95, null, 44.5, 4700, 327, 305], [120, null, 50.0, 5848, 379, 347],
            [150, null, 55.5, 7148, 442, 392], [185, null, 61.0, 8849, 504, 441], [240, null, 67.5, 11313, 597, 511], [300, null, 74.0, 13867, 685, 576],
          ],
        },
      ],
    },
    {
      id: 'olex-xlpe-1c', brand: 'olex', name: 'XLPE/PVC single core X-90', construction: 'Cu/X-90/PVC 0.6/1 kV',
      insulation: 'XLPE', maxTemp: 90, conductor: 'Cu', standard: 'AS/NZS 5000.1',
      source: 'https://media.mmem.com.au/Datasheets/Olex/Olex_XLPE_Single_Core_Cu_70mm2_BK.pdf',
      sourceNote: 'Olex per-size datasheets (Olex_XLPE_Single_Core_Cu_<size>mm2_BK.pdf); OD/weight only published for 16, 35, 50, 70, 95 and 120 mm²',
      rating: { ambient: 40, stated: false, note: 'Three-phase ratings; reference conditions not printed on the datasheet — AS/NZS 3008.1.1 basis (40 °C air) assumed' },
      derating: null,
      tables: [
        {
          cores: 1, columns: ['spaced', 'spacedSurface', 'touching', 'buried'],
          rows: [
            [16, null, 9.3, 210, 108, 92, 86, 117], [25, null, null, null, 146, 125, 117, 151], [35, null, 11.5, 400, 180, 154, 144, 180],
            [50, null, 12.9, 520, 221, 188, 176, 214], [70, null, 14.7, 730, 282, 240, 224, 262], [95, null, 17.2, 1010, 350, 298, 278, 313],
            [120, null, 19.6, 1230, 410, 349, 325, 356], [150, null, null, null, 472, 403, 375, 400], [185, null, null, null, 550, 468, 435, 452],
            [240, null, null, null, 660, 560, 521, 523], [300, null, null, null, 766, 648, 602, 589], [400, null, null, null, 899, 756, 702, 668],
            [500, null, null, null, 1051, 874, 812, 752], [630, null, null, null, 1230, 1010, 938, 843],
          ],
        },
      ],
    },
    {
      id: 'olex-xlpe-4ce', brand: 'olex', name: 'XLPE/PVC 4C+E X-90', construction: 'Cu/X-90/PVC 0.6/1 kV, circular, orange',
      insulation: 'XLPE', maxTemp: 90, conductor: 'Cu', standard: 'AS/NZS 5000.1',
      source: 'https://media.mmem.com.au/Datasheets/Olex/Olex_XLPE_Circular_Orange_50mm2.pdf',
      sourceNote: 'Olex per-size datasheets (Olex_XLPE_Circular_Orange_<size>mm2.pdf); no current ratings published — use the standard tables',
      rating: { ambient: 40, stated: false, note: 'No current ratings on the datasheet' },
      derating: null,
      tables: [
        {
          cores: 4, columns: [],
          rows: [
            [16, '+6E', 20.4, 890], [35, '+10E', 25.5, 1670], [50, '+16E', 29.3, 2240],
            [70, '+25E', 34.0, 3200], [150, '+50E', 49.5, 6650], [185, '+70E', 55.7, 8420],
          ],
        },
      ],
    },
    {
      id: 'prysmian-x90-sdi', brand: 'prysmian', name: '1C XLPE/PVC (SDI) X-90', construction: 'Cu/X-90/PVC 0.6/1 kV',
      insulation: 'XLPE', maxTemp: 90, conductor: 'Cu', standard: 'AS/NZS 5000.1',
      source: 'https://australia.prysmian.com/sites/australia.prysmian.com/files/media/documents/xlpe-singlecore-90-copper-sdi.pdf',
      sourceNote: 'OD = maximum overall diameter from the datasheet',
      rating: { ambient: 40, stated: true, note: '90 °C conductor, 40 °C ambient air; buried 0.5 m, 25 °C soil, 1.2 °C·m/W' },
      derating: null,
      tables: [
        {
          cores: 1, columns: ['spacedTrefoil', 'buried', 'duct'],
          rows: [
            [25, null, 11.4, 320, 125, 150, 115], [35, null, 12.6, 420, 155, 180, 140], [50, null, 14.1, 550, 190, 215, 170],
            [70, null, 16.0, 740, 240, 260, 210], [95, null, 18.2, 1020, 300, 315, 250], [120, null, 20.0, 1260, 350, 355, 290],
            [150, null, 22.2, 1540, 405, 400, 330], [185, null, 24.4, 1920, 470, 450, 375], [240, null, 27.4, 2480, 560, 520, 440],
            [300, null, 30.3, 3090, 650, 590, 510], [400, null, 33.8, 3910, 760, 670, 580], [500, null, 35.5, 4920, 870, 750, 670],
            [630, null, 40.0, 6280, 1010, 840, 760],
          ],
        },
      ],
    },
    {
      id: 'prysmian-x90-4ce', brand: 'prysmian', name: '4C+E XLPE circular X-90', construction: 'Cu/X-90/PVC 0.6/1 kV, orange',
      insulation: 'XLPE', maxTemp: 90, conductor: 'Cu', standard: 'AS/NZS 5000.1',
      source: 'https://australia.prysmian.com/sites/australia.prysmian.com/files/media/documents/prysmian_4ce_xlpe_circular_2022.pdf',
      sourceNote: 'Datasheet 2022, p. 2; OD = maximum overall diameter',
      rating: { ambient: 40, stated: true, note: '90 °C conductor, 40 °C ambient air; buried 0.5 m, 25 °C soil, 1.2 °C·m/W' },
      derating: null,
      tables: [
        {
          cores: 4, columns: ['spaced', 'buried', 'duct'],
          rows: [
            [16, '+E', 21.6, 872, 88, 110, 81], [25, '+E', 25.1, 1320, 120, 145, 110], [35, '+E', 28.1, 1750, 145, 170, 135],
            [50, '+E', 32.2, 2370, 180, 205, 160], [70, '+E', 37.3, 3280, 230, 250, 200], [95, '+E', 42.1, 4390, 285, 300, 240],
            [120, '+E', 46.7, 5500, 330, 345, 275], [150, '+E', 52.3, 6840, 375, 385, 310], [185, '+E', 58.6, 8620, 435, 435, 355],
            [240, '+E', 66.2, 11270, 520, 500, 420], [300, '+E', 73.3, 14070, 590, 570, 475],
          ],
        },
      ],
    },
    {
      id: 'prysmian-xhf110-sdi', brand: 'prysmian', name: 'X-HF-110 (SDI) flexible', construction: 'Cu class 5/X-HF-110/HFS-110-TP 0.6/1 kV',
      insulation: 'X110', maxTemp: 110, conductor: 'Cu', standard: 'AS/NZS 5000.1',
      source: 'https://australia.prysmian.com/sites/australia.prysmian.com/files/media/documents/flexible-cables-xlpe-pvc-sdi-x-110.pdf',
      sourceNote: 'OD = maximum overall diameter from the datasheet',
      rating: { ambient: 40, stated: false, note: 'Datasheet refers to AS/NZS 3008.1.1; 40 °C air reference assumed' },
      derating: null,
      tables: [
        {
          cores: 1, columns: ['spaced', 'spacedSurface', 'touching'],
          rows: [
            [35, null, 12.9, 395, 214, 184, 172], [50, null, 14.7, 541, 270, 233, 217], [70, null, 16.8, 741, 340, 292, 273],
            [95, null, 18.6, 958, 410, 353, 329], [120, null, 20.5, 1200, 487, 418, 390], [150, null, 22.9, 1490, 562, 482, 450],
            [185, null, 25.0, 1800, 644, 553, 516], [240, null, 28.3, 2350, 775, 665, 620], [300, null, 31.3, 2910, 895, 766, 714],
            [400, null, 35.3, 3800, 1079, 918, 855], [500, null, 39.4, 4790, 1260, 1064, 990], [630, null, 45.0, 6350, 1493, 1240, 1154],
          ],
        },
      ],
    },
  ],
};
