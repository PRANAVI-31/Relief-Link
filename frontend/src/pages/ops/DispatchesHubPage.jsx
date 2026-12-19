import { useState } from 'react';
import { DispatchesPage } from './DispatchesPage';
import { DeliveryProofsPage } from './DeliveryProofsPage';

export function DispatchesHubPage({ defaultTab = 'dispatches' }) {
  const [tab, setTab] = useState(defaultTab);

  return (
    <div>
      <div className="sub-tabs" role="tablist" aria-label="Dispatches and delivery proofs">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dispatches'}
          className={`sub-tab ${tab === 'dispatches' ? 'active' : ''}`}
          onClick={() => setTab('dispatches')}
        >
          Dispatch Tasks
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'proofs'}
          className={`sub-tab ${tab === 'proofs' ? 'active' : ''}`}
          onClick={() => setTab('proofs')}
        >
          Delivery Proofs
        </button>
      </div>
      {tab === 'dispatches' ? <DispatchesPage /> : <DeliveryProofsPage />}
    </div>
  );
}
