# Panda Business Management System - Frontend

A comprehensive business management application frontend built with React, TypeScript, and Vite, specifically designed for Ethiopian businesses. The system provides multi-language support and covers all essential business operations from inventory management to point-of-sale transactions.

> **Note**: This is the frontend application. A separate backend API project is required for full functionality.

## Features

### 🌍 Multi-Language Support
- **English** - Primary language
- **Amharic (አማርኛ)** - Ethiopian official language
- **Oromo (Afaan Oromoo)** - Largest ethnic group language
- **Tigrinya (ትግርኛ)** - Northern Ethiopia language

### 📊 Dashboard
- Revenue overview with interactive charts
- Key business metrics and statistics
- Quick action buttons for common tasks
- Real-time data visualization using Recharts

### 🛒 Point of Sale (POS)
- Complete POS interface for retail transactions
- Customer management integration
- Order processing and payment handling
- Receipt generation and printing

### 📦 Inventory Management
- Product catalog with categories and groups
- Stock level tracking and adjustments
- Location-based inventory management
- Automated low-stock alerts

### 👥 Customer & Supplier Management
- Customer database with contact information
- Supplier relationship management
- Business customer categorization
- Agent and representative tracking

### 📈 Reports & Analytics
- Sales reports and performance metrics
- Inventory reports and stock analysis
- Financial reporting and insights
- Export capabilities for data analysis

### ⚙️ Administration
- User management and role-based access
- Organization settings and configuration
- System preferences and customization
- Security and authentication controls

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and building
- **UI Components**: Custom component library with shadcn/ui
- **Styling**: Tailwind CSS for responsive design
- **Charts**: Recharts for data visualization
- **State Management**: React Context API
- **Routing**: React Router for navigation
- **Authentication**: JWT-based authentication system

## Getting Started

### Prerequisites

- Node.js (version 18 or higher)
- npm or yarn package manager
- Backend API server (separate project)

### Full System Setup

This application requires both frontend and backend components:

#### 1. Clone and Setup Backend (Required)
```bash
# Clone the backend repository
git clone <backend-repository-url>
cd <backend-project-name>

# Follow backend setup instructions
# (Install dependencies, configure database, start server)
```

#### 2. Clone and Setup Frontend
```bash
# Clone this frontend repository
git clone <frontend-repository-url>
cd panda-v-f

# Install dependencies
npm install

# Configure API endpoint (if needed)
# Update API base URL in src/lib/api.ts to match your backend server

# Start the development server
npm run dev
```

#### 3. Access the Application
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:<backend-port>` (check backend documentation)

### Frontend-Only Development

For frontend development without backend:

1. Clone this repository:
```bash
git clone <repository-url>
cd panda-v-f
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

> **Note**: Some features may not work without the backend API server running.

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (buttons, inputs, etc.)
│   ├── layout/         # Layout components (sidebar, header)
│   └── overview.tsx    # Dashboard chart component
├── features/           # Feature-based modules
│   ├── auth/          # Authentication pages
│   ├── dashboard/     # Dashboard components
│   ├── pos/           # Point of Sale interface
│   ├── inventory/     # Inventory management
│   ├── products/      # Product management
│   ├── product-groups/ # Product categorization
│   ├── reports/       # Reporting and analytics
│   ├── admin/         # Administration panel
│   └── settings/      # Application settings
├── services/          # API service layers
├── types/             # TypeScript type definitions
├── hooks/             # Custom React hooks
├── contexts/          # React context providers
├── lib/               # Utility libraries and configurations
└── router/            # Application routing
```

## Key Dependencies

- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Chart library for data visualization
- **Lucide React** - Icon library
- **React Hook Form** - Form handling and validation
- **Axios** - HTTP client for API requests

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.
