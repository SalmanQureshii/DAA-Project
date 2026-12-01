// ─────────────────────────────────────────────────────────────
// SHU Campus Connectivity Analyzer — app.js
// Modern Red, Black & White Themed Campus Wayfinder
// Three.js r128 · Salim Habib University
// ─────────────────────────────────────────────────────────────

// ── CONSTANTS ────────────────────────────────────────────────
const FLOOR_NAMES = ['Ground Floor', 'First Floor', 'Second Floor', 'Third Floor', 'Fourth Floor'];
const FLOOR_CODES = ['GF', '1F', '2F', '3F', '4F'];
const ROOF_INDEX  = 5;                          // roof model: only shown in MODEL view
const FLOOR_Y     = [0, 5, 10, 15, 20, 25];     // index 5 = roof. Auto-tightened once the models load

// ── Full-model stacking tweaks ──
const FLOOR_OVERLAP = 0;   // raise (e.g. 0.2) to squeeze floors closer, lower (negative) to open a gap
const TOP_PERCENTILE = 0.99;   // lower (e.g. 0.97) = tighter stacking, raise toward 1 = uses the true top
// Per-floor vertical nudge, in order [GF, 1F, 2F, 3F, 4F, Roof].
// Positive = up, negative = down. Each floor moves on its own, and its nodes move with it.
// To close a gap, give the UPPER floor a small negative value (e.g. -0.3).
const FLOOR_Y_OFFSET = [0, -0.89, -1.1, -1.54, -1.56, -2.38];
const FLOOR_HEIGHT_OVERRIDE = [null, null, null, null, null, null];  // [GF,1F,2F,3F,4F,Roof] set a number to override the measured height
const FLOOR_COLORS = [0x12141D, 0x12141D, 0x12141D, 0x12141D, 0x12141D];
const FLOOR_BORDER = 0xEF4444; // Vibrant Crimson

// Node type → hex color matching modern Red/Black/White theme
const POINT_RED = 0x941107;   // solid red for every point

const TC = {
  room:      POINT_RED,
  lab:       POINT_RED,
  office:    POINT_RED,
  connector: POINT_RED,
  stairs:    POINT_RED,
  entry:     POINT_RED,
};

// ── NODE DATA ────────────────────────────────────────────────
// Percentage coordinates (0-100) mapped to 3D space
const NODES = [
    // ── GROUND FLOOR ──
  {id:'G_SQTR1',      name:'Staff Quarters 1',             f:0, x:81.1, y:79.6, t:'room'},
  {id:'G_CAFE',       name:'Cafeteria',                    f:0, x:60.1, y:72.2, t:'room'},
  {id:'G_ADMIN',      name:'Administration Block',         f:0, x:31.3, y:71.7, t:'office'},
  {id:'G_VC',         name:'VC-House',                     f:0, x:13.4, y:87.6, t:'office'},
  {id:'G_CNTB',       name:'Center Point 1',               f:0, x:81.3, y:64.7, t:'room'},
  {id:'G_SQTR2',      name:'Staff Quarters 2',             f:0, x:81.5, y:50.8, t:'room'},
  {id:'G_CL1',        name:'Lab 2',                        f:0, x:66.2, y:21.4, t:'lab'},
  {id:'G_CL2',        name:'Lab 1',                        f:0, x:71.4, y:21.5, t:'lab'},
  {id:'G_LIFT',       name:'Lift/Stairs Central',          f:0, x:59.8, y:59.1, t:'connector'},
  {id:'G_PHARMI',     name:'Pharmacy Instruments Lab',     f:0, x:53, y:53.4, t:'lab'},
  {id:'G_DEAN',       name:'Dean Office',                  f:0, x:48.7, y:53.3, t:'office'},
  {id:'G_FINUP',      name:'Finance Dept',                 f:0, x:44, y:53.2, t:'office'},
  {id:'G_VAC',        name:'Vacant Room',                  f:0, x:35.5, y:53.5, t:'office'},
  {id:'G_ADMIS',      name:'Admission Office',             f:0, x:27.2, y:53.4, t:'office'},
  {id:'G_WAIT',       name:'Waiting Area',                 f:0, x:21, y:61.6, t:'room'},
  {id:'G_GATE1',      name:'Main Gate',                    f:0, x:3.1, y:73.7, t:'entry'},
  {id:'G_ITC',        name:'ITC Dept',                     f:0, x:60.4, y:46.7, t:'office'},
  {id:'G_SEM1',       name:'Seminar 01',                   f:0, x:19.4, y:46.5, t:'room'},
  {id:'G_SEM2',       name:'Seminar 02',                   f:0, x:19.3, y:27.1, t:'room'},
  {id:'G_MB',         name:'Meezan Bank',                  f:0, x:9.9, y:33.6, t:'room'},
  {id:'G_PL2',        name:'Pharm Lab 1',                  f:0, x:71.4, y:44.8, t:'lab'},
  {id:'G_CL3',        name:'Pharm Lab 2',                  f:0, x:71.3, y:30.2, t:'lab'},
  {id:'G_SPORT',      name:'Sports Complex',               f:0, x:81.7, y:22.1, t:'room'},
  {id:'G_INDLAB',     name:'Lab 1 (Lower)',                f:0, x:71.3, y:53, t:'lab'},
  {id:'G_CL4',        name:'Lab 2 (Lower)',                f:0, x:66.4, y:53, t:'lab'},
  {id:'G_STER',       name:'Sterile Manufacturing Area',   f:0, x:52.7, y:21.3, t:'lab'},
  {id:'G_EXAM',       name:'Examination Office',           f:0, x:45.1, y:21.3, t:'office'},
  {id:'G_MKT',        name:'Marketing Office',             f:0, x:35.8, y:21.3, t:'office'},
  {id:'G_DEAN2',      name:'Dean\'s Office',               f:0, x:31.6, y:21.4, t:'office'},
  {id:'G_FIN',        name:'Finance & Audit Office',       f:0, x:26.9, y:21.2, t:'office'},

  // ── NEW (ground floor) ──
  {id:'G_WF_LAB',  name:'Female Washroom',  f:0, x:60.7, y:12.9, t:'room'},  // between Lab 2 and Sterile
  {id:'G_WM_LAB',  name:'Male Washroom',    f:0, x:59,   y:12.8, t:'room'},  // between Female and Sterile
  {id:'G_EXMNR',        name:'Examiner',                   f:0, x:49.1, y:21.4, t:'office'},      // between Sterile & Examination Office
  {id:'G_STAIRS_EXAM',  name:'Stairs (Exam-Marketing)',    f:0, x:40, y:23.4, t:'connector'}, // between Examination & Marketing
  {id:'G_WM',           name:'Wash Room (Male)',           f:0, x:20.5, y:13, t:'room'},        // next to Seminar 02
  {id:'G_WF',           name:'Wash Room (Female)',         f:0, x:18.9, y:13, t:'room'},      // next to Finance & Audit
  {id:'G_STAIRS_SEM',   name:'Stairs (Seminars)',          f:0, x:20.9, y:37.1, t:'connector'}, // between Seminar 01 & 02
  {id:'G_STAIRS_FIN',   name:'Stairs (Finance)',           f:0, x:40, y:51.3, t:'connector'},   // between Finance Dept & Vacant Room
  {id:'G_STAIRS_ITC',   name:'Stairs (ITC)',               f:0, x:59.1, y:37.3, t:'connector'},     // below ITC, same x
  {id:'G_LAB3',         name:'Lab 3',                      f:0, x:60.3, y:29.1, t:'lab'},           // next to the ITC stairs

  // ── FIRST FLOOR ──
  {id:'F_B01',   name:'B-01 Lecture Room',            f:1, x:15, y:20, t:'room'},
  {id:'F_B02',   name:'B-02 Lecture Room',            f:1, x:28, y:20, t:'room'},
  {id:'F_B03',   name:'B-03 Lecture Room',            f:1, x:40, y:20, t:'room'},
  {id:'F_B04',   name:'B-04 Lecture Room',            f:1, x:52, y:20, t:'room'},
  {id:'F_B05',   name:'B-05 Lecture Room',            f:1, x:63, y:20, t:'room'},
  {id:'F_B06',   name:'B-06 Lecture Room',            f:1, x:75, y:20, t:'room'},
  {id:'F_B07',   name:'B-07 Lecture Room',            f:1, x:15, y:50, t:'room'},
  {id:'F_B08',   name:'B-08 Lecture Room',            f:1, x:15, y:65, t:'room'},
  {id:'F_B09',   name:'B-09 Lecture Room',            f:1, x:28, y:76, t:'room'},
  {id:'F_GPROG', name:'General Programming Lab',      f:1, x:85, y:20, t:'lab'},
  {id:'F_PREP',  name:'Preparation Lab',              f:1, x:80, y:45, t:'lab'},
  {id:'F_MB1',   name:'Microbiology & Biotech Lab-1', f:1, x:85, y:56, t:'lab'},
  {id:'F_MB2',   name:'Microbiology & Biotech Lab-2', f:1, x:85, y:67, t:'lab'},
  {id:'F_BMET',  name:'Biomedical Engineering Lab',   f:1, x:74, y:56, t:'lab'},
  {id:'F_IMMU',  name:'Immunology & Tissue Lab',      f:1, x:85, y:78, t:'lab'},
  {id:'F_FAC',   name:'Faculty Office',               f:1, x:60, y:76, t:'office'},
  {id:'F_DEAN',  name:'Dean Office',                  f:1, x:45, y:32, t:'office'},
  {id:'F_LOUN',  name:'Lounge',                       f:1, x:15, y:78, t:'room'},
  {id:'F_MOSQ',  name:'Mosque',                       f:1, x:90, y:12, t:'room'},
  {id:'F_AUD',   name:'Auditorium',                   f:1, x:50, y:90, t:'room'},
  {id:'F_LIB',   name:'Library (First Floor)',        f:1, x:39.9, y:49.3, t:'room'},
  {id:'F_WM',    name:'Male Washroom',                f:1, x:33, y:32, t:'room'},
  {id:'F_WF',    name:'Female Washroom',              f:1, x:20, y:32, t:'room'},
  {id:'F_LIFT',  name:'Lift (First)',                 f:1, x:60.1, y:59.7, t:'connector'},
  {id:'F_STAIR', name:'Stairs (First)',               f:1, x:59.8, y:49.2, t:'connector'},

  // ── SECOND FLOOR ──
  {id:'S_C01',   name:'C-01 Lecture Room',            f:2, x:15, y:20, t:'room'},
  {id:'S_C02',   name:'C-02 Lecture Room',            f:2, x:28, y:20, t:'room'},
  {id:'S_C03',   name:'C-03 Lecture Room',            f:2, x:40, y:20, t:'room'},
  {id:'S_C04',   name:'C-04 Lecture Room',            f:2, x:15, y:50, t:'room'},
  {id:'S_C05',   name:'C-05 Lecture Room',            f:2, x:15, y:65, t:'room'},
  {id:'S_C06',   name:'C-06 Lecture Room',            f:2, x:28, y:76, t:'room'},
  {id:'S_FAC1',  name:'Faculty Office',               f:2, x:52, y:20, t:'office'},
  {id:'S_FAC2',  name:'Faculty Office-2',             f:2, x:63, y:20, t:'office'},
  {id:'S_DEAN',  name:'Dean Office',                  f:2, x:35, y:20, t:'office'},
  {id:'S_DIR',   name:'Director Office',              f:2, x:60, y:78, t:'office'},
  {id:'S_BIOI',  name:'Biomedical Instrumentation Lab',f:2,x:76, y:20, t:'lab'},
  {id:'S_BIOE',  name:'Biomedical Electronics Lab',   f:2, x:87, y:20, t:'lab'},
  {id:'S_HIST',  name:'Histology & Pathology Lab',    f:2, x:80, y:45, t:'lab'},
  {id:'S_CHPH',  name:'Chemistry & Pharmacology Lab', f:2, x:85, y:57, t:'lab'},
  {id:'S_ANAT',  name:'Anatomy Museum',               f:2, x:85, y:68, t:'room'},
  {id:'S_BIOC',  name:'Bio Chemistry & Molecular Lab',f:2, x:88, y:78, t:'lab'},
  {id:'S_MPHL',  name:'MPhil & PhD Research Lab',     f:2, x:78, y:85, t:'lab'},
  {id:'S_ENVI',  name:'Environmental Science',        f:2, x:67, y:85, t:'lab'},
  {id:'S_BCOM',  name:'Biomedical Computing Lab',     f:2, x:50, y:85, t:'lab'},
  {id:'S_HALL',  name:'Hall',                         f:2, x:15, y:78, t:'room'},
  {id:'S_MOSQ',  name:'Mosque',                       f:2, x:90, y:12, t:'room'},
  {id:'S_LIB',   name:'Library (Second Floor)',       f:2, x:50, y:52, t:'room'},
  {id:'S_WM',    name:'Male Washroom',                f:2, x:33, y:32, t:'room'},
  {id:'S_WF',    name:'Female Washroom',              f:2, x:20, y:32, t:'room'},
  {id:'S_LIFT',  name:'Lift (Second)',                f:2, x:55, y:43, t:'connector'},
  {id:'S_STAIR', name:'Stairs (Second)',              f:2, x:60, y:52, t:'connector'},

  // ── THIRD FLOOR ──
  {id:'T_D01',   name:'D-01 Lecture Room',            f:3, x:15, y:20, t:'room'},
  {id:'T_D02',   name:'D-02 Lecture Room',            f:3, x:28, y:20, t:'room'},
  {id:'T_D03',   name:'D-03 Lecture Room',            f:3, x:28, y:55, t:'room'},
  {id:'T_D04',   name:'D-04 Lecture Room',            f:3, x:28, y:67, t:'room'},
  {id:'T_D05',   name:'D-05 Lecture Room',            f:3, x:28, y:78, t:'room'},
  {id:'T_D06',   name:'D-06 Lecture Room',            f:3, x:72, y:50, t:'room'},
  {id:'T_D07',   name:'D-07 Lecture Room',            f:3, x:72, y:62, t:'room'},
  {id:'T_D08',   name:'D-08 Lecture Room',            f:3, x:60, y:78, t:'room'},
  {id:'T_FAC',   name:'Faculty Office',               f:3, x:15, y:50, t:'office'},
  {id:'T_DEAN',  name:'Dean Office',                  f:3, x:40, y:20, t:'office'},
  {id:'T_QDIR',  name:'QEC Director Office',          f:3, x:58, y:20, t:'office'},
  {id:'T_QEC',   name:'QEC Office',                   f:3, x:70, y:20, t:'office'},
  {id:'T_AUD1',  name:'Auditorium-1',                 f:3, x:85, y:20, t:'room'},
  {id:'T_AUD2',  name:'Auditorium-2',                 f:3, x:90, y:50, t:'room'},
  {id:'T_AUD3',  name:'Auditorium-3',                 f:3, x:85, y:78, t:'room'},
  {id:'T_IQCL',  name:'Instrument & Quality Control Lab',f:3,x:15,y:78,t:'lab'},
  {id:'T_LIB',   name:'Library (Third Floor)',        f:3, x:50, y:52, t:'room'},
  {id:'T_WM',    name:'Male Washroom',                f:3, x:48, y:32, t:'room'},
  {id:'T_WF',    name:'Female Washroom',              f:3, x:20, y:32, t:'room'},
  {id:'T_LIFT',  name:'Lift (Third)',                 f:3, x:55, y:43, t:'connector'},
  {id:'T_STAIR', name:'Stairs (Third)',               f:3, x:60, y:52, t:'connector'},

  // ── FOURTH FLOOR ──
  {id:'E_PHTL',  name:'Pharmaceutics Lab',            f:4, x:38, y:18, t:'lab'},
  {id:'E_PHOG',  name:'Pharmacognosy Lab',            f:4, x:58, y:18, t:'lab'},
  {id:'E_SIML',  name:'Simulation Lab',               f:4, x:15, y:42, t:'lab'},
  {id:'E_ANAT',  name:'Anatomy Museum',               f:4, x:15, y:55, t:'room'},
  {id:'E_BMED',  name:'Basic Medical Science Lab',    f:4, x:15, y:68, t:'lab'},
  {id:'E_PHMP',  name:'Pharmaceutical Microbiology Lab',f:4,x:38,y:78, t:'lab'},
  {id:'E_PHCM',  name:'Pharmaceutical Chemistry Lab', f:4, x:58, y:78, t:'lab'},
  {id:'E_MPHL',  name:'MPhil & PhD Programs Room',    f:4, x:78, y:42, t:'room'},
  {id:'E_OSCE',  name:'OSCE-OSPE Lab',                f:4, x:78, y:57, t:'lab'},
  {id:'E_AUD1',  name:'Auditorium-1',                 f:4, x:88, y:28, t:'room'},
  {id:'E_AUD2',  name:'Auditorium-2',                 f:4, x:88, y:72, t:'room'},
  {id:'E_LIB',   name:'Library (Fourth Floor)',       f:4, x:50, y:52, t:'room'},
  {id:'E_WM',    name:'Male Washroom',                f:4, x:45, y:32, t:'room'},
  {id:'E_WF',    name:'Female Washroom',              f:4, x:28, y:32, t:'room'},
  {id:'E_LIFT',  name:'Lift (Fourth)',                f:4, x:55, y:43, t:'connector'},
  {id:'E_STAIR', name:'Stairs (Fourth)',              f:4, x:60, y:52, t:'connector'},
];

