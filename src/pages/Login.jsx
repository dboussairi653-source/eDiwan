import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Loader2, AlertCircle, ChevronRight, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

/* ── Canvas Particle System ────────────────────────────────────── */
function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.5 + 0.5,
      dx: (Math.random() - 0.5) * 0.5,
      dy: (Math.random() - 0.5) * 0.5,
      alpha: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.5 ? '16,185,129' : '99,102,241',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, i) => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
        ctx.fill();

        particles.slice(i + 1).forEach(p2 => {
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(16,185,129,${0.08 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        });
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 0,
      }}
    />
  );
}

/* ── Animated Workflow Nodes ─────────────────────────────────────── */
const NODES = [
  { label: 'Bureau\nd\'Ordre', sub: 'Enregistrement', color: '#10b981', bg: '#d1fae5', dot: '#10b981' },
  { label: 'Secrétaire\nGénéral', sub: 'Orientation', color: '#6366f1', bg: '#ede9fe', dot: '#6366f1' },
  { label: 'Cabinet\nGouverneur', sub: 'Décision', color: '#f59e0b', bg: '#fef3c7', dot: '#f59e0b' },
  { label: 'Divisions\nTerritoriales', sub: 'Traitement', color: '#0ea5e9', bg: '#e0f2fe', dot: '#0ea5e9' },
];

