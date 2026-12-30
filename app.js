(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);

  /* ============================================================
     DADOS
     ============================================================ */
  const MUSCLE = {
    peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps',
    quadriceps: 'Quadríceps', posterior: 'Posterior', gluteos: 'Glúteos', panturrilha: 'Panturrilha',
    core: 'Abdômen', mobilidade: 'Mobilidade', cardio: 'Cardio',
  };
  const VOLUME_MUSCLES = ['peito', 'costas', 'ombros', 'biceps', 'triceps', 'quadriceps', 'posterior', 'gluteos', 'panturrilha', 'core'];

  // c = composto · i = isolado
  const EX = {
    peito: { c: ['Supino reto com barra', 'Supino inclinado com halteres', 'Supino reto com halteres', 'Supino declinado', 'Flexão de braço com carga'], i: ['Crucifixo com halteres', 'Crossover na polia', 'Voador peitoral', 'Crucifixo inclinado'] },
    costas: { c: ['Barra fixa', 'Remada curvada', 'Puxada alta', 'Puxada na máquina', 'Remada baixa sentada', 'Remada unilateral com halter', 'Remada cavalinho'], i: ['Hiperextensão', 'Puxada com braço reto', 'Pulôver na polia'] },
    ombros: { c: ['Desenvolvimento com barra', 'Desenvolvimento com halteres', 'Desenvolvimento Arnold'], i: ['Elevação lateral', 'Elevação frontal', 'Remada alta', 'Elevação lateral no cabo', 'Crucifixo inverso', 'Puxada na face'] },
    biceps: { c: ['Barra fixa supinada'], i: ['Rosca direta', 'Rosca alternada', 'Martelo', 'Rosca 21', 'Rosca scott', 'Rosca inclinada'] },
    triceps: { c: ['Paralelas', 'Supino fechado'], i: ['Tríceps na polia', 'Tríceps testa', 'Tríceps francês', 'Tríceps coice'] },
    quadriceps: { c: ['Agachamento', 'Leg press', 'Afundo', 'Agachamento hack', 'Agachamento frontal', 'Afundo búlgaro'], i: ['Cadeira extensora', 'Passada andando', 'Agachamento sissy'] },
    posterior: { c: ['Levantamento terra romeno', 'Stiff com halteres', 'Bom dia'], i: ['Cadeira flexora', 'Mesa flexora', 'Flexora unilateral'] },
    gluteos: { c: ['Elevação pélvica', 'Agachamento sumô', 'Levantamento terra sumô'], i: ['Máquina abdutora', 'Cadeira abdutora', 'Glúteo no cabo', 'Ponte unilateral'] },
    panturrilha: { c: [], i: ['Panturrilha em pé', 'Panturrilha sentado', 'Panturrilha no leg press'] },
    core: { c: [], i: ['Abdominal supra', 'Prancha', 'Elevação de pernas', 'Roda abdominal', 'Pressão Pallof', 'Abdominal no cabo'] },
  };

  const EX_INFO = {
    // Peito
    'Supino reto com barra': { en: 'Barbell bench press', muscles: 'Peitoral maior · Deltoide anterior · Tríceps', detail: 'Empurre horizontal clássico com barra para força e massa geral do peitoral.' },
    'Supino inclinado com halteres': { en: 'Incline dumbbell press', muscles: 'Peitoral clavicular (superior) · Deltoide anterior', detail: 'Banco inclinado enfatiza a porção superior do peito com maior amplitude articular.' },
    'Supino reto com halteres': { en: 'Dumbbell bench press', muscles: 'Peitoral maior · Estabilizadores do ombro · Tríceps', detail: 'Permite convergência natural dos braços e trabalho simétrico entre os lados.' },
    'Supino declinado': { en: 'Decline bench press', muscles: 'Peitoral inferior · Tríceps', detail: 'Ângulo declinado reduz sobrecarga nos ombros e enfatiza as fibras inferiores do peito.' },
    'Flexão de braço com carga': { en: 'Weighted push-up', muscles: 'Peitoral · Tríceps · Core', detail: 'Empurre em cadeia cinética fechada com escápulas livres e ativação contínua do core.' },
    'Crucifixo com halteres': { en: 'Dumbbell fly', muscles: 'Peitoral maior', detail: 'Adução horizontal ampla com foco em alongamento máximo do peitoral.' },
    'Crossover na polia': { en: 'Cable crossover', muscles: 'Peitoral maior · Peitoral inferior', detail: 'Tensão constante nos cabos do início ao pico de contração no centro do corpo.' },
    'Voador peitoral': { en: 'Pec deck fly', muscles: 'Peitoral maior', detail: 'Isolamento guiado que mantém tensão uniforme na adução horizontal dos braços.' },
    'Crucifixo inclinado': { en: 'Incline dumbbell fly', muscles: 'Peitoral superior', detail: 'Isolamento em banco inclinado para alongar e contrair a porção clavicular do peito.' },

    // Costas
    'Barra fixa': { en: 'Pull-up', muscles: 'Latíssimo do dorso · Redondo maior · Bíceps', detail: 'Exercício focado no músculo latíssimo do dorso com tração vertical do peso corporal.' },
    'Puxada na máquina': { en: 'Machine pulldown', muscles: 'Latíssimo do dorso · Bíceps', detail: 'Trabalha latíssimo do dorso e bíceps em alavanca guiada com trajetória convergente.' },
    'Remada curvada': { en: 'Bent-over row', muscles: 'Trapézio · Romboides · Lombar', detail: 'Envolve trapézio, romboides, latíssimo e sustentação isométrica da região lombar.' },
    'Puxada alta': { en: 'Lat pulldown', muscles: 'Latíssimo do dorso · Redondo maior · Bíceps', detail: 'Tração vertical na polia para o desenvolvimento completo da largura dos músculos das costas.' },
    'Hiperextensão': { en: 'Back extension', muscles: 'Lombar (eretores) · Glúteos · Isquiotibiais', detail: 'Fortalece a região lombar e a cadeia posterior por meio da extensão controlada do tronco.' },
    'Remada baixa sentada': { en: 'Seated cable row', muscles: 'Romboides · Trapézio médio · Latíssimo', detail: 'Tração horizontal na polia baixa focando espessura dorsal e retração escapular.' },
    'Remada unilateral com halter': { en: 'Single-arm row', muscles: 'Latíssimo do dorso · Romboides · Abdômen', detail: 'Trabalho unilateral apoiado no banco que corrige assimetrias e aumenta a amplitude.' },
    'Remada cavalinho': { en: 'T-bar row', muscles: 'Trapézio · Romboides · Latíssimo', detail: 'Remada em alavanca fixa ideal para construir densidade e força na porção média das costas.' },
    'Puxada com braço reto': { en: 'Straight-arm pulldown', muscles: 'Latíssimo do dorso · Serrátil', detail: 'Isolamento do latíssimo com braços estendidos, eliminando a participação do bíceps.' },
    'Pulôver na polia': { en: 'Cable pullover', muscles: 'Latíssimo do dorso · Peitoral · Serrátil', detail: 'Extensão de ombro com tensão contínua para expansão torácica e ativação dorsal.' },

    // Ombros
    'Desenvolvimento com barra': { en: 'Overhead press', muscles: 'Deltoides · Tríceps · Abdômen', detail: 'Trabalha os deltoides de forma global, com ênfase anterior e média, além dos tríceps.' },
    'Desenvolvimento com halteres': { en: 'Dumbbell shoulder press', muscles: 'Deltoide anterior · Deltoide lateral · Tríceps', detail: 'Movimento independente dos braços que exige maior controle e amplitude acima da cabeça.' },
    'Desenvolvimento Arnold': { en: 'Arnold press', muscles: 'Deltoide anterior · Deltoide lateral', detail: 'Rotação progressiva dos punhos durante o desenvolvimento para recrutar múltiplas cabeças.' },
    'Elevação lateral': { en: 'Lateral raise', muscles: 'Deltoide lateral', detail: 'Isolamento para os deltoides laterais, ampliando a largura visual dos ombros.' },
    'Elevação frontal': { en: 'Front raise', muscles: 'Deltoide anterior', detail: 'Alveja os deltoides anteriores por meio da elevação frontal controlada.' },
    'Remada alta': { en: 'Upright row', muscles: 'Deltoides · Trapézio superior', detail: 'Envolve deltoides laterais e trapézio na tração vertical até a linha do peito.' },
    'Elevação lateral no cabo': { en: 'Cable lateral raise', muscles: 'Deltoide lateral', detail: 'Polia baixa mantém resistência constante logo no início do movimento de abdução.' },
    'Crucifixo inverso': { en: 'Reverse fly', muscles: 'Deltoide posterior · Romboides', detail: 'Isolamento da porção posterior dos ombros para equilíbrio postural e volume 3D.' },
    'Puxada na face': { en: 'Face pull', muscles: 'Deltoide posterior · Manguito rotador · Trapézio', detail: 'Puxada com rotação externa que fortalece deltoides posteriores e saúde dos ombros.' },

    // Bíceps
    'Barra fixa supinada': { en: 'Chin-up', muscles: 'Bíceps braquial · Latíssimo do dorso', detail: 'Pegada supinada coloca grande alavanca mecânica sobre o bíceps durante a puxada.' },
    'Rosca direta': { en: 'Barbell curl', muscles: 'Bíceps braquial', detail: 'Concentra-se no bíceps braquial com barra e cotovelos estabilizados junto ao tronco.' },
    'Rosca alternada': { en: 'Alternating curl', muscles: 'Bíceps braquial · Antebraço', detail: 'Trabalha os bíceps individualmente com rotação completa do punho em supinação.' },
    'Martelo': { en: 'Hammer curl', muscles: 'Bíceps · Braquial · Braquiorradial', detail: 'Pegada neutra que envolve o bíceps braquial, o braquial profundo e os antebraços.' },
    'Rosca 21': { en: '21s bicep curl', muscles: 'Bíceps braquial', detail: 'Variação intensiva de rosca direta: 7 reps na metade inferior, 7 na superior e 7 completas.' },
    'Rosca scott': { en: 'Preacher curl', muscles: 'Bíceps braquial (cabeça curta)', detail: 'Apoio inclinado impede impulsos do tronco e maximiza tensão no início da flexão.' },
    'Rosca inclinada': { en: 'Incline dumbbell curl', muscles: 'Bíceps braquial (cabeça longa)', detail: 'Braços atrás da linha do corpo colocam a cabeça longa do bíceps em alongamento máximo.' },

    // Tríceps
    'Paralelas': { en: 'Parallel bar dips', muscles: 'Tríceps · Peitorais · Deltoide anterior', detail: 'Envolve tríceps e peitorais inferiores em movimento composto com peso corporal ou carga.' },
    'Supino fechado': { en: 'Close-grip bench press', muscles: 'Tríceps · Peitoral interno', detail: 'Trabalha tríceps e peitorais internos com pegada estreita e cotovelos próximos ao corpo.' },
    'Tríceps na polia': { en: 'Cable triceps pushdown', muscles: 'Tríceps braquial', detail: 'Isolamento para os tríceps na polia alta com extensão completa dos cotovelos.' },
    'Tríceps testa': { en: 'Skullcrusher', muscles: 'Tríceps braquial (cabeça longa e lateral)', detail: 'Flexão e extensão de cotovelos deitado com grande alongamento da cabeça longa.' },
    'Tríceps francês': { en: 'Overhead triceps extension', muscles: 'Tríceps braquial (cabeça longa)', detail: 'Braços elevados acima da cabeça alongam profundamente a porção longa do tríceps.' },
    'Tríceps coice': { en: 'Triceps kickback', muscles: 'Tríceps braquial (cabeça lateral)', detail: 'Isolamento focado no pico de contração do tríceps com o braço paralelo ao solo.' },

    // Quadríceps & Pernas
    'Agachamento': { en: 'Squat', muscles: 'Quadríceps · Isquiotibiais · Glúteos', detail: 'Trabalha quadríceps, isquiotibiais e glúteos com alta ativação de todo o membro inferior.' },
    'Leg press': { en: 'Leg press', muscles: 'Quadríceps · Glúteos · Isquiotibiais', detail: 'Foca em quadríceps, glúteos e isquiotibiais com apoio de costas e carga progressiva.' },
    'Afundo': { en: 'Lunge', muscles: 'Quadríceps · Glúteos · Isquiotibiais', detail: 'Ativa quadríceps, glúteos e isquiotibiais em padrão unilateral funcional.' },
    'Agachamento hack': { en: 'Hack squat', muscles: 'Quadríceps · Glúteos', detail: 'Agachamento guiado com apoio dorsal que permite grande flexão de joelhos para quadríceps.' },
    'Agachamento frontal': { en: 'Front squat', muscles: 'Quadríceps · Abdômen · Eretores torácicos', detail: 'Barra apoiada nos ombros mantém o tronco mais vertical e aumenta a ênfase nos quadríceps.' },
    'Afundo búlgaro': { en: 'Bulgarian split squat', muscles: 'Quadríceps · Glúteos', detail: 'Pé traseiro elevado concentra quase toda a carga na perna da frente em grande amplitude.' },
    'Cadeira extensora': { en: 'Leg extension', muscles: 'Quadríceps', detail: 'Isolamento direto para o quadríceps, especialmente o reto femoral, na extensão dos joelhos.' },
    'Passada andando': { en: 'Walking lunge', muscles: 'Quadríceps · Glúteos · Posterior', detail: 'Passadas dinâmicas contínuas que desafiam força unilateral, coordenação e resistência.' },
    'Agachamento sissy': { en: 'Sissy squat', muscles: 'Quadríceps (reto femoral)', detail: 'Projeção dos joelhos à frente com tronco alinhado gera alongamento extremo no quadríceps.' },

    // Posterior
    'Levantamento terra romeno': { en: 'Romanian deadlift', muscles: 'Isquiotibiais · Glúteos · Lombar', detail: 'Dobradiça de quadril com joelhos semirrígidos para máximo alongamento dos isquiotibiais.' },
    'Stiff com halteres': { en: 'Stiff-leg deadlift', muscles: 'Isquiotibiais · Glúteos · Lombar', detail: 'Joelhos quase estendidos acentuam a tensão na porção proximal dos posteriores da coxa.' },
    'Bom dia': { en: 'Good morning', muscles: 'Isquiotibiais · Lombar · Glúteos', detail: 'Flexão de quadril com barra nas costas fortalecendo toda a cadeia posterior.' },
    'Cadeira flexora': { en: 'Seated leg curl', muscles: 'Isquiotibiais', detail: 'Isolamento para os isquiotibiais sentado; a flexão do quadril aumenta o pré-alongamento.' },
    'Mesa flexora': { en: 'Lying leg curl', muscles: 'Isquiotibiais · Panturrilha', detail: 'Flexão de joelhos em decúbito ventral, enfatizando a contração em extensão de quadril.' },
    'Flexora unilateral': { en: 'Single-leg curl', muscles: 'Isquiotibiais', detail: 'Trabalho isolado de uma perna por vez para corrigir desequilíbrios entre os lados.' },

    // Glúteos
    'Agachamento sumô': { en: 'Sumo squat', muscles: 'Glúteos · Adutores · Quadríceps', detail: 'Base afastada com pés abertos ativa intensamente os glúteos e os adutores da coxa.' },
    'Elevação pélvica': { en: 'Hip thrust', muscles: 'Glúteo máximo · Isquiotibiais', detail: 'Fortalece os glúteos com pico máximo de ativação na extensão horizontal do quadril.' },
    'Levantamento terra sumô': { en: 'Sumo deadlift', muscles: 'Glúteos · Adutores · Quadríceps · Lombar', detail: 'Puxada do solo com base aberta e tronco mais vertical, reduzindo o braço de alavanca lombar.' },
    'Máquina abdutora': { en: 'Abductor machine', muscles: 'Glúteo médio · Glúteo mínimo', detail: 'Trabalha os glúteos médios por meio da abdução lateral controlada do quadril.' },
    'Cadeira abdutora': { en: 'Seated hip abductor', muscles: 'Glúteos · Estabilizadores do quadril', detail: 'Envolve glúteos médios e máximos na abertura das pernas (variação adutora foca adutores).' },
    'Glúteo no cabo': { en: 'Cable glute kickback', muscles: 'Glúteo máximo', detail: 'Extensão de quadril na polia baixa para isolamento e definição dos glúteos.' },
    'Ponte unilateral': { en: 'Single-leg glute bridge', muscles: 'Glúteos · Isquiotibiais · Core', detail: 'Elevação do quadril com apoio em um pé só, evitando compensações rotacionais.' },

    // Panturrilha
    'Panturrilha em pé': { en: 'Standing calf raise', muscles: 'Gastrocnêmio · Sóleo', detail: 'Trabalha os músculos da panturrilha com joelhos estendidos e pausa no alongamento.' },
    'Panturrilha sentado': { en: 'Seated calf raise', muscles: 'Sóleo', detail: 'Joelhos flexionados direcionam a ênfase para o músculo sóleo, abaixo do gastrocnêmio.' },
    'Panturrilha no leg press': { en: 'Leg press calf raise', muscles: 'Gastrocnêmio · Sóleo', detail: 'Flexão plantar na plataforma com excelente estabilidade para progressão de carga.' },

    // Abdômen / Core
    'Abdominal supra': { en: 'Crunch', muscles: 'Reto abdominal (superior)', detail: 'Trabalha a parte superior do abdômen por meio da flexão controlada da coluna torácica.' },
    'Prancha': { en: 'Plank', muscles: 'Centro do corpo · Transverso · Reto abdominal · Lombar', detail: 'Fortalece o centro do corpo de forma isométrica, estabilizando pelve, coluna e escápulas.' },
    'Elevação de pernas': { en: 'Leg raise', muscles: 'Reto abdominal (inferior) · Flexores do quadril', detail: 'Envolve os músculos inferiores do abdômen com retroversão pélvica na subida das pernas.' },
    'Roda abdominal': { en: 'Ab wheel rollout', muscles: 'Reto abdominal · Centro · Latíssimo', detail: 'Antiextensão intensa que exige controle de todo o abdômen e estabilização lombar.' },
    'Pressão Pallof': { en: 'Pallof press', muscles: 'Oblíquos · Transverso · Abdômen', detail: 'Exercício antirrotação no cabo lateral para estabilidade profunda da coluna.' },
    'Abdominal no cabo': { en: 'Cable crunch', muscles: 'Reto abdominal', detail: 'Flexão de tronco ajoelhado sob carga progressiva na polia alta.' },

    // Recuperação
    'Caminhada inclinada': { en: 'Incline walk', muscles: 'Sistema cardiovascular · Glúteos · Panturrilha', detail: 'Cardio leve em baixa zona cardíaca para acelerar a recuperação sem desgaste articular.' },
    'Mobilidade de quadril 90/90': { en: '90/90 hip mobility', muscles: 'Rotadores internos e externos do quadril', detail: 'Melhora a amplitude articular do quadril para agachamentos e levantamentos mais profundos.' },
    'Rotação torácica': { en: 'Thoracic rotation', muscles: 'Coluna torácica · Escápulas', detail: 'Restaura mobilidade da parte alta das costas, protegendo lombar e ombros.' },
    'Alongamento de posterior': { en: 'Hamstring stretch', muscles: 'Isquiotibiais · Lombar', detail: 'Alívio de tensão acumulada na cadeia posterior com respiração lenta.' },
    'Respiração diafragmática': { en: 'Diaphragmatic breathing', muscles: 'Diafragma · Sistema nervoso autônomo', detail: 'Reduz o estresse simpático e favorece a recuperação pós-semana de treinos.' },
  };

  const GH_RAW = Array.isArray(window.FREE_EXERCISE_DB) ? window.FREE_EXERCISE_DB : [];
  const GH_BY_NAME = new Map(GH_RAW.map(e => [e.name, e]));
  const GH_BY_MUSCLE = GH_RAW.reduce((acc, e) => {
    (acc[e.muscle] || (acc[e.muscle] = { c: [], i: [] }))[e.type].push(e);
    return acc;
  }, {});
  const LEVEL_PT = { beginner: 'Iniciante', intermediate: 'Intermediário', expert: 'Avançado' };

  function getInfo(name, muscleKey, exObj) {
    if (EX_INFO[name]) return EX_INFO[name];
    const g = exObj?.steps ? exObj : GH_BY_NAME.get(name);
    if (g) {
      return {
        muscles: g.muscles || MUSCLE[muscleKey] || '',
        detail: g.detail || `${g.equip} · ${g.cat || ''}`,
        equip: g.equip,
        level: LEVEL_PT[g.level] || g.level,
        cat: g.cat,
        orig: g.orig,
        steps: g.steps || [],
        fromGithub: true,
      };
    }
    return { muscles: MUSCLE[muscleKey] || '', detail: '' };
  }

  const SESS = {
    fullA: { name: 'Corpo Inteiro A', tag: 'Corpo inteiro', slots: ['quadriceps:c', 'peito:c', 'costas:c', 'posterior:c', 'ombros:i', 'biceps:i', 'core:i'] },
    fullB: { name: 'Corpo Inteiro B', tag: 'Corpo inteiro', slots: ['posterior:c', 'costas:c', 'ombros:c', 'quadriceps:c', 'peito:i', 'triceps:i', 'panturrilha:i'] },
    fullC: { name: 'Corpo Inteiro C', tag: 'Corpo inteiro', slots: ['quadriceps:c', 'peito:c', 'costas:c', 'gluteos:c', 'ombros:i', 'triceps:i', 'core:i'] },
    push: { name: 'Empurrar', tag: 'Peito · Ombros · Tríceps', slots: ['peito:c', 'ombros:c', 'peito:c', 'ombros:i', 'peito:i', 'triceps:i', 'triceps:i'] },
    pull: { name: 'Puxar', tag: 'Costas · Bíceps', slots: ['costas:c', 'costas:c', 'costas:c', 'ombros:i', 'costas:i', 'biceps:i', 'biceps:i'] },
    legs: { name: 'Pernas', tag: 'Pernas · Glúteos', slots: ['quadriceps:c', 'posterior:c', 'quadriceps:c', 'gluteos:c', 'quadriceps:i', 'posterior:i', 'panturrilha:i'] },
    upper: { name: 'Superiores', tag: 'Membros superiores', slots: ['peito:c', 'costas:c', 'ombros:c', 'costas:c', 'peito:i', 'biceps:i', 'triceps:i'] },
    lower: { name: 'Inferiores', tag: 'Membros inferiores', slots: ['quadriceps:c', 'posterior:c', 'gluteos:c', 'quadriceps:i', 'posterior:i', 'panturrilha:i', 'core:i'] },
    chestTri: { name: 'Peito & Tríceps', tag: 'Empurrar', slots: ['peito:c', 'peito:c', 'peito:c', 'peito:i', 'triceps:c', 'triceps:i', 'triceps:i'] },
    backBi: { name: 'Costas & Bíceps', tag: 'Puxar', slots: ['costas:c', 'costas:c', 'costas:c', 'costas:i', 'biceps:i', 'biceps:i', 'biceps:i'] },
    shoulders: { name: 'Ombros & Abdômen', tag: 'Deltoides · Abdômen', slots: ['ombros:c', 'ombros:i', 'ombros:i', 'ombros:i', 'core:i', 'core:i'] },
    chest: { name: 'Peito', tag: 'Dia de peito, claro', slots: ['peito:c', 'peito:c', 'peito:c', 'peito:i', 'peito:i'] },
    back: { name: 'Costas', tag: 'Largura & espessura', slots: ['costas:c', 'costas:c', 'costas:c', 'costas:c', 'costas:i'] },
    legsBro: { name: 'Pernas', tag: 'O dia que ninguém pula', slots: ['quadriceps:c', 'posterior:c', 'quadriceps:c', 'gluteos:c', 'quadriceps:i', 'posterior:i', 'panturrilha:i'] },
    shouldersBro: { name: 'Ombros', tag: 'Deltoides completos', slots: ['ombros:c', 'ombros:c', 'ombros:i', 'ombros:i', 'ombros:i', 'core:i'] },
    arms: { name: 'Braços', tag: 'Bíceps · Tríceps', slots: ['triceps:c', 'biceps:i', 'triceps:i', 'biceps:i', 'triceps:i', 'biceps:i'] },
    chestBack: { name: 'Peito & Costas', tag: 'Antagonistas', slots: ['peito:c', 'costas:c', 'peito:c', 'costas:c', 'peito:i', 'costas:i'] },
    shouldersArms: { name: 'Ombros & Braços', tag: 'Deltoides · Bíceps · Tríceps', slots: ['ombros:c', 'ombros:i', 'triceps:c', 'biceps:i', 'triceps:i', 'biceps:i', 'ombros:i'] },
    // Feminino
    fullFemA: { name: 'Corpo Inteiro · Glúteos', tag: 'Glúteos · Postura · Abdômen', slots: ['gluteos:c', 'quadriceps:c', 'costas:c', 'posterior:i', 'gluteos:i', 'ombros:i', 'core:i'] },
    fullFemB: { name: 'Corpo Inteiro · Pernas', tag: 'Pernas · Costas · Glúteos', slots: ['quadriceps:c', 'posterior:c', 'costas:c', 'gluteos:c', 'ombros:i', 'gluteos:i', 'panturrilha:i'] },
    lowerGlute: { name: 'Glúteos & Posterior', tag: 'Cadeia posterior · Quadril', slots: ['gluteos:c', 'posterior:c', 'gluteos:c', 'posterior:i', 'gluteos:i', 'gluteos:i', 'panturrilha:i'] },
    lowerQuad: { name: 'Quadríceps & Glúteos', tag: 'Coxas · Glúteos · Panturrilha', slots: ['quadriceps:c', 'quadriceps:c', 'gluteos:c', 'quadriceps:i', 'gluteos:i', 'panturrilha:i', 'core:i'] },
    upperFem: { name: 'Superiores & Postura', tag: 'Costas · Ombros · Braços · Abdômen', slots: ['costas:c', 'ombros:c', 'costas:c', 'ombros:i', 'peito:c', 'triceps:i', 'biceps:i'] },
    gluteCore: { name: 'Glúteos & Abdômen', tag: 'Glúteos isolados · Abdômen', slots: ['gluteos:c', 'gluteos:c', 'gluteos:i', 'gluteos:i', 'posterior:i', 'core:i', 'core:i'] },

    // Idoso
    seniorA: { name: 'Funcional Suave A', tag: 'Mobilidade · Força segura', slots: ['quadriceps:c', 'costas:c', 'peito:c', 'gluteos:i', 'ombros:i', 'core:i'] },
    seniorB: { name: 'Funcional Suave B', tag: 'Equilíbrio · Postura · Abdômen', slots: ['posterior:i', 'costas:c', 'ombros:c', 'quadriceps:i', 'panturrilha:i', 'core:i'] },
    seniorC: { name: 'Funcional Suave C', tag: 'Vitalidade · Corpo inteiro', slots: ['gluteos:c', 'peito:i', 'costas:i', 'quadriceps:c', 'ombros:i', 'core:i'] },
    seniorUpper: { name: 'Superiores & Postura', tag: 'Costas · Ombros · Peito · Abdômen', slots: ['costas:c', 'peito:c', 'ombros:c', 'costas:i', 'biceps:i', 'triceps:i'] },
    seniorLower: { name: 'Pernas & Equilíbrio', tag: 'Força articular · Panturrilha', slots: ['quadriceps:c', 'posterior:i', 'gluteos:i', 'quadriceps:i', 'panturrilha:i', 'core:i'] },

    // Marombeixo sem limites
    beastFull: { name: 'Corpo Inteiro Extremo', tag: 'Compostos pesados · Alta densidade', slots: ['quadriceps:c', 'peito:c', 'costas:c', 'posterior:c', 'ombros:c', 'gluteos:c', 'biceps:i', 'triceps:i', 'core:i'] },
    beastUpper: { name: 'Superiores Extremo', tag: 'Peito · Costas · Ombros · Braços', slots: ['peito:c', 'costas:c', 'peito:c', 'costas:c', 'ombros:c', 'ombros:i', 'biceps:i', 'triceps:i', 'core:i'] },
    beastLower: { name: 'Inferiores Brutal', tag: 'Quadríceps · Posterior · Glúteos', slots: ['quadriceps:c', 'posterior:c', 'quadriceps:c', 'gluteos:c', 'quadriceps:i', 'posterior:i', 'gluteos:i', 'panturrilha:i', 'core:i'] },
    beastPush: { name: 'Empurrar Sem Freio', tag: 'Peito · Ombros · Tríceps · Série descendente', slots: ['peito:c', 'peito:c', 'ombros:c', 'peito:i', 'ombros:i', 'ombros:i', 'triceps:c', 'triceps:i', 'triceps:i'] },
    beastPull: { name: 'Puxar Monstro', tag: 'Costas · Posterior · Bíceps · Pausa-descanso', slots: ['costas:c', 'costas:c', 'costas:c', 'costas:i', 'ombros:i', 'biceps:i', 'biceps:i', 'biceps:i', 'core:i'] },
    beastLegs: { name: 'Pernas Sem Limites', tag: 'Volume máximo · Até travar', slots: ['quadriceps:c', 'posterior:c', 'quadriceps:c', 'gluteos:c', 'quadriceps:i', 'posterior:i', 'gluteos:i', 'panturrilha:i', 'panturrilha:i'] },
    beastChest: { name: 'Peito & Abdômen Massivo', tag: 'Peitoral completo · Abdômen', slots: ['peito:c', 'peito:c', 'peito:c', 'peito:i', 'peito:i', 'peito:i', 'core:i', 'core:i'] },
    beastBack: { name: 'Costas & Lombar', tag: 'Largura · Densidade · Trapézio', slots: ['costas:c', 'costas:c', 'costas:c', 'costas:c', 'costas:i', 'costas:i', 'ombros:i', 'core:i'] },
    beastShoulders: { name: 'Ombros & Trapézio', tag: 'Deltoides completos · Abdômen', slots: ['ombros:c', 'ombros:c', 'ombros:i', 'ombros:i', 'ombros:i', 'ombros:i', 'core:i', 'core:i'] },
    beastArms: { name: 'Braços Conjugados', tag: 'Bíceps · Tríceps · Congestão máxima', slots: ['triceps:c', 'biceps:i', 'triceps:i', 'biceps:i', 'triceps:i', 'biceps:i', 'triceps:i', 'biceps:i'] },
    beastWeak: { name: 'Pontos Fracos & Abdômen', tag: 'Ombros · Braços · Panturrilha · Abdômen', slots: ['ombros:i', 'ombros:i', 'biceps:i', 'triceps:i', 'panturrilha:i', 'core:i', 'core:i', 'core:i'] },

    recovery: {
      name: 'Recuperação ativa', tag: 'Mobilidade · Aeróbio leve',
      fixed: [
        { name: 'Caminhada inclinada', muscle: 'cardio', type: 'c', sets: 1, reps: '20 min', rest: 60, work: 1200 },
        { name: 'Mobilidade de quadril 90/90', muscle: 'mobilidade', type: 'i', sets: 3, reps: '60 s', rest: 20, work: 60 },
        { name: 'Rotação torácica', muscle: 'mobilidade', type: 'i', sets: 3, reps: '10 /lado', rest: 20, work: 45 },
        { name: 'Alongamento de posterior', muscle: 'mobilidade', type: 'i', sets: 3, reps: '45 s', rest: 15, work: 45 },
        { name: 'Respiração diafragmática', muscle: 'mobilidade', type: 'i', sets: 1, reps: '5 min', rest: 0, work: 300 },
      ],
    },
  };

  const PROFILES = {
    masculino: {
      label: 'masculino', title: 'Masculino', tag: 'Equilíbrio',
      caption: 'Distribuição clássica entre superiores e inferiores, com foco equilibrado em peito, costas, ombros e pernas.',
      setDelta: 0, maxDelta: 0, rirDelta: 0, rangeShift: [0, 0],
    },
    feminino: {
      label: 'feminino', title: 'Feminino', tag: 'Glúteos & Pernas',
      caption: 'Prioridade em glúteos, posterior e quadríceps, mantendo costas definidas, ombros alinhados e abdômen firme.',
      setDelta: 0, maxDelta: 0, rirDelta: 0, rangeShift: [0, 2],
    },
    idoso: {
      label: 'idoso', title: 'Idoso', tag: 'Longevidade',
      caption: 'Segurança articular, equilíbrio, postura e força funcional, mantendo boa margem antes da falha.',
      setDelta: -1, maxDelta: -2, rirDelta: 1, rangeShift: [-4, -6],
      exclude: new Set([
        'Barra fixa', 'Barra fixa supinada', 'Paralelas', 'Agachamento sissy', 'Agachamento hack',
        'Bom dia', 'Supino declinado', 'Roda abdominal', 'Elevação de pernas',
        'Agachamento frontal', 'Levantamento terra sumô', 'Tríceps testa', 'Flexão de braço com carga',
      ]),
      prefer: {
        quadriceps: ['Leg press', 'Cadeira extensora', 'Agachamento', 'Afundo'],
        posterior: ['Cadeira flexora', 'Mesa flexora', 'Levantamento terra romeno'],
        costas: ['Remada baixa sentada', 'Puxada alta', 'Puxada na máquina', 'Remada unilateral com halter', 'Hiperextensão'],
        peito: ['Voador peitoral', 'Supino reto com halteres', 'Supino inclinado com halteres'],
        ombros: ['Desenvolvimento com halteres', 'Elevação lateral', 'Elevação frontal', 'Puxada na face'],
        biceps: ['Rosca alternada', 'Martelo', 'Rosca scott'],
        triceps: ['Tríceps na polia', 'Tríceps coice'],
        gluteos: ['Ponte unilateral', 'Cadeira abdutora', 'Elevação pélvica', 'Máquina abdutora'],
        panturrilha: ['Panturrilha sentado', 'Panturrilha em pé'],
        core: ['Prancha', 'Pressão Pallof', 'Abdominal supra'],
      },
    },
    marombeixo: {
      label: 'marombeixo sem limites', title: 'Marombeixo sem limites', tag: 'Sem freio',
      caption: 'Volume máximo, reserva 0–1, séries extras e finalizadores pesados. Só entre se a recuperação acompanhar.',
      setDelta: 1, maxDelta: 2, rirDelta: -1, rangeShift: [4, 8],
    },
  };

  const PROFILE_SPLITS = {
    masculino: {
      1: [{ name: 'Corpo Inteiro', seq: ['fullA'] }],
      2: [{ name: 'Corpo Inteiro A/B', seq: ['fullA', 'fullB'] }, { name: 'Superiores / Inferiores', seq: ['upper', 'lower'] }],
      3: [{ name: 'Empurrar · Puxar · Pernas', seq: ['push', 'pull', 'legs'] }, { name: 'Corpo Inteiro ABC', seq: ['fullA', 'fullB', 'fullC'] }],
      4: [{ name: 'Superiores / Inferiores ×2', seq: ['upper', 'lower', 'upper', 'lower'] }, { name: 'ABCD', seq: ['chestTri', 'backBi', 'legs', 'shoulders'] }],
      5: [{ name: 'EPP + Superiores / Inferiores', seq: ['push', 'pull', 'legs', 'upper', 'lower'] }, { name: 'ABCDE clássico', seq: ['chest', 'back', 'legsBro', 'shouldersBro', 'arms'] }],
      6: [{ name: 'Empurrar · Puxar · Pernas ×2', seq: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] }, { name: 'Divisão Arnold', seq: ['chestBack', 'shouldersArms', 'legs', 'chestBack', 'shouldersArms', 'legs'] }],
      7: [{ name: 'EPP ×2 + Recuperação', seq: ['push', 'pull', 'legs', 'push', 'pull', 'legs', 'recovery'] }],
    },
    feminino: {
      1: [{ name: 'Corpo Inteiro · Glúteos', seq: ['fullFemA'] }],
      2: [{ name: 'Inferiores / Superiores', seq: ['lowerGlute', 'upperFem'] }, { name: 'Corpo Inteiro A/B', seq: ['fullFemA', 'fullFemB'] }],
      3: [{ name: 'Coxas · Superiores · Glúteos', seq: ['lowerQuad', 'upperFem', 'lowerGlute'] }, { name: 'Corpo Inteiro ABC', seq: ['fullFemA', 'fullFemB', 'fullFemA'] }],
      4: [{ name: 'Inf. / Sup. ×2 (Glúteos)', seq: ['lowerGlute', 'upperFem', 'lowerQuad', 'upperFem'] }, { name: 'ABCD Feminino', seq: ['lowerQuad', 'upperFem', 'lowerGlute', 'gluteCore'] }],
      5: [{ name: '3× Inferiores · 2× Superiores', seq: ['lowerQuad', 'upperFem', 'lowerGlute', 'upperFem', 'gluteCore'] }],
      6: [{ name: 'Inferiores / Superiores ×3', seq: ['lowerQuad', 'upperFem', 'lowerGlute', 'upperFem', 'gluteCore', 'upperFem'] }],
      7: [{ name: '3× Inf. · 3× Sup. + Rec.', seq: ['lowerQuad', 'upperFem', 'lowerGlute', 'upperFem', 'gluteCore', 'upperFem', 'recovery'] }],
    },
    idoso: {
      1: [{ name: 'Funcional Completo', seq: ['seniorA'] }],
      2: [{ name: 'Corpo Inteiro Suave A/B', seq: ['seniorA', 'seniorB'] }],
      3: [{ name: 'Corpo Inteiro ABC', seq: ['seniorA', 'seniorB', 'seniorC'] }, { name: 'Sup. · Inf. · Mobilidade', seq: ['seniorUpper', 'seniorLower', 'recovery'] }],
      4: [{ name: 'Superiores / Inferiores Suave', seq: ['seniorUpper', 'seniorLower', 'seniorUpper', 'seniorLower'] }],
      5: [{ name: 'Força + Mobilidade', seq: ['seniorA', 'recovery', 'seniorB', 'seniorC', 'recovery'] }],
      6: [{ name: 'Alternado Força & Mobilidade', seq: ['seniorUpper', 'recovery', 'seniorLower', 'recovery', 'seniorA', 'recovery'] }],
      7: [{ name: 'Longevidade Diária', seq: ['seniorUpper', 'recovery', 'seniorLower', 'recovery', 'seniorA', 'recovery', 'recovery'] }],
    },
    marombeixo: {
      1: [{ name: 'Corpo Inteiro Extremo', seq: ['beastFull'] }],
      2: [{ name: 'Superiores / Inferiores Pesado', seq: ['beastUpper', 'beastLower'] }],
      3: [{ name: 'Empurrar · Puxar · Pernas Pesado', seq: ['beastPush', 'beastPull', 'beastLegs'] }],
      4: [{ name: 'ABCD Sem Limites', seq: ['beastChest', 'beastBack', 'beastLegs', 'beastArms'] }, { name: 'Superiores / Inferiores Extremo', seq: ['beastUpper', 'beastLower', 'beastUpper', 'beastLower'] }],
      5: [{ name: 'ABCDE Fisiculturismo', seq: ['beastChest', 'beastBack', 'beastLegs', 'beastShoulders', 'beastArms'] }],
      6: [{ name: 'EPP ×2 Sem Limites', seq: ['beastPush', 'beastPull', 'beastLegs', 'beastPush', 'beastPull', 'beastLegs'] }, { name: 'Divisão Arnold ×2 Extrema', seq: ['chestBack', 'shouldersArms', 'beastLegs', 'chestBack', 'shouldersArms', 'beastLegs'] }],
      7: [{ name: '7 Dias Sem Freio', seq: ['beastPush', 'beastPull', 'beastLegs', 'beastPush', 'beastPull', 'beastLegs', 'beastWeak'] }, { name: '6× Pesado + Recuperação', seq: ['beastPush', 'beastPull', 'beastLegs', 'beastPush', 'beastPull', 'beastLegs', 'recovery'] }],
    },
  };

  // Distribuição dos treinos na semana (0 = segunda)
  const PATTERNS = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
  const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

  const FREQ_LABEL = { 1: 'Manter', 2: 'Mínimo', 3: 'Clássico', 4: 'Ideal', 5: 'Dedicado', 6: 'Maromba', 7: 'Máxima' };
  const FREQ_CAPTION = {
    1: 'Um treino completo por semana. Ideal para manter o que você já conquistou.',
    2: 'Dois estímulos de corpo inteiro. O mínimo que realmente funciona.',
    3: 'O clássico. Equilíbrio perfeito entre estímulo e recuperação.',
    4: 'Cada músculo duas vezes por semana. O ponto ideal para a maioria.',
    5: 'Frequência alta, volume alto. Para quem já tem a rotina no sangue.',
    6: 'Seis dias de ferro, um de descanso. Sem desculpas.',
    7: 'Sete dias. O último é recuperação ativa — até a maromba descansa.',
  };

  const GOALS = {
    hipertrofia: { label: 'hipertrofia', c: { sets: 4, reps: '6–10', rest: 120 }, i: { sets: 3, reps: '10–15', rest: 75 }, range: [10, 20] },
    forca: { label: 'força', c: { sets: 5, reps: '3–5', rest: 180 }, i: { sets: 3, reps: '6–8', rest: 90 }, range: [6, 12] },
    resistencia: { label: 'resistência', c: { sets: 3, reps: '15–20', rest: 60 }, i: { sets: 3, reps: '15–20', rest: 40 }, range: [8, 16] },
  };
  const LEVELS = {
    iniciante: { label: 'iniciante', d: -1, max: 5 },
    intermediario: { label: 'intermediário', d: 0, max: 6 },
    avancado: { label: 'avançado', d: 1, max: 7 },
  };
  const WEEKS = [
    { short: 'S1', label: 'Base', rir: 3 },
    { short: 'S2', label: 'Carga', rir: 2 },
    { short: 'S3', label: 'Pico', rir: 1, extra: true },
    { short: 'S4', label: 'Descarga', rir: 4, deload: true },
  ];

  const REST_TIPS = [
    'O músculo não cresce no treino. Cresce agora, enquanto você descansa.',
    'Hoje o progresso acontece no sofá, no prato e no travesseiro.',
    'Descanso não é preguiça. É parte do programa.',
    'Recuperar bem hoje é treinar melhor amanhã.',
  ];

  /* ============================================================
     ESTADO
     ============================================================ */
  const DEFAULTS = { days: 4, profile: 'masculino', goal: 'hipertrofia', level: 'intermediario', split: 0, week: 0, seed: 1, sel: null, done: {}, theme: null, source: 'curated' };
  let state = load();
  let plan = null;

  function load() {
    try {
      const s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('mm-state') || '{}') };
      if (!(s.days >= 1 && s.days <= 7)) s.days = 4;
      if (!(s.profile in PROFILES)) s.profile = 'masculino';
      if (!(s.goal in GOALS)) s.goal = 'hipertrofia';
      if (!(s.level in LEVELS)) s.level = 'intermediario';
      if (!(s.week >= 0 && s.week < WEEKS.length)) s.week = 0;
      if (s.source !== 'curated' && s.source !== 'github') s.source = 'curated';
      return s;
    } catch { return { ...DEFAULTS }; }
  }
  function save() { try { localStorage.setItem('mm-state', JSON.stringify(state)); } catch { } }

  /* ============================================================
     RNG determinístico (mesma config = mesmo treino)
     ============================================================ */
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seedStr) {
    let a = hashStr(seedStr);
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ============================================================
     GERAÇÃO DO PLANO
     ============================================================ */
  function buildPlan() {
    const prof = PROFILES[state.profile] || PROFILES.masculino;
    const splits = (PROFILE_SPLITS[state.profile] || PROFILE_SPLITS.masculino)[state.days];
    const split = splits[state.split % splits.length];
    const pattern = PATTERNS[state.days];
    const goal = GOALS[state.goal], lvl = LEVELS[state.level], wk = WEEKS[state.week];

    const week = DAYS.map((day, idx) => ({ day, short: day.slice(0, 3).toUpperCase(), idx, rest: true }));
    const letters = {}, occ = {};
    let next = 0;

    split.seq.forEach((key, n) => {
      const di = pattern[n];
      if (key !== 'recovery' && !(key in letters)) letters[key] = String.fromCharCode(65 + next++);
      occ[key] = (occ[key] ?? -1) + 1;
      const o = occ[key];
      const sess = SESS[key];
      const exercises = sess.fixed ? sess.fixed.map(e => ({ ...e })) : pickExercises(sess, key, o, prof, goal, lvl, wk);
      week[di] = {
        ...week[di], rest: false, key, recovery: !!sess.fixed,
        letter: key === 'recovery' ? 'R' : letters[key] + (o ? '′' : ''),
        name: sess.name, tag: sess.tag, exercises, ...summarize(exercises),
      };
    });
    return { prof, split, splits, week };
  }

  function pickExercises(sess, key, o, prof, goal, lvl, wk) {
    const rnd = rng(`${state.source}|${state.profile}|${state.seed}|${key}|${o}`);
    const used = new Set();
    const maxEx = Math.max(3, Math.min(sess.slots.length, lvl.max + prof.maxDelta));
    const useGithub = state.source === 'github' && GH_RAW.length > 0;

    const filterSafe = arr => prof.exclude ? arr.filter(n => !prof.exclude.has(n)) : arr;
    const orderPool = (arr, m) => {
      const pref = prof.prefer?.[m];
      if (!pref) return arr;
      return [...arr].sort((a, b) => {
        const ia = pref.indexOf(a), ib = pref.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    };

    return sess.slots.slice(0, maxEx).map((slot, i) => {
      const [m, t] = slot.split(':');
      let type = EX[m][t].length ? t : (t === 'c' ? 'i' : 'c');
      let name, extra = {};

      if (useGithub && GH_BY_MUSCLE[m]) {
        const gm = GH_BY_MUSCLE[m];
        let gPool = gm[type]?.length ? gm[type] : [...(gm.c || []), ...(gm.i || [])];
        if (state.profile === 'idoso') {
          const safeG = gPool.filter(x => x.level !== 'expert' && !/sissy|good morning|hack|handstand|snatch|clean/i.test(x.name));
          if (safeG.length) gPool = safeG;
        }
        let avail = gPool.filter(x => !used.has(x.name));
        if (!avail.length) avail = [...(gm.c || []), ...(gm.i || [])].filter(x => !used.has(x.name));
        if (!avail.length) avail = gPool;
        const picked = avail[Math.floor(rnd() * avail.length)];
        name = picked.name;
        extra = { equip: picked.equip, orig: picked.orig, fromGithub: true };
      } else {
        let base = filterSafe(EX[m][type]);
        if (!base.length) {
          type = type === 'c' ? 'i' : 'c';
          base = filterSafe(EX[m][type]);
        }
        if (!base.length) base = filterSafe([...EX[m].c, ...EX[m].i]);
        if (!base.length) base = EX[m][type];

        let pool = orderPool(base.filter(n => !used.has(n)), m);
        if (!pool.length) pool = orderPool(filterSafe([...EX[m].c, ...EX[m].i]).filter(n => !used.has(n)), m);
        if (!pool.length) pool = orderPool(base, m);

        name = (i === 0 && o === 0 && state.seed === 1) ? pool[0] : pool[Math.floor(rnd() * pool.length)];
      }
      used.add(name);

      const p = goal[type];
      let sets = p.sets + lvl.d + prof.setDelta + (wk.extra && type === 'c' ? 1 : 0);
      if (state.profile === 'idoso') sets = Math.max(2, Math.min(3, sets));
      else if (state.profile === 'marombeixo') sets = Math.max(3, Math.min(6, sets));
      else sets = Math.max(2, Math.min(6, sets));
      if (wk.deload) sets = Math.max(1, Math.ceil(sets / 2));

      const rir = Math.max(0, Math.min(5, wk.rir + prof.rirDelta));
      const rest = state.profile === 'idoso'
        ? Math.max(p.rest, 75)
        : (state.profile === 'marombeixo' && type === 'i' ? Math.max(45, p.rest - 15) : p.rest);

      return { name, muscle: m, type, sets, reps: p.reps, rest, rir, ...extra };
    });
  }

  function summarize(ex) {
    const totalSets = ex.reduce((a, e) => a + e.sets, 0);
    const secs = 300 + ex.reduce((a, e) => a + e.sets * (e.work || 40) + Math.max(0, e.sets - 1) * e.rest + 60, 0);
    return { totalSets, minutes: Math.round(secs / 60) };
  }

  /* ============================================================
     RENDER
     ============================================================ */
  const fmtRest = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`;
  const fmtMin = m => m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m} min`;
  const todayIdx = (new Date().getDay() + 6) % 7;

  function render() {
    plan = buildPlan();
    const first = plan.week.find(d => !d.rest);
    if (state.sel == null || !plan.week[state.sel]) state.sel = first.idx;
    renderFreq(); renderProfiles(); renderSentence(); renderMeso(); renderWeek(); renderDay(); renderVolume();
    save();
  }

  function renderFreq() {
    const el = $('#freq');
    if (!el.children.length) {
      el.innerHTML = [1, 2, 3, 4, 5, 6, 7].map(n =>
        `<button role="radio" data-n="${n}" aria-label="${n} dias por semana">${n}<small>${FREQ_LABEL[n]}</small></button>`).join('');
    }
    [...el.children].forEach(b => {
      const on = +b.dataset.n === state.days;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
    });
    $('#freqCaption').textContent = FREQ_CAPTION[state.days];
  }

  function renderProfiles() {
    const el = $('#profiles');
    if (!el.children.length) {
      el.innerHTML = Object.entries(PROFILES).map(([key, p]) =>
        `<button role="radio" data-profile="${key}"><b>${p.title}</b><span>${p.tag}</span></button>`).join('');
    }
    [...el.children].forEach(b => {
      const on = b.dataset.profile === state.profile;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
    });
    $('#profileCaption').textContent = plan.prof.caption;
  }

  function renderSentence() {
    $('.pick[data-key="profile"]').textContent = plan.prof.label;
    $('.pick[data-key="goal"]').textContent = GOALS[state.goal].label;
    $('.pick[data-key="level"]').textContent = LEVELS[state.level].label;
    const sp = $('.pick[data-key="split"]');
    sp.textContent = plan.split.name;
    sp.classList.toggle('fixed', plan.splits.length < 2);
    sp.title = plan.splits.length < 2 ? 'Única divisão disponível para esta frequência' : 'Clique para alternar';
  }

  function renderMeso() {
    $('#meso').innerHTML = WEEKS.map((w, i) =>
      `<button role="tab" data-w="${i}" class="${i === state.week ? 'on' : ''}" aria-selected="${i === state.week}">${w.short}<span>${w.label}</span></button>`).join('');
  }

  function renderWeek() {
    const done = state.done[state.week] || [];
    $('#week').innerHTML = plan.week.map((d, i) => {
      const cls = ['dayc', d.rest && 'rest', i === state.sel && 'sel', done.includes(i) && 'done'].filter(Boolean).join(' ');
      const badge = done.includes(i) ? '<span class="check">✓</span>' : (i === todayIdx ? '<span class="today" title="Hoje"></span>' : '');
      return `<button class="${cls}" data-day="${i}" style="animation-delay:${i * 40}ms">
        ${badge}
        <span class="dname">${d.short}</span>
        <span class="letter">${d.rest ? '—' : d.letter}</span>
        <span class="title">${d.rest ? 'Descanso' : d.name}</span>
        <span class="meta">${d.rest ? 'recuperar' : `${d.exercises.length} ex · ~${d.minutes}′`}</span>
      </button>`;
    }).join('');

    const train = plan.week.filter(d => !d.rest);
    const mins = train.reduce((a, d) => a + d.minutes, 0);
    const sets = train.reduce((a, d) => a + d.totalSets, 0);
    $('#weekStats').textContent =
      `${train.length} treino${train.length > 1 ? 's' : ''} · ${7 - train.length} descanso${7 - train.length === 1 ? '' : 's'} · ${sets} séries · ${fmtMin(mins)} · ${done.length}/${train.length} concluídos`;

    const sb = $('#sourceBtn');
    if (sb) {
      const gh = state.source === 'github';
      sb.classList.toggle('on', gh);
      sb.textContent = gh ? `Base GitHub (${GH_RAW.length})` : 'Base curada (77)';
    }
  }

  function renderDay() {
    const d = plan.week[state.sel];
    const el = $('#day');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';

    if (d.rest) {
      const tip = REST_TIPS[d.idx % REST_TIPS.length];
      el.innerHTML = `<div class="rest-view">
        <p class="eyebrow">${d.day} · Descanso</p>
        <h2>Dia de descanso.</h2>
        <p class="tip">${tip}</p>
        <ul class="rest-list">
          <li><b>7–9h</b>de sono de qualidade</li>
          <li><b>1,6–2,2 g/kg</b>de proteína ao longo do dia</li>
          <li><b>20–30 min</b>de caminhada leve, se quiser</li>
        </ul>
      </div>`;
      return;
    }

    const wk = WEEKS[state.week];
    const done = (state.done[state.week] || []).includes(d.idx);
    const dayRir = d.exercises[0]?.rir ?? wk.rir;
    const rirNote = d.recovery ? '' : (dayRir === 0 ? ' · Reserva 0 (até a falha)' : ` · Reserva ${dayRir}`);
    el.innerHTML = `
      <div class="day-head">
        <div>
          <p class="eyebrow">${d.day} · Treino ${d.letter} · ${plan.prof.title} · ${wk.short} ${wk.label}</p>
          <h2>${d.name}</h2>
          <p class="tag">${d.tag}${rirNote}</p>
        </div>
        <div class="day-stats">
          <div><b>${d.exercises.length}</b><span>exercícios</span></div>
          <div><b>${d.totalSets}</b><span>séries</span></div>
          <div><b>~${d.minutes}</b><span>minutos</span></div>
        </div>
      </div>
      <ol class="exlist">
        ${d.exercises.map((e, i) => {
          const info = getInfo(e.name, e.muscle, e);
          return `
          <li data-ex-idx="${i}" role="button" tabindex="0" title="Ver detalhes de ${e.name}" style="animation-delay:${i * 35}ms">
            <span class="n">${String(i + 1).padStart(2, '0')}</span>
            <div class="ex-ico">${window.ExerciseIcons?.svg(e.name, '', e) || ''}</div>
            <div class="exname">${e.name}<small>${info.muscles}${info.equip ? ` · ${info.equip}` : ''} · ${e.type === 'c' ? 'composto' : 'isolado'}</small></div>
            <span class="sr">${e.sets} × ${e.reps}</span>
            <span class="rs">${e.rest ? fmtRest(e.rest) : '—'}</span>
          </li>`;
        }).join('')}
      </ol>
      <div class="day-actions">
        <button class="cta" data-act="start">${done ? 'Simular novamente' : 'Simular treino'} <span>→</span></button>
        <span class="cta-note">${done ? '✓ Concluído nesta semana' : 'Cronômetro, descanso guiado e modo automático'}</span>
      </div>`;
  }

  function renderVolume() {
    const [baseLo, baseHi] = GOALS[state.goal].range;
    const [sLo, sHi] = plan.prof.rangeShift;
    const lo = Math.max(4, baseLo + sLo);
    const hi = Math.max(lo + 4, baseHi + sHi);
    const vol = Object.fromEntries(VOLUME_MUSCLES.map(m => [m, 0]));
    plan.week.forEach(d => !d.rest && d.exercises.forEach(e => { if (e.muscle in vol) vol[e.muscle] += e.sets; }));
    const max = Math.max(28, hi + 4, ...Object.values(vol));
    $('#volLegend').textContent = `faixa sugerida ${lo}–${hi} séries · ${plan.prof.title.toLowerCase()} · ${GOALS[state.goal].label}`;
    $('#volume').innerHTML = VOLUME_MUSCLES.map(m => {
      const v = vol[m];
      const cls = v > hi ? 'hi' : v >= lo ? 'ok' : '';
      const showRange = !['core', 'panturrilha'].includes(m);
      return `<div class="vrow">
        <span class="vlabel">${MUSCLE[m]}</span>
        <div class="vbar">
          ${showRange ? `<div class="vrange" style="left:${lo / max * 100}%;width:${(hi - lo) / max * 100}%"></div>` : ''}
          <div class="vfill ${showRange ? cls : 'ok'}" style="width:${v / max * 100}%"></div>
        </div>
        <span class="vnum">${v} sér.</span>
      </div>`;
    }).join('');
  }

  /* ============================================================
     INTERAÇÕES
     ============================================================ */
  function setDays(n) {
    if (n === state.days) return;
    state.days = n; state.split = 0; state.sel = null; state.done = {};
    render();
  }

  function setProfile(p) {
    if (p === state.profile || !(p in PROFILES)) return;
    state.profile = p; state.split = 0; state.sel = null; state.done = {};
    render();
  }

  function cycle(key) {
    if (key === 'profile') {
      const k = Object.keys(PROFILES);
      setProfile(k[(k.indexOf(state.profile) + 1) % k.length]);
    } else if (key === 'goal') {
      const k = Object.keys(GOALS); state.goal = k[(k.indexOf(state.goal) + 1) % k.length];
      render();
    } else if (key === 'level') {
      const k = Object.keys(LEVELS); state.level = k[(k.indexOf(state.level) + 1) % k.length];
      render();
    } else if (key === 'split') {
      if (plan.splits.length < 2) return;
      state.split = (state.split + 1) % plan.splits.length;
      state.sel = null; state.done = {};
      render();
    }
    const b = $(`.pick[data-key="${key}"]`);
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }

  $('#freq').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) setDays(+b.dataset.n); });
  $('#profiles').addEventListener('click', e => { const b = e.target.closest('[data-profile]'); if (b) setProfile(b.dataset.profile); });
  document.querySelectorAll('.pick').forEach(b => b.addEventListener('click', () => cycle(b.dataset.key)));
  $('#meso').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) { state.week = +b.dataset.w; render(); } });
  $('#week').addEventListener('click', e => {
    const b = e.target.closest('[data-day]'); if (!b) return;
    state.sel = +b.dataset.day; renderWeek(); renderDay(); save();
  });
  $('#day').addEventListener('click', e => {
    if (e.target.closest('[data-act="start"]')) { Player.open(state.sel); return; }
    const li = e.target.closest('[data-ex-idx]');
    if (li) ExModal.open(plan.week[state.sel].exercises, +li.dataset.exIdx, plan.week[state.sel]);
  });
  $('#day').addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const li = e.target.closest('[data-ex-idx]');
    if (!li) return;
    e.preventDefault();
    ExModal.open(plan.week[state.sel].exercises, +li.dataset.exIdx, plan.week[state.sel]);
  });
  $('#catalogBtn').addEventListener('click', () => Catalog.open());
  $('#sourceBtn')?.addEventListener('click', () => {
    state.source = state.source === 'curated' ? 'github' : 'curated';
    state.seed = 1;
    render();
    toast(state.source === 'github' ? `Base GitHub ativada (${GH_RAW.length} exercícios)` : 'Base curada em português ativada');
  });
  $('#shuffleBtn').addEventListener('click', () => { state.seed = Math.floor(Math.random() * 1e9) + 2; render(); toast('Novos exercícios sorteados'); });

  document.addEventListener('keydown', e => {
    if (Player.active || ExModal.active || Catalog.active || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.matches('input, textarea')) return;
    if (/^[1-7]$/.test(e.key)) setDays(+e.key);
  });

  // Tema
  function applyTheme() {
    const t = state.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = t;
  }
  $('#themeBtn').addEventListener('click', () => {
    state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(); save();
  });

  // Copiar plano
  $('#copyBtn').addEventListener('click', async () => {
    const wk = WEEKS[state.week];
    const lines = [`MAROMBA MÁXIMA — ${plan.prof.title} · ${state.days}x/semana · ${plan.split.name} · ${GOALS[state.goal].label} · ${LEVELS[state.level].label} · ${wk.short} ${wk.label}`, ''];
    plan.week.forEach(d => {
      if (d.rest) { lines.push(`${d.day}: descanso`, ''); return; }
      lines.push(`${d.day} — Treino ${d.letter}: ${d.name} (~${d.minutes} min)`);
      d.exercises.forEach((e, i) => lines.push(`  ${i + 1}. ${e.name} — ${e.sets}x${e.reps}${e.rest ? ` · desc. ${fmtRest(e.rest)}` : ''}`));
      lines.push('');
    });
    try { await navigator.clipboard.writeText(lines.join('\n')); toast('Plano copiado para a área de transferência'); }
    catch { toast('Não foi possível copiar'); }
  });

  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ============================================================
     PLAYER — simulação da sessão
     ============================================================ */
  const Player = (() => {
    const el = $('#player');
    const R = 140, C = 2 * Math.PI * R;
    let S = null, raf = 0, actx = null, speed = 1, auto = false;

    const fmt = s => {
      s = Math.max(0, Math.floor(s));
      const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
      return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(ss).padStart(2, '0');
    };
    const repsMid = r => { const m = String(r).match(/^(\d+)\D+(\d+)$/); return m ? Math.round((+m[1] + +m[2]) / 2) : 0; };

    function beep(freq = 880) {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
        o.frequency.value = freq;
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(.18, t + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + .28);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .3);
      } catch { }
      navigator.vibrate?.(100);
    }

    function open(dayIdx) {
      const d = plan.week[dayIdx];
      if (!d || d.rest) return;
      S = { d, dayIdx, ex: 0, set: 1, phase: 'work', sim: 0, phaseT: 0, restTotal: 0, restLeft: 0, setsDone: 0, reps: 0, last: performance.now() };
      el.hidden = false;
      el.classList.remove('side-open', 'side-closed');
      document.body.style.overflow = 'hidden';
      el.innerHTML = `
        <div class="p-top">
          <button class="link" data-act="close">✕ Encerrar</button>
          <div class="p-clock"><b id="pClock">00:00</b> &nbsp;·&nbsp; Treino ${d.letter} · ${d.name}</div>
          <div class="p-ctrl">
            <span class="mono small muted speed-label">velocidade</span>
            ${[1, 10, 60].map(v => `<button class="chip" data-speed="${v}">${v}×</button>`).join('')}
            <button class="chip" data-act="auto" title="Tecla A">Auto</button>
            <button class="chip p-side-toggle" data-act="toggle-side">Exercícios</button>
          </div>
        </div>
        <div class="p-progress" id="pProg">${'<i></i>'.repeat(d.totalSets)}</div>
        <div class="p-stage" id="pStage"></div>
        <aside class="p-side" id="pSide" aria-label="Exercícios do treino"></aside>`;
      syncCtrl(); stage();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    }

    function close() {
      cancelAnimationFrame(raf); S = null;
      el.hidden = true; el.innerHTML = '';
      el.classList.remove('side-open', 'side-closed');
      document.body.style.overflow = '';
    }

    function syncCtrl() {
      el.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === speed));
      el.querySelector('[data-act="auto"]')?.classList.toggle('on', auto);
    }

    const cur = () => S.d.exercises[S.ex];

    function renderSide() {
      const side = $('#pSide', el);
      if (!side) return;
      const exs = S.d.exercises;
      const eCur = cur();
      const curCard = S.phase === 'done'
        ? `<div class="p-side-cur done"><span class="p-side-badge">Sessão concluída</span><b>Todos os ${exs.length} exercícios feitos ✓</b></div>`
        : `<div class="p-side-cur">
            <span class="p-side-badge">${S.phase === 'rest' ? 'Descanso · A seguir' : 'Exercício atual'}</span>
            <div class="p-side-cur-row">
              <div class="p-side-ico">${window.ExerciseIcons?.svg(eCur.name, '', eCur) || ''}</div>
              <div class="p-side-cur-info">
                <b>${eCur.name}</b>
                <small>${MUSCLE[eCur.muscle]} · Série ${S.set}/${eCur.sets} · ${eCur.reps}</small>
              </div>
            </div>
          </div>`;

      side.innerHTML = `
        <div class="p-side-head">
          <div>
            <span class="eyebrow">Sequência</span>
            <b>Treino ${S.d.letter}</b>
          </div>
          <div class="p-side-head-r">
            <span class="mono small muted">${S.phase === 'done' ? exs.length : S.ex + 1}/${exs.length}</span>
            <button class="link p-side-close" data-act="toggle-side" aria-label="Fechar menu">✕</button>
          </div>
        </div>
        ${curCard}
        <p class="p-side-label">Todos os exercícios (${exs.length})</p>
        <div class="p-side-list">
          ${exs.map((e, i) => {
            const isDone = i < S.ex || S.phase === 'done';
            const isNow = i === S.ex && S.phase !== 'done';
            return `<button class="p-side-item ${isDone ? 'done' : isNow ? 'now' : ''}" data-jump="${i}">
              <span class="p-side-idx">${isDone ? '✓' : String(i + 1).padStart(2, '0')}</span>
              <div class="p-side-mini">${window.ExerciseIcons?.svg(e.name, '', e) || ''}</div>
              <div class="p-side-txt">
                <b>${e.name}</b>
                <small>${isNow ? `Atual · ${S.set}/${e.sets}` : `${e.sets} × ${e.reps}`}${e.rest ? ` · ${fmtRest(e.rest)}` : ''}</small>
              </div>
            </button>`;
          }).join('')}
        </div>`;
      $('.p-side-item.now', side)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function stage() {
      const st = $('#pStage', el);
      const exs = S.d.exercises;
      // progresso
      [...$('#pProg', el).children].forEach((seg, i) => {
        seg.className = i < S.setsDone ? 'done' : (i === S.setsDone && S.phase !== 'done' ? 'now' : '');
      });
      renderSide();

      if (S.phase === 'work') {
        const e = cur();
        const info = getInfo(e.name, e.muscle, e);
        st.innerHTML = `
          <div class="p-ico">${window.ExerciseIcons?.svg(e.name, '', e) || ''}</div>
          <p class="p-meta">Exercício ${S.ex + 1}/${exs.length} · ${MUSCLE[e.muscle]}</p>
          <h3 class="p-name">${e.name}</h3>
          <p class="p-detail">${info.muscles}</p>
          <div class="p-target">
            <div><b>${S.set}/${e.sets}</b><span>série</span></div>
            <div><b>${e.reps}</b><span>${/\d+\D+\d+$/.test(e.reps) ? 'repetições' : 'alvo'}</span></div>
            ${S.d.recovery ? '' : `<div><b>${e.rir}</b><span>reserva</span></div>`}
          </div>
          <div class="p-workbar"><i id="pWork"></i></div>
          <button class="p-btn" data-act="next">Série concluída</button>
          <p class="p-sub">espaço para confirmar · A para modo automático</p>`;
      } else if (S.phase === 'rest') {
        const nx = cur();
        st.innerHTML = `
          <div class="ring">
            <svg viewBox="0 0 300 300"><circle class="bg" cx="150" cy="150" r="${R}"/><circle class="fg" id="pRing" cx="150" cy="150" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>
            <div class="val"><b id="pRest">0:00</b><span>descanso</span></div>
          </div>
          <div class="p-next"><span class="p-next-ico">${window.ExerciseIcons?.svg(nx.name, '', nx) || ''}</span><span>A seguir: <b>${nx.name}</b> · série ${S.set} de ${nx.sets}</span></div>
          <div class="p-row">
            <button class="chip" data-act="plus">+15s</button>
            <button class="chip" data-act="next">Pular descanso</button>
          </div>`;
      } else {
        st.innerHTML = `
          <p class="p-meta">Treino ${S.d.letter} · ${S.d.day}</p>
          <h3 class="p-name">Treino concluído.</h3>
          <div class="p-done-grid">
            <div><b>${fmt(S.sim)}</b><span>duração</span></div>
            <div><b>${S.setsDone}</b><span>séries</span></div>
            <div><b>${S.reps || '—'}</b><span>reps estimadas</span></div>
            <div><b>${exs.length}</b><span>exercícios</span></div>
          </div>
          <button class="p-btn" data-act="finish">Marcar como feito ✓</button>
          <p class="p-sub">${S.d.recovery ? 'Corpo recuperado, semana completa.' : 'Bom trabalho. Agora: comida e sono.'}</p>`;
      }
    }

    function completeSet() {
      const e = cur();
      S.setsDone++; S.reps += repsMid(e.reps);
      if (S.set < e.sets) { S.set++; goRest(e.rest); }
      else if (S.ex < S.d.exercises.length - 1) { S.ex++; S.set = 1; goRest(Math.max(e.rest, 60)); }
      else { S.phase = 'done'; beep(660); setTimeout(() => beep(990), 160); stage(); }
    }

    function goRest(sec) {
      S.phaseT = 0;
      if (sec <= 0) { S.phase = 'work'; stage(); return; }
      S.phase = 'rest'; S.restTotal = S.restLeft = sec; stage(); updateRest();
    }

    function updateRest() {
      const r = $('#pRest', el), ring = $('#pRing', el);
      if (r) r.textContent = fmt(Math.ceil(S.restLeft)).replace(/^0/, '');
      if (ring) ring.style.strokeDashoffset = C * (1 - S.restLeft / S.restTotal);
    }

    function action(a) {
      if (!S) return;
      if (a === 'next') {
        if (S.phase === 'work') completeSet();
        else if (S.phase === 'rest') { S.phase = 'work'; S.phaseT = 0; stage(); }
      } else if (a === 'plus' && S.phase === 'rest') {
        S.restLeft += 15; S.restTotal += 15; updateRest();
      } else if (a === 'auto') {
        auto = !auto; S.phaseT = 0; syncCtrl();
      } else if (a === 'finish') {
        const arr = state.done[state.week] || (state.done[state.week] = []);
        if (!arr.includes(S.dayIdx)) arr.push(S.dayIdx);
        const letter = S.d.letter;
        close(); renderWeek(); renderDay(); save();
        toast(`Treino ${letter} concluído ✓`);
      } else if (a === 'toggle-side') {
        if (window.innerWidth <= 820) el.classList.toggle('side-open');
        else el.classList.toggle('side-closed');
      } else if (a === 'close') close();
    }

    function jumpTo(i) {
      if (!S || i < 0 || i >= S.d.exercises.length) return;
      S.ex = i; S.set = 1; S.phase = 'work'; S.phaseT = 0;
      S.setsDone = S.d.exercises.slice(0, i).reduce((acc, x) => acc + x.sets, 0);
      if (window.innerWidth <= 820) el.classList.remove('side-open');
      stage();
    }

    function tick(now) {
      if (!S) return;
      const dt = Math.min(.25, (now - S.last) / 1000) * speed;
      S.last = now;
      if (S.phase !== 'done') S.sim += dt;

      if (S.phase === 'rest') {
        S.restLeft -= dt;
        if (S.restLeft <= 0) {
          if (!auto) beep();
          S.phase = 'work'; S.phaseT = 0; stage();
        } else updateRest();
      } else if (S.phase === 'work' && auto) {
        const work = cur().work || 40;
        S.phaseT += dt;
        const w = $('#pWork', el); if (w) w.style.width = Math.min(100, S.phaseT / work * 100) + '%';
        if (S.phaseT >= work) completeSet();
      }
      const c = $('#pClock', el); if (c) c.textContent = fmt(S.sim);
      raf = requestAnimationFrame(tick);
    }

    el.addEventListener('click', e => {
      const sp = e.target.closest('[data-speed]');
      if (sp) { speed = +sp.dataset.speed; syncCtrl(); return; }
      const jmp = e.target.closest('[data-jump]');
      if (jmp) { jumpTo(+jmp.dataset.jump); return; }
      const b = e.target.closest('[data-act]');
      if (b) action(b.dataset.act);
    });

    document.addEventListener('keydown', e => {
      if (!S) return;
      if (e.key === 'Escape') close();
      else if (e.code === 'Space') { e.preventDefault(); S.phase === 'done' ? action('finish') : action('next'); }
      else if (e.key.toLowerCase() === 'a') action('auto');
    });

    return { open, get active() { return !!S; } };
  })();

  /* ============================================================
     CATÁLOGO & DETALHES DOS EXERCÍCIOS
     ============================================================ */
  const CAT_GROUPS = [
    { id: 'all', label: 'Todos', muscles: null },
    { id: 'pernas', label: 'Pernas', muscles: ['quadriceps', 'posterior', 'panturrilha'] },
    { id: 'costas', label: 'Costas', muscles: ['costas'] },
    { id: 'ombros', label: 'Ombros', muscles: ['ombros'] },
    { id: 'bracos', label: 'Bíceps & Tríceps', muscles: ['biceps', 'triceps'] },
    { id: 'peito', label: 'Peito', muscles: ['peito'] },
    { id: 'gluteos', label: 'Glúteos', muscles: ['gluteos'] },
    { id: 'abdomen', label: 'Abdômen', muscles: ['core'] },
    { id: 'recuperacao', label: 'Recuperação', muscles: ['cardio', 'mobilidade'] },
  ];

  function allCatalogExercises() {
    const out = [];
    Object.entries(EX).forEach(([muscle, groups]) => {
      groups.c.forEach(name => out.push({ name, muscle, type: 'c' }));
      groups.i.forEach(name => out.push({ name, muscle, type: 'i' }));
    });
    SESS.recovery.fixed.forEach(e => out.push({ name: e.name, muscle: e.muscle, type: e.type }));
    return out;
  }

  const ExModal = (() => {
    const el = $('#exModal');
    let list = [], idx = 0, dayCtx = null;

    function open(items, index = 0, day = null) {
      list = items; idx = index; dayCtx = day;
      el.hidden = false;
      document.body.style.overflow = 'hidden';
      draw();
    }

    function close() {
      if (el.hidden) return;
      el.hidden = true; el.innerHTML = ''; list = []; dayCtx = null;
      if (!Catalog.active && !Player.active) document.body.style.overflow = '';
    }

    function draw() {
      const e = list[idx];
      if (!e) return;
      const info = getInfo(e.name, e.muscle, e);
      const kind = e.type === 'c' ? 'composto' : 'isolado';
      const hasParams = e.sets != null;
      const metaTags = [info.cat, info.equip, info.level].filter(Boolean);
      const stepsHtml = info.steps?.length
        ? `<ol class="exm-steps">${info.steps.map(s => `<li>${s}</li>`).join('')}</ol>`
        : '';
      el.innerHTML = `
        <div class="exm-card" role="dialog" aria-modal="true" aria-label="${e.name}">
          <div class="exm-top">
            <span class="mono small muted">${MUSCLE[e.muscle]} · ${kind}${info.fromGithub ? ' · Base aberta' : ''}</span>
            <button class="link" data-act="close" aria-label="Fechar">✕</button>
          </div>
          <div class="exm-ico">${window.ExerciseIcons?.svg(e.name, '', e) || ''}</div>
          <h3>${e.name}</h3>
          <p class="exm-muscles">${info.muscles}</p>
          ${metaTags.length ? `<div class="exm-tags">${metaTags.map(t => `<span class="chip">${t}</span>`).join('')}</div>` : ''}
          ${info.steps?.length ? stepsHtml : `<p class="exm-detail">${info.detail}</p>`}
          ${hasParams ? `<div class="exm-params">
            <div><b>${e.sets} × ${e.reps}</b><span>séries · reps</span></div>
            <div><b>${e.rest ? fmtRest(e.rest) : '—'}</b><span>descanso</span></div>
            <div><b>${dayCtx?.recovery ? 'Leve' : `Reserva ${e.rir ?? WEEKS[state.week].rir}`}</b><span>intensidade</span></div>
          </div>` : ''}
          <div class="exm-nav">
            <button class="chip" data-act="prev" ${idx === 0 ? 'disabled' : ''}>← Anterior</button>
            <span class="mono small muted">${idx + 1} / ${list.length}</span>
            <button class="chip" data-act="next" ${idx === list.length - 1 ? 'disabled' : ''}>Próximo →</button>
          </div>
        </div>`;
    }

    el.addEventListener('click', e => {
      if (e.target === el) { close(); return; }
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.dataset.act === 'close') close();
      else if (b.dataset.act === 'prev' && idx > 0) { idx--; draw(); }
      else if (b.dataset.act === 'next' && idx < list.length - 1) { idx++; draw(); }
    });

    document.addEventListener('keydown', e => {
      if (el.hidden) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); }
      else if (e.key === 'ArrowLeft' && idx > 0) { idx--; draw(); }
      else if (e.key === 'ArrowRight' && idx < list.length - 1) { idx++; draw(); }
    });

    return { open, close, get active() { return !el.hidden; } };
  })();

  const Catalog = (() => {
    const el = $('#catalog');
    const curatedAll = allCatalogExercises().map(e => ({ ...e, src: 'curated' }));
    const ghAll = GH_RAW.map(e => ({ ...e, src: 'github', fromGithub: true }));
    const all = [...curatedAll, ...ghAll];
    let cat = 'all', q = '', src = 'all', limit = 60;

    function filtered() {
      const grp = CAT_GROUPS.find(g => g.id === cat);
      const term = q.trim().toLowerCase();
      return all.filter(e => {
        if (src !== 'all' && e.src !== src) return false;
        if (grp?.muscles && !grp.muscles.includes(e.muscle)) return false;
        if (!term) return true;
        const info = getInfo(e.name, e.muscle, e);
        return `${e.name} ${info.en || ''} ${e.orig || ''} ${info.muscles} ${info.equip || ''} ${info.cat || ''} ${info.detail} ${MUSCLE[e.muscle]}`.toLowerCase().includes(term);
      });
    }

    function open() {
      limit = 60;
      el.hidden = false;
      document.body.style.overflow = 'hidden';
      el.innerHTML = `
        <div class="cat-top">
          <div class="cat-title">
            <span class="eyebrow">Biblioteca · Base aberta (${all.length})</span>
            <h2>Catálogo de exercícios</h2>
          </div>
          <div class="cat-actions">
            <input type="search" id="catSearch" class="cat-search" placeholder="Buscar exercício, músculo ou equipamento..." autocomplete="off">
            <button class="link" data-act="close">✕ Fechar</button>
          </div>
        </div>
        <div class="cat-sources" id="catSources">
          <button class="chip ${src === 'all' ? 'on' : ''}" data-src="all">Todos (${all.length})</button>
          <button class="chip ${src === 'curated' ? 'on' : ''}" data-src="curated">Base curada (${curatedAll.length})</button>
          <button class="chip ${src === 'github' ? 'on' : ''}" data-src="github">Base GitHub (${ghAll.length})</button>
        </div>
        <div class="cat-tabs" id="catTabs">
          ${CAT_GROUPS.map(g => `<button class="chip ${g.id === cat ? 'on' : ''}" data-cat="${g.id}">${g.label}</button>`).join('')}
        </div>
        <p class="cat-count mono small muted" id="catCount"></p>
        <div class="cat-grid" id="catGrid"></div>
        <div class="cat-more-wrap" id="catMore"></div>`;
      const input = $('#catSearch', el);
      if (input) { input.value = q; input.focus(); }
      renderGrid();
    }

    function close() {
      if (el.hidden) return;
      el.hidden = true; el.innerHTML = '';
      if (!Player.active && !ExModal.active) document.body.style.overflow = '';
    }

    function renderGrid() {
      const items = filtered();
      const visible = items.slice(0, limit);
      $('#catCount', el).textContent = `${items.length} exercício${items.length === 1 ? '' : 's'}${items.length > visible.length ? ` · exibindo ${visible.length}` : ''}`;
      $('#catGrid', el).innerHTML = visible.length ? visible.map((e, i) => {
        const info = getInfo(e.name, e.muscle, e);
        return `<button class="cat-card" data-cidx="${i}">
          <div class="ex-ico">${window.ExerciseIcons?.svg(e.name, '', e) || ''}</div>
          <div class="cat-body">
            <div class="cat-head">
              <b>${e.name}</b>
              ${info.equip ? `<span class="mono">${info.equip}</span>` : ''}
            </div>
            <p class="cat-muscles">${info.muscles}</p>
            <p class="cat-desc">${info.detail}</p>
          </div>
        </button>`;
      }).join('') : '<p class="muted">Nenhum exercício encontrado para esta busca.</p>';
      $('#catMore', el).innerHTML = items.length > visible.length
        ? `<button class="chip" data-act="more">Mostrar mais (+${Math.min(60, items.length - visible.length)})</button>`
        : '';
    }

    el.addEventListener('click', e => {
      if (e.target.closest('[data-act="close"]')) { close(); return; }
      if (e.target.closest('[data-act="more"]')) { limit += 60; renderGrid(); return; }
      const sbtn = e.target.closest('[data-src]');
      if (sbtn) {
        src = sbtn.dataset.src; limit = 60;
        el.querySelectorAll('[data-src]').forEach(b => b.classList.toggle('on', b.dataset.src === src));
        renderGrid();
        return;
      }
      const tab = e.target.closest('[data-cat]');
      if (tab) {
        cat = tab.dataset.cat; limit = 60;
        el.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
        renderGrid();
        return;
      }
      const card = e.target.closest('[data-cidx]');
      if (card) ExModal.open(filtered(), +card.dataset.cidx, null);
    });

    el.addEventListener('input', e => {
      if (e.target.id === 'catSearch') { q = e.target.value; limit = 60; renderGrid(); }
    });

    document.addEventListener('keydown', e => {
      if (!el.hidden && e.key === 'Escape' && !ExModal.active) close();
    });

    return { open, close, get active() { return !el.hidden; } };
  })();

  /* ============================================================
     INIT
     ============================================================ */
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (!state.theme) applyTheme(); });
  render();
})();
