// Offline-mode strings and a few late additions (merged into GL_X; other languages fall back to English where missing).
(function () {
  const X = window.GL_X;
  const add = (l, o) => Object.assign(X[l] = X[l] || {}, o);
  add('en', {
    'warn2': (n, m) => ` Note: this protein is identical to the AlphaFold entry up to residue ${n} of ${m}; after that it is a different isoform (a different version of the same gene). Changes before residue ${n} are shown correctly.`,
    'tab-labs': 'Labs', 'tab-learn': 'Learn', 'h-learn': 'Learn: lessons, quizzes and your progress', 'h-labs': 'Labs: DNA, cells, families, populations and more', 'lab-choose': 'Choose a lab',
    'h-offline': 'Offline mode',
    'offline-intro': 'Genome Lab keeps what it fetches on this device, and ships structures and cancer data for its 10 built-in genes, so these work with no internet. New genes and new shape predictions need a connection once.',
    'o-on': 'Never use the internet (offline mode)',
    'o-clear': 'Clear saved downloads',
    'o-status': i => `${i.offline ? 'Offline mode is on.' : 'Online when needed.'} Built in: ${i.bundled} data files. Saved on this device: ${i.files} files, ${(i.bytes / 1048576).toFixed(1)} MB.`
  });
  add('es', {
    'warn2': (n, m) => ` Nota: esta proteína es idéntica a la entrada de AlphaFold hasta el residuo ${n} de ${m}; después es otra isoforma (otra versión del mismo gen). Los cambios antes del residuo ${n} se muestran bien.`,
    'tab-labs': 'Laboratorios', 'tab-learn': 'Aprender', 'h-learn': 'Aprender: lecciones, cuestionarios y tu progreso', 'h-labs': 'Laboratorios: ADN, células, familias, poblaciones y más', 'lab-choose': 'Elige un laboratorio',
    'h-offline': 'Modo sin conexión',
    'offline-intro': 'Genome Lab guarda en este dispositivo lo que descarga e incluye estructuras y datos de cáncer de sus 10 genes integrados, así que funcionan sin internet. Genes nuevos y predicciones de forma nuevas necesitan conexión una vez.',
    'o-on': 'No usar nunca internet (modo sin conexión)',
    'o-clear': 'Borrar descargas guardadas',
    'o-status': i => `${i.offline ? 'Modo sin conexión activado.' : 'Con conexión cuando haga falta.'} Incluidos: ${i.bundled} archivos. Guardados en este dispositivo: ${i.files} archivos, ${(i.bytes / 1048576).toFixed(1)} MB.`
  });
  add('fr', {
    'tab-labs': 'Labos', 'tab-learn': 'Apprendre', 'h-learn': 'Apprendre : leçons, quiz et votre progression', 'h-labs': 'Labos : ADN, cellules, familles, populations et plus', 'lab-choose': 'Choisissez un labo',
    'h-offline': 'Mode hors ligne',
    'offline-intro': 'Genome Lab garde sur cet appareil ce qu’il télécharge et inclut les structures et données de cancer de ses 10 gènes intégrés : ils fonctionnent sans internet. Les nouveaux gènes et prédictions de forme demandent une connexion une fois.',
    'o-on': 'Ne jamais utiliser internet (mode hors ligne)',
    'o-clear': 'Effacer les téléchargements',
    'o-status': i => `${i.offline ? 'Mode hors ligne activé.' : 'En ligne si nécessaire.'} Inclus : ${i.bundled} fichiers. Sur cet appareil : ${i.files} fichiers, ${(i.bytes / 1048576).toFixed(1)} Mo.`
  });
  add('pt', {
    'tab-labs': 'Laboratórios', 'tab-learn': 'Aprender', 'h-learn': 'Aprender: lições, questionários e o seu progresso', 'h-labs': 'Laboratórios: ADN, células, famílias, populações e mais', 'lab-choose': 'Escolha um laboratório',
    'h-offline': 'Modo offline',
    'offline-intro': 'O Genome Lab guarda neste dispositivo o que descarrega e inclui estruturas e dados de cancro dos seus 10 genes integrados, por isso funcionam sem internet. Genes novos e previsões de forma novas precisam de ligação uma vez.',
    'o-on': 'Nunca usar a internet (modo offline)',
    'o-clear': 'Apagar transferências guardadas',
    'o-status': i => `${i.offline ? 'Modo offline ativo.' : 'Online quando necessário.'} Incluídos: ${i.bundled} ficheiros. Neste dispositivo: ${i.files} ficheiros, ${(i.bytes / 1048576).toFixed(1)} MB.`
  });
})();
