import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  Search, 
  Crosshair, 
  ExternalLink, 
  Database, 
  CheckCircle2, 
  Copy, 
  Terminal, 
  RefreshCw,
  Eye,
  Globe
} from 'lucide-react';

interface EngineLink {
  engine: string;
  type: string;
  url: string;
  description: string;
  mode: string;
}

interface InternalMatch {
  id: string;
  name: string;
  source: string;
  confidence: number;
  avatar_url: string;
  details: {
    handles: string[];
    locations: string[];
    category: string;
  };
}

interface WebMatch {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

interface SearchResponse {
  status: string;
  meta: {
    image_dimensions: [number, number];
    execution_time_ms: number;
    detected_faces_count: number;
  };
  detected_face: {
    box: [number, number, number, number];
    confidence: number;
    crop_base64: string;
  };
  intelligence: {
    image_hash: string;
    live_web_matches: WebMatch[];
    matched_images: { thumbnail_url: string; source: string }[];
    query_stats: {
      engines_queried: string[];
      total_matches_found: number;
    };
    internal_matches: InternalMatch[];
    osint_engines: EngineLink[];
    pivots: {
      dorks: string[];
      recommended_actions: string[];
    };
  };
}

export function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'matches' | 'osint' | 'internal' | 'dorks'>('matches');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults(null);
    }
  };

  const executeSearch = async () => {
    if (!selectedFile) return;
    setLoading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/search', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Search request failed with status: ${res.status}`);
      }

      const data: SearchResponse = await res.json();
      setResults(data);
      setActiveTab('matches');
    } catch (err: any) {
      console.error(err);
      alert(`API Error: ${err.message}. Make sure backend server is running on port 8000.`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 20px', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Header */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 24px',
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #00f0ff 0%, #7000ff 100%)',
            padding: '10px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(0, 240, 255, 0.3)'
          }}>
            <Crosshair size={22} color="#0a0d14" strokeWidth={2.5} />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              OSINT FRS <span style={{ color: 'var(--accent-cyan)', fontSize: '12px', padding: '2px 8px', border: '1px solid var(--accent-cyan)', borderRadius: '20px', marginLeft: '6px' }}>CORE v1.1</span>
            </h1>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Automated Reverse Face Search & Intelligence Pivot Tool</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--accent-emerald)', display: 'inline-block', boxShadow: '0 0 8px #10b981' }}></span>
            API ONLINE
          </div>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 380px) 1fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left Column: Image Target & Extraction Viewport */}
        <section style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Eye size={16} color="var(--accent-cyan)" /> Target Biometrics
            </h2>
            {selectedFile && (
              <button 
                onClick={() => { setSelectedFile(null); setPreviewUrl(null); setResults(null); }}
                style={{ background: 'transparent', color: 'var(--accent-rose)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Upload Dropzone */}
          <div 
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: '2px dashed var(--border-color)',
              borderRadius: '10px',
              padding: previewUrl ? '12px' : '36px 16px',
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: 'rgba(255, 255, 255, 0.01)',
              transition: 'all 0.2s ease',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*"
              onChange={handleFileChange}
            />

            {previewUrl ? (
              <div style={{ position: 'relative', width: '100%', maxHeight: '340px', overflow: 'hidden', borderRadius: '8px' }}>
                <img 
                  src={previewUrl} 
                  alt="Target preview" 
                  style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'contain', maxHeight: '340px' }} 
                />
                {results?.detected_face && (
                  <div style={{
                    position: 'absolute',
                    border: '2px solid var(--accent-cyan)',
                    backgroundColor: 'rgba(0, 240, 255, 0.15)',
                    boxShadow: '0 0 12px var(--accent-cyan)',
                    left: `${(results.detected_face.box[0] / results.meta.image_dimensions[0]) * 100}%`,
                    top: `${(results.detected_face.box[1] / results.meta.image_dimensions[1]) * 100}%`,
                    width: `${((results.detected_face.box[2] - results.detected_face.box[0]) / results.meta.image_dimensions[0]) * 100}%`,
                    height: `${((results.detected_face.box[3] - results.detected_face.box[1]) / results.meta.image_dimensions[1]) * 100}%`,
                    pointerEvents: 'none'
                  }}>
                    <span style={{
                      position: 'absolute',
                      top: '-20px',
                      left: '0',
                      backgroundColor: 'var(--accent-cyan)',
                      color: '#000',
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      FACE {(results.detected_face.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'rgba(0, 240, 255, 0.08)' }}>
                  <UploadCloud size={28} color="var(--accent-cyan)" />
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: 600 }}>Drop Target Face Image</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>PNG, JPG, WEBP up to 15MB</p>
                </div>
              </>
            )}
          </div>

          {/* Action Button */}
          <button
            onClick={executeSearch}
            disabled={!selectedFile || loading}
            style={{
              padding: '12px 18px',
              backgroundColor: selectedFile && !loading ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.05)',
              color: selectedFile && !loading ? '#0a0d14' : 'var(--text-muted)',
              fontWeight: 700,
              fontSize: '13px',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s ease',
              boxShadow: selectedFile && !loading ? '0 0 20px rgba(0, 240, 255, 0.3)' : 'none'
            }}
          >
            {loading ? (
              <>
                <RefreshCw size={16} className="spin" />
                QUERYING REVERSE ENGINES...
              </>
            ) : (
              <>
                <Search size={16} />
                START AUTOMATED REVERSE SEARCH
              </>
            )}
          </button>

          {/* Metadata Display */}
          {results && (
            <div style={{
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>EXECUTION TIME:</span>
                <span style={{ color: 'var(--accent-emerald)' }}>{results.meta.execution_time_ms} ms</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>REVERSE MATCHES:</span>
                <span style={{ color: 'var(--accent-cyan)' }}>{results.intelligence.query_stats.total_matches_found} Found</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>SHA256:</span>
                <span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {results.intelligence.image_hash}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Intelligence Results & Direct Pivot Center */}
        <section style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          minHeight: '520px'
        }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', overflowX: 'auto' }}>
            <button
              onClick={() => setActiveTab('matches')}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: activeTab === 'matches' ? 'rgba(0, 240, 255, 0.15)' : 'transparent',
                color: activeTab === 'matches' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                border: activeTab === 'matches' ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap'
              }}
            >
              <Globe size={15} />
              Reverse Web Matches ({results ? results.intelligence.live_web_matches.length : 0})
            </button>

            <button
              onClick={() => setActiveTab('osint')}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: activeTab === 'osint' ? 'rgba(0, 240, 255, 0.12)' : 'transparent',
                color: activeTab === 'osint' ? 'var(--accent-cyan)' : 'var(--text-muted)',
                border: activeTab === 'osint' ? '1px solid var(--accent-cyan)' : '1px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap'
              }}
            >
              <ExternalLink size={15} />
              Deep Face Engines ({results ? results.intelligence.osint_engines.length : 6})
            </button>

            <button
              onClick={() => setActiveTab('internal')}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: activeTab === 'internal' ? 'rgba(112, 0, 255, 0.15)' : 'transparent',
                color: activeTab === 'internal' ? '#a855f7' : 'var(--text-muted)',
                border: activeTab === 'internal' ? '1px solid #a855f7' : '1px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap'
              }}
            >
              <Database size={15} />
              Breached / Leaked DBs ({results ? results.intelligence.internal_matches.length : 0})
            </button>

            <button
              onClick={() => setActiveTab('dorks')}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: activeTab === 'dorks' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                color: activeTab === 'dorks' ? 'var(--accent-emerald)' : 'var(--text-muted)',
                border: activeTab === 'dorks' ? '1px solid var(--accent-emerald)' : '1px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: 'nowrap'
              }}
            >
              <Terminal size={15} />
              Investigation Dorks
            </button>
          </div>

          {/* Tab 0: Live Reverse Web Matches */}
          {activeTab === 'matches' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {results ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                      Web Profile & Surface Appearances
                    </h3>
                    <span style={{ fontSize: '11px', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                      {results.intelligence.query_stats.total_matches_found} Matches Indexed
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {results.intelligence.live_web_matches.map((item, i) => (
                      <div key={i} style={{
                        padding: '14px 16px',
                        backgroundColor: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '14px'
                      }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>{item.title}</span>
                            <span style={{
                              fontSize: '10px',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              backgroundColor: 'rgba(0, 240, 255, 0.1)',
                              color: 'var(--accent-cyan)',
                              fontFamily: 'var(--font-mono)'
                            }}>
                              {item.source}
                            </span>
                          </div>
                          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                            {item.snippet}
                          </p>
                        </div>
                        <a 
                          href={item.url} 
                          target="_blank" 
                          rel="noreferrer" 
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            color: '#fff',
                            fontSize: '11px',
                            textDecoration: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            border: '1px solid var(--border-color)',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          Visit Match <ExternalLink size={12} />
                        </a>
                      </div>
                    ))}
                  </div>

                  {/* Matched Visual Clusters */}
                  <div>
                    <h3 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', margin: '14px 0 8px 0' }}>
                      Visual Image Surface Clusters
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
                      {results.intelligence.matched_images.map((imgItem, i) => (
                        <div key={i} style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                          <img src={imgItem.thumbnail_url} alt="Cluster match" style={{ width: '100%', height: '90px', objectFit: 'cover', display: 'block' }} />
                          <div style={{ padding: '4px 8px', fontSize: '10px', color: 'var(--text-muted)', backgroundColor: 'rgba(0,0,0,0.4)', fontFamily: 'var(--font-mono)' }}>
                            {imgItem.source}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-muted)' }}>
                  <Globe size={40} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
                  <p style={{ fontSize: '14px' }}>Upload a facial photo and click "Start Automated Reverse Search"</p>
                  <p style={{ fontSize: '12px', marginTop: '6px' }}>The engine will query visual search endpoints, social directories, and public records.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 1: Deep Face Search Engines */}
          {activeTab === 'osint' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
              {(results?.intelligence.osint_engines || [
                { engine: "PimEyes", type: "Facial Recognition Engine", url: "https://pimeyes.com/en", description: "State-of-the-art public face search indexing billions of web surfaces.", mode: "upload" },
                { engine: "FaceCheck.ID", type: "Face Search / Fraud & Registry Verification", url: "https://facecheck.id/", description: "Cross-references faces across public records, news, leaked mugshots, and scams.", mode: "upload" },
                { engine: "Yandex Visual Search", type: "Neural Face / Visual Search", url: "https://yandex.com/images/search?rpt=imageview", description: "Unmatched accuracy on Eastern European, Russian, VK, and cross-platform forums.", mode: "url_or_upload" },
                { engine: "Google Lens", type: "General Reverse Visual Search", url: "https://lens.google.com/", description: "Global visual indexing across social profiles, blogs, and public web media.", mode: "url_or_upload" },
                { engine: "Bing Visual Search", type: "Web Visual Index", url: "https://www.bing.com/visualsearch", description: "Microsoft visual clustering index across LinkedIn, enterprise directories, and web.", mode: "upload" },
                { engine: "TinEye", type: "Exact & Near-Exact Match", url: "https://tineye.com/", description: "Historical crawl database to uncover earliest appearance date and provenance.", mode: "url_or_upload" }
              ]).map((engine, idx) => (
                <div key={idx} style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>{engine.engine}</span>
                      <span style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(0, 240, 255, 0.1)',
                        color: 'var(--accent-cyan)',
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {engine.mode}
                      </span>
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--accent-cyan)', marginTop: '2px' }}>{engine.type}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px', lineHeight: '1.4' }}>
                      {engine.description}
                    </p>
                  </div>

                  <a 
                    href={engine.url} 
                    target="_blank" 
                    rel="noreferrer"
                    style={{
                      padding: '8px 12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      borderRadius: '6px',
                      color: '#fff',
                      fontSize: '12px',
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    Open Investigation <ExternalLink size={13} />
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: Internal / Breached Database Correlation */}
          {activeTab === 'internal' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {results?.intelligence.internal_matches ? (
                results.intelligence.internal_matches.map((item) => (
                  <div key={item.id} style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'grid',
                    gridTemplateColumns: '70px 1fr auto',
                    gap: '16px',
                    alignItems: 'center'
                  }}>
                    <img 
                      src={item.avatar_url} 
                      alt={item.name} 
                      style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border-color)' }} 
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 700 }}>{item.name}</span>
                        <span style={{
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(244, 63, 94, 0.15)',
                          color: 'var(--accent-rose)',
                          fontFamily: 'var(--font-mono)'
                        }}>
                          {item.details.category}
                        </span>
                      </div>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Source: <span style={{ color: '#fff' }}>{item.source}</span> • Locations: {item.details.locations.join(', ')}
                      </p>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                        {item.details.handles.map((h, i) => (
                          <span key={i} style={{ fontSize: '11px', padding: '2px 6px', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)' }}>
                        {(item.confidence * 100).toFixed(0)}%
                      </span>
                      <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>BIOMETRIC MATCH</p>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
                  <Database size={36} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
                  <p>Upload a target face and run scan to cross-reference internal leak datasets.</p>
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Dorks & Investigation Playbooks */}
          {activeTab === 'dorks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h3 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Actionable Investigation Pivots
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(results?.intelligence.pivots.recommended_actions || [
                    "1. Review automated reverse web matches above for direct source URLs and profiles.",
                    "2. Cross-reference face matches with PimEyes and FaceCheck.ID for deep biometric indexing.",
                    "3. Pivot discovered handles across Telegram channels and breached forums."
                  ]).map((action, i) => (
                    <div key={i} style={{ padding: '10px 14px', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}>
                      {action}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Target Intelligence Dorks
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(results?.intelligence.pivots.dorks || [
                    'site:t.me "profile" filetype:jpg',
                    'site:linkedin.com/in "avatar"',
                    'site:vk.com "id"'
                  ]).map((dork, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      backgroundColor: 'rgba(0, 0, 0, 0.3)',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px'
                    }}>
                      <span>{dork}</span>
                      <button 
                        onClick={() => copyToClipboard(dork)}
                        style={{ background: 'transparent', color: copiedText === dork ? 'var(--accent-emerald)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        {copiedText === dork ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
export default App;
