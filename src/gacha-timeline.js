export function getGachaPhases(progress) {
  return {
    charging: progress >= 350 / 2600,
    revealed: progress >= 950 / 2600,
    handoff: progress >= 2150 / 2600,
  };
}
