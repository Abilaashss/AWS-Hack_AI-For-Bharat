export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-5xl w-full space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4 animate-fade-in">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
            AI Content Platform
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create, transform, and collaborate on content with AI-powered tools
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          <FeatureCard
            icon="🔄"
            title="Perspective Shift"
            description="Transform content to show opposite viewpoints"
          />
          <FeatureCard
            icon="🎯"
            title="Personalization"
            description="Adapt content for different audiences and platforms"
          />
          <FeatureCard
            icon="✨"
            title="Half-Thought Mode"
            description="Polish raw thoughts into professional content"
          />
          <FeatureCard
            icon="🎨"
            title="Design Co-Pilot"
            description="AI-assisted multimedia project creation"
          />
        </div>

        {/* CTA Section */}
        <div className="flex justify-center gap-4 mt-12">
          <button className="px-8 py-3 bg-primary-600 text-white rounded-lg shadow-premium hover:bg-primary-700 font-medium">
            Get Started
          </button>
          <button className="px-8 py-3 bg-white text-primary-600 rounded-lg shadow-premium hover:bg-gray-50 font-medium border border-primary-200">
            Learn More
          </button>
        </div>
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="glass rounded-xl p-6 shadow-premium hover:shadow-premium-lg transition-all">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}
