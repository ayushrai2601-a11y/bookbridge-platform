import React, { useEffect, useState } from 'react';
import { Repeat } from 'lucide-react';
import api from '../../services/api';
import { useNotifications } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminExchanges() {
  const { toast } = useNotifications();
  const [data, setData] = useState({ listings: [], requests: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/exchanges/all')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <LoadingSpinner label="Loading community exchanges..." />;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-brass-600">
          Community Monitoring
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
          Book Exchange Monitor
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center gap-2 border-b border-beige-200 pb-4">
            <Repeat className="h-5 w-5 text-navy-800" />
            <h2 className="font-serif text-xl font-bold text-navy-900">
              Exchange Listings ({data.listings.length})
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.listings.map((lst) => (
              <div
                key={lst._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-beige-200 bg-beige-50/50 p-3.5"
              >
                <div>
                  <p className="font-serif text-sm font-bold text-navy-900">
                    {lst.offeredBookTitle}
                  </p>
                  <p className="text-xs text-navy-500">
                    Owner: {lst.owner?.name} • Wants: {lst.wantedBookTitle}
                  </p>
                </div>
                <StatusBadge status={lst.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center gap-2 border-b border-beige-200 pb-4">
            <Repeat className="h-5 w-5 text-brass-600" />
            <h2 className="font-serif text-xl font-bold text-navy-900">
              Swap Proposals ({data.requests.length})
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {data.requests.map((req) => (
              <div
                key={req._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-beige-200 bg-beige-50/50 p-3.5"
              >
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    {req.requester?.name} → {req.recipient?.name}
                  </p>
                  <p className="text-xs text-navy-500">
                    Offered &ldquo;{req.requesterBookTitle}&rdquo; for &ldquo;
                    {req.listing?.offeredBookTitle}&rdquo;
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
