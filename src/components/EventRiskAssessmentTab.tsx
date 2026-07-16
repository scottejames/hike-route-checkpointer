import type { EventRecord, RiskAssessmentHazard } from '../lib/types';

interface EventRiskAssessmentTabProps {
  event: EventRecord;
  updateEvent: (patch: Partial<EventRecord>) => void;
}

export function EventRiskAssessmentTab({ event, updateEvent }: EventRiskAssessmentTabProps) {
  function updateRiskAssessment<K extends keyof EventRecord['riskAssessment']>(key: K, value: EventRecord['riskAssessment'][K]) {
    updateEvent({ riskAssessment: { ...event.riskAssessment, [key]: value } });
  }

  const hazards = event.riskAssessment.hazards;

  function setHazards(hazards: RiskAssessmentHazard[]) {
    updateRiskAssessment('hazards', hazards);
  }

  function updateHazard(index: number, patch: Partial<RiskAssessmentHazard>) {
    setHazards(hazards.map((hazard, hazardIndex) => (hazardIndex === index ? { ...hazard, ...patch } : hazard)));
  }

  function removeHazard(index: number) {
    setHazards(hazards.filter((_, hazardIndex) => hazardIndex !== index));
  }

  function addHazard() {
    setHazards([...hazards, { hazard: '', whoIsAtRisk: '', controls: '' }]);
  }

  return (
    <div className="tab-panel event-risk-assessment-tab">
      <label className="field-group" htmlFor="ra-title">
        <span>Title</span>
        <input id="ra-title" type="text" value={event.riskAssessment.title} onChange={(e) => updateRiskAssessment('title', e.target.value)} />
      </label>
      <label className="field-group" htmlFor="ra-assessed-by">
        <span>Assessed by</span>
        <input
          id="ra-assessed-by"
          type="text"
          value={event.riskAssessment.assessedBy}
          onChange={(e) => updateRiskAssessment('assessedBy', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="ra-date">
        <span>Date of risk assessment</span>
        <input
          id="ra-date"
          type="date"
          value={event.riskAssessment.dateOfRA}
          onChange={(e) => updateRiskAssessment('dateOfRA', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="ra-next-review">
        <span>Next review date</span>
        <input
          id="ra-next-review"
          type="date"
          value={event.riskAssessment.nextReviewDate}
          onChange={(e) => updateRiskAssessment('nextReviewDate', e.target.value)}
        />
      </label>
      <label className="field-group" htmlFor="ra-date-of-event">
        <span>Date of event</span>
        <input
          id="ra-date-of-event"
          type="date"
          value={event.riskAssessment.dateOfEvent}
          onChange={(e) => updateRiskAssessment('dateOfEvent', e.target.value)}
        />
      </label>
      <span>Hazards</span>
      {hazards.map((hazard, index) => (
        <div key={index} className="hazard-row">
          <input
            type="text"
            placeholder="Hazard"
            value={hazard.hazard}
            onChange={(e) => updateHazard(index, { hazard: e.target.value })}
          />
          <input
            type="text"
            placeholder="Who is at risk"
            value={hazard.whoIsAtRisk}
            onChange={(e) => updateHazard(index, { whoIsAtRisk: e.target.value })}
          />
          <input
            type="text"
            placeholder="Controls"
            value={hazard.controls}
            onChange={(e) => updateHazard(index, { controls: e.target.value })}
          />
          <button type="button" className="icon-button" aria-label={`Remove hazard ${index + 1}`} onClick={() => removeHazard(index)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" onClick={addHazard}>
        Add hazard
      </button>
    </div>
  );
}
