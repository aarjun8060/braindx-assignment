# Project & Task Management System

A comprehensive project and task management web application with real-time collaboration features, built with Next.js frontend and Node.js backend.

## Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Manager, Employee)
- Secure login and registration

### 📋 Project Management
- Create and manage projects
- Add/remove team members
- Project status tracking
- Role-based project access

### ✅ Task Management
- Create and assign tasks
- Task status updates (Todo, In Progress, Review, Completed, Cancelled)
- Priority levels (Low, Medium, High, Urgent)
- Deadline management
- Task filtering and search

### 🔔 Real-time Collaboration
- WebSocket-based real-time updates
- Instant notifications for task updates
- Live project activity feeds
- Real-time status changes

### 🔍 Search & Filters
- Search tasks and projects by keywords
- Filter by status, priority, and assignee
- Advanced filtering options

## Tech Stack

### Frontend
- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - Component library
- **Socket.io Client** - Real-time communication
- **React Hook Form** - Form handling
- **Zod** - Schema validation

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Socket.io** - WebSocket server
- **JWT** - Authentication
- **Passport.js** - Authentication strategies

## Prerequisites

- Node.js (v18 or higher)
- MongoDB
- npm or yarn

## Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/project-manager
ACCESS_TOKEN_SECRET=your_jwt_secret_key
ACCESS_TOKEN_EXPIRY=7d
CORS_ORIGIN=http://localhost:3000
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd one-click-drive
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

4. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Database Setup

### MongoDB Models

The application uses the following main models:

- **User**: Stores user information and roles
- **Project**: Project details and members
- **Task**: Task information and assignments
- **Notification**: Real-time notifications

### Prisma Schema (Frontend)

The frontend uses Prisma with SQLite for local development. Run the following commands:

```bash
cd one-click-drive
npx prisma generate
npx prisma db push
```

## Usage

### User Roles

1. **Admin**: Full system access, can manage all projects and users
2. **Manager**: Can create projects, assign tasks, manage team members
3. **Employee**: Can view assigned tasks, update task status, set deadlines

### Getting Started

1. **Register**: Create an account with your preferred role
2. **Login**: Access the dashboard based on your role
3. **Create Projects**: Managers and Admins can create new projects
4. **Assign Tasks**: Add tasks to projects and assign them to team members
5. **Update Status**: Employees can update their task status and deadlines
6. **Real-time Updates**: Receive instant notifications for task changes

### API Endpoints

#### Authentication
- `POST /api/v1/userapp/auth/register` - User registration
- `POST /api/v1/userapp/auth/login` - User login
- `GET /api/v1/userapp/auth/user` - Get current user

#### Projects
- `POST /api/v1/userapp/projects` - Create project
- `GET /api/v1/userapp/projects` - Get user projects
- `GET /api/v1/userapp/projects/:id` - Get project details
- `PUT /api/v1/userapp/projects/:id` - Update project
- `POST /api/v1/userapp/projects/:id/members` - Add member
- `DELETE /api/v1/userapp/projects/:id/members/:userId` - Remove member

#### Tasks
- `POST /api/v1/userapp/tasks` - Create task
- `GET /api/v1/userapp/tasks/project/:projectId` - Get project tasks
- `GET /api/v1/userapp/tasks/my-tasks` - Get user's tasks
- `PUT /api/v1/userapp/tasks/:id/status` - Update task status
- `PUT /api/v1/userapp/tasks/:id` - Update task
- `GET /api/v1/userapp/tasks/:id` - Get task details

#### Notifications
- `GET /api/v1/userapp/notifications` - Get notifications
- `PUT /api/v1/userapp/notifications/:id/read` - Mark as read
- `PUT /api/v1/userapp/notifications/read-all` - Mark all as read

## WebSocket Events

### Client to Server
- `join-project` - Join project room for real-time updates
- `leave-project` - Leave project room

### Server to Client
- `task-created` - New task created
- `task-updated` - Task status updated
- `notification` - New notification received

## Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd one-click-drive
npm test
```

### Code Formatting
```bash
# Backend
cd backend
npm run format

# Frontend
cd one-click-drive
npm run format
```

## Deployment

### Backend Deployment
1. Set up MongoDB Atlas or your preferred MongoDB hosting
2. Configure environment variables for production
3. Deploy to your preferred hosting platform (Heroku, AWS, etc.)

### Frontend Deployment
1. Update API URLs in environment variables
2. Build the application: `npm run build`
3. Deploy to Vercel, Netlify, or your preferred platform

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
