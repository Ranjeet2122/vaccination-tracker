import 'dotenv/config';
import mongoose from 'mongoose';
import VaccineSchedule from '../models/VaccineSchedule.js';
// India UIP schedule. Verify against the latest official Government of India schedule before real use.
const W = 7, M = 30;
const list = [
  ['BCG', 'BCG', 0, 1], ['OPV0', 'OPV-0', 0, 1], ['HEPB0', 'Hepatitis B birth dose', 0, 1],
  ['OPV1', 'OPV-1', 6 * W, 1], ['PENTA1', 'Pentavalent-1', 6 * W, 1], ['ROTA1', 'Rotavirus-1', 6 * W, 0], ['FIPV1', 'fIPV-1', 6 * W, 0], ['PCV1', 'PCV-1', 6 * W, 0],
  ['OPV2', 'OPV-2', 10 * W, 1], ['PENTA2', 'Pentavalent-2', 10 * W, 1], ['ROTA2', 'Rotavirus-2', 10 * W, 0],
  ['OPV3', 'OPV-3', 14 * W, 1], ['PENTA3', 'Pentavalent-3', 14 * W, 1], ['ROTA3', 'Rotavirus-3', 14 * W, 0], ['FIPV2', 'fIPV-2', 14 * W, 0], ['PCV2', 'PCV-2', 14 * W, 0],
  ['MR1', 'MR-1', 9 * M, 1], ['FIPV3', 'fIPV-3', 9 * M, 0], ['PCVB', 'PCV booster', 9 * M, 0], ['JE1', 'JE-1 (endemic areas)', 9 * M, 0], ['VITA', 'Vitamin A', 9 * M, 0],
  ['MR2', 'MR-2', 16 * M, 1], ['DPTB1', 'DPT booster-1', 16 * M, 1], ['OPVB', 'OPV booster', 16 * M, 1], ['JE2', 'JE-2 (endemic areas)', 16 * M, 0],
  ['DPTB2', 'DPT booster-2', 5 * 365, 0], ['TD10', 'Td (10 years)', 10 * 365, 0], ['TD16', 'Td (16 years)', 16 * 365, 0],
];
await mongoose.connect(process.env.MONGO_URI);
for (const [i, [code, name, ageDueDays, m]] of list.entries())
  await VaccineSchedule.updateOne({ code }, { code, name, ageDueDays, isMandatory: !!m, order: i + 1, graceDays: 30 }, { upsert: true });
console.log(`Vaccine schedule ready: ${list.length} vaccines`);
process.exit(0);
