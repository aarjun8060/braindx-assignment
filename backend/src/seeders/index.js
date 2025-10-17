/**
 * seeders/index.js
 * @description :: Main seeder file to run all seeders
 */

import { seedUsers } from './userSeeder.js';
import { seedProjects } from './projectSeeder.js';
import { seedTasks } from './taskSeeder.js';
import connectDB from '../db/index.js';

const runSeeders = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Run seeders in order (due to dependencies)
    console.log('👥 Seeding users...');
    const users = await seedUsers();
    
    console.log('📁 Seeding projects...');
    const projects = await seedProjects(users);
    
    console.log('📋 Seeding tasks...');
    await seedTasks(users, projects);
    
    console.log('✅ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
};

runSeeders();

// export { runSeeders };
