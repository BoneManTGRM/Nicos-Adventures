export const titanFighters = ['cinderjaw', 'frostfang', 'voidveil'];
export const fighters = ['skullwing', 'nacho', 'gingerbread', ...titanFighters];
export const isFighter = value => fighters.includes(value);