// ── NODE MAP ─────────────────────────────────────────────────
const NM = {};
NODES.forEach(n => NM[n.id] = n);

  // ── HEIGHT (Z) OFFSETS ───────────────────────────────────────
// Only nodes listed here are moved up/down. Everything else stays at 0.
// Positive = up, negative = down (floors are 5 units apart, so small values like 0.5 or -1 go a long way).
// Change INNER_Z to shift the whole group at once, or type a number on a single line to tweak just that node.
const INNER_Z = .3;

const NODE_Z = {
  // Top / right side
  G_CAFE:   INNER_Z,
  G_ADMIN:  INNER_Z,
  G_WAIT:   INNER_Z,
  G_SEM1:   INNER_Z,
  G_STAIRS_SEM: INNER_Z,
  G_SEM2:   INNER_Z,

  // Upper corridor
  G_LIFT:   INNER_Z,
  G_PHARMI: INNER_Z,
  G_DEAN:   INNER_Z,
  G_FINUP:  INNER_Z,
  G_STAIRS_FIN: INNER_Z,
  G_VAC:    INNER_Z,
  G_ADMIS:  INNER_Z,

  // Left block
  G_CL4:    INNER_Z,   // Lab 2 (Lower)
  G_INDLAB: INNER_Z,   // Lab 1 (Lower)
  G_ITC:    INNER_Z,
  G_PL2:    INNER_Z,   // Pharm Lab 1
  G_CL3:    INNER_Z,   // Pharm Lab 2
  G_STAIRS_ITC: INNER_Z,
  G_LAB3:   INNER_Z,
  G_CL1:    INNER_Z,   // Lab 2 (bottom row)
  G_CL2:    INNER_Z,   // Lab 1 (bottom row)

  // Bottom corridor
  G_WF_LAB: INNER_Z,
  G_WM_LAB: INNER_Z,
  G_STER:   INNER_Z,
  G_EXMNR:  INNER_Z,
  G_EXAM:   INNER_Z,
  G_STAIRS_EXAM: INNER_Z,
  G_MKT:    INNER_Z,
  G_DEAN2:  INNER_Z,
  G_FIN:    INNER_Z,
  G_WF:     INNER_Z,
  G_WM:     INNER_Z,
};

