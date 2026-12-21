import positions from './directoryPositions.json';

// Keep the source position, person ID and team key intact.
const byTitle = new Map();
Object.values(positions).forEach(role => {
  byTitle.set(role.source, role);
  byTitle.set(role.FR, role);
});

export const translateDirectoryPosition = (position, language = 'FR') => {
  const role = byTitle.get(position);
  return role ? role[language] || role.FR : position;
};

const teams = {
  TZH: { FR: 'Team Zurich', EN: 'Team Zurich', DE: 'Team Zürich' },
  TSN: { FR: 'Team Sénégal', EN: 'Team Senegal', DE: 'Team Senegal' }
};

export const directoryTeam = (team, language = 'FR') => {
  const label = teams[team]?.[language] || teams[team]?.FR;
  return label ? label + ' (' + team + ')' : team;
};
