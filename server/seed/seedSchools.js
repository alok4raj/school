const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { parse } = require('csv-parse');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const School = require('../modules/schools/schools.model');
const User = require('../modules/auth/auth.model');

// --- CATEGORY MAP: UDISE+ coded values → clean labels ---
const CATEGORY_MAP = {
  '1-primary': 'Primary',
  '2-primary with upper primary': 'Primary with Upper Primary',
  '3-pr. with up.pr. sec. and h.sec.': 'Primary to Sr. Secondary',
  '4-upper primary only': 'Upper Primary',
  '5-upper primary with secondary': 'Upper Primary with Secondary',
  '6-pr. up pr. and secondary only': 'Primary with Upper Primary and Secondary',
  '7-secondary with sr.secondary': 'Secondary with Sr. Secondary',
  '8-secondary only': 'Secondary',
  '10-sr. secondary only': 'Sr. Secondary',
  '11-pre-primary and primary': 'Primary',
  '12-pre-primary, primary and upper primary': 'Primary with Upper Primary',
};

// --- MANAGEMENT MAP: UDISE+ coded values → clean labels ---
const MANAGEMENT_MAP = {
  '1-department of education': 'Government',
  '2-tribal/social welfare department': 'Government',
  '3-local body': 'Government',
  '4-private aided': 'Government Aided',
  '5-private unaided (recognized)': 'Private Unaided',
  '6-private unaided (unrecognized)': 'Private Unaided',
  '7-central government': 'Central Government',
  '93-madrasa recognized (by wakf board/madrasa board)': 'Other',
  '94-madrasa unrecognized': 'Other',
  '95-unrecognized': 'Other',
  '97-other govt. managed schools': 'Government',
  '98-not applicable': 'Other',
};

// --- SCHOOL TYPE MAP ---
const SCHOOL_TYPE_MAP = {
  '1-boys': 'Boys',
  '2-girls': 'Girls',
  '3-co-educational': 'Co-educational',
};

// --- STATUS MAP ---
const STATUS_MAP = {
  '0-operational': 'Operational',
  '1-closed': 'Closed',
  '2-temporarily closed': 'Temporarily Closed',
};

function normalizeCategory(val) {
  if (!val) return 'Primary';
  const key = val.trim().toLowerCase();
  return CATEGORY_MAP[key] || val.replace(/^\d+-/, '').trim();
}

function normalizeManagement(val) {
  if (!val) return 'Government';
  const key = val.trim().toLowerCase();
  return MANAGEMENT_MAP[key] || val.replace(/^\d+-/, '').trim();
}

function normalizeSchoolType(val) {
  if (!val) return undefined;
  const key = val.trim().toLowerCase();
  return SCHOOL_TYPE_MAP[key] || val.replace(/^\d+-/, '').trim();
}

function normalizeStatus(val) {
  if (!val) return 'Operational';
  const key = val.trim().toLowerCase().replace(/\s+/g, ' ');
  return STATUS_MAP[key] || val.replace(/^\d+-/, '').trim();
}

function normalizeLocation(val) {
  if (!val) return undefined;
  return val.replace(/^\d+-/, '').trim(); // "1-Rural" → "Rural"
}

function parseCSVRow(row) {
  const udiseCode = (row.udise_code || '').toString().trim();
  const name = (row.school_name || '').trim();
  if (!udiseCode || !name) return null;

  const doc = {
    udiseCode,
    name,
    category: normalizeCategory(row.school_category),
    management: normalizeManagement(row.national_mgmt || row.state_mgmt),
    schoolType: normalizeSchoolType(row.school_type),
    schoolStatus: normalizeStatus(row.school_status),
    locationType: normalizeLocation(row.location),
    geo: {
      state: (row.state || '').trim().toUpperCase(),
      district: (row.district || '').trim().toUpperCase(),
      block: (row.block || '').trim(),
      village: (row.village || '').trim()
    },
    cluster: (row.cluster || '').trim() || undefined,
  };

  return doc;
}

// --- Batch upsert using bulkWrite for massive performance ---
async function batchUpsert(records) {
  const ops = records.map(doc => ({
    updateOne: {
      filter: { udiseCode: doc.udiseCode },
      update: { $set: doc },
      upsert: true
    }
  }));

  const result = await School.bulkWrite(ops, { ordered: false });
  return {
    inserted: result.upsertedCount || 0,
    modified: result.modifiedCount || 0,
  };
}

