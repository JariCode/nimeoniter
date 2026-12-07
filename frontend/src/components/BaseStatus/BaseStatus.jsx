import './BaseStatus.css';
import BaseWorld from '../BaseWorld/BaseWorld';

// onNewCycle: once the game is complete and its ending has been seen, the
// NEW CYCLE button takes the Build button's place (null hides it).
// onEnding: the game is complete and its ending is waiting — the ANSWER
// THE SIGNAL button starts it (as Build moves on to the next world), and the ark's
// star in the world pulses, bigger (null hides it).
// arkLanded: the ending has been seen — the ark's star is gone from the sky.
function BaseStatus({ stageKey, buildStages, nextStage, resources, level, canBuild, onBuild, justBuilt, hiddenKey, onNewCycle, onEnding, arkLanded = false }) {
  return (
    <div className="base-status">
      <h2 className="base-status-title">YOUR WORLD</h2>

      <BaseWorld stageKey={stageKey} buildStages={buildStages} justBuilt={justBuilt} hiddenKey={hiddenKey} arkLanded={arkLanded} arkCalling={!!onEnding} />

      {nextStage ? (
        <div className="base-build">
          <div className="base-build-header">
            <span className="base-build-label">NEXT: {nextStage.name}</span>
          </div>

          <div className="base-build-cost">
            {nextStage.cost.wood > 0 && (
              <span className={resources.wood >= nextStage.cost.wood ? 'cost-ok' : 'cost-missing'}>
                🪵 {resources.wood}/{nextStage.cost.wood}
              </span>
            )}
            {nextStage.cost.stone > 0 && (
              <span className={resources.stone >= nextStage.cost.stone ? 'cost-ok' : 'cost-missing'}>
                🪨 {resources.stone}/{nextStage.cost.stone}
              </span>
            )}
            {nextStage.cost.food > 0 && (
              <span className={resources.food >= nextStage.cost.food ? 'cost-ok' : 'cost-missing'}>
                🍖 {resources.food}/{nextStage.cost.food}
              </span>
            )}
          </div>

          <button
            className="base-build-button"
            onClick={onBuild}
            disabled={!canBuild}
          >
            {canBuild
              ? `BUILD ${nextStage.name}`
              : level < nextStage.requiredLevel
              ? `REACH LEVEL ${nextStage.requiredLevel} TO BUILD`
              : 'NOT ENOUGH RESOURCES'}
          </button>
        </div>
      ) : (
        <>
          <p className="base-build-complete">Your base is fully built.</p>
          {onEnding && (
            <div className="base-build">
              <div className="base-build-header">
                <span className="base-build-label">NEXT: THE SIGNAL</span>
              </div>
              <button className="base-build-button base-build-button--call" data-testid="base-answer-signal" onClick={onEnding}>
                ANSWER THE SIGNAL
              </button>
            </div>
          )}
          {onNewCycle && (
            <div className="base-build">
              <button className="base-build-button" data-testid="base-new-cycle" onClick={onNewCycle}>
                NEW CYCLE
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default BaseStatus;