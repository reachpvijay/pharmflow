const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Starting database seeding...\n');
    
    // Create demo users
    console.log('👤 Creating demo users...');
    const passwordHash = await bcrypt.hash('demo123', 12);
    
    const usersResult = await client.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, pharmacy_name, license_number)
      VALUES 
        ('pharmacist@demo.com', $1, 'John', 'Smith', 'pharmacist', 'City Pharmacy', 'PHM-12345'),
        ('admin@demo.com', $1, 'Sarah', 'Johnson', 'admin', 'PharmFlow Admin', 'PHM-00001'),
        ('student@demo.com', $1, 'Emily', 'Chen', 'student', 'University Pharmacy', 'STU-98765')
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email, first_name, last_name;
    `, [passwordHash]);
    
    console.log(`✅ Created ${usersResult.rows.length} demo users`);
    usersResult.rows.forEach(user => {
      console.log(`   - ${user.first_name} ${user.last_name} (${user.email})`);
    });
    
    // Get the pharmacist user ID for creating patients
    const pharmacistResult = await client.query(`
      SELECT id FROM users WHERE email = 'pharmacist@demo.com' LIMIT 1
    `);
    
    if (pharmacistResult.rows.length === 0) {
      console.log('⚠️  No pharmacist found, skipping patient seeding');
      return;
    }
    
    const pharmacistId = pharmacistResult.rows[0].id;
    
    // Create demo patients
    console.log('\n👥 Creating demo patients...');
    const patientsResult = await client.query(`
      INSERT INTO patients (
        first_name, last_name, date_of_birth, health_card_number, 
        phone, email, allergies, chronic_conditions, current_medications,
        notes, created_by, last_visit
      )
      VALUES 
        (
          'Michael', 'Brown', '1985-03-15', 'HC-001-2024',
          '555-0101', 'michael.brown@email.com',
          ARRAY['Penicillin', 'Shellfish'],
          ARRAY['Hypertension', 'Type 2 Diabetes'],
          ARRAY['Metformin 500mg BID', 'Lisinopril 10mg OD'],
          'Patient prefers morning appointments',
          $1,
          CURRENT_TIMESTAMP - INTERVAL '5 days'
        ),
        (
          'Jennifer', 'Davis', '1992-07-22', 'HC-002-2024',
          '555-0102', 'jennifer.davis@email.com',
          ARRAY['Latex'],
          ARRAY['Asthma'],
          ARRAY['Ventolin HFA PRN'],
          'Asthma well-controlled',
          $1,
          CURRENT_TIMESTAMP - INTERVAL '12 days'
        ),
        (
          'Robert', 'Wilson', '1978-11-30', 'HC-003-2024',
          '555-0103', 'robert.wilson@email.com',
          ARRAY[]::TEXT[],
          ARRAY['Seasonal Allergies'],
          ARRAY['Reactine 10mg OD'],
          'Works night shifts',
          $1,
          CURRENT_TIMESTAMP - INTERVAL '3 days'
        ),
        (
          'Lisa', 'Anderson', '1995-05-18', 'HC-004-2024',
          '555-0104', 'lisa.anderson@email.com',
          ARRAY['Sulfa drugs'],
          ARRAY[]::TEXT[],
          ARRAY[]::TEXT[],
          'First-time patient',
          $1,
          CURRENT_TIMESTAMP - INTERVAL '1 day'
        ),
        (
          'David', 'Martinez', '1988-09-08', 'HC-005-2024',
          '555-0105', 'david.martinez@email.com',
          ARRAY['Aspirin'],
          ARRAY['GERD', 'Migraine'],
          ARRAY['Pantoprazole 40mg OD', 'Sumatriptan 50mg PRN'],
          'Frequent migraine sufferer',
          $1,
          CURRENT_TIMESTAMP - INTERVAL '20 days'
        )
      ON CONFLICT (health_card_number) DO NOTHING
      RETURNING id, first_name, last_name, health_card_number;
    `, [pharmacistId]);
    
    console.log(`✅ Created ${patientsResult.rows.length} demo patients`);
    patientsResult.rows.forEach(patient => {
      console.log(`   - ${patient.first_name} ${patient.last_name} (${patient.health_card_number})`);
    });
    
    // Create demo assessments
    if (patientsResult.rows.length > 0) {
      console.log('\n📋 Creating demo assessments...');
      
      const patient1 = patientsResult.rows[0];
      const patient2 = patientsResult.rows.length > 1 ? patientsResult.rows[1] : patient1;
      
      await client.query(`
        INSERT INTO assessments (
          patient_id, pharmacist_id, assessment_type, chief_complaint,
          responses, red_flags, recommendations, follow_up_required, follow_up_date
        )
        VALUES 
          (
            $1, $2, 'Cough & Cold', 'Persistent dry cough for 5 days',
            '{"coughType": "Dry cough", "duration": "3-7 days", "severity": 6, "fever": false, "shortnessOfBreath": false}',
            ARRAY[]::TEXT[],
            ARRAY['Dextromethorphan syrup 15ml every 4-6 hours', 'Increase fluid intake', 'Honey and lemon for soothing', 'Rest and avoid irritants'],
            false,
            NULL
          ),
          (
            $3, $2, 'Headache', 'Tension headache, work-related stress',
            '{"headacheType": "Tension", "location": "Both sides", "severity": 5, "duration": "Few hours", "triggers": "Stress, computer work"}',
            ARRAY[]::TEXT[],
            ARRAY['Ibuprofen 400mg PRN', 'Apply cold compress', 'Take regular breaks from screen', 'Practice stress management'],
            true,
            CURRENT_DATE + INTERVAL '7 days'
          )
        ON CONFLICT DO NOTHING
        RETURNING id, assessment_type, chief_complaint;
      `, [patient1.id, pharmacistId, patient2.id]);
      
      console.log('✅ Created demo assessments');
    }
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📝 Demo Login Credentials:');
    console.log('   Pharmacist: pharmacist@demo.com / demo123');
    console.log('   Admin: admin@demo.com / demo123');
    console.log('   Student: student@demo.com / demo123');
    console.log('');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
