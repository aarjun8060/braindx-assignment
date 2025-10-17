# Task Management System API

A comprehensive task management system with user authentication, project management, task tracking, role management, and real-time notifications.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **Project Management**: Create, update, and manage projects with team members
- **Task Management**: Create, assign, and track tasks with different statuses and priorities
- **Role Management**: Define custom roles for projects with specific permissions
- **Real-time Notifications**: WebSocket-based notifications for task updates
- **Pagination**: All list endpoints support pagination

## API Endpoints

### Authentication
- `POST /api/v1/userapp/auth/register` - Register a new user
- `POST /api/v1/userapp/auth/login` - Login user
- `GET /api/v1/userapp/auth/me` - Get current user info

### Projects
- `POST /api/v1/userapp/projects` - Create a new project
- `GET /api/v1/userapp/projects` - Get user's projects (paginated)
- `GET /api/v1/userapp/projects/:projectId` - Get project by ID
- `PUT /api/v1/userapp/projects/:projectId` - Update project
- `POST /api/v1/userapp/projects/:projectId/members` - Add project member
- `DELETE /api/v1/userapp/projects/:projectId/members/:userId` - Remove project member
- `DELETE /api/v1/userapp/projects/:projectId` - Delete project

### Tasks
- `POST /api/v1/userapp/tasks` - Create a new task
- `GET /api/v1/userapp/tasks/project/:projectId` - Get project tasks (paginated)
- `GET /api/v1/userapp/tasks/my-tasks` - Get user's assigned tasks (paginated)
- `GET /api/v1/userapp/tasks/:taskId` - Get task by ID
- `PUT /api/v1/userapp/tasks/:taskId/status` - Update task status
- `PUT /api/v1/userapp/tasks/:taskId` - Update task
- `DELETE /api/v1/userapp/tasks/:taskId` - Delete task

### Roles
- `POST /api/v1/userapp/roles` - Create a new role
- `GET /api/v1/userapp/roles` - Get all roles (paginated)
- `GET /api/v1/userapp/roles/project/:projectId` - Get roles by project (paginated)
- `GET /api/v1/userapp/roles/:id` - Get role by ID
- `PUT /api/v1/userapp/roles/:id` - Update role
- `DELETE /api/v1/userapp/roles/:id` - Delete role

### Notifications
- `GET /api/v1/userapp/notifications` - Get user notifications (paginated)
- `PUT /api/v1/userapp/notifications/:notificationId` - Mark notification as read
- `DELETE /api/v1/userapp/notifications/:notificationId` - Delete notification

## Database Seeding

The system includes comprehensive seeders to populate the database with dummy data for testing and development.

### Running Seeders

1. Make sure your database is running and configured
2. Run the seeder script:

```bash
npm run seed
```

This will create:
- 6 sample users (including admin and manager)
- 5 sample projects with different statuses
- 15+ sample tasks across projects
- 15+ sample roles for different projects

### Sample Data

The seeders create realistic test data including:

**Users:**
- John Doe (john.doe@example.com)
- Jane Smith (jane.smith@example.com)
- Mike Johnson (mike.johnson@example.com)
- Sarah Wilson (sarah.wilson@example.com)
- Admin User (admin@example.com)
- Project Manager (manager@example.com)

**Projects:**
- E-commerce Platform
- Task Management System
- Mobile App Development
- Data Analytics Dashboard
- API Gateway Service

**Tasks:**
- Various tasks with different statuses (TODO, IN_PROGRESS, COMPLETED, etc.)
- Different priorities (LOW, MEDIUM, HIGH, URGENT)
- Realistic deadlines and descriptions

**Roles:**
- Frontend Developer
- Backend Developer
- DevOps Engineer
- UI/UX Designer
- Full Stack Developer
- React Native Developer
- And more...

## Postman Collection

A complete Postman collection is available at `backend/postman-collection.json` that includes:

- All API endpoints
- Pre-configured authentication
- Sample request bodies
- Environment variables
- Test scripts for automatic token extraction

### Importing the Collection

1. Open Postman
2. Click "Import" button
3. Select the `postman-collection.json` file
4. The collection will be imported with all endpoints and configurations

### Using the Collection

1. Start with the "Register User" or "Login User" request
2. The collection automatically extracts and stores the auth token
3. All subsequent requests will use the stored token
4. Test different endpoints with the pre-configured sample data

## Sample Data JSON

A `sample-data.json` file is provided with structured sample data that can be used for:
- Manual API testing
- Frontend development
- Integration testing
- Documentation examples

## Environment Setup

Make sure to configure the following environment variables:

```env
DB_URL=mongodb://localhost:27017/your-database-name
JWT_SECRET=your-jwt-secret
CORS_ORIGIN=http://localhost:3000
ACCESS_TOKEN_EXPIRY=24h
```

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run database seeders
npm run seed
```

## Models

### User Model
- Basic user information
- Authentication fields
- User types (User, Admin, Manager, Member)
- SSO integration support

### Project Model
- Project details (name, description, status)
- Team members with roles
- Soft delete support

### Task Model
- Task details (title, description, status, priority)
- Project association
- Assignment and creation tracking
- Deadline support

### Role Model
- Role name and project association
- Permission system
- Description and metadata

### Notification Model
- Real-time notifications
- User-specific notifications
- Read status tracking

## Authentication & Authorization

- JWT-based authentication
- Role-based access control
- Project-level permissions
- Middleware for route protection

## WebSocket Support

Real-time features include:
- Project room joining/leaving
- Task update notifications
- Team collaboration features

## Pagination

All list endpoints support pagination with:
- `page` parameter (default: 1)
- `limit` parameter (default: 10)
- Custom pagination labels for frontend integration
