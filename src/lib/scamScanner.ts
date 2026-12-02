export type ScamFlag = {
  id: string
  label: string
  weight: number
  severity: 'critical' | 'high' | 'caution'
}

const SECRET_TERMS =
  '(?:seed[\\s-]*phrase|seed[\\s-]*фраз[а-яіїєґ]*|сид[\\s-]*фраз[а-яіїєґ]*|(?:recovery|відновлення|восстановления)\\s+phrase|(?:private|secret)\\s+key|(?:приватн|секретн|закрыт\\w*)\\s+ключ\\w*)'
const REQUEST_VERBS =
  '(?:send|share|provide|enter|type|submit|reveal|give|verify|надішл\\w*|введ\\w*|вкаж\\w*|передай\\w*|підтверд\\w*|отправ\\w*|введите|укажите|подтверд\\w*)'
const CODE_TERMS =
  '(?:(?:sms|otp|2fa|one[-\\s]?time|verification|security|confirmation)\\s*(?:code|pin)|(?:одноразов\\w*\\s+)?код\\s*(?:підтвердження|подтверждения|авторизації|авторизации|из\\s+смс|із\\s+смс))'
const CODE_REQUEST_VERBS =
  '(?:send|share|tell|provide|enter|give|dictate|надішл\\w*|передай\\w*|назов\\w*|введ\\w*|повідом\\w*|отправ\\w*|сообщ\\w*|продиктуй\\w*)'
const TRANSFER_TERMS =
  '(?:funds?|money|crypto(?:currency)?|usdt|btc|wallet|address|кошти|грош\\w*|крипт\\w*|гаманець|адрес\\w*)'
const TRANSFER_VERBS =
  '(?:send|transfer|pay|deposit|wire|перекаж\\w*|переказ\\w*|надішл\\w*|оплат\\w*|внес\\w*|перевед\\w*|отправ\\w*|переведи\\w*|оплат\\w*)'

const RULES: Array<{ flag: ScamFlag; pattern: RegExp }> = [
  {
    flag: {
      id: 'secret-request',
      label: 'Запит seed-фрази або приватного ключа',
      weight: 100,
      severity: 'critical',
    },
    pattern: new RegExp(
      `(?:${REQUEST_VERBS}).{0,60}(?:${SECRET_TERMS})|(?:${SECRET_TERMS}).{0,60}(?:${REQUEST_VERBS}|needed|required|требує|потрібн|необхідн|нужн|требуется)`,
      'iu',
    ),
  },
  {
    flag: {
      id: 'verification-code',
      label: 'Запит одноразового коду або коду підтвердження',
      weight: 85,
      severity: 'critical',
    },
    pattern: new RegExp(
      `(?:${CODE_REQUEST_VERBS}).{0,45}(?:${CODE_TERMS})|(?:${CODE_TERMS}).{0,45}(?:${CODE_REQUEST_VERBS})`,
      'iu',
    ),
  },
  {
    flag: {
      id: 'upfront-payment',
      label: 'Просять доплатити, щоб отримати виплату або вивести кошти',
      weight: 70,
      severity: 'high',
    },
    pattern:
      /(?:pay|send|deposit|доплат\w*|довнес\w*|поповн\w*|оплат\w*|внес\w*).{0,70}(?:withdraw|release|claim|payout|profit|вивест\w*|отрим\w*|виплат\w*|прибут\w*)|(?:withdraw|release|claim|payout|profit|вивест\w*|отрим\w*|виплат\w*|прибут\w*).{0,70}(?:pay|send|deposit|доплат\w*|довнес\w*|поповн\w*|оплат\w*|внес\w*)/iu,
  },
  {
    flag: {
      id: 'fund-transfer',
      label: 'Повідомлення просить переказати кошти або криптоактив',
      weight: 45,
      severity: 'high',
    },
    pattern: new RegExp(
      `(?:${TRANSFER_VERBS}).{0,55}(?:${TRANSFER_TERMS})|(?:${TRANSFER_TERMS}).{0,55}(?:${TRANSFER_VERBS})`,
      'iu',
    ),
  },
  {
    flag: {
      id: 'guaranteed-return',
      label: 'Обіцяють гарантований прибуток або дохідність без ризику',
      weight: 40,
      severity: 'high',
    },
    pattern:
      /(?:guaranteed|risk[-\s]?free|без\s+ризик\w*|без\s+риск\w*|гарантован\w*).{0,45}(?:return|profit|yield|дохід|прибут\w*|доход\w*|прибыл\w*)|(?:\d+\s*%\s*(?:\/\s*)?(?:week|тиж\w*|недел\w*)).{0,45}(?:guaranteed|без\s+ризик\w*|без\s+риск\w*|гарантован\w*)/iu,
  },
  {
    flag: {
      id: 'grant-payout',
      label: 'Грант, компенсація або виплата пов’язані з підозрілою дією',
      weight: 30,
      severity: 'caution',
    },
    pattern:
      /(?:grant|payout|compensation|грант\w*|виплат\w*|компенсац\w*|допомог\w*).{0,65}(?:claim|verify|wallet|link|confirm|отрим\w*|підтверд\w*|гаманець|посилан\w*)|(?:claim|verify|wallet|link|confirm|отрим\w*|підтверд\w*|гаманець|посилан\w*).{0,65}(?:grant|payout|compensation|грант\w*|виплат\w*|компенсац\w*|допомог\w*)/iu,
  },
  {
    flag: {
      id: 'urgency',
      label: 'Тиснуть терміновістю або погрожують блокуванням',
      weight: 20,
      severity: 'caution',
    },
    pattern:
      /(?:urgent|immediately|within\s+\d+\s*(?:minutes?|hours?)|last\s+chance|термінов\w*|негайн\w*|негайно|срочн\w*|немедленн\w*|залишил\w*ся\s+\d+|остал\w*сь\s+\d+|account.{0,20}(?:blocked|frozen)|акаунт.{0,20}(?:заблок|заморож)|аккаунт.{0,20}(?:заблок|заморож))/iu,
  },
  {
    flag: {
      id: 'lookalike-domain',
      label: 'Можлива підміна домену або назви сервісу',
      weight: 35,
      severity: 'high',
    },
    pattern: /(?:wal1et|gmaii|trustee-p[i1l]us|secure[-.]|[\w-]+-[\w-]*support\.)/iu,
  },
]

export function analyzeScamText(text: string): { flags: ScamFlag[]; risk: number } {
  const flags = RULES.filter(({ pattern }) => pattern.test(text)).map(({ flag }) => flag)
  const risk = Math.min(100, flags.reduce((total, flag) => total + flag.weight, 0))
  return { flags, risk }
}