async function seedSchools() {
  console.log('🌱 Starting UDISE+ school seed process...');
  console.log('⚠️  This may take a few minutes for large datasets.\n');

  const dataDir = path.join(__dirname, 'data');
  const csvFiles = fs.readdirSync(dataDir).filter(f => f.endsWith('.csv'));

  if (csvFiles.length === 0) {
    console.log('❌ No CSV files found in', dataDir);
    return;
  }

  let totalProcessed = 0;
  let totalInserted = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;

  const BATCH_SIZE = 5000;

  for (const file of csvFiles) {
    const filePath = path.join(dataDir, file);
    const fileSize = (fs.statSync(filePath).size / (1024 * 1024)).toFixed(1);
    console.log(`📄 Processing: ${file} (${fileSize} MB)`);

    let batch = [];
    let fileCount = 0;

    await new Promise((resolve, reject) => {
      const parser = fs.createReadStream(filePath, { encoding: 'utf-8' })
        .pipe(parse({
          columns: true,
          skip_empty_lines: true,
          trim: true,
          bom: true,
          relax_column_count: true,
        }));

      parser.on('data', async (row) => {
        const doc = parseCSVRow(row);
        if (doc) {
          batch.push(doc);
          fileCount++;
        } else {
          totalSkipped++;
        }

        if (batch.length >= BATCH_SIZE) {
          parser.pause();
          const currentBatch = [...batch];
          batch = [];
          try {
            const result = await batchUpsert(currentBatch);
            totalInserted += result.inserted;
            totalUpdated += result.modified;
            totalProcessed += currentBatch.length;
            process.stdout.write(`\r   📊 Progress: ${totalProcessed.toLocaleString()} records processed...`);
          } catch (err) {
            console.error(`\n   ⚠️ Batch error: ${err.message}`);
            totalSkipped += currentBatch.length;
          }
          parser.resume();
        }
      });

      parser.on('end', async () => {
        // Process remaining batch
        if (batch.length > 0) {
          try {
            const result = await batchUpsert(batch);
            totalInserted += result.inserted;
            totalUpdated += result.modified;
            totalProcessed += batch.length;
          } catch (err) {
            console.error(`\n   ⚠️ Final batch error: ${err.message}`);
            totalSkipped += batch.length;
          }
          batch = [];
        }
        console.log(`\n   ✅ Done: ${file} — ${fileCount.toLocaleString()} records\n`);
        resolve();
      });

      parser.on('error', (err) => {
        console.error(`\n   ❌ CSV parse error: ${err.message}`);
        reject(err);
      });
    });
  }

  console.log('═══════════════════════════════════════');
  console.log('📊 Seed Summary:');
  console.log(`   Total Processed: ${totalProcessed.toLocaleString()}`);
  console.log(`   Inserted (new):  ${totalInserted.toLocaleString()}`);
  console.log(`   Updated:         ${totalUpdated.toLocaleString()}`);
  console.log(`   Skipped:         ${totalSkipped.toLocaleString()}`);
  console.log('═══════════════════════════════════════');
}

async function seedAdminUser() {
  console.log('\n👤 Creating default admin user...');

  const existing = await User.findOne({ email: 'admin@schools.gov.in' });
  if (existing) {
    console.log('   Admin user already exists, skipping.');
    return;
  }

  await User.create({
    name: 'Platform Admin',
    email: 'admin@schools.gov.in',
    password: 'admin123',
    role: 'admin'
  });

  console.log('   ✅ Admin user created: admin@schools.gov.in / admin123');
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Drop existing school data for clean import
    const existingCount = await School.countDocuments();
    if (existingCount > 0) {
      console.log(`🗑️  Clearing ${existingCount.toLocaleString()} existing schools...`);
      await School.deleteMany({});
      console.log('   Done.\n');
    }

    await seedSchools();
    await seedAdminUser();

    // Create indexes after bulk insert (faster)
    console.log('\n📇 Ensuring indexes...');
    await School.syncIndexes();
    console.log('   ✅ Indexes ready.');

    console.log('\n🎉 Seed process complete!');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

main();
