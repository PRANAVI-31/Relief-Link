import { useState } from 'react';
import { AllocationsPage } from './AllocationsPage';
import { PartnerOffersPage } from '../partner/PartnerOffersPage';

export function SupplyHubPage({ defaultTab = 'allocations' }) {
  const [tab, setTab] = useState(defaultTab);

  return (
    <div>
      <div className="sub-tabs" role="tablist" aria-label="Supply and allocations">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'allocations'}
          className={`sub-tab ${tab === 'allocations' ? 'active' : ''}`}
          onClick={() => setTab('allocations')}
        >
          Allocations &amp; Dispatch
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'offers'}
          className={`sub-tab ${tab === 'offers' ? 'active' : ''}`}
          onClick={() => setTab('offers')}
        >
          Partner Offers
        </button>
      </div>
      {tab === 'allocations' ? <AllocationsPage /> : <PartnerOffersPage />}
    </div>
  );
}
