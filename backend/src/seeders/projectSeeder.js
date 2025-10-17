/**
 * seeders/projectSeeder.js
 * @description :: Project seeder with dummy data
 */

import { dbServiceCreate } from '../db/dbServices.js';
import { Project } from '../models/project.model.js';

export const seedProjects = async (users) => {
  try {
    // Clear existing projects
    await Project.deleteMany({});
    
    const projectsData = [
      {
        name: 'E-commerce Platform',
        description: 'A comprehensive e-commerce platform with user management, product catalog, and payment integration.',
        status: 'PENDING',
        createdBy: users[0]._id, // John Doe
        
      },
      {
        name: 'Task Management System',
        description: 'A collaborative task management system for teams to organize and track their work.',
        status: 'PENDING',
        createdBy: users[1]._id, // Jane Smith
        
      },
      {
        name: 'Mobile App Development',
        description: 'Cross-platform mobile application for iOS and Android with real-time features.',
        status: 'IN_PROGRESS',
        createdBy: users[2]._id, // Mike Johnson
        
      },
      {
        name: 'Data Analytics Dashboard',
        description: 'Real-time analytics dashboard for business intelligence and reporting.',
        status: 'ON_HOLD',
        createdBy: users[3]._id, // Sarah Wilson
        
      },
      {
        name: 'API Gateway Service',
        description: 'Microservices API gateway with authentication, rate limiting, and monitoring.',
        status: 'COMPLETED',
        createdBy: users[4]._id, // Admin User
      
      },
    ];

    const projects = [];
    for (const project of projectsData) {
      const result = await dbServiceCreate(Project, project);
      console.log("result", result);
      projects.push(result);
    }
    console.log(`✅ Created projects`);
    return projects;
  } catch (error) {
    console.error('❌ Error seeding projects:', error);
    throw error;
  }
};
