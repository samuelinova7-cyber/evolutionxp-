import type { HermeticPracticeStepId } from '../lib/evolution';

export interface HermeticLawOverview {
  number: number;
  title: string;
  axiom: string;
  summary: string;
  application: string;
}

export interface HermeticConnectionItem {
  law: string;
  description: string;
}

export interface HermeticPracticeStep {
  id: HermeticPracticeStepId;
  title: string;
  duration: string;
  instruction: string;
}

export interface HermeticRoutineItem {
  moment: string;
  law: string;
  action: string;
  question: string;
}

export interface HermeticSymbolItem {
  name: string;
  meaning: string;
}

export const HERMETIC_LAWS_OVERVIEW: HermeticLawOverview[] = [
  {
    number: 1,
    title: 'Mentalismo',
    axiom: '“O Todo é Mente.”',
    summary: 'Tudo começa no plano mental. A mente é apresentada como fundamento da realidade.',
    application: 'Pensamentos influenciam percepções, decisões e comportamentos.',
  },
  {
    number: 2,
    title: 'Correspondência',
    axiom: '“Assim como é em cima, é embaixo.”',
    summary: 'Existem analogias e padrões entre diferentes níveis da existência.',
    application: 'Observar padrões internos e externos.',
  },
  {
    number: 3,
    title: 'Vibração',
    axiom: '“Nada está parado; tudo se move.”',
    summary: 'Tudo está em movimento e transformação.',
    application: 'Compreender mudanças de estado, emoções e comportamentos.',
  },
  {
    number: 4,
    title: 'Polaridade',
    axiom: '“Tudo é duplo; tudo tem polos.”',
    summary: 'Frio e calor, luz e sombra, extremos de uma mesma escala.',
    application: 'Transformar um estado emocional em outro gradualmente.',
  },
  {
    number: 5,
    title: 'Ritmo',
    axiom: '“Tudo tem fluxo e refluxo.”',
    summary: 'A existência apresenta ciclos, oscilações e movimentos.',
    application: 'Reconhecer ciclos e aprender a agir com equilíbrio.',
  },
  {
    number: 6,
    title: 'Causa e Efeito',
    axiom: '“Toda causa tem seu efeito.”',
    summary: 'Os acontecimentos possuem relações de causalidade.',
    application: 'Entender que decisões e ações produzem consequências.',
  },
  {
    number: 7,
    title: 'Gênero',
    axiom: '“O gênero está em tudo.”',
    summary:
      'Representa princípios masculino e feminino, associados à geração e criação, não apenas ao sexo biológico.',
    application: 'Integrar princípios de iniciativa e receptividade, criação e desenvolvimento.',
  },
];

export const HERMETIC_CONNECTION: HermeticConnectionItem[] = [
  { law: 'Mentalismo', description: 'primeiro existe uma ideia.' },
  {
    law: 'Correspondência',
    description: 'você identifica padrões que conectam sua realidade interna e externa.',
  },
  { law: 'Vibração', description: 'muda seu estado de disposição e ação.' },
  {
    law: 'Polaridade',
    description: 'aprende a transformar medo em coragem, por exemplo.',
  },
  {
    law: 'Ritmo',
    description: 'entende que existem momentos de expansão e recolhimento.',
  },
  { law: 'Causa e efeito', description: 'realiza ações que produzem resultados.' },
  {
    law: 'Gênero',
    description: 'combina iniciativa e receptividade para gerar algo novo.',
  },
];

export const INTRO_SYMBOLS: HermeticSymbolItem[] = [
  {
    name: 'Flor da Vida',
    meaning: 'Interconexão e padrões da existência.',
  },
  {
    name: 'Ouroboros',
    meaning: 'Ciclos, eternidade e transformação.',
  },
  {
    name: 'Caduceu',
    meaning: 'Dualidade, equilíbrio e integração.',
  },
];

export const DEEP_SYMBOLS: HermeticSymbolItem[] = [
  {
    name: 'Flor da Vida',
    meaning:
      'Representa geometricamente padrões, interconexão e harmonia. É um símbolo esotérico associado à geometria sagrada.',
  },
  {
    name: 'Ouroboros',
    meaning:
      'A serpente que devora a própria cauda. Representa ciclos, renovação, eternidade e transformação.',
  },
  {
    name: 'Caduceu',
    meaning:
      'Duas serpentes e um eixo central. Simboliza integração de opostos e equilíbrio em interpretações esotéricas.',
  },
  {
    name: 'Olho da Providência',
    meaning:
      'Representa visão, observação e providência divina em diferentes tradições simbólicas.',
  },
  {
    name: 'Vesica Piscis',
    meaning:
      'Intersecção de dois círculos. É associada à união, à criação e à relação entre duas dimensões.',
  },
  {
    name: 'Triângulo, círculo e quadrado',
    meaning:
      'Geometrias que, em diferentes sistemas esotéricos, representam espírito, unidade, totalidade e manifestação.',
  },
];

export const MENTALISM_SEQUENCE: { step: string; detail: string }[] = [
  { step: 'PENSAMENTO', detail: 'Uma ideia surge na mente.' },
  { step: 'INTENÇÃO', detail: 'Você escolhe direcionar sua atenção.' },
  { step: 'EMOÇÃO E MOTIVAÇÃO', detail: 'A ideia influencia seu estado interno.' },
  { step: 'AÇÃO', detail: 'Você transforma a intenção em comportamento.' },
  { step: 'RESULTADO', detail: 'Suas ações produzem consequências no mundo.' },
];

