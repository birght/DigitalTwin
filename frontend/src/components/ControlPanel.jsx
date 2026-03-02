import React from 'react';
import { useTwinStore } from '../hooks/useTwinStore';
import { useI18n } from '../i18n';

function ControlSlider({ control, onUpdate }) {
  const handleChange = (e) => {
    onUpdate(control.id, parseFloat(e.target.value));
  };
  
  const displayValue = control.value === null ? 'Auto' : control.value;
  
  return (
    <div className="control-item">
      <label>{control.controlType.replace(/([A-Z])/g, ' $1').trim()}</label>
      <input
        type="range"
        min={control.min}
        max={control.max}
        step={control.step}
        value={control.value || control.min}
        onChange={handleChange}
      />
      <div className="value-display">
        <span>{control.min} {control.unit}</span>
        <span><strong>{displayValue}</strong> {control.unit}</span>
        <span>{control.max} {control.unit}</span>
      </div>
    </div>
  );
}

function ControlPanel({ controls, selectedAsset, assets }) {
  const { updateControl, runSimulation, resetTwin, applyFault } = useTwinStore();
  const { t } = useI18n();
  
  const handleUpdate = async (controlId, value) => {
    try {
      await updateControl(controlId, value);
    } catch (err) {
      console.error('Failed to update:', err);
    }
  };
  
  // Filter controls for selected asset or show global controls
  let displayControls = controls;
  let assetName = t('control.allControls');
  
  if (selectedAsset) {
    displayControls = controls.filter(c => c.assetId === selectedAsset);
    const asset = assets.find(a => a.id === selectedAsset);
    assetName = asset?.name || selectedAsset;
  }
  
  // Group controls by type
  const setpointControls = displayControls.filter(c => 
    c.controlType.includes('Setpoint')
  );
  const overrideControls = displayControls.filter(c => 
    c.controlType.includes('Override')
  );
  const otherControls = displayControls.filter(c => 
    !c.controlType.includes('Setpoint') && !c.controlType.includes('Override')
  );
  
  return (
    <div>
      <div className="control-group">
        <h4>{assetName}</h4>
        {displayControls.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {t('control.selectAsset')}
          </p>
        )}
      </div>
      
      {setpointControls.length > 0 && (
        <div className="control-group">
          <h4>{t('control.setpoints')}</h4>
          {setpointControls.map(control => (
            <ControlSlider
              key={control.id}
              control={control}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
      
      {overrideControls.length > 0 && (
        <div className="control-group">
          <h4>{t('control.overrides')}</h4>
          {overrideControls.map(control => (
            <ControlSlider
              key={control.id}
              control={control}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
      
      {otherControls.length > 0 && (
        <div className="control-group">
          <h4>{t('control.other')}</h4>
          {otherControls.map(control => (
            <ControlSlider
              key={control.id}
              control={control}
              onUpdate={handleUpdate}
            />
          ))}
        </div>
      )}
      
      <div className="control-group" style={{ marginTop: '2rem' }}>
        <h4>{t('control.simulation')}</h4>
        <button
          onClick={() => runSimulation(60)}
          style={{
            width: '100%',
            padding: '0.75rem',
            marginBottom: '0.5rem',
            background: 'var(--accent-light)',
            border: 'none',
            borderRadius: '6px',
            color: 'white',
            cursor: 'pointer',
          }}
        >
          {t('control.runStep')}
        </button>
        <button
          onClick={resetTwin}
          style={{
            width: '100%',
            padding: '0.75rem',
            marginBottom: '0.5rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            color: 'var(--text)',
            cursor: 'pointer',
          }}
        >
          {t('control.reset')}
        </button>
      </div>
      
      <div className="control-group">
        <h4>{t('control.testScenarios')}</h4>
        <button
          onClick={() => applyFault('high_occupancy', { zoneId: 'zone-meeting-001', occupancy: 12 })}
          style={{
            width: '100%',
            padding: '0.5rem',
            marginBottom: '0.25rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            color: 'var(--text)',
            cursor: 'pointer',
            fontSize: '0.75rem',
          }}
        >
          {t('control.highOccupancy')}
        </button>
        <button
          onClick={() => applyFault('filter_loading', { filterId: 'filter-ahu-001', loading: 0.8 })}
          style={{
            width: '100%',
            padding: '0.5rem',
            marginBottom: '0.25rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            color: 'var(--text)',
            cursor: 'pointer',
            fontSize: '0.75rem',
          }}
        >
          {t('control.filterLoading')}
        </button>
      </div>
    </div>
  );
}

export default ControlPanel;