function WorkflowAnimation() {
  const [time, setTime] = useState(0);

  useEffect(() => {
    let animId;
    let lastTime = Date.now();

    const tick = () => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;

      setTime(prev => (prev + delta) % 5200);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Cubic ease-in-out for premium, natural acceleration/deceleration
  const easeInOutCubic = (t) => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  // Calculations
  let activeNode = 0;
  let envelopeLeft = 0;
  let envelopeOpacity = 1;

  if (time < 600) {
    // Pause at Node 0 (Bureau d'Ordre)
    activeNode = 0;
    envelopeLeft = 0;
    const progress = time / 600;
    envelopeOpacity = progress < 0.3 ? progress * 3.33 : 1; // Fade in over first 180ms
  } else if (time < 1400) {
    // Move 0 -> 1 (Bureau d'Ordre -> Secrétaire Général)
    const progress = (time - 600) / 800;
    const ease = easeInOutCubic(progress);
    activeNode = progress < 0.5 ? 0 : 1;
    envelopeLeft = ease * 33.33;
  } else if (time < 2000) {
    // Pause at Node 1 (Secrétaire Général)
    activeNode = 1;
    envelopeLeft = 33.33;
  } else if (time < 2800) {
    // Move 1 -> 2 (Secrétaire Général -> Cabinet Gouverneur)
    const progress = (time - 2000) / 800;
    const ease = easeInOutCubic(progress);
    activeNode = progress < 0.5 ? 1 : 2;
    envelopeLeft = 33.33 + ease * 33.33;
  } else if (time < 3400) {
    // Pause at Node 2 (Cabinet Gouverneur)
    activeNode = 2;
    envelopeLeft = 66.66;
  } else if (time < 4200) {
    // Move 2 -> 3 (Cabinet Gouverneur -> Divisions Territoriales)
    const progress = (time - 3400) / 800;
    const ease = easeInOutCubic(progress);
    activeNode = progress < 0.5 ? 2 : 3;
    envelopeLeft = 66.66 + ease * 33.34;
  } else if (time < 4800) {
    // Pause at Node 3 (Divisions Territoriales)
    activeNode = 3;
    envelopeLeft = 100;
  } else {
    // Reset/Fade out from Node 3
    const progress = (time - 4800) / 400;
    activeNode = 3;
    envelopeLeft = 100;
    envelopeOpacity = 1 - progress; // Fade out
  }

  return (
    <div style={{ padding: '24px 8px 8px', position: 'relative' }}>
      {/* Track */}
      <div style={{ position: 'relative', height: 4, background: '#e2e8f0', borderRadius: 9999, margin: '12px 0 32px' }}>
        {/* Progress fill */}
        <div style={{
          position: 'absolute', left: 0, top: 0, height: '100%',
          width: `${envelopeLeft}%`,
          background: 'linear-gradient(90deg, #10b981, #6366f1)',
          borderRadius: 9999,
        }} />

        {/* Moving envelope */}
        <div style={{
          position: 'absolute',
          left: `calc(${envelopeLeft}% - 14px)`,
          top: '50%', transform: 'translateY(-50%)',
          width: 28, height: 28,
          background: 'linear-gradient(135deg, #10b981, #059669)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 12px rgba(16,185,129,0.6)',
          zIndex: 10,
          opacity: envelopeOpacity,
        }}>
          <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
            <rect x="0.5" y="0.5" width="12" height="9" rx="1.5" stroke="white" strokeWidth="1.2" fill="none"/>
            <polyline points="0.5,0.5 6.5,6 12.5,0.5" stroke="white" strokeWidth="1.2" fill="none"/>
          </svg>
        </div>

        {/* Node dots on track */}
        {NODES.map((n, i) => {
          const nodePos = (i / (NODES.length - 1)) * 100;
          const reached = envelopeLeft >= nodePos - 1;
          return (
            <div key={i} style={{
              position: 'absolute',
              left: `calc(${nodePos}% - 8px)`,
              top: '50%', transform: 'translateY(-50%)',
              width: 16, height: 16,
              borderRadius: '50%',
              background: reached ? n.dot : '#fff',
              border: `2.5px solid ${n.dot}`,
              boxShadow: reached ? `0 0 8px ${n.dot}55` : 'none',
              transition: 'background 0.3s, box-shadow 0.3s',
              zIndex: 5,
            }} />
          );
        })}
      </div>

      {/* Node cards */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        {NODES.map((n, i) => {
          const isActive = i === activeNode;
          return (
            <div key={i} style={{
              flex: 1,
              background: isActive ? n.bg : '#f8fafc',
              border: `1.5px solid ${isActive ? n.dot + '66' : '#e2e8f0'}`,
              borderRadius: 16,
              padding: '10px 8px',
              textAlign: 'center',
              transition: 'all 0.4s cubic-bezier(.4,0,.2,1)',
              transform: isActive ? 'scale(1.05)' : 'scale(1)',
              boxShadow: isActive ? `0 4px 20px ${n.dot}22` : 'none',
            }}>
              <div style={{
                width: 28, height: 28,
                borderRadius: '50%',
                background: isActive ? n.dot : '#e2e8f0',
                margin: '0 auto 6px',
                transition: 'background 0.4s',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontSize: 12, color: isActive ? '#fff' : '#94a3b8' }}>
                  {i + 1}
                </span>
              </div>
              <div style={{
                fontSize: 9, fontWeight: 800, color: isActive ? n.color : '#64748b',
                letterSpacing: '0.03em', lineHeight: 1.3,
                whiteSpace: 'pre-line', marginBottom: 2,
                transition: 'color 0.4s',
              }}>
                {n.label}
              </div>
              <div style={{
                fontSize: 8, color: '#94a3b8', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.06em',
              }}>
                {n.sub}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Main Login Component ─────────────────────────────────────────── */
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error: loginError } = await login(email, password);
      if (loginError) throw loginError;
      navigate('/');
    } catch (err) {
      setError(err.message === 'Invalid login credentials'
        ? 'Email ou mot de passe incorrect.'
        : `Erreur: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'row',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 40%, #eff6ff 100%)',
      fontFamily: '"Inter", system-ui, sans-serif',
      overflow: 'hidden',
      position: 'relative',
    }}>

      {/* ── Animated Background Blobs ── */}
      <div style={{
        position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0,
      }}>
        <div className="login-blob login-blob-1" />
        <div className="login-blob login-blob-2" />
        <div className="login-blob login-blob-3" />
      </div>

      {/* ═══════════════ LEFT PANEL ═══════════════ */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '40px 48px',
        position: 'relative',
        overflow: 'hidden',
        borderRight: '1px solid rgba(16,185,129,0.12)',
        background: 'rgba(255,255,255,0.55)',
        backdropFilter: 'blur(8px)',
        zIndex: 1,
      }}>
        <ParticleCanvas />

        {/* Logo */}
        <div className="login-fade-up" style={{
          display: 'flex', alignItems: 'center', gap: 16, position: 'relative', zIndex: 2,
        }}>
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
            borderRadius: 18,
            border: '1.5px solid rgba(16,185,129,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(16,185,129,0.15)',
          }}>
            <img
              src="/assets/logo-morocco.svg"
              alt="Maroc"
              style={{ width: 38, height: 38, objectFit: 'contain' }}
            />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#0f172a', letterSpacing: '-0.04em' }}>
              eDiwan
            </div>
            <div style={{
              fontSize: 9, fontWeight: 800, color: '#10b981',
              letterSpacing: '0.18em', textTransform: 'uppercase', marginTop: 1,
            }}>
              Royaume du Maroc
            </div>
          </div>
        </div>

        {/* Center content */}
        <div className="login-fade-up" style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'center', textAlign: 'center', position: 'relative', zIndex: 2,
          animationDelay: '0.15s',
        }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 100, padding: '5px 14px',
            marginBottom: 20, width: 'fit-content', alignSelf: 'center',
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: '#10b981',
              display: 'inline-block',
              animation: 'loginPulse 1.5s ease-in-out infinite',
            }} />
            <span style={{ fontSize: 10, fontWeight: 800, color: '#059669', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Système en ligne
            </span>
          </div>

          <h1 style={{
            fontSize: 40, fontWeight: 900, color: '#0f172a',
            lineHeight: 1.1, letterSpacing: '-0.04em', margin: 0, width: '100%',
          }}>
            Gestion
            <br />
            Électronique
            <br />
            <span style={{
              background: 'linear-gradient(90deg, #10b981, #6366f1)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              des Courriers
            </span>
          </h1>

          <p style={{
            fontSize: 13, color: '#64748b', fontWeight: 500,
            lineHeight: 1.7, margin: '20px auto 28px',
            maxWidth: 480, width: '100%',
          }}>
            Plateforme numérique souveraine de la Province d'El Jadida — connectant les 18 divisions territoriales en temps réel.
          </p>

          {/* Animated Workflow */}
          <div style={{
            background: 'rgba(255,255,255,0.7)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(16,185,129,0.15)',
            borderRadius: 24,
            padding: '12px 16px 16px',
            boxShadow: '0 8px 40px rgba(16,185,129,0.06), 0 2px 12px rgba(0,0,0,0.04)',
            width: '100%',
            maxWidth: 600,
            margin: '0 auto',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 4,
            }}>
              <span style={{
                fontSize: 9, fontWeight: 900, color: '#10b981',
                textTransform: 'uppercase', letterSpacing: '0.15em',
              }}>
                Flux de traitement eDiwan
              </span>
              <span style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700 }}>
                Simulation Live
              </span>
            </div>
            <WorkflowAnimation />
          </div>
        </div>

        {/* Footer */}
        <div className="login-fade-up" style={{
          position: 'relative', zIndex: 2,
          display: 'flex', justifyContent: 'space-between',
          fontSize: 9, fontWeight: 700, color: '#94a3b8',
          textTransform: 'uppercase', letterSpacing: '0.12em',
          animationDelay: '0.3s',
        }}>
          <span>Province d'El Jadida</span>
          <span>© {new Date().getFullYear()} eDiwan</span>
        </div>
      </div>

      {/* ═══════════════ RIGHT PANEL ═══════════════ */}
      <div style={{
        width: 480,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 48px',
        position: 'relative',
        zIndex: 1,
      }}>

        {/* Glass login card */}
        <div className="login-card-in" style={{
          width: '100%',
          background: 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          border: '1.5px solid rgba(255,255,255,0.8)',
          borderRadius: 32,
          padding: '44px 40px',
          boxShadow: '0 24px 80px rgba(15,23,42,0.08), 0 4px 24px rgba(16,185,129,0.06)',
        }}>

          {/* Card logo mark */}
          <div style={{
            width: 52, height: 52,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 28,
            boxShadow: '0 8px 24px rgba(16,185,129,0.35)',
          }}>
            <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
              <rect x="1" y="1" width="20" height="16" rx="3" stroke="white" strokeWidth="1.8" fill="none"/>
              <polyline points="1,1 11,11 21,1" stroke="white" strokeWidth="1.8" fill="none"/>
            </svg>
          </div>

          <h2 style={{
            fontSize: 28, fontWeight: 900, color: '#0f172a',
            letterSpacing: '-0.04em', margin: '0 0 6px',
          }}>
            Connexion
          </h2>
          <p style={{
            fontSize: 13, color: '#64748b', fontWeight: 500,
            margin: '0 0 32px',
          }}>
            Accédez à votre espace institutionnel sécurisé
          </p>

          {/* Error */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 14, padding: '12px 16px',
              marginBottom: 20, color: '#dc2626', fontSize: 13,
              animation: 'loginShake 0.4s ease',
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span style={{ fontWeight: 600 }}>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 16 }}>
              <label style={{
                display: 'block', fontSize: 11, fontWeight: 800,
                color: '#475569', textTransform: 'uppercase',
                letterSpacing: '0.1em', marginBottom: 8,
              }}>
                Adresse Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={17}
                  style={{
                    position: 'absolute', left: 16, top: '50%',
                    transform: 'translateY(-50%)',
                    color: focusedField === 'email' ? '#10b981' : '#94a3b8',
                    transition: 'color 0.2s',
                  }}
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="agent@province-eljadida.ma"
                  style={{
                    width: '100%',
                    paddingLeft: 46, paddingRight: 16,
                    paddingTop: 14, paddingBottom: 14,
                    background: focusedField === 'email' ? '#f0fdf4' : '#f8fafc',
                    border: focusedField === 'email'
                      ? '1.5px solid #10b981'
                      : '1.5px solid #e2e8f0',
                    borderRadius: 14,
                    fontSize: 14, fontWeight: 600, color: '#0f172a',
                    outline: 'none',
                    transition: 'all 0.25s ease',
                    boxSizing: 'border-box',
                    boxShadow: focusedField === 'email'
                      ? '0 0 0 4px rgba(16,185,129,0.1)'
                      : 'none',
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 28 }}>
              <label style={{
                display: 'block', fontSize: 11, fontWeight: 800,
                color: '#475569', textTransform: 'uppercase',
                letterSpacing: '0.1em', marginBottom: 8,
              }}>
                Mot de passe
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={17}
                  style={{
                    position: 'absolute', left: 16, top: '50%',
                    transform: 'translateY(-50%)',
                    color: focusedField === 'password' ? '#10b981' : '#94a3b8',
                    transition: 'color 0.2s',
                  }}
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••••"
                  style={{
                    width: '100%',
                    paddingLeft: 46, paddingRight: 16,
                    paddingTop: 14, paddingBottom: 14,
                    background: focusedField === 'password' ? '#f0fdf4' : '#f8fafc',
                    border: focusedField === 'password'
                      ? '1.5px solid #10b981'
                      : '1.5px solid #e2e8f0',
                    borderRadius: 14,
                    fontSize: 14, fontWeight: 600, color: '#0f172a',
                    outline: 'none',
                    transition: 'all 0.25s ease',
                    boxSizing: 'border-box',
                    boxShadow: focusedField === 'password'
                      ? '0 0 0 4px rgba(16,185,129,0.1)'
                      : 'none',
                  }}
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="login-btn"
              style={{
                width: '100%',
                padding: '15px 24px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                border: 'none',
                borderRadius: 16,
                fontSize: 14,
                fontWeight: 800,
                color: '#fff',
                letterSpacing: '0.04em',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                boxShadow: '0 8px 32px rgba(16,185,129,0.35)',
                transition: 'all 0.25s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={e => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 14px 40px rgba(16,185,129,0.45)';
                }
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(16,185,129,0.35)';
              }}
            >
              {loading ? (
                <Loader2 size={20} style={{ animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <>
                  <span>Accéder à la session</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 6, marginTop: 24,
          }}>
            <div style={{
              width: 20, height: 20,
              background: 'rgba(16,185,129,0.1)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="10" height="11" viewBox="0 0 10 11" fill="none">
                <path d="M2 4.5V3a3 3 0 016 0v1.5M1 4.5h8a1 1 0 011 1v4a1 1 0 01-1 1H1a1 1 0 01-1-1v-4a1 1 0 011-1z" stroke="#10b981" strokeWidth="1.2" fill="none"/>
              </svg>
            </div>
            <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>
              Connexion chiffrée — Accès strictement réservé
            </span>
          </div>
        </div>
      </div>

      {/* Global styles injected inline */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .login-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.45;
          pointer-events: none;
        }
        .login-blob-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, #a7f3d0, #6ee7b7);
          top: -200px; left: -150px;
          animation: loginBlobFloat 14s ease-in-out infinite;
        }
        .login-blob-2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, #c7d2fe, #a5b4fc);
          bottom: -150px; right: -100px;
          animation: loginBlobFloat 18s ease-in-out infinite reverse;
        }
        .login-blob-3 {
          width: 350px; height: 350px;
          background: radial-gradient(circle, #bae6fd, #7dd3fc);
          top: 40%; left: 40%;
          animation: loginBlobFloat 22s ease-in-out infinite 5s;
        }

        @keyframes loginBlobFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -60px) scale(1.08); }
          66% { transform: translate(-30px, 40px) scale(0.94); }
        }

        @keyframes loginPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        @keyframes loginShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .login-fade-up {
          animation: loginFadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
        }

        @keyframes loginFadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-card-in {
          animation: loginCardIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
        }

        @keyframes loginCardIn {
          from { opacity: 0; transform: translateY(30px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};

export default Login;
