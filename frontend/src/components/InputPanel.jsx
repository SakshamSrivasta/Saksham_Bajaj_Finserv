import { useState } from 'react';

const EXAMPLE_INPUT =
  'A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->';

function InputPanel({ onSubmit, loading }) {
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    const parsed = value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);

    onSubmit(parsed);
  };

  return (
    <section className="panel">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={'Enter edges (comma or newline separated)\nExample: A->B, A->C, B->D'}
        style={{
          width: '100%',
          minHeight: '140px',
          resize: 'vertical',
          background: '#12121a',
          color: '#efeff7',
          border: '1px solid #303044',
          borderRadius: '10px',
          padding: '0.75rem',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          marginBottom: '0.75rem',
        }}
      />

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setValue(EXAMPLE_INPUT)}
          style={{
            background: 'transparent',
            color: '#efeff7',
            border: '1px solid #454563',
            borderRadius: '10px',
            padding: '0.55rem 0.9rem',
            cursor: 'pointer',
          }}
        >
          Load Example
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          style={{
            background: '#6c63ff',
            color: '#ffffff',
            border: '1px solid #6c63ff',
            borderRadius: '10px',
            padding: '0.55rem 1rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Processing...' : 'Submit'}
        </button>
      </div>
    </section>
  );
}

export default InputPanel;