NODES.forEach(n => { n.z = NODE_Z[n.id] ?? 0; });
// ── MANUAL WALKABLE GRAPH ────────────────────────────────────
const EDGES = [
    // ===== LEFT SIDE =====
  ['G_SEM1',       'G_ADMIS'],
  ['G_ITC',        'G_PHARMI'],

  // ===== TOP SPINE =====
  ['G_SQTR1',  'G_CNTB'],
  ['G_CNTB',   'G_CAFE'],
  ['G_CAFE',   'G_ADMIN'],
  ['G_CL3',    'G_CL4'],

  // ===== CENTER VERTICAL SPINE =====
  ['G_CNTB',   'G_SQTR2'],
  ['G_SQTR2',  'G_SPORT'],

  // ===== UPPER CORRIDOR =====
  ['G_CL1',    'G_LIFT'],
  ['G_CL2',    'G_CL1'],
  ['G_CL1',    'G_PHARMI'],
  ['G_PHARMI', 'G_DEAN'],
  ['G_PHARMI', 'G_LIFT'],
  ['G_LIFT',   'G_CAFE'],
  ['G_DEAN',   'G_FINUP'],
  ['G_FINUP',  'G_STAIRS_FIN'],
  ['G_STAIRS_FIN', 'G_VAC'],
  ['G_VAC',    'G_ADMIS'],
  ['G_ADMIS',  'G_WAIT'],
  ['G_WAIT',   'G_GATE1'],
  ['G_GATE1',  'G_MB'],
  ['G_GATE1',  'G_VC'],
  ['G_MB',     'G_VC'],

  // ===== LIFT DOWN TO ITC / NEW ITC STAIRS + LAB 3 =====
  ['G_LIFT',       'G_ITC'],
  ['G_ITC',        'G_STAIRS_ITC'],
  ['G_STAIRS_ITC', 'G_LAB3'],
  ['G_LAB3',       'G_STER'],

  // ===== PHARM LABS VERTICAL =====
  ['G_CL2',        'G_PL2'],
  ['G_PL2',        'G_CL3'],
  ['G_CL3',        'G_INDLAB'],

  // ===== LOWER CORRIDOR =====
  ['G_CL1',     'G_WF_LAB'],
  ['G_WF_LAB',  'G_WM_LAB'],
  ['G_WM_LAB',  'G_STER'],
  ['G_INDLAB',       'G_CL4'],
  ['G_STER',         'G_EXMNR'],
  ['G_EXMNR',        'G_EXAM'],
  ['G_EXAM',         'G_STAIRS_EXAM'],
  ['G_STAIRS_EXAM',  'G_MKT'],
  ['G_MKT',          'G_DEAN2'],
  ['G_DEAN2',        'G_FIN'],
  ['G_FIN',          'G_WF'],
  ['G_WF',           'G_WM'],
  ['G_WM',           'G_SEM2'],

  // ===== RIGHT SIDE =====
  ['G_WAIT',         'G_SEM1'],
  ['G_SEM1',         'G_STAIRS_SEM'],
  ['G_STAIRS_SEM',   'G_SEM2'],

  // ===== FIRST FLOOR =====
  ['F_B01','F_B02'], ['F_B02','F_B03'], ['F_B03','F_B04'],
  ['F_B04','F_B05'], ['F_B05','F_B06'], ['F_B06','F_GPROG'],
  ['F_LIFT','F_B04'], ['F_LIFT','F_DEAN'], ['F_LIFT','F_LIB'],
  ['F_STAIR','F_LIB'], ['F_STAIR','F_FAC'],
  ['F_DEAN','F_WM'], ['F_WM','F_WF'], ['F_WF','F_B07'],
  ['F_B07','F_B08'], ['F_B08','F_LOUN'], ['F_LOUN','F_B09'],
  ['F_GPROG','F_PREP'], ['F_PREP','F_MB1'], ['F_MB1','F_MB2'],
  ['F_MB2','F_IMMU'], ['F_BMET','F_MB1'], ['F_BMET','F_FAC'],
  ['F_MOSQ','F_GPROG'], ['F_FAC','F_AUD'], ['F_LIB','F_AUD'],

  // ===== SECOND FLOOR =====
  ['S_C01','S_C02'], ['S_C02','S_DEAN'], ['S_DEAN','S_C03'],
  ['S_C03','S_FAC1'], ['S_FAC1','S_FAC2'], ['S_FAC2','S_BIOI'], ['S_BIOI','S_BIOE'],
  ['S_LIFT','S_FAC1'], ['S_LIFT','S_LIB'], ['S_STAIR','S_LIB'], ['S_STAIR','S_DIR'],
  ['S_DEAN','S_WM'], ['S_WM','S_WF'], ['S_WF','S_C04'],
  ['S_C04','S_C05'], ['S_C05','S_C06'], ['S_C06','S_HALL'],
  ['S_BIOE','S_HIST'], ['S_HIST','S_CHPH'], ['S_CHPH','S_ANAT'],
  ['S_ANAT','S_BIOC'], ['S_BIOC','S_MPHL'], ['S_MPHL','S_ENVI'],
  ['S_ENVI','S_BCOM'], ['S_BCOM','S_DIR'], ['S_MOSQ','S_BIOE'], ['S_LIB','S_BCOM'],

  // ===== THIRD FLOOR =====
  ['T_D01','T_D02'], ['T_D02','T_DEAN'], ['T_DEAN','T_QDIR'],
  ['T_QDIR','T_QEC'], ['T_QEC','T_AUD1'],
  ['T_LIFT','T_DEAN'], ['T_LIFT','T_LIB'], ['T_STAIR','T_LIB'], ['T_STAIR','T_D08'],
  ['T_D01','T_FAC'], ['T_DEAN','T_WM'], ['T_WM','T_WF'], ['T_WF','T_D02'],
  ['T_FAC','T_D03'], ['T_D03','T_D04'], ['T_D04','T_D05'], ['T_D05','T_IQCL'],
  ['T_AUD1','T_AUD2'], ['T_AUD2','T_D06'], ['T_D06','T_D07'],
  ['T_D07','T_D08'], ['T_D08','T_AUD3'], ['T_LIB','T_D06'],

  // ===== FOURTH FLOOR =====
  ['E_PHTL','E_PHOG'], ['E_PHOG','E_AUD1'], ['E_PHMP','E_PHCM'],
  ['E_PHCM','E_AUD2'], ['E_PHTL','E_PHMP'],
  ['E_LIFT','E_PHTL'], ['E_LIFT','E_LIB'], ['E_STAIR','E_LIB'], ['E_STAIR','E_PHCM'],
  ['E_LIB','E_WM'], ['E_WM','E_WF'], ['E_WF','E_SIML'],
  ['E_SIML','E_ANAT'], ['E_ANAT','E_BMED'], ['E_MPHL','E_OSCE'],
  ['E_MPHL','E_AUD1'], ['E_OSCE','E_AUD2'], ['E_LIB','E_MPHL'],

  // ===== VERTICAL TRANSITS — LIFT =====
  ['G_LIFT','F_LIFT'], ['F_LIFT','S_LIFT'], ['S_LIFT','T_LIFT'], ['T_LIFT','E_LIFT'],

  // ===== VERTICAL TRANSITS — STAIRS =====
  ['G_STAIRS_ITC','F_STAIR'], ['F_STAIR','S_STAIR'],
  ['S_STAIR','T_STAIR'], ['T_STAIR','E_STAIR'],
];

function buildGraph() {
  const g = {};
  NODES.forEach(n => { g[n.id] = []; });
  for (const [aId, bId] of EDGES) {
    const a = NM[aId], b = NM[bId];
    if (!a || !b) { console.warn('Bad edge:', aId, bId); continue; }
    const floorPenalty = Math.abs(a.f - b.f) * 20;
    const d = Math.hypot(a.x - b.x, a.y - b.y) + floorPenalty;
    g[aId].push({ id: bId, c: d });
    g[bId].push({ id: aId, c: d });
  }
  return g;
}
const GRAPH = buildGraph();

function astar(startId, goalId) {
  if (startId === goalId) return [startId];
  const dist = {}, came = {}, visited = new Set();
  NODES.forEach(n => dist[n.id] = Infinity);
  dist[startId] = 0;
  const queue = new Map([[startId, 0]]);
  while (queue.size) {
    let cur = null, best = Infinity;
    for (const [id, d] of queue) { if (d < best) { best = d; cur = id; } }
    if (!cur) break;
    queue.delete(cur);
    if (visited.has(cur)) continue;
    visited.add(cur);
    if (cur === goalId) {
      const path = [];
      let node = goalId;
      while (node) { path.unshift(node); node = came[node]; }
      return path;
    }
    for (const { id, c } of (GRAPH[cur] || [])) {
      if (visited.has(id)) continue;
      const nd = dist[cur] + c;
      if (nd < dist[id]) {
        dist[id] = nd;
        came[id] = cur;
        queue.set(id, nd);
      }
    }
  }
  return null;
}

// ═════════════════════════════════════════════════════════════
// DAA ANALYSIS: instrumented searches + graph structure analysis
// ═════════════════════════════════════════════════════════════

function edgeCost(a, b) {
  const e = (GRAPH[a] || []).find(e => e.id === b);
  return e ? e.c : 0;
}
function pathCost(path) {
  let s = 0;
  for (let i = 0; i < path.length - 1; i++) s += edgeCost(path[i], path[i + 1]);
  return s;
}

// Dijkstra (useHeuristic = false) or A* (true), same O(V²) linear-scan queue as astar()
function runSearch(startId, goalId, useHeuristic) {
  const dist = {}, came = {}, closed = new Set();
  NODES.forEach(n => dist[n.id] = Infinity);
  dist[startId] = 0;
  const goal = NM[goalId];
  // Euclidean plan distance: admissible + consistent because edge cost = hypot + (non-negative) floor penalty
  const h = id => useHeuristic ? Math.hypot(NM[id].x - goal.x, NM[id].y - goal.y) : 0;
  const open = new Map([[startId, h(startId)]]);
  let explored = 0, relaxations = 0, path = null;

  while (open.size) {
    let cur = null, best = Infinity;
    for (const [id, f] of open) if (f < best) { best = f; cur = id; }
    if (cur === null) break;
    open.delete(cur);
    if (closed.has(cur)) continue;
    closed.add(cur);
    explored++;
    if (cur === goalId) {
      path = [];
      for (let n = goalId; n; n = came[n]) path.unshift(n);
      break;
    }
    for (const { id, c } of (GRAPH[cur] || [])) {
      if (closed.has(id)) continue;
      relaxations++;
      const nd = dist[cur] + c;
      if (nd < dist[id]) { dist[id] = nd; came[id] = cur; open.set(id, nd + h(id)); }
    }
  }
  return { path, cost: path ? dist[goalId] : Infinity, explored, relaxations };
}

// Breadth-first search: fewest edges, ignores weights
function runBFS(startId, goalId) {
  const came = { [startId]: null };
  const queue = [startId];
  let explored = 0, relaxations = 0, path = null;
  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    explored++;
    if (cur === goalId) {
      path = [];
      for (let n = goalId; n; n = came[n]) path.unshift(n);
      break;
    }
    for (const { id } of (GRAPH[cur] || [])) {
      relaxations++;
      if (!(id in came)) { came[id] = cur; queue.push(id); }
    }
  }
  return { path, cost: path ? pathCost(path) : Infinity, explored, relaxations };
}

// Average run time over many repetitions (a single run is too fast to measure)
function timeIt(fn, reps = 200) {
  const t0 = performance.now();
  let result;
  for (let i = 0; i < reps; i++) result = fn();
  return { result, us: ((performance.now() - t0) / reps) * 1000 };
}

