import { useState } from 'react';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (parsedArray) => {
    setLoading(true);
    setError(null);

    try {
      const configuredBaseUrl = import.meta.env.VITE_API_URL;
      const baseUrl = (configuredBaseUrl && configuredBaseUrl.trim()) || 'http://localhost:3001';
      const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');

      const response = await fetch(`${normalizedBaseUrl}/bfhl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: parsedArray }),
      });

      if (!response.ok) {
        throw new Error('Failed to process input. Please check your API URL and try again.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Something went wrong while contacting the API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>SRM BFHL Explorer</h1>
      </header>

      <InputPanel onSubmit={handleSubmit} loading={loading} />

      {error && <div className="error-banner">{error}</div>}

      {result && <ResultPanel data={result} />}
    </div>
  );
}

export default App;
