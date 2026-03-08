# AI-First Content Creation Platform

A cloud-based, multi-agent system that revolutionizes content creation through intelligent automation and collaboration.

## Features

- **Perspective-Shifting Content Transformation** - Transform biased content to show opposite viewpoints
- **Personalized Content Generation** - Adapt content for different audiences and platforms
- **Half-Thought Mode** - Polish raw thoughts into professional content
- **Collaborative AI Design Co-Pilot** - Real-time multimedia project assistance

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, TypeScript
- **AI/LLM**: AWS Bedrock (Claude 3.5 Sonnet, Titan)
- **Database**: AWS DynamoDB
- **Storage**: AWS S3
- **Transcription**: AWS Transcribe
- **Cache**: Redis (AWS ElastiCache)

## Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn
- AWS Account with Bedrock access
- AWS Access Keys

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in your AWS credentials:

```bash
cp .env.example .env
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables

See `.env.example` for all required environment variables.

Key variables:
- `AWS_ACCESS_KEY_ID` - Your AWS access key
- `AWS_SECRET_ACCESS_KEY` - Your AWS secret key
- `AWS_REGION` - AWS region (default: us-east-1)
- `JWT_SECRET` - Secret for JWT tokens
- `NEXTAUTH_SECRET` - Secret for NextAuth

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── (auth)/            # Authentication pages
│   └── (dashboard)/       # Dashboard pages
├── components/            # React components
├── lib/                   # Core library code
│   ├── aws/              # AWS service clients
│   ├── config/           # Configuration
│   ├── types/            # TypeScript types
│   └── utils/            # Utility functions
├── .kiro/                # Kiro spec files
│   └── specs/
│       └── ai-content-platform/
│           ├── requirements.md
│           ├── design.md
│           └── tasks.md
└── public/               # Static assets
```

## Development

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run property-based tests
npm run test:property
```

### Linting

```bash
npm run lint
```

### Building for Production

```bash
npm run build
npm start
```

## Documentation

- [Requirements](./kiro/specs/ai-content-platform/requirements.md)
- [Design](./kiro/specs/ai-content-platform/design.md)
- [Implementation Tasks](./kiro/specs/ai-content-platform/tasks.md)

## License

MIT
