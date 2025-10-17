/**
 * seeders/taskSeeder.js
 * @description :: Task seeder with dummy data
 */

import { dbServiceCreate } from '../db/dbServices.js';
import { Task } from '../models/task.model.js';

export const seedTasks = async (users, projects) => {
  try {
    // Clear existing tasks
    await Task.deleteMany({});
    
    const tasks = [
      // E-commerce Platform tasks
      {
        title: 'Design User Authentication System',
        description: 'Create login, registration, and password reset functionality with JWT tokens.',
        status: 'COMPLETED',
        priority: 'HIGH',
        deadline: new Date('2024-02-15'),
        projectId: projects[0]._id,
        assignedTo: users[1]._id,
        createdBy: users[0]._id,
      },
      {
        title: 'Implement Product Catalog',
        description: 'Build product listing, search, filtering, and pagination features.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        deadline: new Date('2024-03-01'),
        projectId: projects[0]._id,
        assignedTo: users[2]._id,
        createdBy: users[0]._id,
      },
      {
        title: 'Payment Gateway Integration',
        description: 'Integrate Stripe payment gateway for secure transactions.',
        status: 'TODO',
        priority: 'URGENT',
        deadline: new Date('2024-03-15'),
        projectId: projects[0]._id,
        assignedTo: users[1]._id,
        createdBy: users[0]._id,
      },
      
      // Task Management System tasks
      {
        title: 'Create Task Board UI',
        description: 'Design and implement drag-and-drop task board interface.',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        deadline: new Date('2024-01-30'),
        projectId: projects[1]._id,
        assignedTo: users[3]._id,
        createdBy: users[1]._id,
      },
      {
        title: 'Real-time Notifications',
        description: 'Implement WebSocket-based real-time notifications for task updates.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        deadline: new Date('2024-02-28'),
        projectId: projects[1]._id,
        assignedTo: users[2]._id,
        createdBy: users[1]._id,
      },
      {
        title: 'Task Analytics Dashboard',
        description: 'Create analytics dashboard showing task completion rates and team performance.',
        status: 'REVIEW',
        priority: 'MEDIUM',
        deadline: new Date('2024-03-10'),
        projectId: projects[1]._id,
        assignedTo: users[3]._id,
        createdBy: users[1]._id,
      },
      
      // Mobile App Development tasks
      {
        title: 'Setup React Native Environment',
        description: 'Configure development environment and project structure.',
        status: 'COMPLETED',
        priority: 'HIGH',
        deadline: new Date('2024-01-15'),
        projectId: projects[2]._id,
        assignedTo: users[2]._id,
        createdBy: users[2]._id,
      },
      {
        title: 'Implement Navigation System',
        description: 'Set up React Navigation with tab and stack navigators.',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        deadline: new Date('2024-02-20'),
        projectId: projects[2]._id,
        assignedTo: users[0]._id,
        createdBy: users[2]._id,
      },
      {
        title: 'Push Notifications Setup',
        description: 'Configure Firebase Cloud Messaging for push notifications.',
        status: 'TODO',
        priority: 'HIGH',
        deadline: new Date('2024-03-05'),
        projectId: projects[2]._id,
        assignedTo: users[3]._id,
        createdBy: users[2]._id,
      },
      
      // Data Analytics Dashboard tasks
      {
        title: 'Database Schema Design',
        description: 'Design optimized database schema for analytics data.',
        status: 'COMPLETED',
        priority: 'HIGH',
        deadline: new Date('2024-01-20'),
        projectId: projects[3]._id,
        assignedTo: users[3]._id,
        createdBy: users[3]._id,
      },
      {
        title: 'Chart Library Integration',
        description: 'Integrate Chart.js or D3.js for data visualization.',
        status: 'ON_HOLD',
        priority: 'MEDIUM',
        deadline: new Date('2024-02-25'),
        projectId: projects[3]._id,
        assignedTo: users[1]._id,
        createdBy: users[3]._id,
      },
      
      // API Gateway Service tasks
      {
        title: 'Authentication Middleware',
        description: 'Implement JWT-based authentication middleware.',
        status: 'COMPLETED',
        priority: 'HIGH',
        deadline: new Date('2023-12-15'),
        projectId: projects[4]._id,
        assignedTo: users[4]._id,
        createdBy: users[4]._id,
      },
      {
        title: 'Rate Limiting Implementation',
        description: 'Add rate limiting to prevent API abuse.',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        deadline: new Date('2023-12-30'),
        projectId: projects[4]._id,
        assignedTo: users[5]._id,
        createdBy: users[4]._id,
      },
      {
        title: 'API Documentation',
        description: 'Generate comprehensive API documentation using Swagger.',
        status: 'COMPLETED',
        priority: 'LOW',
        deadline: new Date('2024-01-10'),
        projectId: projects[4]._id,
        assignedTo: users[5]._id,
        createdBy: users[4]._id,
      },
    ];

    
    for (const task of tasks) {
      const result = await dbServiceCreate(Task, task);
      console.log("result", result);
    }
    console.log(`✅ Created tasks`);
    return;
  } catch (error) {
    console.error('❌ Error seeding tasks:', error);
    throw error;
  }
};
