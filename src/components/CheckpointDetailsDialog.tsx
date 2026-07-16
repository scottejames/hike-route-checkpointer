import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useCheckpoints } from '../context/CheckpointsContext';
import { DEFAULT_CHECKPOINT_PLANNING, type CheckpointPlanningData, type CheckpointRecord, type StaffMember } from '../lib/types';

export interface CheckpointDetailsDialogHandle {
  open: (checkpointId: string) => void;
}

// HikeViewer-derived planning fields (see designs/hikeviewer-integration.md), edited
// as one form grouped by HikeViewer's own sub-object boundaries. Timing fields here
// are informational only — not fed into src/lib/schedule.ts, which keeps computing
// arrival/departure from Settings' target speed alone.
export const CheckpointDetailsDialog = forwardRef<CheckpointDetailsDialogHandle>(function CheckpointDetailsDialog(_props, ref) {
  const { checkpoints, updateCheckpointDetails } = useCheckpoints();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [checkpointId, setCheckpointId] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    open(id: string) {
      setCheckpointId(id);
      dialogRef.current?.showModal();
    },
  }));

  const checkpoint = checkpoints.find((item) => item.id === checkpointId);

  function update(patch: Partial<CheckpointRecord>) {
    if (!checkpointId) return;
    updateCheckpointDetails(checkpointId, patch);
  }

  function updatePlanning<K extends keyof CheckpointPlanningData>(key: K, value: CheckpointPlanningData[K]) {
    const planning = checkpoint?.planningJson ?? DEFAULT_CHECKPOINT_PLANNING;
    update({ planningJson: { ...planning, [key]: value } });
  }

  function updateSiteDetails<K extends keyof CheckpointPlanningData['siteDetails']>(key: K, value: string) {
    const planning = checkpoint?.planningJson ?? DEFAULT_CHECKPOINT_PLANNING;
    update({ planningJson: { ...planning, siteDetails: { ...planning.siteDetails, [key]: value } } });
  }

  function updateChallenge<K extends keyof CheckpointPlanningData['challenge']>(key: K, value: number) {
    const planning = checkpoint?.planningJson ?? DEFAULT_CHECKPOINT_PLANNING;
    update({ planningJson: { ...planning, challenge: { ...planning.challenge, [key]: value } } });
  }

  const staff = checkpoint?.staff ?? [];

  function setStaff(staff: StaffMember[]) {
    update({ staff });
  }

  function updateStaffMember(index: number, patch: Partial<StaffMember>) {
    setStaff(staff.map((member, memberIndex) => (memberIndex === index ? { ...member, ...patch } : member)));
  }

  function removeStaffMember(index: number) {
    setStaff(staff.filter((_, memberIndex) => memberIndex !== index));
  }

  function addStaffMember() {
    setStaff([...staff, { name: '', phone: '' }]);
  }

  const planning = checkpoint?.planningJson ?? DEFAULT_CHECKPOINT_PLANNING;

  return (
    <dialog ref={dialogRef} className="checkpoint-details-dialog">
      <header className="dialog-header">
        <h2>Checkpoint details</h2>
        <button type="button" className="icon-button" aria-label="Close checkpoint details" onClick={() => dialogRef.current?.close()}>
          ×
        </button>
      </header>
      {checkpoint && (
        <div className="tab-panel checkpoint-details-form">
          <label className="field-group" htmlFor="checkpoint-name">
            <span>Name</span>
            <input id="checkpoint-name" type="text" value={checkpoint.name ?? ''} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <label className="field-group" htmlFor="checkpoint-activity">
            <span>Activity</span>
            <input
              id="checkpoint-activity"
              type="text"
              value={checkpoint.activity ?? ''}
              onChange={(e) => update({ activity: e.target.value })}
            />
          </label>
          <label className="field-group" htmlFor="checkpoint-open-time">
            <span>Checkpoint open time</span>
            <input
              id="checkpoint-open-time"
              type="text"
              value={checkpoint.checkpointOpenTime ?? ''}
              onChange={(e) => update({ checkpointOpenTime: e.target.value })}
            />
          </label>
          <label className="field-group" htmlFor="checkpoint-w3w">
            <span>what3words</span>
            <input id="checkpoint-w3w" type="text" value={planning.what3words} onChange={(e) => updatePlanning('what3words', e.target.value)} />
          </label>

          <span>Staff</span>
          {staff.map((member, index) => (
            <div key={index} className="contact-role-row">
              <input type="text" placeholder="Name" value={member.name} onChange={(e) => updateStaffMember(index, { name: e.target.value })} />
              <input
                type="text"
                placeholder="Phone"
                value={member.phone}
                onChange={(e) => updateStaffMember(index, { phone: e.target.value })}
              />
              <button type="button" className="icon-button" aria-label={`Remove staff member ${index + 1}`} onClick={() => removeStaffMember(index)}>
                ×
              </button>
            </div>
          ))}
          <button type="button" onClick={addStaffMember}>
            Add staff member
          </button>

          <span>Site details</span>
          <label className="field-group" htmlFor="site-description">
            <span>Description</span>
            <textarea id="site-description" value={planning.siteDetails.description} onChange={(e) => updateSiteDetails('description', e.target.value)} />
          </label>
          <label className="field-group" htmlFor="site-landowner">
            <span>Landowner</span>
            <input id="site-landowner" type="text" value={planning.siteDetails.landowner} onChange={(e) => updateSiteDetails('landowner', e.target.value)} />
          </label>
          <label className="field-group" htmlFor="site-hazards">
            <span>Hazards</span>
            <textarea id="site-hazards" value={planning.siteDetails.hazards} onChange={(e) => updateSiteDetails('hazards', e.target.value)} />
          </label>
          <label className="field-group" htmlFor="site-persons-at-risk">
            <span>Persons at risk</span>
            <textarea
              id="site-persons-at-risk"
              value={planning.siteDetails.personsAtRisk}
              onChange={(e) => updateSiteDetails('personsAtRisk', e.target.value)}
            />
          </label>
          <label className="field-group" htmlFor="site-risk-controls">
            <span>Risk controls</span>
            <textarea
              id="site-risk-controls"
              value={planning.siteDetails.riskControls}
              onChange={(e) => updateSiteDetails('riskControls', e.target.value)}
            />
          </label>
          <label className="field-group" htmlFor="site-mitigation">
            <span>Mitigation</span>
            <textarea id="site-mitigation" value={planning.siteDetails.mitigation} onChange={(e) => updateSiteDetails('mitigation', e.target.value)} />
          </label>
          <label className="field-group" htmlFor="site-special-instructions">
            <span>Special instructions</span>
            <textarea
              id="site-special-instructions"
              value={planning.siteDetails.specialInstructions}
              onChange={(e) => updateSiteDetails('specialInstructions', e.target.value)}
            />
          </label>

          <span>Timing (informational — not used for ETA calculation)</span>
          <label className="field-group" htmlFor="timing-allowed">
            <span>Time allowed</span>
            <input id="timing-allowed" type="text" value={planning.timeAllowed} onChange={(e) => updatePlanning('timeAllowed', e.target.value)} />
          </label>
          <label className="field-group" htmlFor="timing-first-arrival">
            <span>First team arrival</span>
            <input
              id="timing-first-arrival"
              type="text"
              value={planning.firstTeamArrival}
              onChange={(e) => updatePlanning('firstTeamArrival', e.target.value)}
            />
          </label>
          <label className="field-group" htmlFor="timing-first-departure">
            <span>First team departure</span>
            <input
              id="timing-first-departure"
              type="text"
              value={planning.firstTeamDeparture}
              onChange={(e) => updatePlanning('firstTeamDeparture', e.target.value)}
            />
          </label>
          <label className="field-group" htmlFor="timing-slowest-leg">
            <span>Slowest team estimated leg time</span>
            <input
              id="timing-slowest-leg"
              type="text"
              value={planning.slowestTeamEstimatedLegTime}
              onChange={(e) => updatePlanning('slowestTeamEstimatedLegTime', e.target.value)}
            />
          </label>
          <label className="field-group" htmlFor="timing-last-arrival">
            <span>Last team arrival</span>
            <input
              id="timing-last-arrival"
              type="text"
              value={planning.lastTeamArrival}
              onChange={(e) => updatePlanning('lastTeamArrival', e.target.value)}
            />
          </label>
          <label className="field-group" htmlFor="timing-last-departure">
            <span>Last team departure</span>
            <input
              id="timing-last-departure"
              type="text"
              value={planning.lastTeamDeparture}
              onChange={(e) => updatePlanning('lastTeamDeparture', e.target.value)}
            />
          </label>

          <span>Challenge</span>
          <label className="field-group" htmlFor="challenge-max-points">
            <span>Max points</span>
            <input
              id="challenge-max-points"
              type="number"
              min="0"
              step="1"
              value={planning.challenge.maxPoints}
              onChange={(e) => updateChallenge('maxPoints', Number(e.target.value) || 0)}
            />
          </label>
          <label className="field-group" htmlFor="challenge-time-limit">
            <span>Time limit (minutes)</span>
            <input
              id="challenge-time-limit"
              type="number"
              min="0"
              step="1"
              value={planning.challenge.timeLimitMinutes}
              onChange={(e) => updateChallenge('timeLimitMinutes', Number(e.target.value) || 0)}
            />
          </label>
        </div>
      )}
      <div className="dialog-actions">
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
});
