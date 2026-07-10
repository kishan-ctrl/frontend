import { useState, useEffect }       from 'react';
import { useDispatch, useSelector }  from 'react-redux';
import { Lock, Loader2, AlertCircle } from 'lucide-react';
import axios                          from '../../services/axiosInstance';
import toast                          from 'react-hot-toast';

// ── Try new pos-sessions endpoint first, fallback to old sessions ──
const openSessionAPI = async (payload) => {
  try {
    // Try new endpoint first
    const { data } = await axios.post('/pos-sessions/open', payload);
    return data.data.session;
  } catch (err) {
    if (err?.response?.status === 404 || err?.response?.status === 401) throw err;
    // Fallback to old endpoint
    const { data } = await axios.post('/sessions', payload);
    return data.data.session;
  }
};

const getCurrentSessionAPI = async () => {
  try {
    const { data } = await axios.get('/pos-sessions/current');
    return data.data.session;
  } catch {
    return null;
  }
};

const QUICK_AMOUNTS = [0, 100, 200, 500, 1000, 2000];

const SessionGuard = ({ children }) => {
  const [session,    setSession]    = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [balance,    setBalance]    = useState('');
  const [opening,    setOpening]    = useState(false);
  const [error,      setError]      = useState('');

  // Check for existing open session on mount
  useEffect(() => {
    const check = async () => {
      try {
        // 1. Check localStorage first
        const stored = localStorage.getItem('pos_session');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.status === 'open') {
            setSession(parsed);
            setLoading(false);
            return;
          }
        }
        // 2. Check server
        const serverSession = await getCurrentSessionAPI();
        if (serverSession) {
          setSession(serverSession);
          localStorage.setItem('pos_session', JSON.stringify(serverSession));
        }
      } catch {
        // No session found — show open modal
      } finally {
        setLoading(false);
      }
    };
    check();
  }, []);

  const handleOpen = async () => {
    if (balance === '') { setError('Enter opening balance'); return; }
    if (parseFloat(balance) < 0) { setError('Balance cannot be negative'); return; }
    setError('');
    setOpening(true);

    try {
      const session = await openSessionAPI({
        openingBalance: parseFloat(balance) || 0,
      });
      setSession(session);
      localStorage.setItem('pos_session', JSON.stringify(session));
      toast.success('Session opened — good shift! 🎉');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to open session';
      setError(msg);
      toast.error(msg);
    } finally {
      setOpening(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleOpen();
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Checking session...</p>
        </div>
      </div>
    );
  }

  // No session — show open modal
  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="w-full max-w-sm">
          <div className="card p-8 shadow-lg">
            {/* Icon */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
                <Lock size={28} className="text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Open POS Session</h2>
              <p className="text-sm text-gray-500 mt-1 text-center">
                Enter opening cash balance to start the session
              </p>
            </div>

            {/* Balance input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opening Balance (RS)
              </label>
              <input
                type="number"
                value={balance}
                onChange={(e) => { setBalance(e.target.value); setError(''); }}
                onKeyDown={handleKeyDown}
                placeholder="0"
                min="0"
                step="0.01"
                autoFocus
                className="input text-center text-2xl font-bold py-4"
              />
              {error && (
                <div className="flex items-center gap-2 mt-2">
                  <AlertCircle size={14} className="text-red-500 shrink-0" />
                  <p className="text-xs text-red-500">{error}</p>
                </div>
              )}
            </div>

            {/* Quick amounts */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => { setBalance(String(amt)); setError(''); }}
                  className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                    parseFloat(balance) === amt
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-primary-400 hover:text-primary-600'
                  }`}
                >
                  {amt === 0 ? 'Empty' : amt}
                </button>
              ))}
            </div>

            {/* Open button */}
            <button
              onClick={handleOpen}
              disabled={opening}
              className="btn-primary w-full justify-center py-3 text-base"
            >
              {opening
                ? <><Loader2 size={18} className="animate-spin" /> Opening session...</>
                : 'Open Session'
              }
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Session is open — render POS
  return children;
};

export default SessionGuard;