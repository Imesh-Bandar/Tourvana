import { Link } from 'react-router-dom';
import Card from '../../components/common/Card';

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto p-4 space-y-8">
      <section>
        <h1 className="text-3xl font-bold mb-2">Discover your next adventure</h1>
        <p className="text-gray-600">Top providers and experiences curated for you.</p>
      </section>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {['Tour Guides', 'Events', 'Hotels', 'Food'].map((title, idx) => (
          <Card key={idx} className="p-4">
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-gray-600 mb-2">Top picks based on ratings.</p>
            <Link to="/search" className="text-blue-600">View</Link>
          </Card>
        ))}
      </section>
    </div>
  );
}