// Graph structure: components + Tarjan articulation points & bridges, computed once
const GRAPH_INFO = (function analyzeGraph() {
  const adj = {};
  NODES.forEach(n => adj[n.id] = new Set());
  EDGES.forEach(([a, b]) => { if (adj[a] && adj[b]) { adj[a].add(b); adj[b].add(a); } }); // dedupes repeated edges

  let E = 0;
  for (const id in adj) E += adj[id].size;
  E /= 2;
  const V = NODES.length;

  const bkey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  const disc = {}, low = {};
  const artic = new Set(), bridges = new Set(), comps = [];
  let timer = 0;

  function dfs(u, parent, comp) {
    disc[u] = low[u] = ++timer;
    comp.push(u);
    let children = 0;
    for (const v of adj[u]) {
      if (v === parent) continue;
      if (disc[v] === undefined) {
        children++;
        dfs(v, u, comp);
        low[u] = Math.min(low[u], low[v]);
        if (parent !== null && low[v] >= disc[u]) artic.add(u);
        if (low[v] > disc[u]) bridges.add(bkey(u, v));
      } else {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
    if (parent === null && children > 1) artic.add(u);
  }

  NODES.forEach(n => {
    if (disc[n.id] === undefined) { const comp = []; dfs(n.id, null, comp); comps.push(comp); }
  });

  const compSize = {};
  comps.forEach(c => c.forEach(id => compSize[id] = c.length));

  return {
    V, E, avgDeg: (2 * E) / V,
    components: comps.length,
    isolated: comps.filter(c => c.length === 1).length,
    compSize, artic, bridges, bkey
  };
})();
console.log('Graph analysis:', GRAPH_INFO);

// ── Popup rendering ──
const analysisPanel = document.getElementById('analysis-panel');
const analysisBody  = document.getElementById('analysis-body');

function closeAnalysis() { if (analysisPanel) analysisPanel.classList.remove('active'); }
const analysisCloseBtn = document.getElementById('analysis-close');
if (analysisCloseBtn) analysisCloseBtn.onclick = closeAnalysis;

function renderAnalysis(path) {
  if (!analysisPanel || !analysisBody || !path || path.length < 2) return;
  const s = path[0], g = path[path.length - 1];

  const dj = timeIt(() => runSearch(s, g, false));
  const as = timeIt(() => runSearch(s, g, true));
  const bf = timeIt(() => runBFS(s, g));
  const algos = [
    { r: dj.result, us: dj.us },
    { r: as.result, us: as.us },
    { r: bf.result, us: bf.us },
  ];
  const best = Math.min(...algos.map(a => a.r.cost));
  const costCls = c => (Math.abs(c - best) < 1e-6 ? 'best' : 'bad');
  const row = (label, fn, clsFn) =>
    `<tr><td>${label}</td>${algos.map(a => `<td class="${clsFn ? clsFn(a) : ''}">${fn(a)}</td>`).join('')}</tr>`;

  // Route summary
  const hops = path.length - 1;
  let penalty = 0;
  for (let i = 0; i < hops; i++) penalty += Math.abs(NM[path[i]].f - NM[path[i + 1]].f) * 20; // matches buildGraph()
  const walk = dj.result.cost - penalty;

  // Verdicts
  const verdicts = [];
  const bfCost = bf.result.cost;
  if (bfCost > best + 1e-6) {
    const pct = (((bfCost - best) / best) * 100).toFixed(1);
    verdicts.push(`<li class="warn"><b>BFS is not optimal here:</b> its route is <b>${pct}% longer</b> (${bfCost.toFixed(1)} vs ${best.toFixed(1)}). Fewest edges ≠ shortest distance on a weighted graph.</li>`);
  } else {
    verdicts.push(`<li>BFS matched Dijkstra on this route, but it only minimises hops and is not guaranteed optimal for weighted edges.</li>`);
  }
  const saved = dj.result.explored - as.result.explored;
  if (Math.abs(as.result.cost - dj.result.cost) < 1e-6) {
    verdicts.push(saved > 0
      ? `<li class="ok"><b>A* is still optimal</b> (same cost) but explored <b>${saved} fewer nodes</b> (${((saved / dj.result.explored) * 100).toFixed(0)}% less). The heuristic is admissible.</li>`
      : `<li class="ok"><b>A* matched Dijkstra</b> (same cost, same nodes explored). The heuristic helped nothing on this short route.</li>`);
  } else {
    verdicts.push(`<li class="warn">A* cost differs from Dijkstra. Its heuristic is no longer admissible, which can happen if nodes were dragged after load.</li>`);
  }

  // Resilience (bridges + articulation points on this route)
  let bridgeCount = 0;
  for (let i = 0; i < hops; i++) if (GRAPH_INFO.bridges.has(GRAPH_INFO.bkey(path[i], path[i + 1]))) bridgeCount++;
  const interior = path.slice(1, -1);
  const crit = interior.filter(id => GRAPH_INFO.artic.has(id));
  const critNames = crit.slice(0, 4).map(id => NM[id].name).join(', ') + (crit.length > 4 ? ` +${crit.length - 4} more` : '');
  const resilience = [];
  resilience.push(bridgeCount === hops
    ? `<li class="warn"><b>No detour exists.</b> All ${hops} corridors on this route are bridges, so closing any one disconnects the endpoints.</li>`
    : `<li><b>${hops - bridgeCount} of ${hops}</b> corridors have an alternative path; <b>${bridgeCount}</b> are bridges.</li>`);
  resilience.push(interior.length
    ? `<li><b>${crit.length} of ${interior.length}</b> intermediate stops are articulation points${crit.length ? ': ' + critNames : ''}.</li>`
    : `<li>Direct connection, no intermediate stops.</li>`);
  resilience.push(`<li>Both endpoints lie in a connected component of <b>${GRAPH_INFO.compSize[s]}</b> of ${GRAPH_INFO.V} nodes.</li>`);

  const { V, E } = GRAPH_INFO;
  analysisBody.innerHTML = `
    <div class="an-section">
      <div class="an-summary">
        <b>${NM[s].name}</b> → <b>${NM[g].name}</b><br>
        Cost <b>${dj.result.cost.toFixed(1)}</b> plan units = ${walk.toFixed(1)} walking + ${penalty} floor penalty · <b>${hops}</b> hops
      </div>
    </div>

    <div class="an-section">
      <div class="an-h">ALGORITHM COMPARISON</div>
      <table class="an-table">
        <thead><tr><th></th><th>DIJKSTRA</th><th>A*</th><th>BFS</th></tr></thead>
        <tbody>
          ${row('Path cost', a => a.r.cost.toFixed(1), a => costCls(a.r.cost))}
          ${row('Hops', a => a.r.path.length - 1)}
          ${row('Nodes explored', a => a.r.explored)}
          ${row('Edges relaxed', a => a.r.relaxations)}
          ${row('Time (µs)', a => a.us.toFixed(1))}
        </tbody>
      </table>
      <ul class="an-list" style="margin-top:8px">${verdicts.join('')}</ul>
    </div>

    <div class="an-section">
      <div class="an-h">GRAPH STRUCTURE</div>
      <div class="an-stats">
        <div class="an-stat"><b>${V}</b><span>NODES (V)</span></div>
        <div class="an-stat"><b>${E}</b><span>EDGES (E)</span></div>
        <div class="an-stat"><b>${GRAPH_INFO.avgDeg.toFixed(2)}</b><span>AVG DEGREE</span></div>
        <div class="an-stat"><b>${GRAPH_INFO.components}</b><span>COMPONENTS</span></div>
      </div>
      <div class="an-note" style="margin-top:6px">${GRAPH_INFO.isolated} isolated node(s) have no edges. Sparse graph (E ≈ ${(E / V).toFixed(1)}V), so an adjacency list is the right representation.</div>
    </div>

    <div class="an-section">
      <div class="an-h">ROUTE RESILIENCE · TARJAN O(V+E)</div>
      <ul class="an-list">${resilience.join('')}</ul>
    </div>

    <div class="an-section">
      <div class="an-h">COMPLEXITY</div>
      <div class="an-note">
        Dijkstra / A* (linear-scan queue): O(V²) = ${V * V} worst case. Dijkstra explored ${dj.result.explored} nodes here.<br>
        BFS: O(V+E) = ${V + E} worst case, explored ${bf.result.explored}.<br>
        Binary-heap Dijkstra would be O((V+E) log V) ≈ ${Math.round((V + E) * Math.log2(V))}.
      </div>
    </div>`;

  analysisPanel.classList.add('active');
}

// ── 3D COORDINATE MAPPING ────────────────────────────────────
// Bounds are overwritten with the real Ground Floor footprint once the GLB loads
let MODEL_MIN_X = -23.0, MODEL_MAX_X = 23.0;
let MODEL_MIN_Z = -10.1, MODEL_MAX_Z = 10.1;
const ROOF_Y = 0.2;

// If nodes ever appear mirrored/rotated vs the model, flip these
const FLIP_X = false;
const FLIP_Z = false;

function to3D(nx, ny, floor, z = 0) {
  const fx = FLIP_X ? 1 - nx / 100 : nx / 100;
  const fz = FLIP_Z ? 1 - ny / 100 : ny / 100;
  return new THREE.Vector3(
    MODEL_MIN_X + fx * (MODEL_MAX_X - MODEL_MIN_X),
    FLOOR_Y[floor] + ROOF_Y + z,
    MODEL_MIN_Z + fz * (MODEL_MAX_Z - MODEL_MIN_Z)
  );
}

function repositionNodes() {
  NODES.forEach(n => {
    const p = to3D(n.x, n.y, n.f, n.z);
    const m = nodeMeshes[n.id];
    const s = labelSprites[n.id];
    if (m) m.position.copy(p);
    if (s) s.position.set(p.x, p.y + 1.3, p.z);
  });
}

// ── THREE.JS SCENE SETUP ─────────────────────────────────────
const canvas   = document.getElementById('three-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 1);
renderer.outputEncoding = THREE.sRGBEncoding;   // correct colors for GLB textures
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = false;             // removes the black shadow plane

const scene = new THREE.Scene();                // no fog
scene.fog = new THREE.Fog(0xF3E9E9, 70, 150);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);

// Bright, even, shadow-free lighting
scene.add(new THREE.AmbientLight(0xffffff, 1.0));

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xdddddd, 0.5);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
dirLight.position.set(35, 55, 25);
dirLight.castShadow = false;
scene.add(dirLight);

// Subtle crimson backlight/rimlight for architectural contrast
const crimsonRim = new THREE.DirectionalLight(0xEF4444, 0.35);
crimsonRim.position.set(-30, 20, -30);
scene.add(crimsonRim);

// ── FLOOR MODEL & FALLBACK SLABS ─────────────────────────────
const floorMeshes = [];
let activeFloor = 0;
let showAll = false;   // true = full-model view
let fromId = null, toId = null;
let pathIds = [];
let dotT = 0;
let animId = null;
let is2DView = false;
let labelsVisible = true;

function buildFallbackSlab(f) {
  const group = new THREE.Group();
  
  // Floor slab
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(50, 0.3, 50),
    new THREE.MeshStandardMaterial({
      color: 0x12141D,
      roughness: 0.85,
      metalness: 0.2
    })
  );
  slab.position.set(0, FLOOR_Y[f], 0);
  slab.receiveShadow = true;
  group.add(slab);

  // Red perimeter border
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(50.1, 0.32, 50.1)),
    new THREE.LineBasicMaterial({ color: 0xEF4444, linewidth: 2 })
  );
  edges.position.set(0, FLOOR_Y[f], 0);
  group.add(edges);

  // Subtle grid on floor
  const grid = new THREE.GridHelper(50, 25, 0xEF4444, 0x222636);
  grid.position.set(0, FLOOR_Y[f] + 0.16, 0);
  group.add(grid);

  group.visible = (f === activeFloor);
  scene.add(group);
  floorMeshes[f] = group;
}

// ── NODE MESHES & CRISP SPRITE LABELS ────────────────────────
const nodeMeshes   = {};
const labelSprites = {};
const NODE_GEO = new THREE.CylinderGeometry(0.3, 0.3, 0.15, 32);

function makeLabel(text, hexColor) {
  const canvas2d = document.createElement('canvas');
  canvas2d.width  = 512;
  canvas2d.height = 128;
  const c = canvas2d.getContext('2d');

  const label = text.length > 24 ? text.slice(0, 23) + '…' : text;
  const col = '#' + hexColor.toString(16).padStart(6, '0');

  c.clearRect(0, 0, 512, 128);

  // Translucent Dark Obsidian Pill with Red/White Edge
  c.fillStyle = 'rgba(11, 13, 20, 0.88)';
  c.beginPath();
  c.roundRect(10, 24, 492, 80, 20);
  c.fill();

  // Subtle Accent Border
  c.lineWidth = 4;
  c.strokeStyle = col;
  c.stroke();

  // Text
  c.font = 'bold 36px "DM Sans", "Space Grotesk", sans-serif';
  c.fillStyle = '#FFFFFF';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, 256, 64);

  const tex = new THREE.CanvasTexture(canvas2d);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.2, 0.8, 1);
  return sprite;
}

function buildNodes() {
  NODES.forEach(node => {
    const col = TC[node.t] || 0x38BDF8;
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.35,
      metalness: 0.4,
      emissive: col,
      emissiveIntensity: 0.25,
    });
    const mesh = new THREE.Mesh(NODE_GEO, mat);
    const pos  = to3D(node.x, node.y, node.f, node.z);
    mesh.position.copy(pos);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { nodeId: node.id };
    scene.add(mesh);
    nodeMeshes[node.id] = mesh;

    // Floating text label
    const sprite = makeLabel(node.name, col);
    sprite.position.set(pos.x, pos.y + 1.3, pos.z);
    sprite.userData = { nodeId: node.id };
    scene.add(sprite);
    labelSprites[node.id] = sprite;
  });
}
buildNodes();

// ── PATH MESH & ANIMATED RUNNER BEACON ────────────────────────
let pathTube = null, pathDot = null, pathCurve = null, pathGlow = null;

function clearPathMesh() {
  if (pathTube) { scene.remove(pathTube); if (pathTube.geometry) pathTube.geometry.dispose(); pathTube = null; }
  if (pathGlow) { scene.remove(pathGlow); if (pathGlow.geometry) pathGlow.geometry.dispose(); pathGlow = null; }
  if (pathDot)  { 
    scene.remove(pathDot); 
    pathDot.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material.dispose();
      }
    }); 
    pathDot = null; 
  }
  pathCurve = null;
}

