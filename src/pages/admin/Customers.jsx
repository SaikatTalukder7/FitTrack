import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import * as profileService from '../../services/profileService.js';
import './AdminPage.css';
import './Customers.css';

export default function AdminCustomers() {
  const [search, setSearch] = useState('');
  const [view, setView] = useState('customers');
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');
  const [state, setState] = useState({ loading: true, error: '', customers: [], requests: [] });

  async function load(term = search) {
    setState((s) => ({ ...s, loading: true, error: '' }));
    const [customersResult, requestsResult] = await Promise.all([
      profileService.listCustomers({ search: term }),
      profileService.listSignupRequests(),
    ]);
    const error = customersResult.error?.message || requestsResult.error?.message || '';
    setState({
      loading: false,
      error,
      customers: customersResult.data || [],
      requests: requestsResult.data || [],
    });
  }

  async function reviewRequest(request, action) {
    if (
      action === 'reject' &&
      !window.confirm(`Reject ${request.full_name || request.email}'s signup request? They can submit a new request later.`)
    ) {
      return;
    }

    setBusyId(request.id);
    setNotice('');
    const result =
      action === 'approve'
        ? await profileService.approveSignupRequest(request.id)
        : await profileService.rejectSignupRequest(request.id);
    if (result.error) {
      setBusyId('');
      setState((s) => ({ ...s, error: result.error.message }));
      return;
    }
    await load();
    setBusyId('');
    setNotice(action === 'approve' ? 'Signup request approved.' : 'Signup request rejected.');
  }

  useEffect(() => {
    load('');
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function refreshRequests() {
      const result = await profileService.listSignupRequests();
      if (cancelled) return;
      if (result.error) {
        setState((s) => ({ ...s, error: result.error.message }));
        return;
      }
      setState((s) => ({ ...s, requests: result.data || [] }));
    }

    const timer = window.setInterval(refreshRequests, 30000);
    window.addEventListener('focus', refreshRequests);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshRequests);
    };
  }, []);

  return (
    <div className="ap-page">
      <div className="ap-head">
        <div>
          <h1 className="ap-title">Customers</h1>
          <p className="ap-sub">Manage customer accounts and review new signup requests.</p>
        </div>
      </div>

      {notice && <Alert type="success">{notice}</Alert>}

      <div className="cu-tabs" role="tablist" aria-label="Customer lists">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'customers'}
          className={`cu-tab${view === 'customers' ? ' is-active' : ''}`}
          onClick={() => setView('customers')}
        >
          Customers
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'requests'}
          className={`cu-tab${view === 'requests' ? ' is-active' : ''}`}
          onClick={() => setView('requests')}
        >
          New Requests <span className="cu-tab__count">{state.requests.length}</span>
        </button>
      </div>

      {view === 'customers' && (
        <form
          className="ap-card cu-search"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <input
            className="ap-input cu-search__input"
            placeholder="Search by customer name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="cu-search__actions">
            <button className="ap-btn ap-btn--solid" type="submit">
              Search
            </button>
            <button
              className="ap-btn"
              type="button"
              onClick={() => {
                setSearch('');
                load('');
              }}
            >
              Clear
            </button>
          </div>
        </form>
      )}

      {state.error && (
        <Alert type="error" title="Could not load customer information">
          {state.error}
        </Alert>
      )}

      <section className="ap-card">
        {state.loading ? (
          <Spinner label={view === 'requests' ? 'Loading signup requests' : 'Loading customers'} />
        ) : view === 'customers' && state.customers.length === 0 ? (
          <p className="ap-empty">No customers found.</p>
        ) : view === 'requests' && state.requests.length === 0 ? (
          <p className="ap-empty">No new signup requests.</p>
        ) : view === 'customers' ? (
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Account ID</th>
                  <th>Joined</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {state.customers.map((c) => (
                  <tr key={c.id}>
                    <td className="cu-name">{c.full_name || 'Unnamed customer'}</td>
                    <td className="ap-id">{c.id}</td>
                    <td>{c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}</td>
                    <td>
                      <Link className="ap-link" to={`/admin/customers/${c.id}`}>
                        View details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="ap-table-wrap">
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Requested</th>
                  <th>Email verification</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {state.requests.map((request) => (
                  <tr key={request.id}>
                    <td className="cu-name">{request.full_name || 'Unnamed customer'}</td>
                    <td>{request.email}</td>
                    <td>{request.created_at ? new Date(request.created_at).toLocaleDateString() : '—'}</td>
                    <td>{request.email_verified ? 'Verified' : 'Not verified'}</td>
                    <td>
                      <div className="cu-actions">
                        <button
                          type="button"
                          className="ap-btn ap-btn--solid"
                          disabled={Boolean(busyId)}
                          onClick={() => reviewRequest(request, 'approve')}
                        >
                          {busyId === request.id ? 'Working…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          className="ap-btn cu-reject"
                          disabled={Boolean(busyId)}
                          onClick={() => reviewRequest(request, 'reject')}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}