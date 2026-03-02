import React, { useEffect, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useTwinStore } from './hooks/useTwinStore';
import { useI18n } from './i18n';
import BuildingScene from './components/BuildingScene';
import AssetTree from './components/AssetTree';
import ControlPanel from './components/ControlPanel';
import KPIPanel from './components/KPIPanel';
import AlertPanel from './components/AlertPanel';
import CopilotChat from './components/CopilotChat';
import './App.css';

function App() {
  const { twinState, selectedAsset, loadTwinState, selectAsset, isConnected } = useTwinStore();
  const { t, lang, toggleLang } = useI18n();
  const [activePanel, setActivePanel] = useState('controls');

  useEffect(() => {
    loadTwinState();
  }, [loadTwinState]);

  if (!twinState) {
    return (
      <div className="loading">
        <h2>{t('app.loading.title')}</h2>
        <p>{t('app.loading.desc')}</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>{t('app.title')}</h1>
        <div className="header-info">
          <button
            onClick={toggleLang}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              color: 'var(--text)',
              cursor: 'pointer',
              padding: '0.25rem 0.6rem',
              fontSize: '0.75rem',
              fontWeight: 500,
            }}
          >
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
          <span className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? t('app.connected') : t('app.disconnected')}
          </span>
          <span className="sim-time">
            {t('app.simulation')}: {new Date(twinState.metadata.simulationTime).toLocaleTimeString()}
          </span>
        </div>
      </header>

      <div className="main-content">
        {/* Left Panel - Asset Tree */}
        <aside className="left-panel">
          <h3>{t('assets.title')}</h3>
          <AssetTree
            assets={twinState.assets}
            relationships={twinState.relationships}
            selectedAsset={selectedAsset}
            onSelectAsset={selectAsset}
            telemetry={twinState.telemetry}
            alerts={twinState.alerts}
          />
        </aside>

        {/* Center - 3D Viewer */}
        <main className="viewer">
          <Canvas shadows>
            {/* Camera positioned to show building AND car park in front */}
            <PerspectiveCamera makeDefault position={[80, 60, -70]} fov={55} />
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={30}
              maxDistance={300}
              target={[20, 5, -10]}
            />
            <ambientLight intensity={0.4} />
            <directionalLight position={[50, 50, 25]} intensity={0.8} castShadow />
            <BuildingScene
              assets={twinState.assets}
              telemetry={twinState.telemetry}
              alerts={twinState.alerts}
              selectedAsset={selectedAsset}
              onSelectAsset={selectAsset}
            />
          </Canvas>
        </main>

        {/* Right Panel - Controls, KPIs, Alerts, Copilot */}
        <aside className="right-panel">
          <div className="panel-tabs">
            <button
              className={activePanel === 'controls' ? 'active' : ''}
              onClick={() => setActivePanel('controls')}
            >
              {t('tab.controls')}
            </button>
            <button
              className={activePanel === 'kpis' ? 'active' : ''}
              onClick={() => setActivePanel('kpis')}
            >
              {t('tab.kpis')}
            </button>
            <button
              className={activePanel === 'alerts' ? 'active' : ''}
              onClick={() => setActivePanel('alerts')}
            >
              {t('tab.alerts')} ({twinState.alerts.filter(a => !a.resolved).length})
            </button>
            <button
              className={activePanel === 'copilot' ? 'active' : ''}
              onClick={() => setActivePanel('copilot')}
            >
              {t('tab.copilot')}
            </button>
          </div>

          <div className="panel-content">
            {activePanel === 'controls' && (
              <ControlPanel
                controls={twinState.controls}
                selectedAsset={selectedAsset}
                assets={twinState.assets}
              />
            )}
            {activePanel === 'kpis' && (
              <KPIPanel kpis={twinState.kpis} />
            )}
            {activePanel === 'alerts' && (
              <AlertPanel
                alerts={twinState.alerts}
                assets={twinState.assets}
              />
            )}
            {activePanel === 'copilot' && (
              <CopilotChat />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