function buildPathMesh(pathArr) {
  clearPathMesh();
  const pts = pathArr.map(id => {
    const n = NM[id];
    return to3D(n.x, n.y, n.f, n.z);
  });
  if (pts.length < 2) return;

  // Primary Path Line: Crimson Red
  const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const lineMat = new THREE.LineBasicMaterial({ color: 0xEF4444, linewidth: 4 });
  pathTube = new THREE.Line(lineGeo, lineMat);
  scene.add(pathTube);

  // Subtle Glow Line for high contrast
  const glowMat = new THREE.LineBasicMaterial({ color: 0xFFFFFF, linewidth: 2, transparent: true, opacity: 0.6 });
  pathGlow = new THREE.Line(lineGeo, glowMat);
  scene.add(pathGlow);

  // CatmullRom Curve for smooth runner animation
  pathCurve = new THREE.CatmullRomCurve3(pts);

  // Runner Beacon: Glowing White core with Red Aura
  const dotGroup = new THREE.Group();
  const coreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
  );
  const auraMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xEF4444, transparent: true, opacity: 0.55 })
  );
  dotGroup.add(coreMesh);
  dotGroup.add(auraMesh);
  pathDot = dotGroup;
  scene.add(pathDot);
  dotT = 0;
}

// Pre-fill floor meshes (Ground, 1st, 2nd, 3rd, 4th, Roof)
for (let i = 0; i < FLOOR_Y.length; i++) floorMeshes.push(null);

const FLOOR_MODELS = [
  'Models Floorwise/GFloor.glb',
  'Models Floorwise/FirstFloor.glb',
  'Models Floorwise/secondfloor.glb',
  'Models Floorwise/thirdfloor.glb',
  'Models Floorwise/fourthfloor.glb',
  'Models Floorwise/roof.glb',
];

// Measured per-model data, used to stack the floors flush against each other
const floorHeights = [];
const baseMinY     = [];

// Measures where the bulk of a model's geometry ends, ignoring a few tall stray vertices
function measureTop(model, pct) {
  model.updateMatrixWorld(true);
  let count = 0;
  model.traverse(c => { if (c.isMesh && c.geometry.attributes.position) count += c.geometry.attributes.position.count; });
  const ys = new Float32Array(count);
  const v = new THREE.Vector3();
  let k = 0;
  model.traverse(c => {
    if (!c.isMesh || !c.geometry.attributes.position) return;
    const pos = c.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(c.matrixWorld);
      ys[k++] = v.y;
    }
  });
  ys.sort();
  return ys[Math.min(count - 1, Math.floor(count * pct))];
}

function restackFloors(keepView = false) {
  for (let i = 0; i < FLOOR_Y.length; i++) if (floorHeights[i] === undefined) return;

  const oldY = FLOOR_Y[activeFloor];
  let y = 0;
  for (let i = 0; i < FLOOR_Y.length; i++) {
    FLOOR_Y[i] = y + FLOOR_Y_OFFSET[i];                  // stacked position + your nudge
    if (floorMeshes[i]) floorMeshes[i].position.y = FLOOR_Y[i] - baseMinY[i];
    y += (FLOOR_HEIGHT_OVERRIDE[i] ?? floorHeights[i]) - FLOOR_OVERLAP;   // offsets don't accumulate
  }
  repositionNodes();
  if (keepView) return;

  camTarget.y += FLOOR_Y[activeFloor] - oldY;
  if (showAll) setViewAll(); else updateCamera();
  renderTuner();
}

// ── MODEL-VIEW FLOOR TUNER (only visible in MODEL view) ──
const TUNER_LABELS = ['GF', '1F', '2F', '3F', '4F', 'Roof'];
const tuner = document.createElement('div');
tuner.id = 'floor-tuner';
tuner.style.cssText =
  'position:fixed;left:16px;bottom:110px;z-index:40;display:none;padding:10px 12px;min-width:230px;' +
  'background:rgba(13,15,22,.92);border:1px solid rgba(239,68,68,.45);border-radius:10px;' +
  'font:600 11px "DM Sans",sans-serif;color:#fff;';
document.body.appendChild(tuner);

function renderTuner() {
  const btn = 'style="width:26px;height:22px;border-radius:5px;background:rgba(255,255,255,.1);color:#fff;font-weight:700;"';
  const rows = TUNER_LABELS.map((lbl, i) => `
    <div style="display:flex;align-items:center;gap:4px;margin:4px 0">
      <span style="width:34px">${lbl}</span>
      <button ${btn} data-i="${i}" data-d="-0.1">«</button>
      <button ${btn} data-i="${i}" data-d="-0.02">‹</button>
      <span style="width:44px;text-align:center">${FLOOR_Y_OFFSET[i].toFixed(2)}</span>
      <button ${btn} data-i="${i}" data-d="0.02">›</button>
      <button ${btn} data-i="${i}" data-d="0.1">»</button>
    </div>`).join('');
  tuner.innerHTML =
    `<div style="color:#F87171;letter-spacing:1px;margin-bottom:4px">FLOOR HEIGHT OFFSET (‹ = down)</div>${rows}
     <button id="tuner-copy" style="margin-top:6px;width:100%;padding:5px;border-radius:6px;background:#DC2626;color:#fff;font-weight:700;">Copy values</button>`;
}

tuner.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'tuner-copy') {
    const text = `const FLOOR_Y_OFFSET = [${FLOOR_Y_OFFSET.join(', ')}];`;
    console.log(text);
    navigator.clipboard.writeText(text).then(() => { b.textContent = 'Copied ✓'; }, () => {});
    return;
  }
  const i = +b.dataset.i, d = +b.dataset.d;
  FLOOR_Y_OFFSET[i] = +(FLOOR_Y_OFFSET[i] + d).toFixed(2);
  restackFloors(true);
  renderTuner();
});

// Shared uniform scale derived from Ground Floor span (76.537 -> 46 units wide)
// Keeps every floor aligned on the exact same Blender XZ origin without drift.
const SHARED_SCALE = 46 / 76.537;
const gltfLoader   = new THREE.GLTFLoader();

function loadFloorModel(floorIndex, url) {
  gltfLoader.load(
    url,
    function (gltf) {
      const model = gltf.scene.clone(true);
      model.scale.setScalar(SHARED_SCALE);
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      baseMinY[floorIndex]     = box.min.y;
      floorHeights[floorIndex] = measureTop(model, TOP_PERCENTILE) - box.min.y;
      model.position.y = FLOOR_Y[floorIndex] - box.min.y;
      if (floorIndex === 0) {
        MODEL_MIN_X = box.min.x; MODEL_MAX_X = box.max.x;
        MODEL_MIN_Z = box.min.z; MODEL_MAX_Z = box.max.z;
        repositionNodes();
      }
          model.traverse(child => {
      if (!child.isMesh) return;
      const mats = Array.isArray(child.material)
        ? child.material.map(m => m.clone())
        : [child.material.clone()];

      mats.forEach(m => {
        m.side = THREE.DoubleSide;
        if (m.transparent) m.alphaTest = 0.05;
        if ('metalness' in m) m.metalness = 0.7;   // metallic = black without env map
        if ('roughness' in m) m.roughness = 1;
        if (m.map) m.map.encoding = THREE.sRGBEncoding;
        m.needsUpdate = true;
      });

      child.material = Array.isArray(child.material) ? mats : mats[0];
      child.castShadow    = false;
      child.receiveShadow = false;
    });

      model.visible = (activeFloor === floorIndex);
      scene.add(model);
      floorMeshes[floorIndex] = model;
      applyFloorVisibility();
      restackFloors();
    },
    undefined,
    function (err) {
      console.warn(`Failed to load ${url} for floor ${floorIndex}:`, err);
      buildFallbackSlab(floorIndex);
    }
  );
}

FLOOR_MODELS.forEach((url, idx) => loadFloorModel(idx, url));

function getOriginalColor(node) {
  return TC[node.t] || 0x38BDF8;
}

function resetNodeColors() {
  NODES.forEach(n => {
    const m = nodeMeshes[n.id];
    if (!m) return;
    const col = getOriginalColor(n);
    m.material.color.setHex(col);
    m.material.emissive.setHex(col);
    m.material.emissiveIntensity = 0.25;
    m.scale.set(1, 1, 1);

    const s = labelSprites[n.id];
    if (s) {
      s.material.map.dispose();
      s.material.map = makeLabel(n.name, col).material.map;
      s.material.map.needsUpdate = true;
    }
  });
}

function highlightNode(id, hexColor, scaleUp) {
  const m = nodeMeshes[id];
  if (!m) return;
  m.material.color.setHex(hexColor);
  m.material.emissive.setHex(hexColor);
  m.material.emissiveIntensity = 0.8;
  if (scaleUp) m.scale.set(1.6, 2.2, 1.6);
}

function applyFloorVisibility() {
  NODES.forEach(n => {
    const vis = showAll ? pathIds.includes(n.id) : (n.f === activeFloor);
    const m = nodeMeshes[n.id];
    const s = labelSprites[n.id];
    if (m) m.visible = vis;
    if (s) s.visible = vis && labelsVisible;
  });
  floorMeshes.forEach((grp, i) => {
    if (grp) grp.visible = showAll || i === activeFloor;
  });
  if (pathTube) pathTube.visible = true;
  if (pathGlow) pathGlow.visible = true;

  // Update watermark
  const wmCode = document.getElementById('wm-level');
  const wmName = document.getElementById('wm-name');
  if (wmCode) wmCode.textContent = showAll ? 'MODEL' : FLOOR_CODES[activeFloor];
  if (wmName) wmName.textContent = showAll ? 'FULL BUILDING' : FLOOR_NAMES[activeFloor].toUpperCase();

  const tn = document.getElementById('floor-tuner');
  if (tn) tn.style.display = showAll ? 'block' : 'none';
}