export const CAUSE_EFFECT_TABLE: { desired: string; cause: string }[] = [
  { desired: 'Mais conhecimento', cause: 'Estudar 30 minutos' },
  { desired: 'Mais oportunidades', cause: 'Fazer contatos' },
  { desired: 'Mais disciplina', cause: 'Organizar horários' },
  { desired: 'Mais confiança', cause: 'Praticar diariamente' },
];

export const CONSCIOUSNESS_TABLE: { principle: string; question: string }[] = [
  { principle: 'Mentalismo', question: 'O que estou alimentando mentalmente?' },
  {
    principle: 'Correspondência',
    question: 'Quais padrões se repetem em mim e na minha vida?',
  },
  { principle: 'Vibração', question: 'Qual é meu estado emocional agora?' },
  { principle: 'Polaridade', question: 'O que posso transformar dentro de mim?' },
  { principle: 'Ritmo', question: 'Qual ciclo estou vivendo?' },
  {
    principle: 'Causa e efeito',
    question: 'Quais consequências minhas ações estão criando?',
  },
  {
    principle: 'Gênero',
    question: 'Estou equilibrando iniciativa e receptividade?',
  },
];

export const HERMETIC_PRACTICE_STEPS: HermeticPracticeStep[] = [
  {
    id: 'mentalismo',
    title: 'Mentalismo',
    duration: '3 minutos',
    instruction:
      'Observe seus pensamentos. Reconheça que você pode observá-los sem se identificar automaticamente com cada um.',
  },
  {
    id: 'correspondencia',
    title: 'Correspondência',
    duration: '2 minutos',
    instruction:
      'Reflita sobre os padrões internos que aparecem repetidamente em sua vida.',
  },
  {
    id: 'vibracao',
    title: 'Vibração',
    duration: '3 minutos',
    instruction:
      'Observe sua respiração e seu estado emocional. Permita que seu corpo relaxe naturalmente.',
  },
  {
    id: 'polaridade',
    title: 'Polaridade',
    duration: '3 minutos',
    instruction:
      'Identifique uma emoção difícil e visualize uma resposta mais equilibrada para ela.',
  },
  {
    id: 'ritmo',
    title: 'Ritmo',
    duration: '2 minutos',
    instruction:
      'Reflita sobre seus ciclos, suas fases de expansão, descanso e transformação.',
  },
  {
    id: 'causa_efeito',
    title: 'Causa e efeito',
    duration: '3 minutos',
    instruction:
      'Imagine uma meta e identifique a próxima ação concreta que depende de você.',
  },
  {
    id: 'genero',
    title: 'Gênero',
    duration: '2 minutos',
    instruction:
      'Reflita sobre o equilíbrio entre agir, observar, receber e desenvolver.',
  },
  {
    id: 'integracao',
    title: 'Integração',
    duration: '2 minutos',
    instruction:
      'Permaneça em silêncio, observando a respiração e reunindo os aprendizados.',
  },
];

export const HERMETIC_ROUTINE: HermeticRoutineItem[] = [
  {
    moment: 'Ao acordar',
    law: 'Mentalismo',
    action: 'Antes de olhar o celular, escolha uma intenção para o dia.',
    question: '“Que tipo de pensamento quero cultivar hoje?”',
  },
  {
    moment: 'Durante a manhã',
    law: 'Correspondência',
    action: 'Observe sua organização, seus hábitos e seus ambientes.',
    question: '“O que meus hábitos estão construindo?”',
  },
  {
    moment: 'Antes de começar o trabalho',
    law: 'Vibração',
    action: 'Faça alguns minutos de respiração tranquila e organize sua atenção.',
    question: '“Em qual estado quero realizar minhas tarefas?”',
  },
  {
    moment: 'Durante os desafios',
    law: 'Polaridade',
    action: 'Quando surgir uma dificuldade, não reaja imediatamente.',
    question: '“Qual seria uma resposta mais consciente?”',
  },
  {
    moment: 'Durante a tarde',
    law: 'Ritmo',
    action: 'Observe seu nível de concentração. Faça pausas quando necessário.',
    question: '“Estou respeitando meu ritmo?”',
  },
  {
    moment: 'Antes de tomar decisões',
    law: 'Causa e efeito',
    action: 'Considere as consequências das suas escolhas.',
    question: '“Que resultado essa decisão pode produzir?”',
  },
  {
    moment: 'À noite',
    law: 'Gênero e integração',
    action: 'Reflita sobre o equilíbrio entre iniciativa e receptividade.',
    question: '“Onde precisei agir e onde deveria ter observado mais?”',
  },
];

export const FINAL_STAGES: { code: string; title: string; description: string }[] = [
  {
    code: '01',
    title: 'OBSERVAR',
    description: 'Conhecer o funcionamento da própria mente.',
  },
  {
    code: '02',
    title: 'COMPREENDER',
    description: 'Reconhecer padrões, ciclos e polaridades.',
  },
  {
    code: '03',
    title: 'DIRECIONAR',
    description: 'Escolher conscientemente pensamentos e comportamentos.',
  },
  {
    code: '04',
    title: 'TRANSFORMAR',
    description: 'Converter conhecimento em atitudes e experiências concretas.',
  },
];
