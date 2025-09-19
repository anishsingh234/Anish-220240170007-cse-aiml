import React, { FormEvent, useState } from 'react';

interface ShortenedUrl {
  originalUrl: string;
  shortUrl: string;
  validityPeriod?: number;
  preferredShortcode?: string;
  createdAt: Date;
  expiryDate?: Date;
  clickCount: number;
  clicks: Array<{
    timestamp: Date;
    source?: string;
    location?: string;
  }>;
}

const URLShortener = () => {
  const [url, setUrl] = useState('');
  const [validityPeriod, setValidityPeriod] = useState<number | ''>('');
  const [preferredShortcode, setPreferredShortcode] = useState('');
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedUrl[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  // URL validation regex
  const urlRegex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;

  const validateInputs = () => {
    if (!url.trim()) {
      setErrorMessage('Please enter a URL to shorten');
      return false;
    }

    if (!urlRegex.test(url)) {
      setErrorMessage('Please enter a valid URL (e.g., https://example.com)');
      return false;
    }

    if (validityPeriod !== '' && (typeof validityPeriod !== 'number' || validityPeriod <= 0)) {
      setErrorMessage('Validity period must be a positive number');
      return false;
    }

    if (preferredShortcode && (preferredShortcode.length < 3 || preferredShortcode.length > 20)) {
      setErrorMessage('Preferred shortcode must be between 3-20 characters');
      return false;
    }

    setErrorMessage('');
    return true;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!validateInputs()) {
      return;
    }

    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const newUrl: ShortenedUrl = {
        originalUrl: url,
        shortUrl: `https://short.ly/${preferredShortcode || Math.random().toString(36).substr(2, 8)}`,
        validityPeriod: validityPeriod || undefined,
        preferredShortcode: preferredShortcode || undefined,
        createdAt: new Date(),
        expiryDate: validityPeriod ? new Date(Date.now() + validityPeriod * 60000) : undefined,
        clickCount: Math.floor(Math.random() * 100),
        clicks: []
      };

      setShortenedUrls(prev => {
        const updated = [...prev, newUrl];
        return updated.slice(-5); // Keep only latest 5 URLs
      });

      setUrl('');
      setValidityPeriod('');
      setPreferredShortcode('');
      showSnackbar('🎉 URL shortened successfully!');

    } catch (error) {
      setErrorMessage('Failed to shorten URL. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (shortUrl: string, index: number) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedIndex(index);
      showSnackbar('📋 URL copied to clipboard!');

      setTimeout(() => {
        setCopiedIndex(null);
      }, 2500);
    } catch (error) {
      showSnackbar('❌ Failed to copy URL');
    }
  };

  const showSnackbar = (message: string) => {
    setSnackbar({ open: true, message });
    setTimeout(() => {
      setSnackbar({ open: false, message: '' });
    }, 4000);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExpired = (expiryDate?: Date) => {
    return expiryDate && new Date() > expiryDate;
  };

  const getTimeRemaining = (expiryDate?: Date) => {
    if (!expiryDate) return null;
    const now = new Date();
    const diff = expiryDate.getTime() - now.getTime();
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}m remaining`;
    return `${minutes}m remaining`;
  };

  return (
    <div style={styles.app}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
          
          * {
            box-sizing: border-box;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes slideInUp {
            0% { transform: translateY(20px); opacity: 0; }
            100% { transform: translateY(0); opacity: 1; }
          }
          
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }
          
          .input-field:focus {
            border-color: #2196F3 !important;
            box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1) !important;
          }
          
          .btn-primary:hover:not(:disabled) {
            background: linear-gradient(135deg, #1976D2 0%, #1565C0 100%) !important;
            transform: translateY(-2px) !important;
            box-shadow: 0 8px 25px rgba(25, 118, 210, 0.3) !important;
          }
          
          .btn-primary:active:not(:disabled) {
            transform: translateY(0) !important;
            box-shadow: 0 4px 15px rgba(25, 118, 210, 0.2) !important;
          }
          
          .copy-btn:hover:not(:disabled) {
            transform: translateY(-1px) !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15) !important;
          }
          
          .url-card:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 12px 40px rgba(0,0,0,0.12) !important;
          }
          
          .animate-in {
            animation: slideInUp 0.5s ease-out !important;
          }
          
          .pulse {
            animation: pulse 2s infinite !important;
          }
        `}
      </style>

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>
            <span style={styles.titleIcon}>🔗</span>
            URL Shortener Pro
          </h1>
          <p style={styles.subtitle}>
            Create short, memorable links with advanced analytics and customization
          </p>
        </div>

        {/* Main Form */}
        <div style={styles.formCard} className="animate-in">
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* URL Input */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelIcon}>🌐</span>
                Enter URL to Shorten *
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/your-very-long-url-here"
                className="input-field"
                style={{
                  ...styles.input,
                  ...(errorMessage ? styles.inputError : {})
                }}
              />
              {errorMessage && (
                <div style={styles.errorMessage}>
                  <span>⚠️</span>
                  {errorMessage}
                </div>
              )}
            </div>

            {/* Options Row */}
            <div style={styles.optionsRow}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>⏱️</span>
                  Validity Period
                </label>
                <div style={styles.inputWithUnit}>
                  <input
                    type="number"
                    value={validityPeriod}
                    onChange={(e) => setValidityPeriod(e.target.value ? Number(e.target.value) : '')}
                    placeholder="60"
                    className="input-field"
                    style={styles.input}
                    min="1"
                    max="525600"
                  />
                  <span style={styles.inputUnit}>minutes</span>
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  <span style={styles.labelIcon}>✨</span>
                  Custom Shortcode
                </label>
                <input
                  type="text"
                  value={preferredShortcode}
                  onChange={(e) => setPreferredShortcode(e.target.value.replace(/[^a-zA-Z0-9-_]/g, ''))}
                  placeholder="my-awesome-link"
                  className="input-field"
                  style={styles.input}
                  maxLength={20}
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                ...styles.submitButton,
                ...(loading ? styles.buttonLoading : {})
              }}
            >
              {loading ? (
                <>
                  <div style={styles.spinner}></div>
                  Creating short link...
                </>
              ) : (
                <>
                  <span>🚀</span>
                  Shorten URL
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Section */}
        {shortenedUrls.length > 0 && (
          <div style={styles.resultsSection} className="animate-in">
            <div style={styles.resultHeader}>
              <h2 style={styles.resultsTitle}>
                📊 Your Shortened URLs
              </h2>
              <div style={styles.urlCounter}>
                {shortenedUrls.length} / 5 URLs
              </div>
            </div>
            
            <div style={styles.urlGrid}>
              {shortenedUrls.map((item, index) => {
                const expired = isExpired(item.expiryDate);
                const timeRemaining = getTimeRemaining(item.expiryDate);
                
                return (
                  <div
                    key={index}
                    className="url-card animate-in"
                    style={{
                      ...styles.urlCard,
                      ...(expired ? styles.expiredCard : {}),
                      animationDelay: `${index * 0.1}s`
                    }}
                  >
                    {/* Card Header */}
                    <div style={styles.cardHeader}>
                      <div style={styles.cardTitle}>
                        <span style={styles.cardIcon}>
                          {expired ? '🔴' : '🟢'}
                        </span>
                        Link #{shortenedUrls.length - index}
                      </div>
                      <div style={styles.cardMeta}>
                        {formatDate(item.createdAt)}
                      </div>
                    </div>

                    {/* Original URL */}
                    <div style={styles.urlSection}>
                      <div style={styles.urlLabel}>Original URL:</div>
                      <div style={styles.originalUrl}>{item.originalUrl}</div>
                    </div>

                    {/* Shortened URL */}
                    <div style={styles.shortUrlSection}>
                      <div style={styles.urlLabel}>Shortened URL:</div>
                      <div style={styles.shortUrlContainer}>
                        <a
                          href={item.shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            ...styles.shortUrl,
                            ...(expired ? styles.shortUrlExpired : {})
                          }}
                        >
                          {item.shortUrl}
                        </a>
                        <button
                          onClick={() => handleCopy(item.shortUrl, index)}
                          disabled={expired}
                          className="copy-btn"
                          style={{
                            ...styles.copyButton,
                            ...(copiedIndex === index ? styles.copiedButton : {}),
                            ...(expired ? styles.disabledButton : {})
                          }}
                        >
                          {copiedIndex === index ? (
                            <>
                              <span>✅</span>
                              Copied!
                            </>
                          ) : (
                            <>
                              <span>📋</span>
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Stats and Status */}
                    <div style={styles.statsRow}>
                      <div style={styles.statItem}>
                        <span style={styles.statIcon}>👁️</span>
                        <span style={styles.statValue}>{item.clickCount}</span>
                        <span style={styles.statLabel}>clicks</span>
                      </div>
                      
                      {timeRemaining && (
                        <div style={{
                          ...styles.statItem,
                          ...(expired ? styles.expiredStat : styles.activeStat)
                        }}>
                          <span style={styles.statIcon}>
                            {expired ? '⏰' : '⏳'}
                          </span>
                          <span style={styles.statLabel}>
                            {timeRemaining}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {shortenedUrls.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🔗</div>
            <h3 style={styles.emptyTitle}>Ready to shorten your first URL?</h3>
            <p style={styles.emptyText}>
              Enter a long URL above and we'll create a short, memorable link for you.
              You can customize it with your own shortcode and set an expiration time.
            </p>
          </div>
        )}
      </div>

      {/* Snackbar */}
      {snackbar.open && (
        <div style={styles.snackbar} className="animate-in">
          {snackbar.message}
        </div>
      )}
    </div>
  );
};

const styles = {
  app: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    lineHeight: '1.6'
  },
  
  container: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '20px',
  },
  
  header: {
    textAlign: 'center' as const,
    marginBottom: '40px',
    color: 'white'
  },
  
  title: {
    fontSize: 'clamp(2.5rem, 5vw, 4rem)',
    fontWeight: '700',
    margin: '0 0 16px 0',
    textShadow: '0 4px 20px rgba(0,0,0,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px'
  },
  
  titleIcon: {
    fontSize: '0.8em',
    filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.3))'
  },
  
  subtitle: {
    fontSize: '1.2rem',
    opacity: 0.9,
    margin: 0,
    fontWeight: '400'
  },
  
  formCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '20px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
    border: '1px solid rgba(255,255,255,0.3)',
    marginBottom: '40px'
  },
  
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '32px'
  },
  
  inputGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px'
  },
  
  label: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#2c3e50',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  
  labelIcon: {
    fontSize: '1.1em'
  },
  
  input: {
    width: '100%',
    padding: '16px 20px',
    border: '2px solid #e1e8ed',
    borderRadius: '12px',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
    outline: 'none',
    background: 'rgba(255,255,255,0.8)'
  },
  
  inputError: {
    borderColor: '#e74c3c',
    boxShadow: '0 0 0 3px rgba(231, 76, 60, 0.1)'
  },
  
  errorMessage: {
    color: '#e74c3c',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '4px',
    fontWeight: '500'
  },
  
  optionsRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px'
  },
  
  inputWithUnit: {
    position: 'relative' as const
  },
  
  inputUnit: {
    position: 'absolute' as const,
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#7f8c8d',
    fontSize: '0.9rem',
    fontWeight: '500'
  },
  
  submitButton: {
    background: 'linear-gradient(135deg, #2196F3 0%, #21CBF3 100%)',
    color: 'white',
    border: 'none',
    padding: '18px 32px',
    borderRadius: '12px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    boxShadow: '0 6px 20px rgba(33, 150, 243, 0.2)'
  },
  
  buttonLoading: {
    background: 'linear-gradient(135deg, #bdc3c7 0%, #95a5a6 100%)',
    cursor: 'not-allowed',
    transform: 'none !important'
  },
  
  spinner: {
    width: '20px',
    height: '20px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  
  resultsSection: {
    marginTop: '40px'
  },
  
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  
  resultsTitle: {
    fontSize: '2rem',
    fontWeight: '600',
    color: 'white',
    margin: 0,
    textShadow: '0 2px 10px rgba(0,0,0,0.3)'
  },
  
  urlCounter: {
    background: 'rgba(255,255,255,0.2)',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '500',
    backdropFilter: 'blur(10px)'
  },
  
  urlGrid: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px'
  },
  
  urlCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '16px',
    padding: '24px',
    border: '1px solid rgba(255,255,255,0.3)',
    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
    transition: 'all 0.3s ease'
  },
  
  expiredCard: {
    opacity: 0.6,
    background: 'rgba(255, 255, 255, 0.7)',
    border: '1px solid rgba(231, 76, 60, 0.2)'
  },
  
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#2c3e50',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  
  cardIcon: {
    fontSize: '1.2em'
  },
  
  cardMeta: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    fontWeight: '500'
  },
  
  urlSection: {
    marginBottom: '20px'
  },
  
  urlLabel: {
    fontSize: '0.9rem',
    color: '#7f8c8d',
    fontWeight: '500',
    marginBottom: '8px'
  },
  
  originalUrl: {
    color: '#2c3e50',
    fontSize: '0.95rem',
    wordBreak: 'break-all' as const,
    background: 'rgba(116, 75, 162, 0.05)',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid rgba(116, 75, 162, 0.1)'
  },
  
  shortUrlSection: {
    marginBottom: '20px'
  },
  
  shortUrlContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap' as const
  },
  
  shortUrl: {
    color: '#2196F3',
    fontSize: '1.1rem',
    fontWeight: '600',
    textDecoration: 'none',
    flex: 1,
    wordBreak: 'break-all' as const,
    padding: '12px',
    background: 'rgba(33, 150, 243, 0.05)',
    borderRadius: '8px',
    border: '1px solid rgba(33, 150, 243, 0.2)',
    transition: 'all 0.2s ease'
  },
  
  shortUrlExpired: {
    color: '#95a5a6',
    background: 'rgba(149, 165, 166, 0.05)',
    border: '1px solid rgba(149, 165, 166, 0.2)'
  },
  
  copyButton: {
    background: '#2196F3',
    color: 'white',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    minWidth: '80px',
    justifyContent: 'center'
  },
  
  copiedButton: {
    background: '#27ae60',
    animation: 'pulse 0.5s ease-out'
  },
  
  disabledButton: {
    background: '#bdc3c7',
    cursor: 'not-allowed',
    transform: 'none !important'
  },
  
  statsRow: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid rgba(0,0,0,0.05)'
  },
  
  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.9rem'
  },
  
  statIcon: {
    fontSize: '1.1em'
  },
  
  statValue: {
    fontWeight: '600',
    color: '#2c3e50'
  },
  
  statLabel: {
    color: '#7f8c8d',
    fontWeight: '500'
  },
  
  activeStat: {
    background: 'rgba(46, 204, 113, 0.1)',
    padding: '6px 12px',
    borderRadius: '20px',
    border: '1px solid rgba(46, 204, 113, 0.2)'
  },
  
  expiredStat: {
    background: 'rgba(231, 76, 60, 0.1)',
    padding: '6px 12px',
    borderRadius: '20px',
    border: '1px solid rgba(231, 76, 60, 0.2)'
  },
  
  emptyState: {
    textAlign: 'center' as const,
    color: 'white',
    padding: '60px 20px',
    maxWidth: '500px',
    margin: '0 auto'
  },
  
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '24px',
    opacity: 0.8
  },
  
  emptyTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
    marginBottom: '16px',
    textShadow: '0 2px 10px rgba(0,0,0,0.3)'
  },
  
  emptyText: {
    fontSize: '1rem',
    opacity: 0.8,
    lineHeight: 1.6
  },
  
  snackbar: {
    position: 'fixed' as const,
    bottom: '30px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(46, 204, 113, 0.95)',
    color: 'white',
    padding: '16px 24px',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    fontSize: '1rem',
    fontWeight: '500',
    backdropFilter: 'blur(20px)',
    zIndex: 1000,
    maxWidth: '400px',
    textAlign: 'center' as const
  }
};

export default URLShortener;