// ── NAVIGATION ROUTE DISPLAY ─────────────────────────────────
function showPath(path) {
  pathIds = path;
  resetNodeColors();
  buildPathMesh(path);

  path.forEach((id, i) => {
    if (i === 0)                    highlightNode(id, 0xEF4444, true); // Crimson Start
    else if (i === path.length - 1) highlightNode(id, 0xFFFFFF, true); // White Destination
    else                            highlightNode(id, 0xFBBF24, false); // Waypoint Amber
  });

  const startNode = NM[path[0]];
  const endNode   = NM[path[path.length - 1]];
  if (showAll) applyFloorVisibility(); else setFloor(startNode.f);

  // Update Route Card
  const routeCard = document.getElementById('route-card');
  const routeEndp = document.getElementById('route-endpoints');
  const metricTime  = document.getElementById('metric-time');
  const metricStops = document.getElementById('metric-stops');
  const metricFloor = document.getElementById('metric-floors');
  const stepsList   = document.getElementById('route-steps-list');
  const floorNotice = document.getElementById('route-floor-notice');

  if (routeEndp) routeEndp.innerHTML = `${startNode.name} &rarr; ${endNode.name}`;
  if (metricStops) metricStops.textContent = path.length;
  
  const distinctFloors = [...new Set(path.map(id => NM[id].f))];
  if (metricFloor) metricFloor.textContent = distinctFloors.length;
  
  // Walking time estimate: ~25-35s per stop
  const estMins = Math.max(1, Math.round(path.length * 0.4));
  if (metricTime) metricTime.textContent = `~${estMins} min`;

  // Inter-floor transition notice
  if (distinctFloors.length > 1) {
    floorNotice.style.display = 'block';
    floorNotice.innerHTML = `⚠️ Multi-Floor Route: Use Stairwells or Central Lift to navigate between ${distinctFloors.map(f => FLOOR_CODES[f]).join(' & ')}.`;
  } else {
    floorNotice.style.display = 'none';
  }

  // Populate steps list
  if (stepsList) {
    stepsList.innerHTML = '';
    path.forEach((id, idx) => {
      const node = NM[id];
      const item = document.createElement('div');
      item.className = 'route-step-item' + (idx === 0 ? ' start' : (idx === path.length - 1 ? ' end' : ''));
      item.innerHTML = `
        <span class="step-num-badge">${idx + 1}</span>
        <span class="step-node-name">${node.name}</span>
        <span class="step-floor-badge">${FLOOR_CODES[node.f]}</span>
      `;
      item.addEventListener('click', () => {
        setFloor(node.f);
        focusCameraOnNode(id);
      });
      stepsList.appendChild(item);
    });
  }

  if (routeCard) routeCard.style.display = 'block';
  document.getElementById('clear-btn').style.display = 'inline-block';

  // Legacy Info Bar
  const bar = document.getElementById('info-bar');
  if (bar) {
    bar.style.display = 'block';
    bar.innerHTML = `<strong>${startNode.name}</strong> &rarr; <strong>${endNode.name}</strong> &nbsp;|&nbsp; ${path.length} stops &nbsp;|&nbsp; ${distinctFloors.map(f => FLOOR_NAMES[f]).join(' → ')}`;
  }

  // Animate runner
  if (animId) cancelAnimationFrame(animId);
  dotT = 0;
  (function loop() {
    dotT = (dotT + 0.004) % 1;
    if (pathDot && pathCurve) {
      const p = pathCurve.getPoint(dotT);
      pathDot.position.copy(p);
      pathDot.position.y += Math.sin(Date.now() * 0.005) * 0.1;
    }
    animId = requestAnimationFrame(loop);
  })();

  renderAnalysis(path);
  updateHint();
}

function clearAll() {
  fromId = null; 
  toId = null; 
  pathIds = [];
  resetNodeColors();
  clearPathMesh();
  if (animId) { cancelAnimationFrame(animId); animId = null; }
  
  const routeCard = document.getElementById('route-card');
  if (routeCard) routeCard.style.display = 'none';
  closeAnalysis();

  const inspector = document.getElementById('node-inspector');
  if (inspector) inspector.classList.remove('active');

  document.getElementById('info-bar').style.display = 'none';
  document.getElementById('clear-btn').style.display = 'none';
  
  const fromInp = document.getElementById('from-inp');
  const toInp   = document.getElementById('to-inp');
  if (fromInp) fromInp.value = '';
  if (toInp) toInp.value     = '';
  
  toggleClearIcon('from-inp', 'from-clear');
  toggleClearIcon('to-inp', 'to-clear');
  applyFloorVisibility();
  updateHint();
}

function updateHint() {
  const hintText = document.getElementById('sel-hint-text');
  const hintBox  = document.getElementById('sel-hint');
  if (!hintText || !hintBox) return;

  if (!fromId) {
    hintText.textContent = 'Click any room node to set START';
    hintBox.classList.remove('from-picked');
  } else if (!toId) {
    hintText.textContent = `START: ${NM[fromId].name} — Now pick DESTINATION`;
    hintBox.classList.add('from-picked');
  } else {
    hintText.textContent = `Route active: ${NM[fromId].name} → ${NM[toId].name}`;
    hintBox.classList.remove('from-picked');
  }
}

// ── FLOOR SWITCHING ───────────────────────────────────────────
function setFloor(f, adjustCam = true) {
  if (!(f >= 0 && f < FLOOR_NAMES.length)) return;
  const prevFloor = activeFloor;
  const wasAll    = showAll;
  activeFloor = f;
  showAll = false;

  document.querySelectorAll('.ftab').forEach(b => {
    b.classList.toggle('active', b.dataset.f !== undefined && parseInt(b.dataset.f) === f);
  });

  if (adjustCam && typeof camTarget !== 'undefined') {
    if (wasAll) {
      camTarget.y = FLOOR_Y[f] + 2;   // come back down from the full-model view
      camRadius   = 55;
    } else if (prevFloor !== f) {
      camTarget.y += (FLOOR_Y[f] - FLOOR_Y[prevFloor]);
    }
    updateCamera();
  }

  applyFloorVisibility();
}

function setViewAll() {
  showAll = true;
  document.querySelectorAll('.ftab').forEach(b => {
    b.classList.toggle('active', b.id === 'ftab-all');
  });
  camTarget.set(0, FLOOR_Y[ROOF_INDEX] / 2 + 2, 0);   // middle of the whole building
  camRadius = 60;
  updateCamera();
  applyFloorVisibility();
}

document.querySelectorAll('.ftab[data-f]').forEach(btn => {
  btn.addEventListener('click', () => setFloor(parseInt(btn.dataset.f)));
});
const allBtn = document.getElementById('ftab-all');
if (allBtn) allBtn.addEventListener('click', setViewAll);

// Floor Up / Down Steppers
const floorUpBtn   = document.getElementById('floor-up-btn');
const floorDownBtn = document.getElementById('floor-down-btn');
if (floorUpBtn)   floorUpBtn.onclick   = () => { if (activeFloor < FLOOR_NAMES.length - 1) setFloor(activeFloor + 1); };
if (floorDownBtn) floorDownBtn.onclick = () => { if (activeFloor > 0) setFloor(activeFloor - 1); };

// ── ORBIT & CAMERA CONTROLS ───────────────────────────────────
let camTheta  = Math.PI / 5;
let camPhi    = Math.PI / 3.5;
let camRadius = 55;
let camTarget = new THREE.Vector3(0, FLOOR_Y[0] + 2, 0);

const _right = new THREE.Vector3();
const _up    = new THREE.Vector3();
const _dir   = new THREE.Vector3();

function updateCamera() {
  camera.position.set(
    camTarget.x + camRadius * Math.sin(camPhi) * Math.sin(camTheta),
    camTarget.y + camRadius * Math.cos(camPhi),
    camTarget.z + camRadius * Math.sin(camPhi) * Math.cos(camTheta)
  );
  camera.lookAt(camTarget);

  // Update Compass needle rotation
  const compassNeedle = document.querySelector('.compass-needle');
  if (compassNeedle) {
    const deg = (camTheta * (180 / Math.PI)) % 360;
    compassNeedle.style.transform = `rotate(${-deg}deg)`;
  }
}
updateCamera();

function panCamera(dx, dy) {
  const speed = camRadius * 0.0015;
  camera.getWorldDirection(_dir);
  _right.crossVectors(_dir, camera.up).normalize();
  _up.crossVectors(_right, _dir).normalize();
  camTarget.addScaledVector(_right, -dx * speed);
  camTarget.addScaledVector(_up,     dy * speed);
}

function focusCameraOnNode(nodeId) {
  const node = NM[nodeId];
  if (!node) return;
  const pos = to3D(node.x, node.y, node.f);
  camTarget.copy(pos);
  camRadius = Math.max(25, camRadius * 0.85);
  updateCamera();
}

let isDragging  = false;
let isRightDrag = false;
let lastMouse   = { x: 0, y: 0 };

canvas.addEventListener('mousedown', e => {
  isDragging  = true;
  isRightDrag = (e.button === 2) || (e.button === 1);
  lastMouse   = { x: e.clientX, y: e.clientY };
  e.preventDefault();
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

window.addEventListener('mousemove', e => {
  if (!isDragging) return;
  const dx = e.clientX - lastMouse.x;
  const dy = e.clientY - lastMouse.y;
  lastMouse = { x: e.clientX, y: e.clientY };

  if (is2DView) {
    if (isRightDrag) {
      camTheta -= dx * 0.008;          // right-drag: spin the plan around the vertical axis
    } else {
      const keepY = camTarget.y;       // left-drag: slide across the floor only
      panCamera(dx, dy);
      camTarget.y = keepY;
    }
    // camPhi is never touched here, so the view stays perfectly top-down
  } else if (isRightDrag) {
    panCamera(dx, dy);
  } else {
    camTheta -= dx * 0.008;
    camPhi    = Math.max(0.1, Math.min(Math.PI / 2.2, camPhi + dy * 0.008));
  }
  updateCamera();
});

window.addEventListener('mouseup', () => isDragging = false);

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92;
  const oldRadius  = camRadius;
  camRadius = Math.max(5, Math.min(120, camRadius * zoomFactor));

  const rect = canvas.getBoundingClientRect();
  const mx =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
  const my = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
  const shift = (oldRadius - camRadius) * 0.15;
  camTarget.x += mx * shift * Math.sin(camTheta);
  camTarget.z += my * shift * Math.cos(camTheta);

  updateCamera();
}, { passive: false });

// Touch Handlers
let lastPinchDist   = 0;
let lastPinchMid    = { x: 0, y: 0 };

