import { useMemo, useState } from 'react';

function TreeNode({ label, childrenObject }) {
  const childKeys = Object.keys(childrenObject || {});

  return (
    <div>
      <span className="node-chip">{label}</span>
      {childKeys.length > 0 && (
        <div className="tree-level">
          {childKeys.map((child) => (
            <TreeNode key={`${label}-${child}`} label={child} childrenObject={childrenObject[child]} />
          ))}
        </div>
      )}
    </div>
  );
}

function ResultPanel({ data }) {
  const [activeTab, setActiveTab] = useState('Hierarchies');

  const tabContent = useMemo(() => {
    if (activeTab === 'Hierarchies') {
      return (
        <div className="stack">
          {(data.hierarchies || []).map((item, index) => (
            <article className="hierarchy-card" key={`${item.root}-${index}`}>
              <div className="hierarchy-head">
                <div className="root-name">{item.root}</div>
                {item.has_cycle ? (
                  <span className="badge cycle">CYCLE</span>
                ) : (
                  <span className="badge depth">Depth: {item.depth}</span>
                )}
              </div>

              {item.has_cycle ? (
                <div className="cycle-note">This group contains a cycle - no tree structure available</div>
              ) : (
                <TreeNode label={item.root} childrenObject={item.tree?.[item.root] || {}} />
              )}
            </article>
          ))}
        </div>
      );
    }

    if (activeTab === 'Invalids & Dupes') {
      const invalids = data.invalid_entries || [];
      const dupes = data.duplicate_edges || [];

      return (
        <div className="stack">
          <section>
            <h3 className="section-title">Invalid Entries</h3>
            {invalids.length ? (
              <div className="pill-wrap">
                {invalids.map((entry, i) => (
                  <span className="pill invalid" key={`${entry}-${i}`}>
                    {entry}
                  </span>
                ))}
              </div>
            ) : (
              <div className="muted">None</div>
            )}
          </section>

          <section>
            <h3 className="section-title">Duplicate Edges</h3>
            {dupes.length ? (
              <div className="pill-wrap">
                {dupes.map((entry, i) => (
                  <span className="pill dupe" key={`${entry}-${i}`}>
                    {entry}
                  </span>
                ))}
              </div>
            ) : (
              <div className="muted">None</div>
            )}
          </section>
        </div>
      );
    }

    return (
      <div className="summary-grid">
        <article className="summary-card">
          <div className="summary-label">🌳 Total Trees</div>
          <div className="summary-value">{data.summary?.total_trees ?? 0}</div>
        </article>
        <article className="summary-card">
          <div className="summary-label">🔄 Total Cycles</div>
          <div className="summary-value">{data.summary?.total_cycles ?? 0}</div>
        </article>
        <article className="summary-card">
          <div className="summary-label">🏆 Largest Tree Root</div>
          <div className="summary-value">{data.summary?.largest_tree_root || '-'}</div>
        </article>
      </div>
    );
  }, [activeTab, data]);

  return (
    <section className="panel result-wrapper">
      <div className="tab-row">
        {['Hierarchies', 'Invalids & Dupes', 'Summary'].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {tabContent}
    </section>
  );
}

export default ResultPanel;
