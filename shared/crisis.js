export const HELPLINES = [
    { name: 'Emergency (police, ambulance, fire)', number: '112', note: '24x7' },
    { name: 'Tele-MANAS (free government mental health line)', number: '14416', note: '24x7' },
    { name: 'Kiran Mental Health Helpline', number: '1800-599-0019', note: '24x7' },
    { name: 'iCall (counselling)', number: '9152987821', note: 'Mon to Sat, 10am to 8pm' },
    { name: 'Vandrevala Foundation', number: '1860-2662-345', note: '24x7' },
  ];
  
  export const THERAPIST = {
    name: 'Dr. Rita Mendonca',
    practice: 'My Mind Gains',
    number: '088507 07156',
  };
  
  export const CRISIS_MESSAGE =
    "I'm really glad you told me. You deserve support from a real person right now. " +
    'If you might hurt yourself or anyone else, please call 112 now. ' +
    'You can also reach Tele-MANAS on 14416 (free, 24x7), Kiran on 1800-599-0019, ' +
    'or iCall on 9152987821. ' +
    `You can also contact ${THERAPIST.name} (${THERAPIST.practice}) on ${THERAPIST.number}. ` +
    'If you can, please reach out to someone you trust nearby too. 💙';
  
  const CRISIS_PATTERN =
    /\b(suicide|suicidal|kill myself|end my life|want to die|wanna die|self[- ]?harm|hurt myself|cut myself|don'?t want to live|no reason to live|better off dead)\b/i;
  
  export function isCrisis(text) {
    return CRISIS_PATTERN.test(text || '');
  }