canvas.addEventListener('touchstart', e => {
  if (e.touches.length === 1) {
    isDragging  = true;
    isRightDrag = false;
    lastMouse   = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  if (e.touches.length === 2) {
    isDragging    = false;
    lastPinchDist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    lastPinchMid = {
      x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
      y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
    };
  }
}, { passive: true });

canvas.addEventListener('touchmove', e => {
   if (e.touches.length === 1 && isDragging) {
    const dx = e.touches[0].clientX - lastMouse.x;
    const dy = e.touches[0].clientY - lastMouse.y;
    lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (is2DView) {
      panCamera(dx, dy);
    } else {
      camTheta -= dx * 0.008;
      camPhi    = Math.max(0.1, Math.min(Math.PI / 2.2, camPhi + dy * 0.008));
    }
    updateCamera();
  }
  if (e.touches.length === 2) {
    const d = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    camRadius = Math.max(5, Math.min(120, camRadius * (lastPinchDist / d)));
    lastPinchDist = d;

    const mid = {
      x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
      y: (e.touches[0].clientY + e.touches[1].clientY) / 2,
    };
    panCamera(mid.x - lastPinchMid.x, mid.y - lastPinchMid.y);
    lastPinchMid = mid;

    updateCamera();
  }
}, { passive: true });

canvas.addEventListener('touchend', () => isDragging = false);

// ── FLOATING CONTROLS ACTIONS ────────────────────────────────
document.getElementById('zin').onclick    = () => { camRadius = Math.max(5,   camRadius * 0.8);  updateCamera(); };
document.getElementById('zout').onclick   = () => { camRadius = Math.min(120, camRadius * 1.25); updateCamera(); };
document.getElementById('zreset').onclick = () => {
  camTheta = Math.PI / 5;
  camPhi = Math.PI / 3.5;
  camRadius = showAll ? 60 : 55;
  camTarget.set(0, showAll ? FLOOR_Y[ROOF_INDEX] / 2 + 2 : FLOOR_Y[activeFloor] + 2, 0);
  updateCamera();
};

// Compass: Align to North
const compassBtn = document.getElementById('compass-btn');
if (compassBtn) {
  compassBtn.onclick = () => {
    camTheta = 0;
    updateCamera();
  };
}

// 2D / 3D Isometric View Toggle
const viewModeBtn = document.getElementById('view-mode-btn');
const viewModeTxt = document.getElementById('view-mode-text');
if (viewModeBtn) {
  viewModeBtn.onclick = () => {
    is2DView = !is2DView;
    if (is2DView) {
      camPhi = 0.01; // Straight top-down
      if (viewModeTxt) viewModeTxt.textContent = '2D';
    } else {
      camPhi = Math.PI / 3.5; // Angled 3D Isometric
      if (viewModeTxt) viewModeTxt.textContent = '3D';
    }
    updateCamera();
  };
}

// Show / Hide all labels
const labelToggleBtn = document.getElementById('label-toggle-btn');

function toggleLabels() {
  labelsVisible = !labelsVisible;
  applyFloorVisibility();
  if (labelToggleBtn) {
    labelToggleBtn.style.opacity = labelsVisible ? '1' : '0.45';
    labelToggleBtn.title = labelsVisible ? 'Hide Labels (L)' : 'Show Labels (L)';
  }
}
if (labelToggleBtn) labelToggleBtn.onclick = toggleLabels;

// ── RAYCASTING: HOVER & CLICK SELECTION ───────────────────────
const raycaster  = new THREE.Raycaster();
const mouseVec   = new THREE.Vector2();
const tooltip    = document.getElementById('tooltip');
const ttFloor    = document.getElementById('tt-floor');
const ttName     = document.getElementById('tt-name');

function getNodeMeshList() {
  return NODES
    .filter(n => showAll ? pathIds.includes(n.id) : n.f === activeFloor)
    .map(n => nodeMeshes[n.id])
    .filter(Boolean);
}

// Hover Tooltip
canvas.addEventListener('mousemove', e => {
  if (isDragging) { tooltip.style.display = 'none'; return; }
  const rect = canvas.getBoundingClientRect();
  mouseVec.x =  ((e.clientX - rect.left)  / rect.width)  * 2 - 1;
  mouseVec.y = -((e.clientY - rect.top)   / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseVec, camera);
  const hits = raycaster.intersectObjects(getNodeMeshList());
  if (hits.length > 0) {
    const node = NM[hits[0].object.userData.nodeId];
    ttFloor.textContent = FLOOR_NAMES[node.f];
    ttName.textContent  = node.name;
    tooltip.style.display = 'block';
    tooltip.style.left = (e.clientX + 14) + 'px';
    tooltip.style.top  = (e.clientY - 12) + 'px';
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.style.display = 'none';
    canvas.style.cursor = isDragging ? 'grabbing' : 'grab';
  }
});
canvas.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });

// Click on canvas
let clickMoved = false;
canvas.addEventListener('mousedown', () => { clickMoved = false; });
canvas.addEventListener('mousemove', () => { clickMoved = true;  });
canvas.addEventListener('mouseup', e => {
  if (clickMoved || e.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  mouseVec.x =  ((e.clientX - rect.left)  / rect.width)  * 2 - 1;
  mouseVec.y = -((e.clientY - rect.top)   / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseVec, camera);
  const hits = raycaster.intersectObjects(getNodeMeshList());
  if (!hits.length) {
    // Clicked empty space
    const inspector = document.getElementById('node-inspector');
    if (inspector) inspector.classList.remove('active');
    return;
  }
  handleNodeClick(hits[0].object.userData.nodeId);
});

// DEV TOOL: Shift+Click on the floor to print plan coordinates in the console
canvas.addEventListener('click', e => {
  if (!e.shiftKey) return;
  const rect = canvas.getBoundingClientRect();
  mouseVec.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
  mouseVec.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseVec, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(FLOOR_Y[activeFloor] + ROOF_Y));
  const pt = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(plane, pt)) return;
  let fx = (pt.x - MODEL_MIN_X) / (MODEL_MAX_X - MODEL_MIN_X);
  let fz = (pt.z - MODEL_MIN_Z) / (MODEL_MAX_Z - MODEL_MIN_Z);
  if (FLIP_X) fx = 1 - fx;
  if (FLIP_Z) fz = 1 - fz;
  console.log(`x:${(fx * 100).toFixed(1)}, y:${(fz * 100).toFixed(1)}`);
});
// ── NODE EDITOR: Shift + drag a node to move it on the floor plane ──
// Height (Y) is locked, so the node only slides in X/Z (your plan x/y).
// Shift+E copies the current floor's node list to the clipboard.
const _dragPlane  = new THREE.Plane();
const _dragPoint  = new THREE.Vector3();
const _dragOffset = new THREE.Vector3();
let dragNodeId = null;
let dragStartPlan = null;
let hudTimer = null;

async function saveNodeToFile(node) {
  try {
    const res  = await fetch('/api/save-node', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: node.id, x: node.x, y: node.y })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || res.statusText);
    return true;
  } catch (err) {
    console.warn('Could not save node to app.js:', err);
    return false;
  }
}

const dragHud = document.createElement('div');
dragHud.style.cssText =
  'position:fixed;z-index:999;pointer-events:none;display:none;padding:4px 8px;' +
  'font:600 11px "DM Sans",sans-serif;color:#fff;background:rgba(220,38,38,.9);border-radius:6px;white-space:nowrap;';
document.body.appendChild(dragHud);

function setMouseFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  mouseVec.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
  mouseVec.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseVec, camera);
}

function worldToPlan(p) {
  let fx = (p.x - MODEL_MIN_X) / (MODEL_MAX_X - MODEL_MIN_X);
  let fz = (p.z - MODEL_MIN_Z) / (MODEL_MAX_Z - MODEL_MIN_Z);
  if (FLIP_X) fx = 1 - fx;
  if (FLIP_Z) fz = 1 - fz;
  return { x: +(fx * 100).toFixed(1), y: +(fz * 100).toFixed(1) };
}

// Capture phase on window so it runs BEFORE the orbit/click handlers
window.addEventListener('mousedown', e => {
  if (!e.shiftKey || e.button !== 0 || e.target !== canvas) return;
  setMouseFromEvent(e);
  const hits = raycaster.intersectObjects(getNodeMeshList());
  if (!hits.length) return;

  const id   = hits[0].object.userData.nodeId;
  const mesh = nodeMeshes[id];

  // Horizontal plane at the node's current height -> Y can never change
  _dragPlane.set(new THREE.Vector3(0, 1, 0), -mesh.position.y);
  if (raycaster.ray.intersectPlane(_dragPlane, _dragPoint)) {
    _dragOffset.copy(mesh.position).sub(_dragPoint);
  } else {
    _dragOffset.set(0, 0, 0);
  }

  dragNodeId = id;
    clearTimeout(hudTimer);
  dragStartPlan = { x: NM[id].x, y: NM[id].y };
  canvas.style.cursor = 'move';
  tooltip.style.display = 'none';
  e.stopPropagation();   // stop camera orbit + node-select from firing
  e.preventDefault();
}, true);

window.addEventListener('mousemove', e => {
  if (!dragNodeId) return;
  setMouseFromEvent(e);
  if (!raycaster.ray.intersectPlane(_dragPlane, _dragPoint)) return;

  const mesh   = nodeMeshes[dragNodeId];
  const sprite = labelSprites[dragNodeId];
  const node   = NM[dragNodeId];

  const x = _dragPoint.x + _dragOffset.x;
  const z = _dragPoint.z + _dragOffset.z;
  mesh.position.x = x;               // Y intentionally untouched
  mesh.position.z = z;
  if (sprite) { sprite.position.x = x; sprite.position.z = z; }

  const plan = worldToPlan(mesh.position);
  node.x = plan.x;
  node.y = plan.y;

  dragHud.textContent = `${node.name}  x:${plan.x}  y:${plan.y}`;
  dragHud.style.left = (e.clientX + 16) + 'px';
  dragHud.style.top  = (e.clientY - 28) + 'px';
  dragHud.style.display = 'block';
}, true);

window.addEventListener('mouseup', async e => {
  if (!dragNodeId) return;
  const n = NM[dragNodeId];
  const moved = !dragStartPlan || n.x !== dragStartPlan.x || n.y !== dragStartPlan.y;

  dragNodeId = null;
  canvas.style.cursor = 'grab';
  e.stopPropagation();   // don't trigger a node click on release

  if (!moved) { dragHud.style.display = 'none'; return; }

  console.log(`{id:'${n.id}', name:${JSON.stringify(n.name)}, f:${n.f}, x:${n.x}, y:${n.y}, t:'${n.t}'},`);
  dragHud.textContent = `${n.name} — saving…`;

  const ok = await saveNodeToFile(n);
  dragHud.textContent = ok
    ? `✓ Saved ${n.name}  x:${n.x}  y:${n.y}`
    : `✕ Not saved — run the site with: node server.js`;

  hudTimer = setTimeout(() => { dragHud.style.display = 'none'; }, 2000);
}, true);

// Shift+E -> copy this floor's nodes (with your edited positions) to clipboard
window.addEventListener('keydown', e => {
  if (!(e.shiftKey && e.key.toLowerCase() === 'e')) return;
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  const lines = NODES.filter(n => n.f === activeFloor).map(n =>
    `  {id:'${n.id}', name:${JSON.stringify(n.name)}, f:${n.f}, x:${n.x}, y:${n.y}, t:'${n.t}'},`
  ).join('\n');
  navigator.clipboard.writeText(lines).then(
    () => console.log(`Copied ${FLOOR_NAMES[activeFloor]} nodes to clipboard`),
    () => console.log(lines)
  );
});

// Room Inspector Popover Setup
function openInspector(nodeId) {
  const node = NM[nodeId];
  if (!node) return;
  const inspector = document.getElementById('node-inspector');
  const inspTitle = document.getElementById('insp-title');
  const inspType  = document.getElementById('insp-type');
  const inspFloor = document.getElementById('insp-floor');
  
  if (inspTitle) inspTitle.textContent = node.name;
  if (inspType)  inspType.textContent  = node.t.toUpperCase();
  if (inspFloor) inspFloor.textContent = FLOOR_NAMES[node.f].toUpperCase();

  document.getElementById('insp-set-from').onclick = () => {
    setStartNode(node.id);
    inspector.classList.remove('active');
  };
  document.getElementById('insp-set-to').onclick = () => {
    setEndNode(node.id);
    inspector.classList.remove('active');
  };

  inspector.classList.add('active');
}

document.getElementById('inspector-close').onclick = () => {
  document.getElementById('node-inspector').classList.remove('active');
};

function handleNodeClick(nodeId) {
  if (!fromId) {
    setStartNode(nodeId);
  } else if (!toId) {
    if (nodeId === fromId) {
      openInspector(nodeId);
      return;
    }
    setEndNode(nodeId);
  } else {
    openInspector(nodeId);
  }
}

function setStartNode(nodeId) {
  fromId = nodeId;
  const node = NM[nodeId];
  document.getElementById('from-inp').value = node.name;
  toggleClearIcon('from-inp', 'from-clear');
  setFloor(node.f);
  resetNodeColors();
  highlightNode(nodeId, 0xEF4444, true);
  if (toId) {
    const path = astar(fromId, toId);
    if (path) showPath(path);
  }
  updateHint();
}

function setEndNode(nodeId) {
  toId = nodeId;
  const node = NM[nodeId];
  document.getElementById('to-inp').value = node.name;
  toggleClearIcon('to-inp', 'to-clear');
  if (fromId) {
    const path = astar(fromId, toId);
    if (path) showPath(path);
    else alert('No walkable path found between these locations.');
  } else {
    setFloor(node.f);
    highlightNode(nodeId, 0xFFFFFF, true);
  }
  updateHint();
}

