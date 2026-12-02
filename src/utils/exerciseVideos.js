const EXERCISE_VIDEO_IDS = {
  'barbell bench press': 'XSza8hVTlmM',
  'push-up': '0pkjOk0EiAk',
  'lat pulldown': 'JGeRYIZdojU',
  'barbell row': 'qXrTDQG1oUQ',
  'overhead press': '5yWaNOvgFCM',
  'dumbbell curl': 'HnHuhf4hEWY',
  'tricep pushdown': 'RhkRr9eyOzQ',
  'back squat': 'QmZAiBqPvZw',
  'leg press': 'CLjNZgmKx5o',
  'romanian deadlift': '_Y0ExjMcT6Q',
  plank: 'Og6zTet9Mdg',
  'treadmill run': 'kIZYpPl-zm4',
  'bench press': 'SCVCLChPQFY',
  'incline dumbbell press': 'jMQA3XtJSgo',
  'chest fly': 'Hh7UC-I3k_U',
  'triceps pushdown': '-zLyUAo1gMw',
  'overhead triceps extension': 'zchYAGPwH8k',
  'seated row': 'TeFo51Q_Nsc',
  'one-arm dumbbell row': 'AH7opjBWGWw',
  'biceps curl': '6DeLZ6cbgWQ',
  'hammer curl': 'On2eca-C00E',
  squat: 'a_fb6Kz7FQg',
  'leg curl': 'LtTcXXgeRYo',
  'calf raise': 'LnWEIjIls-M',
  crunches: 'VIZX2Ru9qU8',
  'shoulder press': '5yWaNOvgFCM',
  'lateral raise': 'XPPfnSEATJA',
  'rear delt fly': 'iCbVhDNpG-Y',
  dips: 'o2qX3Zb5mvg',
  'incline bench press': 'SCVCLChPQFY',
  'cable fly': 'hhruLxo9yZU',
  'push-ups': '_l3ySVKYVJ8',
  'ez-bar curl': '-gSM-kqNlUw',
  'leg extension': '4ZDm5EbiFI8',
};

export const EXERCISE_VIDEO_OPTIONS = Object.entries(EXERCISE_VIDEO_IDS).map(([name, id]) => ({ name, id }));

export function getExerciseVideoId(name) {
  return EXERCISE_VIDEO_IDS[String(name || '').trim().toLowerCase()] || null;
}