// ── INPUT CLEAR ICONS & AUTOCOMPLETE ─────────────────────────
function toggleClearIcon(inpId, clearBtnId) {
  const inp = document.getElementById(inpId);
  const btn = document.getElementById(clearBtnId);
  if (inp && btn) {
    btn.style.display = inp.value.trim() ? 'flex' : 'none';
  }
}

document.getElementById('from-clear').onclick = () => {
  fromId = null;
  document.getElementById('from-inp').value = '';
  toggleClearIcon('from-inp', 'from-clear');
  if (pathIds.length) clearAll();
  updateHint();
};

document.getElementById('to-clear').onclick = () => {
  toId = null;
  document.getElementById('to-inp').value = '';
  toggleClearIcon('to-inp', 'to-clear');
  if (pathIds.length) clearAll();
  updateHint();
};

// Swap button
document.getElementById('swap-btn').onclick = () => {
  const prevFrom = fromId;
  const prevTo   = toId;
  const fromInp  = document.getElementById('from-inp');
  const toInp    = document.getElementById('to-inp');

  fromId = prevTo;
  toId   = prevFrom;

  fromInp.value = fromId ? NM[fromId].name : '';
  toInp.value   = toId   ? NM[toId].name   : '';

  toggleClearIcon('from-inp', 'from-clear');
  toggleClearIcon('to-inp', 'to-clear');

  if (fromId && toId) {
    const path = astar(fromId, toId);
    if (path) showPath(path);
  } else if (fromId) {
    setFloor(NM[fromId].f);
    resetNodeColors();
    highlightNode(fromId, 0xEF4444, true);
  }
  updateHint();
};

function setupAC(inpId, dropId, clearBtnId, onPick) {
  const inp  = document.getElementById(inpId);
  const drop = document.getElementById(dropId);
  let si = -1;

  inp.addEventListener('input', () => {
    toggleClearIcon(inpId, clearBtnId);
    const q = inp.value.trim().toLowerCase();
    drop.innerHTML = ''; 
    si = -1;
    if (!q) { drop.style.display = 'none'; return; }
    const res = NODES.filter(n => n.name.toLowerCase().includes(q)).slice(0, 8);
    if (!res.length) { drop.style.display = 'none'; return; }
    res.forEach(r => {
      const d = document.createElement('div');
      d.className = 'drop-item';
      d.innerHTML = `<span>${r.name}</span><span class="drop-floor">${FLOOR_CODES[r.f]} · ${r.t.toUpperCase()}</span>`;
      d.addEventListener('mousedown', ev => {
        ev.preventDefault();
        inp.value = r.name;
        drop.style.display = 'none';
        toggleClearIcon(inpId, clearBtnId);
        onPick(r);
      });
      drop.appendChild(d);
    });
    drop.style.display = 'block';
  });

  inp.addEventListener('keydown', e => {
    const items = drop.querySelectorAll('.drop-item');
    if (e.key === 'ArrowDown') si = Math.min(si + 1, items.length - 1);
    else if (e.key === 'ArrowUp') si = Math.max(si - 1, 0);
    else if (e.key === 'Enter' && si >= 0 && items[si]) { 
      items[si].dispatchEvent(new Event('mousedown')); 
      return; 
    }
    items.forEach((it, i) => it.classList.toggle('sel', i === si));
  });

  inp.addEventListener('blur', () => setTimeout(() => drop.style.display = 'none', 180));
}

setupAC('from-inp', 'from-drop', 'from-clear', r => setStartNode(r.id));
setupAC('to-inp', 'to-drop', 'to-clear', r => setEndNode(r.id));

document.getElementById('find-btn').addEventListener('click', () => {
  if (!fromId || !toId) { alert('Please select both Start and Destination locations.'); return; }
  if (fromId === toId)  { alert('Start and destination are the exact same room.'); return; }
  const path = astar(fromId, toId);
  if (!path) { alert('No walkable route found between these locations.'); return; }
  showPath(path);
});

document.getElementById('clear-btn').addEventListener('click', clearAll);
document.getElementById('route-dismiss-btn').addEventListener('click', clearAll);

// Quick Filter Chips
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const cat = chip.dataset.cat;
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    
    // Open directory filtered to this category
    openDirectoryModal(cat);
  });
});

// Toggle Waypoint Steps Accordion
const toggleStepsBtn = document.getElementById('toggle-steps-btn');
const stepsListEl    = document.getElementById('route-steps-list');
if (toggleStepsBtn && stepsListEl) {
  toggleStepsBtn.addEventListener('click', () => {
    const isHidden = stepsListEl.style.display === 'none';
    stepsListEl.style.display = isHidden ? 'flex' : 'none';
    toggleStepsBtn.textContent = isHidden ? 'Hide Steps' : 'Show Steps';
  });
}

// Planner Card Collapse Toggle
const plannerCollapseBtn = document.getElementById('planner-collapse-btn');
const plannerCard = document.getElementById('planner-card');
if (plannerCollapseBtn && plannerCard) {
  plannerCollapseBtn.addEventListener('click', () => {
    plannerCard.classList.toggle('collapsed');
  });
}

// ── CAMPUS DIRECTORY MODAL ───────────────────────────────────
const dirModal       = document.getElementById('directory-modal');
const dirClose       = document.getElementById('directory-close');
const dirSearchInput = document.getElementById('dir-search-input');
const dirListEl      = document.getElementById('directory-list');
let dirFilterFloor   = 'all';
let dirFilterCat     = 'all';

function renderDirectory() {
  if (!dirListEl) return;
  const q = (dirSearchInput.value || '').trim().toLowerCase();
  
  const filtered = NODES.filter(n => {
    const matchFloor = (dirFilterFloor === 'all' || n.f === parseInt(dirFilterFloor));
    const matchCat   = (dirFilterCat === 'all' || n.t === dirFilterCat);
    const matchText  = (!q || n.name.toLowerCase().includes(q));
    return matchFloor && matchCat && matchText;
  });

  dirListEl.innerHTML = '';
  if (!filtered.length) {
    dirListEl.innerHTML = '<div style="text-align:center; padding:30px; color:#64748B;">No matching campus locations found.</div>';
    return;
  }

  filtered.forEach(node => {
    const item = document.createElement('div');
    item.className = 'dir-item';
    const colHex = '#' + (TC[node.t] || 0x38BDF8).toString(16).padStart(6, '0');
    item.innerHTML = `
      <div class="dir-item-left">
        <div class="dir-dot" style="background:${colHex}"></div>
        <span class="dir-name">${node.name}</span>
      </div>
      <div class="dir-badges">
        <span class="dir-badge">${FLOOR_CODES[node.f]}</span>
        <span class="dir-badge">${node.t.toUpperCase()}</span>
      </div>
    `;
    item.addEventListener('click', () => {
      dirModal.classList.remove('active');
      setFloor(node.f);
      focusCameraOnNode(node.id);
      openInspector(node.id);
    });
    dirListEl.appendChild(item);
  });
}

function openDirectoryModal(initialCat = 'all') {
  dirFilterCat = initialCat;
  dirFilterFloor = 'all';
  if (dirSearchInput) dirSearchInput.value = '';
  document.querySelectorAll('.modal-tab').forEach(t => t.classList.toggle('active', t.dataset.floor === 'all'));
  renderDirectory();
  dirModal.classList.add('active');
  if (dirSearchInput) dirSearchInput.focus();
}

document.getElementById('btn-directory').onclick = () => openDirectoryModal('all');
if (dirClose) dirClose.onclick = () => dirModal.classList.remove('active');
if (dirSearchInput) dirSearchInput.addEventListener('input', renderDirectory);

document.querySelectorAll('.modal-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    dirFilterFloor = tab.dataset.floor;
    renderDirectory();
  });
});

// ── HELP & KEYBOARD SHORTCUTS MODAL ──────────────────────────
const helpModal = document.getElementById('help-modal');
const helpClose = document.getElementById('help-close');
const btnHelp   = document.getElementById('btn-help');

if (btnHelp)   btnHelp.onclick   = () => helpModal.classList.add('active');
if (helpClose) helpClose.onclick = () => helpModal.classList.remove('active');

// Close modals when clicking backdrop
[dirModal, helpModal].forEach(m => {
  if (m) {
    m.addEventListener('click', e => {
      if (e.target === m) m.classList.remove('active');
    });
  }
});

// Fullscreen toggle
const btnFullscreen = document.getElementById('btn-fullscreen');
if (btnFullscreen) {
  btnFullscreen.onclick = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };
}

// Legend Toggle
const legendEl      = document.getElementById('legend');
const btnLegendToggle = document.getElementById('btn-legend-toggle');
const legendCloseBtn = document.getElementById('legend-close');

if (btnLegendToggle && legendEl) {
  btnLegendToggle.onclick = () => {
    legendEl.classList.toggle('minimized');
  };
}
if (legendCloseBtn && legendEl) {
  legendCloseBtn.onclick = () => {
    legendEl.classList.add('minimized');
  };
}

// ── KEYBOARD SHORTCUTS ───────────────────────────────────────

window.addEventListener('keydown', e => {
  // If typing in input, don't trigger global shortcuts
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    if (e.key === 'Escape') {
      document.activeElement.blur();
    }
    
    return;
  }

  // Floors 0-4
  if (['0', '1', '2', '3', '4'].includes(e.key)) {
    setFloor(parseInt(e.key));
  }
  // M = full model
  else if (e.key.toLowerCase() === 'm') {
    setViewAll();
  }
  // Esc clears
  else if (e.key === 'Escape') {
    if (dirModal.classList.contains('active')) dirModal.classList.remove('active');
    else if (helpModal.classList.contains('active')) helpModal.classList.remove('active');
    else clearAll();
  }
  // 'R' resets camera
  else if (e.key.toLowerCase() === 'r') {
    document.getElementById('zreset').click();
  }
});

// ── WINDOW RESIZE ────────────────────────────────────────────
function resize() {
  const vp = document.getElementById('viewport');
  const W  = vp.clientWidth;
  const H  = vp.clientHeight;
  renderer.setSize(W, H);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ── MAIN RENDER LOOP ─────────────────────────────────────────
function render() {
  requestAnimationFrame(render);
  renderer.render(scene, camera);
}

// ── PERSISTENCE ──────────────────────────────────────────────
function saveCameraState() {
  try {
    localStorage.setItem('shu_cam', JSON.stringify({
      theta:  camTheta,
      phi:    camPhi,
      radius: camRadius,
      tx: camTarget.x,
      ty: camTarget.y,
      tz: camTarget.z,
      floor:  activeFloor
    }));
  } catch(e) {}
}

function loadCameraState() {
  try {
    const s = JSON.parse(localStorage.getItem('shu_cam'));
    if (!s) return;
    if (s.floor !== undefined && s.floor >= 0 && s.floor < FLOOR_NAMES.length) {
      setFloor(s.floor, false);
    }
    camTheta  = s.theta;
    camPhi    = s.phi;
    camRadius = s.radius;
    camTarget.set(s.tx, s.ty, s.tz);
    is2DView = camPhi < 0.05;
    if (viewModeTxt) viewModeTxt.textContent = is2DView ? '2D' : '3D';
    updateCamera();
  } catch(e) {}
}

window.addEventListener('mouseup',   saveCameraState);
window.addEventListener('touchend',  saveCameraState);
canvas.addEventListener('wheel', saveCameraState, { passive: true });

// ── INIT ─────────────────────────────────────────────────────
setFloor(0);
loadCameraState();
updateHint();
render();
